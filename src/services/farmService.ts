import {
  CATEGORY_DEFAULT_IMAGES,
  HERO_DEFAULT_IMAGE,
  INITIAL_CATEGORIES,
  INITIAL_FARM_SETTINGS,
} from '../lib/constants';
import {
  SUPABASE_STORAGE_BUCKET,
  isSupabaseConfigured,
  requireSupabase,
  supabase,
} from '../lib/supabase';
import type {
  AdminProfile,
  AvailabilityStatus,
  CartItem,
  Category,
  DeliveryMethod,
  FarmSettings,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  ProductImage,
} from '../types';
import { generateOrderReference, generateProductReference, slugify } from '../utils/format';

// -----------------------------------------------------------------------------
// STOCKAGE DES IMAGES (SUPABASE STORAGE)
// -----------------------------------------------------------------------------
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 Mo

export async function uploadFarmImage(
  file: File,
  folder: 'products' | 'categories' | 'branding'
): Promise<{ publicUrl: string; storagePath: string }> {
  const client = requireSupabase();

  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new Error('Format non supporté. Utilisez JPEG, PNG, WebP ou AVIF.');
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    throw new Error("L'image dépasse la taille maximale autorisée (5 Mo).");
  }

  const ext = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
  const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`;
  const storagePath = `${folder}/${uniqueName}`;

  const { error: uploadError } = await client.storage
    .from(SUPABASE_STORAGE_BUCKET)
    .upload(storagePath, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type,
    });

  if (uploadError) {
    throw new Error(`Impossible de téléverser l'image : ${uploadError.message}`);
  }

  const { data } = client.storage.from(SUPABASE_STORAGE_BUCKET).getPublicUrl(storagePath);
  return { publicUrl: data.publicUrl, storagePath };
}

export async function removeFarmImage(storagePath: string | null | undefined): Promise<void> {
  if (!storagePath || !supabase) return;
  try {
    await supabase.storage.from(SUPABASE_STORAGE_BUCKET).remove([storagePath]);
  } catch {
    // Non-bloquant lors de la suppression d'un enregistrement déjà retiré
  }
}

// -----------------------------------------------------------------------------
// PARAMÈTRES DE LA FERME
// -----------------------------------------------------------------------------
export async function fetchFarmSettings(): Promise<FarmSettings> {
  if (!isSupabaseConfigured || !supabase) {
    return INITIAL_FARM_SETTINGS;
  }

  const { data, error } = await supabase
    .from('farm_settings')
    .select('*')
    .eq('id', 1)
    .maybeSingle();

  if (error) {
    throw new Error('Impossible de charger les paramètres de la ferme.');
  }

  if (!data) {
    return INITIAL_FARM_SETTINGS;
  }

  const paymentMethods = Array.isArray(data.payment_methods)
    ? data.payment_methods.filter((v: unknown): v is string => typeof v === 'string')
    : INITIAL_FARM_SETTINGS.payment_methods;

  return {
    ...INITIAL_FARM_SETTINGS,
    ...data,
    hero_image_url: data.hero_image_url || HERO_DEFAULT_IMAGE,
    payment_methods: paymentMethods.length > 0 ? paymentMethods : ['NITA', 'AMANA', 'Espèces'],
    social_links: (data.social_links && typeof data.social_links === 'object'
      ? data.social_links
      : {}) as FarmSettings['social_links'],
  };
}

export async function updateFarmSettings(
  updates: Partial<Omit<FarmSettings, 'id' | 'updated_at'>>
): Promise<FarmSettings> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('farm_settings')
    .update(updates)
    .eq('id', 1)
    .select()
    .single();

  if (error) {
    throw new Error(`Enregistrement impossible : ${error.message}`);
  }

  return data as FarmSettings;
}

// -----------------------------------------------------------------------------
// CATÉGORIES
// -----------------------------------------------------------------------------
export async function fetchCategories(includeInactive = false): Promise<Category[]> {
  if (!isSupabaseConfigured || !supabase) {
    return INITIAL_CATEGORIES;
  }

  let query = supabase
    .from('categories')
    .select('*')
    .order('display_order', { ascending: true })
    .order('name', { ascending: true });

  if (!includeInactive) {
    query = query.eq('is_active', true);
  }

  const { data, error } = await query;
  if (error) {
    throw new Error('Impossible de charger les catégories.');
  }

  return ((data ?? []) as Category[]).map((cat) => ({
    ...cat,
    image_url: cat.image_url || CATEGORY_DEFAULT_IMAGES[cat.slug] || null,
  }));
}

