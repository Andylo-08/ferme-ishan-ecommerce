import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { ArrowDown, ArrowUp, Star, Trash2, Upload, X } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { UNIT_SUGGESTIONS } from '../lib/constants';
import {
  createProduct,
  updateProduct,
  uploadFarmImage,
  type ProductImageDraft,
} from '../services/farmService';
import type { AvailabilityStatus, Category, Product } from '../types';
import { generateProductReference, slugify } from '../utils/format';

interface AdminProductFormModalProps {
  open: boolean;
  product: Product | null;
  categories: Category[];
  onClose: () => void;
  onSaved: () => void;
}

export function AdminProductFormModal({
  open,
  product,
  categories,
  onClose,
  onSaved,
}: AdminProductFormModalProps) {
  const [name, setName] = useState('');
  const [reference, setReference] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [speciesOrBreed, setSpeciesOrBreed] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [description, setDescription] = useState('');
  const [priceOnRequest, setPriceOnRequest] = useState(false);
  const [price, setPrice] = useState('');
  const [unit, setUnit] = useState("À l'unité");
  const [stockQuantity, setStockQuantity] = useState('');
  const [minQuantity, setMinQuantity] = useState('1');
  const [availabilityStatus, setAvailabilityStatus] =
    useState<AvailabilityStatus>('available');
  const [isPublished, setIsPublished] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [images, setImages] = useState<ProductImageDraft[]>([]);

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (product) {
      setName(product.name);
      setReference(product.reference ?? '');
      setCategoryId(product.category_id ?? '');
      setSpeciesOrBreed(product.species_or_breed ?? '');
      setShortDescription(product.short_description);
      setDescription(product.description);
      setPriceOnRequest(product.price_on_request);
      setPrice(product.price !== null ? String(product.price) : '');
      setUnit(product.unit || "À l'unité");
      setStockQuantity(
        product.stock_quantity !== null ? String(product.stock_quantity) : ''
      );
      setMinQuantity(String(product.min_quantity || 1));
      setAvailabilityStatus(product.availability_status);
      setIsPublished(product.is_published);
      setIsFeatured(product.is_featured);
      setImages(
        (product.images ?? []).map((img, idx) => ({
          id: img.id,
          image_url: img.image_url,
          storage_path: img.storage_path ?? null,
          alt_text: img.alt_text,
          display_order: idx,
          is_primary: img.is_primary,
        }))
      );
    } else {
      setName('');
      setReference('');
      setCategoryId(categories[0]?.id ?? '');
      setSpeciesOrBreed('');
      setShortDescription('');
      setDescription('');
      setPriceOnRequest(false);
      setPrice('');
      setUnit("À l'unité");
      setStockQuantity('');
      setMinQuantity('1');
      setAvailabilityStatus('available');
      setIsPublished(true);
      setIsFeatured(false);
      setImages([]);
    }
  }, [open, product, categories]);

  if (!open) return null;

  const handleImageFiles = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    setUploading(true);
    setError(null);
    try {
      const uploaded: ProductImageDraft[] = [];
      for (const file of files) {
        const res = await uploadFarmImage(file, 'products');
        uploaded.push({
          image_url: res.publicUrl,
          storage_path: res.storagePath,
          alt_text: name.trim() || file.name,
          display_order: images.length + uploaded.length,
          is_primary: images.length === 0 && uploaded.length === 0,
        });
      }
      setImages((prev) => [...prev, ...uploaded]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erreur lors du téléversement des photos."
      );
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const setPrimaryImage = (index: number) => {
    setImages((prev) =>
      prev.map((img, idx) => ({
        ...img,
        is_primary: idx === index,
      }))
    );
  };

  const moveImage = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    setImages((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      return copy.map((img, i) => ({ ...img, display_order: i }));
    });
  };

  const removeImageAt = (index: number) => {
    setImages((prev) => {
      const remaining = prev.filter((_, i) => i !== index);
      if (remaining.length > 0 && !remaining.some((i) => i.is_primary)) {
        remaining[0] = { ...remaining[0], is_primary: true };
      }
      return remaining.map((img, i) => ({ ...img, display_order: i }));
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (saving || uploading) return;
    setError(null);

    if (name.trim().length < 2) {
      setError('Veuillez saisir un nom de produit.');
      return;
    }

    const numericPrice = priceOnRequest ? null : Number(price);
    if (!priceOnRequest && (!numericPrice || Number.isNaN(numericPrice) || numericPrice <= 0)) {
      setError(
        'Indiquez un prix supérieur à 0 FCFA ou activez l’option « Prix sur demande ».'
      );
      return;
    }

    const numericStock =
      stockQuantity.trim() === '' ? null : Math.max(0, Math.floor(Number(stockQuantity)));
    const numericMin = Math.max(1, Math.floor(Number(minQuantity) || 1));

    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        slug: product ? product.slug : slugify(name),
        reference: reference.trim() || generateProductReference(name),
        category_id: categoryId || null,
        species_or_breed: speciesOrBreed.trim() || null,
        short_description: shortDescription.trim(),
        description: description.trim(),
        price: numericPrice,
        price_on_request: priceOnRequest,
        unit: unit.trim() || "À l'unité",
        stock_quantity: Number.isNaN(numericStock as number) ? null : numericStock,
        min_quantity: numericMin,
        availability_status: availabilityStatus,
        is_published: isPublished,
        is_featured: isFeatured,
      };

      if (product) {
        await updateProduct(product.id, payload, images);
      } else {
        await createProduct(payload, images);
      }

      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Enregistrement impossible.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 bg-black/55"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-form-title"
    >
      <div className="bg-white rounded-lg border border-[#E1E5E0] w-full max-w-3xl max-h-[94vh] flex flex-col shadow-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E1E5E0] flex items-center justify-between gap-4 shrink-0">
          <h2 id="product-form-title" className="text-lg font-semibold text-[#163827]">
            {product ? 'Modifier le produit' : 'Ajouter un produit'}
          </h2>
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            aria-label="Fermer"
            className="p-2 text-[#525E56] hover:text-[#18201B]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto p-5 sm:p-6 space-y-6">
          {error && (
            <div
              role="alert"
              className="bg-[#FDF3F2] border border-[#F0C7C2] text-[#7A271A] rounded-md p-3.5 text-sm"
            >
              {error}
            </div>
          )}

          {/* Informations principales */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="prod-name" className="block text-sm font-medium text-[#18201B] mb-1.5">
                Nom du produit <span className="text-[#912018]">*</span>
              </label>
              <input
                id="prod-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex. Poule pondeuse, Chèvre du Sahel, Poisson tilapia vivant..."
                className="w-full h-11 px-3.5 rounded-md border border-[#E1E5E0] text-sm focus:outline-none focus:border-[#163827]"
              />
            </div>

            <div>
              <label htmlFor="prod-category" className="block text-sm font-medium text-[#18201B] mb-1.5">
                Catégorie
              </label>
              <select
                id="prod-category"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full h-11 px-3 rounded-md border border-[#E1E5E0] text-sm bg-white focus:outline-none focus:border-[#163827]"
              >
                <option value="">Sans catégorie</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="prod-species" className="block text-sm font-medium text-[#18201B] mb-1.5">
                Espèce ou race
              </label>
              <input
                id="prod-species"
                type="text"
                value={speciesOrBreed}
                onChange={(e) => setSpeciesOrBreed(e.target.value)}
                placeholder="Facultatif"
                className="w-full h-11 px-3.5 rounded-md border border-[#E1E5E0] text-sm focus:outline-none focus:border-[#163827]"
              />
            </div>

            <div>
              <label htmlFor="prod-ref" className="block text-sm font-medium text-[#18201B] mb-1.5">
                Référence interne
              </label>
              <input
                id="prod-ref"
                type="text"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="Générée automatiquement si vide"
                className="w-full h-11 px-3.5 rounded-md border border-[#E1E5E0] text-sm focus:outline-none focus:border-[#163827]"
              />
            </div>

            <div>
              <label htmlFor="prod-unit" className="block text-sm font-medium text-[#18201B] mb-1.5">
                Unité de vente
              </label>
              <input
                id="prod-unit"
                list="unit-suggestions"
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="À l'unité, Par lot..."
                className="w-full h-11 px-3.5 rounded-md border border-[#E1E5E0] text-sm focus:outline-none focus:border-[#163827]"
              />
              <datalist id="unit-suggestions">
                {UNIT_SUGGESTIONS.map((u) => (
                  <option key={u} value={u} />
                ))}
              </datalist>
            </div>
          </div>

          {/* Prix et stock */}
          <div className="border-t border-[#E1E5E0] pt-5 space-y-4">
            <label className="inline-flex items-center gap-2.5 text-sm font-medium text-[#18201B] cursor-pointer">
              <input
                type="checkbox"
                checked={priceOnRequest}
                onChange={(e) => setPriceOnRequest(e.target.checked)}
                className="w-4 h-4 accent-[#163827]"
              />
              Afficher « Prix sur demande » (ne pas afficher de prix fixe)
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="prod-price" className="block text-sm font-medium text-[#18201B] mb-1.5">
                  Prix (FCFA)
                </label>
                <input
                  id="prod-price"
                  type="number"
                  min={1}
                  step="1"
                  disabled={priceOnRequest}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder={priceOnRequest ? 'Sur demande' : 'Ex. 3500'}
                  className="w-full h-11 px-3.5 rounded-md border border-[#E1E5E0] text-sm tabular-nums disabled:bg-[#F6F7F5] focus:outline-none focus:border-[#163827]"
                />
              </div>

              <div>
                <label htmlFor="prod-stock" className="block text-sm font-medium text-[#18201B] mb-1.5">
                  Stock disponible
                </label>
                <input
                  id="prod-stock"
                  type="number"
                  min={0}
                  step="1"
                  value={stockQuantity}
                  onChange={(e) => setStockQuantity(e.target.value)}
                  placeholder="Facultatif"
                  className="w-full h-11 px-3.5 rounded-md border border-[#E1E5E0] text-sm tabular-nums focus:outline-none focus:border-[#163827]"
                />
              </div>

              <div>
                <label htmlFor="prod-min" className="block text-sm font-medium text-[#18201B] mb-1.5">
                  Quantité min.
                </label>
                <input
                  id="prod-min"
                  type="number"
                  min={1}
                  step="1"
                  value={minQuantity}
                  onChange={(e) => setMinQuantity(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-md border border-[#E1E5E0] text-sm tabular-nums focus:outline-none focus:border-[#163827]"
                />
              </div>
            </div>
          </div>

          {/* Descriptions */}
          <div className="space-y-4 border-t border-[#E1E5E0] pt-5">
            <div>
              <label htmlFor="prod-short" className="block text-sm font-medium text-[#18201B] mb-1.5">
                Description courte
              </label>
              <input
                id="prod-short"
                type="text"
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                placeholder="Résumé visible sur la carte produit"
                className="w-full h-11 px-3.5 rounded-md border border-[#E1E5E0] text-sm focus:outline-none focus:border-[#163827]"
              />
            </div>

            <div>
              <label htmlFor="prod-desc" className="block text-sm font-medium text-[#18201B] mb-1.5">
                Description détaillée
              </label>
              <textarea
                id="prod-desc"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Précisions utiles sur l'animal ou le produit (sans informations non vérifiées)..."
                className="w-full p-3.5 rounded-md border border-[#E1E5E0] text-sm focus:outline-none focus:border-[#163827]"
              />
            </div>
          </div>

          {/* Photos multiples (Supabase Storage) */}
          <div className="space-y-3 border-t border-[#E1E5E0] pt-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-[#18201B]">Photos du produit</h3>
                <p className="text-xs text-[#525E56]">
                  JPEG, PNG, WebP ou AVIF · 5 Mo max par photo. Choisissez la photo principale et l’ordre.
                </p>
              </div>
              <label className="cursor-pointer inline-flex items-center gap-2 h-10 px-4 rounded-md border border-[#163827]/35 text-xs font-medium text-[#163827] hover:bg-[#F3F7F4] transition-colors">
                <Upload className="w-4 h-4" />
                {uploading ? 'Envoi...' : 'Ajouter des photos'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  multiple
                  disabled={uploading}
                  onChange={handleImageFiles}
                  className="sr-only"
                />
              </label>
            </div>

            {images.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
                {images.map((img, idx) => (
                  <div
                    key={`${img.image_url}-${idx}`}
                    className={`border rounded-md overflow-hidden bg-[#F6F7F5] ${
                      img.is_primary ? 'border-[#B5944E] ring-1 ring-[#B5944E]' : 'border-[#E1E5E0]'
                    }`}
                  >
                    <div className="aspect-[4/3]">
                      <SafeImage
                        src={img.image_url}
                        alt={img.alt_text || 'Photo produit'}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-2 flex items-center justify-between gap-1 bg-white border-t border-[#E1E5E0]">
                      <button
                        type="button"
                        onClick={() => setPrimaryImage(idx)}
                        title="Définir comme photo principale"
                        className={`p-1.5 rounded ${
                          img.is_primary
                            ? 'text-[#7F6428] bg-[#FAF7F0]'
                            : 'text-[#525E56] hover:text-[#163827]'
                        }`}
                      >
                        <Star
                          className="w-3.5 h-3.5"
                          fill={img.is_primary ? 'currentColor' : 'none'}
                        />
                      </button>
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveImage(idx, -1)}
                          aria-label="Monter la photo"
                          className="p-1.5 text-[#525E56] hover:text-[#163827] disabled:opacity-30"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === images.length - 1}
                          onClick={() => moveImage(idx, 1)}
                          aria-label="Descendre la photo"
                          className="p-1.5 text-[#525E56] hover:text-[#163827] disabled:opacity-30"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeImageAt(idx)}
                          aria-label="Supprimer la photo"
                          className="p-1.5 text-[#525E56] hover:text-[#912018]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Statuts */}
          <div className="border-t border-[#E1E5E0] pt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="prod-status" className="block text-sm font-medium text-[#18201B] mb-1.5">
                Disponibilité
              </label>
              <select
                id="prod-status"
                value={availabilityStatus}
                onChange={(e) => setAvailabilityStatus(e.target.value as AvailabilityStatus)}
                className="w-full h-11 px-3 rounded-md border border-[#E1E5E0] text-sm bg-white focus:outline-none focus:border-[#163827]"
              >
                <option value="available">Disponible</option>
                <option value="unavailable">Indisponible</option>
                <option value="out_of_stock">Épuisé</option>
              </select>
            </div>

            <div className="flex flex-col justify-center gap-2.5 pt-2 sm:pt-5">
              <label className="inline-flex items-center gap-2.5 text-sm text-[#18201B] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="w-4 h-4 accent-[#163827]"
                />
                Publié sur la boutique
              </label>
              <label className="inline-flex items-center gap-2.5 text-sm text-[#18201B] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="w-4 h-4 accent-[#163827]"
                />
                Mettre en avant sur l’accueil
              </label>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E1E5E0] flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className="h-11 px-5 rounded-md border border-[#E1E5E0] text-sm font-medium text-[#18201B] hover:bg-[#F6F7F5]"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="h-11 px-6 rounded-md bg-[#163827] text-white text-sm font-semibold hover:bg-[#1E4A34] disabled:opacity-60"
            >
              {saving ? 'Enregistrement...' : product ? 'Enregistrer les modifications' : 'Créer le produit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
