export type AvailabilityStatus = 'available' | 'unavailable' | 'out_of_stock';

export type DeliveryMethod = 'delivery' | 'pickup';

export type PaymentMethod = 'NITA' | 'AMANA' | 'Espèces';

export type OrderStatus =
  | 'new_request'
  | 'to_confirm'
  | 'confirmed_manually'
  | 'preparing'
  | 'completed'
  | 'cancelled';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image_url: string | null;
  storage_path?: string | null;
  display_order: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ProductImage {
  id: string;
  product_id: string;
  image_url: string;
  storage_path?: string | null;
  alt_text: string;
  display_order: number;
  is_primary: boolean;
  created_at?: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  reference: string | null;
  category_id: string | null;
  short_description: string;
  description: string;
  species_or_breed: string | null;
  price: number | null;
  price_on_request: boolean;
  unit: string;
  stock_quantity: number | null;
  min_quantity: number;
  availability_status: AvailabilityStatus;
  is_available: boolean;
  is_published: boolean;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
  category?: Category | null;
  images?: ProductImage[];
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name_snapshot: string;
  unit_snapshot: string;
  quantity: number;
  unit_price_snapshot: number | null;
  price_to_confirm: boolean;
  line_total: number | null;
  created_at?: string;
}

export interface Order {
  id: string;
  order_reference: string;
  customer_name: string;
  customer_phone: string;
  delivery_method: DeliveryMethod;
  delivery_address: string | null;
  payment_method: PaymentMethod;
  customer_comment: string | null;
  subtotal: number | null;
  estimated_total: number | null;
  has_price_to_confirm: boolean;
  status: OrderStatus;
  created_at: string;
  updated_at: string;
  items?: OrderItem[];
}

export interface SocialLinks {
  facebook?: string;
  instagram?: string;
  tiktok?: string;
  [key: string]: string | undefined;
}

export interface FarmSettings {
  id: number;
  farm_name: string;
  logo_url: string | null;
  logo_storage_path?: string | null;
  description: string;
  address: string;
  phone_primary: string;
  phone_secondary: string;
  whatsapp_primary: string;
  whatsapp_secondary: string;
  email: string | null;
  hero_title: string;
  hero_description: string;
  hero_image_url: string | null;
  hero_image_storage_path?: string | null;
  about_text: string;
  delivery_information: string;
  pickup_information: string;
  payment_methods: string[];
  social_links: SocialLinks;
  show_unavailable_in_shop: boolean;
  updated_at?: string;
}

export interface AdminProfile {
  id: string;
  email: string;
  full_name: string;
  role: 'owner' | 'admin' | 'editor';
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface CartItem {
  product_id: string;
  name: string;
  slug: string;
  category_name: string;
  image_url: string | null;
  price: number | null;
  price_on_request: boolean;
  unit: string;
  min_quantity: number;
  quantity: number;
  stock_quantity: number | null;
}

export interface CartTotals {
  knownSubtotal: number;
  hasPriceOnRequest: boolean;
  pricedItemsCount: number;
  priceOnRequestItemsCount: number;
  totalItemsCount: number;
}