export interface CategoryInput {
  name: string;
  slug?: string;
  description: string;
  image_url?: string | null;
  storage_path?: string | null;
  display_order: number;
  is_active: boolean;
}

export async function createCategory(input: CategoryInput): Promise<Category> {
  const client = requireSupabase();
  const slug = input.slug?.trim() ? slugify(input.slug) : slugify(input.name);
  const { data, error } = await client
    .from('categories')
    .insert({
      name: input.name.trim(),
      slug,
      description: input.description.trim(),
      image_url: input.image_url ?? null,
      storage_path: input.storage_path ?? null,
      display_order: input.display_order,
      is_active: input.is_active,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Impossible de créer la catégorie : ${error.message}`);
  }
  return data as Category;
}

export async function updateCategory(
  id: string,
  input: Partial<CategoryInput>
): Promise<Category> {
  const client = requireSupabase();
  const payload: Record<string, unknown> = { ...input };
  if (typeof input.name === 'string') payload.name = input.name.trim();
  if (typeof input.slug === 'string' && input.slug.trim()) payload.slug = slugify(input.slug);
  if (typeof input.description === 'string') payload.description = input.description.trim();

  const { data, error } = await client
    .from('categories')
    .update(payload)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(`Impossible de modifier la catégorie : ${error.message}`);
  }
  return data as Category;
}

export async function countProductsInCategory(categoryId: string): Promise<number> {
  const client = requireSupabase();
  const { count, error } = await client
    .from('products')
    .select('id', { count: 'exact', head: true })
    .eq('category_id', categoryId);

  if (error) {
    throw new Error('Impossible de vérifier les produits liés à cette catégorie.');
  }
  return count ?? 0;
}

export async function deleteCategoryWithOptionalReassign(
  categoryId: string,
  reassignToCategoryId?: string | null
): Promise<void> {
  const client = requireSupabase();

  if (reassignToCategoryId !== undefined) {
    const { error: reassignError } = await client
      .from('products')
      .update({ category_id: reassignToCategoryId })
      .eq('category_id', categoryId);
    if (reassignError) {
      throw new Error(`Impossible de réaffecter les produits : ${reassignError.message}`);
    }
  }

  const { error } = await client.from('categories').delete().eq('id', categoryId);
  if (error) {
    throw new Error(`Impossible de supprimer la catégorie : ${error.message}`);
  }
}

// -----------------------------------------------------------------------------
// PRODUITS
// -----------------------------------------------------------------------------
function sortImages(images?: ProductImage[] | null): ProductImage[] {
  if (!images || images.length === 0) return [];
  return [...images].sort((a, b) => {
    if (a.is_primary !== b.is_primary) return a.is_primary ? -1 : 1;
    return a.display_order - b.display_order;
  });
}

function normalizeProduct(raw: Product): Product {
  return {
    ...raw,
    price: raw.price === null || raw.price === undefined ? null : Number(raw.price),
    images: sortImages(raw.images),
  };
}

export function getPrimaryProductImage(product: Product): ProductImage | null {
  if (!product.images || product.images.length === 0) return null;
  return product.images.find((img) => img.is_primary) ?? product.images[0] ?? null;
}

export async function fetchPublishedProducts(): Promise<Product[]> {
  if (!isSupabaseConfigured || !supabase) {
    return [];
  }

  const { data, error } = await supabase
    .from('products')
    .select(
      `
      *,
      category:categories(id, name, slug, description, image_url, display_order, is_active),
      images:product_images(id, product_id, image_url, storage_path, alt_text, display_order, is_primary)
    `
    )
    .eq('is_published', true)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error('Impossible de charger les produits du catalogue.');
  }

  return ((data ?? []) as Product[]).map(normalizeProduct);
}

export async function fetchPublishedProductBySlug(slug: string): Promise<Product | null> {
  if (!isSupabaseConfigured || !supabase) {
    return null;
  }

  const { data, error } = await supabase
    .from('products')
    .select(
      `
      *,
      category:categories(id, name, slug, description, image_url, display_order, is_active),
      images:product_images(id, product_id, image_url, storage_path, alt_text, display_order, is_primary)
    `
    )
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle();

  if (error) {
    throw new Error('Impossible de charger la fiche du produit.');
  }

  return data ? normalizeProduct(data as Product) : null;
}

export async function fetchAllProductsAdmin(): Promise<Product[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('products')
    .select(
      `
      *,
      category:categories(id, name, slug, description, image_url, display_order, is_active),
      images:product_images(id, product_id, image_url, storage_path, alt_text, display_order, is_primary)
    `
    )
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Impossible de charger les produits : ${error.message}`);
  }

  return ((data ?? []) as Product[]).map(normalizeProduct);
}

