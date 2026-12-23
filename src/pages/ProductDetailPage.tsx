import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MessageCircle, Minus, Plus, ShoppingBag } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { useCart } from '../context/CartContext';
import { useFarm } from '../context/FarmContext';
import { useToast } from '../context/ToastContext';
import { AVAILABILITY_STATUS_LABELS } from '../lib/constants';
import { fetchPublishedProductBySlug } from '../services/farmService';
import type { Product } from '../types';
import { buildProductInquiryMessage, buildWhatsAppUrl, formatPrice } from '../utils/format';
import { useSeo } from '../utils/seo';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { settings } = useFarm();
  const { addItem } = useCart();
  const { showToast } = useToast();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useSeo({
    title: product ? `${product.name} — ${settings.farm_name}` : `Produit — ${settings.farm_name}`,
    description:
      product?.short_description ||
      'Fiche produit détaillée sur la boutique officielle de FERME ISHAN à Niamey.',
    path: slug ? `/produit/${slug}` : '/boutique',
  });

  useEffect(() => {
    if (!slug) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    setError(null);
    fetchPublishedProductBySlug(slug)
      .then((found) => {
        if (!active) return;
        setProduct(found);
        setActiveImageIndex(0);
        setQuantity(found?.min_quantity || 1);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Erreur de chargement du produit.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 animate-pulse">
        <div className="h-4 w-32 bg-[#E1E5E0] mb-8" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 aspect-[4/3] bg-[#E1E5E0]/70 rounded-lg" />
          <div className="lg:col-span-5 space-y-4">
            <div className="h-4 w-28 bg-[#E1E5E0]" />
            <div className="h-10 w-3/4 bg-[#E1E5E0]" />
            <div className="h-6 w-40 bg-[#E1E5E0]" />
            <div className="h-24 w-full bg-[#E1E5E0]" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-20 text-center">
        <h1 className="font-display text-3xl font-semibold text-[#163827]">
          Produit introuvable
        </h1>
        <p className="mt-3 text-sm text-[#525E56]">
          {error || "Ce produit n'est plus publié ou l'adresse demandée est incorrecte."}
        </p>
        <Link
          to="/boutique"
          className="mt-6 inline-flex items-center justify-center gap-2 h-11 px-6 rounded-md bg-[#163827] text-white text-sm font-medium hover:bg-[#1E4A34] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour à la boutique
        </Link>
      </div>
    );
  }

  const images = product.images ?? [];
  const activeImage = images[activeImageIndex] ?? images[0] ?? null;
  const isAvailable = product.availability_status === 'available' && product.is_available;
  const priceLabel = formatPrice(product.price, product.price_on_request);
  const statusLabel = AVAILABILITY_STATUS_LABELS[product.availability_status];
  const minQty = Math.max(1, product.min_quantity || 1);
  const maxQty =
    product.stock_quantity !== null && product.stock_quantity > 0
      ? product.stock_quantity
      : undefined;

  const inquiryUrl = buildWhatsAppUrl(
    settings.whatsapp_primary,
    buildProductInquiryMessage(
      product.name,
      product.unit,
      product.price,
      product.price_on_request
    )
  );

  const handleAddToCart = () => {
    if (!isAvailable) return;
    addItem(product, quantity);
    showToast(`${quantity} × ${product.name} ajouté au panier.`, 'success');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 pb-28 lg:pb-16">
      <Link
        to="/boutique"
        className="inline-flex items-center gap-2 text-sm font-medium text-[#525E56] hover:text-[#163827] transition-colors mb-8"
      >
        <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
        Retour à la boutique
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Galerie photos */}
        <div className="lg:col-span-7 space-y-3">
          <div className="aspect-[4/3] bg-[#F6F7F5] border border-[#E1E5E0] rounded-lg overflow-hidden">
            <SafeImage
              src={activeImage?.image_url}
              alt={activeImage?.alt_text || product.name}
              fallbackLabel={product.name}
              loading="eager"
              className="w-full h-full object-cover"
            />
          </div>

          {images.length > 1 && (
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5">
              {images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActiveImageIndex(idx)}
                  aria-label={`Voir la photo ${idx + 1}`}
                  className={`aspect-[4/3] rounded-md overflow-hidden border transition-colors ${
                    idx === activeImageIndex
                      ? 'border-[#163827] ring-1 ring-[#163827]'
                      : 'border-[#E1E5E0] hover:border-[#2E6A48]'
                  }`}
                >
                  <SafeImage
                    src={img.image_url}
                    alt={img.alt_text || `${product.name} photo ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Module d'achat contigu */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#525E56]">
              {product.category && (
                <Link
                  to={`/boutique?categorie=${encodeURIComponent(product.category.slug)}`}
                  className="hover:text-[#163827]"
                >
                  {product.category.name}
                </Link>
              )}
              {product.reference && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">Réf. {product.reference}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span
                className={
                  isAvailable ? 'text-[#2E6A48] font-medium' : 'text-[#8B3A2B] font-medium'
                }
              >
                {statusLabel}
              </span>
            </div>

            <h1 className="font-display mt-2 text-3xl sm:text-4xl font-semibold text-[#163827] leading-tight">
              {product.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span
                className={`tabular-nums text-2xl font-semibold ${
                  product.price_on_request || !product.price
                    ? 'text-[#7F6428]'
                    : 'text-[#18201B]'
                }`}
              >
                {priceLabel}
              </span>
              <span className="text-sm text-[#525E56]">· {product.unit}</span>
            </div>

            {product.short_description && (
              <p className="mt-4 text-sm sm:text-base text-[#525E56] leading-relaxed">
                {product.short_description}
              </p>
            )}
          </div>

          {/* Caractéristiques */}
          <dl className="border-t border-b border-[#E1E5E0] divide-y divide-[#E1E5E0]/70 text-sm">
            {product.species_or_breed && (
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-[#525E56]">Espèce ou race</dt>
                <dd className="font-medium text-[#18201B] text-right">{product.species_or_breed}</dd>
              </div>
            )}
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-[#525E56]">Unité de vente</dt>
              <dd className="font-medium text-[#18201B]">{product.unit}</dd>
            </div>
            {product.stock_quantity !== null && (
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-[#525E56]">Stock indiqué</dt>
                <dd className="font-medium text-[#18201B] tabular-nums">
                  {product.stock_quantity}
                </dd>
              </div>
            )}
            {minQty > 1 && (
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-[#525E56]">Quantité minimale</dt>
                <dd className="font-medium text-[#18201B] tabular-nums">{minQty}</dd>
              </div>
            )}
          </dl>

          {/* Quantité et actions */}
          <div className="space-y-3">
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-[#18201B]">Quantité</span>
              <div className="inline-flex items-center border border-[#E1E5E0] rounded-md bg-white">
                <button
                  type="button"
                  disabled={!isAvailable || quantity <= minQty}
                  onClick={() => setQuantity((q) => Math.max(minQty, q - 1))}
                  aria-label="Diminuer la quantité"
                  className="w-10 h-10 inline-flex items-center justify-center text-[#18201B] hover:bg-[#F6F7F5] disabled:opacity-40"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center text-sm font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  disabled={!isAvailable || (maxQty !== undefined && quantity >= maxQty)}
                  onClick={() =>
                    setQuantity((q) => (maxQty !== undefined ? Math.min(maxQty, q + 1) : q + 1))
                  }
                  aria-label="Augmenter la quantité"
                  className="w-10 h-10 inline-flex items-center justify-center text-[#18201B] hover:bg-[#F6F7F5] disabled:opacity-40"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <button
              type="button"
              disabled={!isAvailable}
              onClick={handleAddToCart}
              className="w-full h-12 rounded-md bg-[#163827] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#1E4A34] disabled:bg-[#E1E5E0] disabled:text-[#525E56] disabled:cursor-not-allowed transition-colors"
            >
              <ShoppingBag className="w-4 h-4" strokeWidth={1.75} />
              {isAvailable ? 'Ajouter au panier' : statusLabel}
            </button>

            <a
              href={inquiryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full h-12 rounded-md border border-[#163827]/30 text-[#163827] text-sm font-medium inline-flex items-center justify-center gap-2 hover:border-[#163827] hover:bg-[#F6F7F5] transition-colors"
            >
              <MessageCircle className="w-4 h-4" strokeWidth={1.75} />
              Poser une question sur WhatsApp
            </a>
          </div>

          <p className="text-xs text-[#525E56] leading-relaxed">
            Paiements acceptés : {settings.payment_methods.join(' · ')}. Livraison à domicile (frais à confirmer) ou retrait auprès de la ferme, quartier Koubia, Niamey.
          </p>
        </div>
      </div>

      {/* Description détaillée */}
      {product.description && (
        <div className="mt-14 pt-10 border-t border-[#E1E5E0] max-w-3xl">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#163827]">
            Description détaillée
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[#525E56] leading-relaxed whitespace-pre-line">
            {product.description}
          </p>
        </div>
      )}

      {/* Barre d'achat mobile fixe discrète (respecte le plafond 15% mobile) */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-[#E1E5E0] px-4 py-3 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[#163827] tabular-nums truncate">
            {priceLabel}
          </p>
          <p className="text-xs text-[#525E56] truncate">{product.unit}</p>
        </div>
        <button
          type="button"
          disabled={!isAvailable}
          onClick={handleAddToCart}
          className="h-11 px-5 rounded-md bg-[#163827] text-white text-sm font-semibold shrink-0 disabled:bg-[#E1E5E0] disabled:text-[#525E56]"
        >
          {isAvailable ? 'Ajouter au panier' : statusLabel}
        </button>
      </div>
    </div>
  );
}