export interface ProductInput {
  name: string;
  slug?: string;
  reference?: string | null;
  category_id: string | null;
  short_description: string;
  description: string;
  species_or_breed?: string | null;
  price: number | null;
  price_on_request: boolean;
  unit: string;
  stock_quantity: number | null;
  min_quantity: number;
  availability_status: AvailabilityStatus;
  is_published: boolean;
  is_featured: boolean;
}

export interface ProductImageDraft {
  id?: string;
  image_url: string;
  storage_path?: string | null;
  alt_text: string;
  display_order: number;
  is_primary: boolean;
}

async function ensureUniqueProductSlug(baseSlug: string, excludeId?: string): Promise<string> {
  const client = requireSupabase();
  const clean = slugify(baseSlug) || `produit-${Date.now()}`;
  let query = client.from('products').select('id').eq('slug', clean);
  if (excludeId) {
    query = query.neq('id', excludeId);
  }
  const { data } = await query.maybeSingle();
  if (!data) return clean;
  return `${clean}-${Math.random().toString(36).slice(2, 6)}`;
}

export async function createProduct(
  input: ProductInput,
  images: ProductImageDraft[] = []
): Promise<Product> {
  const client = requireSupabase();
  const slug = await ensureUniqueProductSlug(input.slug || input.name);
  const isAvailable = input.availability_status === 'available';

  const { data, error } = await client
    .from('products')
    .insert({
      name: input.name.trim(),
      slug,
      reference: input.reference?.trim() || generateProductReference(input.name),
      category_id: input.category_id || null,
      short_description: input.short_description.trim(),
      description: input.description.trim(),
      species_or_breed: input.species_or_breed?.trim() || null,
      price: input.price_on_request ? null : input.price,
      price_on_request: input.price_on_request,
      unit: input.unit.trim() || "À l'unité",
      stock_quantity: input.stock_quantity,
      min_quantity: Math.max(1, input.min_quantity || 1),
      availability_status: input.availability_status,
      is_available: isAvailable,
      is_published: input.is_published,
      is_featured: input.is_featured,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Impossible d'ajouter le produit : ${error.message}`);
  }

  const product = data as Product;

  if (images.length > 0) {
    const hasPrimary = images.some((img) => img.is_primary);
    const imageRows = images.map((img, idx) => ({
      product_id: product.id,
      image_url: img.image_url,
      storage_path: img.storage_path ?? null,
      alt_text: img.alt_text.trim() || product.name,
      display_order: idx,
      is_primary: hasPrimary ? img.is_primary : idx === 0,
    }));

    const { error: imgError } = await client.from('product_images').insert(imageRows);
    if (imgError) {
      throw new Error(`Produit créé mais erreur sur les images : ${imgError.message}`);
    }
  }

  return product;
}

export async function updateProduct(
  id: string,
  input: Partial<ProductInput>,
  images?: ProductImageDraft[]
): Promise<Product> {
  const client = requireSupabase();
  const payload: Record<string, unknown> = {};

  if (input.name !== undefined) payload.name = input.name.trim();
  if (input.slug !== undefined && input.slug.trim()) {
    payload.slug = await ensureUniqueProductSlug(input.slug, id);
  }
  if (input.reference !== undefined) payload.reference = input.reference?.trim() || null;
  if (input.category_id !== undefined) payload.category_id = input.category_id || null;
  if (input.short_description !== undefined)
    payload.short_description = input.short_description.trim();
  if (input.description !== undefined) payload.description = input.description.trim();
  if (input.species_or_breed !== undefined)
    payload.species_or_breed = input.species_or_breed?.trim() || null;
  if (input.price_on_request !== undefined) {
    payload.price_on_request = input.price_on_request;
    payload.price = input.price_on_request ? null : input.price ?? null;
  } else if (input.price !== undefined) {
    payload.price = input.price;
  }
  if (input.unit !== undefined) payload.unit = input.unit.trim() || "À l'unité";
  if (input.stock_quantity !== undefined) payload.stock_quantity = input.stock_quantity;
  if (input.min_quantity !== undefined) payload.min_quantity = Math.max(1, input.min_quantity);
  if (input.availability_status !== undefined) {
    payload.availability_status = input.availability_status;
    payload.is_available = input.availability_status === 'available';
  }
  if (input.is_published !== undefined) payload.is_published = input.is_published;
  if (input.is_featured !== undefined) payload.is_featured = input.is_featured;

  const { data, error } = await client
    .from('products')
    .update(payload)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(`Impossible de modifier le produit : ${error.message}`);
  }

  if (images !== undefined) {
    // Synchroniser les images existantes et nouvelles
    const { data: existingRows } = await client
      .from('product_images')
      .select('id, storage_path')
      .eq('product_id', id);

    const keepIds = new Set(images.filter((i) => i.id).map((i) => i.id as string));
    const toDelete = (existingRows ?? []).filter((row) => !keepIds.has(row.id));

    if (toDelete.length > 0) {
      await client
        .from('product_images')
        .delete()
        .in(
          'id',
          toDelete.map((r) => r.id)
        );
      for (const removed of toDelete) {
        await removeFarmImage(removed.storage_path);
      }
    }

    const hasPrimary = images.some((img) => img.is_primary);
    for (let idx = 0; idx < images.length; idx++) {
      const img = images[idx];
      const isPrimary = hasPrimary ? img.is_primary : idx === 0;
      if (img.id) {
        await client
          .from('product_images')
          .update({
            alt_text: img.alt_text.trim() || (data as Product).name,
            display_order: idx,
            is_primary: isPrimary,
          })
          .eq('id', img.id);
      } else {
        await client.from('product_images').insert({
          product_id: id,
          image_url: img.image_url,
          storage_path: img.storage_path ?? null,
          alt_text: img.alt_text.trim() || (data as Product).name,
          display_order: idx,
          is_primary: isPrimary,
        });
      }
    }
  }

  return data as Product;
}

export async function deleteProduct(product: Product): Promise<void> {
  const client = requireSupabase();
  const paths = (product.images ?? [])
    .map((img) => img.storage_path)
    .filter((p): p is string => Boolean(p));

  const { error } = await client.from('products').delete().eq('id', product.id);
  if (error) {
    throw new Error(`Impossible de supprimer le produit : ${error.message}`);
  }

  for (const path of paths) {
    await removeFarmImage(path);
  }
}

export async function duplicateProduct(source: Product): Promise<Product> {
  return createProduct(
    {
      name: `${source.name} (copie)`,
      slug: `${source.slug}-copie`,
      reference: generateProductReference(source.name),
      category_id: source.category_id,
      short_description: source.short_description,
      description: source.description,
      species_or_breed: source.species_or_breed,
      price: source.price,
      price_on_request: source.price_on_request,
      unit: source.unit,
      stock_quantity: source.stock_quantity,
      min_quantity: source.min_quantity,
      availability_status: source.availability_status,
      is_published: false,
      is_featured: false,
    },
    (source.images ?? []).map((img, idx) => ({
      image_url: img.image_url,
      storage_path: null, // Évite de supprimer l'image d'origine si la copie est supprimée
      alt_text: img.alt_text,
      display_order: idx,
      is_primary: img.is_primary,
    }))
  );
}

// -----------------------------------------------------------------------------
// DEMANDES DE COMMANDE (WHATSAPP + ENREGISTREMENT OPTIONNEL)
// -----------------------------------------------------------------------------
export interface CreateOrderRequestInput {
  customer_name: string;
  customer_phone: string;
  delivery_method: DeliveryMethod;
  delivery_address: string | null;
  payment_method: PaymentMethod;
  customer_comment: string | null;
  items: CartItem[];
  knownSubtotal: number;
  hasPriceOnRequest: boolean;
}

export async function saveOrderRequest(
  input: CreateOrderRequestInput
): Promise<{ saved: boolean; orderReference: string }> {
  const orderReference = generateOrderReference();

  if (!isSupabaseConfigured || !supabase) {
    return { saved: false, orderReference };
  }

  // Génère l'UUID côté client afin que le visiteur anonyme n'ait pas besoin de droit SELECT sur orders
  const orderId = crypto.randomUUID();

  const { error: orderError } = await supabase.from('orders').insert({
    id: orderId,
    order_reference: orderReference,
    customer_name: input.customer_name.trim(),
    customer_phone: input.customer_phone.trim(),
    delivery_method: input.delivery_method,
    delivery_address:
      input.delivery_method === 'delivery' ? (input.delivery_address ?? '').trim() || null : null,
    payment_method: input.payment_method,
    customer_comment: (input.customer_comment ?? '').trim() || null,
    subtotal: input.knownSubtotal > 0 ? input.knownSubtotal : null,
    estimated_total: input.hasPriceOnRequest
      ? null
      : input.knownSubtotal > 0
      ? input.knownSubtotal
      : null,
    has_price_to_confirm: input.hasPriceOnRequest,
    status: 'new_request',
  });

  if (orderError) {
    throw new Error("Impossible d'enregistrer la demande de commande sur le site.");
  }

  const itemRows = input.items.map((item) => {
    const priceToConfirm =
      item.price_on_request || item.price === null || item.price <= 0;
    return {
      order_id: orderId,
      product_id: isUuid(item.product_id) ? item.product_id : null,
      product_name_snapshot: item.name,
      unit_snapshot: item.unit,
      quantity: item.quantity,
      unit_price_snapshot: priceToConfirm ? null : item.price,
      price_to_confirm: priceToConfirm,
      line_total: priceToConfirm ? null : (item.price as number) * item.quantity,
    };
  });

  const { error: itemsError } = await supabase.from('order_items').insert(itemRows);
  if (itemsError) {
    throw new Error("Impossible d'enregistrer le détail des produits de la demande.");
  }

  return { saved: true, orderReference };
}

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

export async function fetchOrdersAdmin(): Promise<Order[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('orders')
    .select(
      `
      *,
      items:order_items(id, order_id, product_id, product_name_snapshot, unit_snapshot, quantity, unit_price_snapshot, price_to_confirm, line_total)
    `
    )
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Impossible de charger les demandes de commande : ${error.message}`);
  }

  return ((data ?? []) as Order[]).map((o) => ({ ...o, items: o.items ?? [] }));
}

export async function updateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('orders').update({ status }).eq('id', orderId);
  if (error) {
    throw new Error(`Impossible de mettre à jour le statut : ${error.message}`);
  }
}

export async function deleteOrder(orderId: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('orders').delete().eq('id', orderId);
  if (error) {
    throw new Error(`Impossible de supprimer la demande : ${error.message}`);
  }
}

// -----------------------------------------------------------------------------
// PROFILS ADMINISTRATEURS
// -----------------------------------------------------------------------------
export async function fetchAdminProfiles(): Promise<AdminProfile[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('admin_profiles')
    .select('*')
    .order('created_at', { ascending: true });

  if (error) {
    throw new Error(`Impossible de charger les comptes administrateurs : ${error.message}`);
  }
  return (data ?? []) as AdminProfile[];
}

export async function fetchDashboardStats() {
  const client = requireSupabase();
  const [productsRes, categoriesRes, ordersRes, recentOrdersRes] = await Promise.all([
    client.from('products').select('id, is_published, availability_status', { count: 'exact' }),
    client.from('categories').select('id', { count: 'exact', head: true }),
    client.from('orders').select('id, status', { count: 'exact' }),
    client
      .from('orders')
      .select('id, order_reference, customer_name, customer_phone, status, estimated_total, has_price_to_confirm, created_at')
      .order('created_at', { ascending: false })
      .limit(5),
  ]);

  const products = productsRes.data ?? [];
  const totalProducts = products.length;
  const publishedProducts = products.filter((p) => p.is_published).length;
  const unavailableProducts = products.filter(
    (p) => p.availability_status !== 'available'
  ).length;
  const totalCategories = categoriesRes.count ?? 0;
  const orders = ordersRes.data ?? [];
  const totalOrders = orders.length;
  const pendingOrders = orders.filter(
    (o) => o.status === 'new_request' || o.status === 'to_confirm'
  ).length;

  return {
    totalProducts,
    publishedProducts,
    unavailableProducts,
    totalCategories,
    totalOrders,
    pendingOrders,
    recentOrders: ((recentOrdersRes.data ?? []) as Order[]).map((o) => ({
      ...o,
      items: (o as Order).items ?? [],
    })),
  };
}
