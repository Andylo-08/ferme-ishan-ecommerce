import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import { AVAILABILITY_STATUS_LABELS } from '../lib/constants';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { getPrimaryProductImage } from '../services/farmService';
import type { Product } from '../types';
import { formatPrice } from '../utils/format';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();
  const { showToast } = useToast();

  const primaryImage = getPrimaryProductImage(product);
  const isAvailable = product.availability_status === 'available' && product.is_available;
  const priceLabel = formatPrice(product.price, product.price_on_request);
  const statusLabel = AVAILABILITY_STATUS_LABELS[product.availability_status];

  const handleAdd = () => {
    if (!isAvailable) return;
    addItem(product, product.min_quantity || 1);
    showToast(`${product.name} a été ajouté au panier.`, 'success');
  };

  return (
    <article className="group flex flex-col bg-white border border-[#E1E5E0] rounded-lg overflow-hidden hover:border-[#2E6A48]/40 transition-colors">
      <Link to={`/produit/${product.slug}`} className="block aspect-[4/3] overflow-hidden bg-[#F6F7F5]">
        <SafeImage
          src={primaryImage?.image_url}
          alt={primaryImage?.alt_text || product.name}
          fallbackLabel={product.name}
          className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </Link>

      <div className="p-5 flex-1 flex flex-col gap-3">
        {/* Métadonnées propres sans badges pill */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#525E56]">
          <span>{product.category?.name ?? 'Catalogue'}</span>
          <span aria-hidden="true">·</span>
          <span
            className={
              isAvailable ? 'text-[#2E6A48] font-medium' : 'text-[#8B3A2B] font-medium'
            }
          >
            {statusLabel}
          </span>
        </div>

        <Link to={`/produit/${product.slug}`} className="block">
          <h3 className="text-base sm:text-lg font-semibold text-[#18201B] group-hover:text-[#163827] transition-colors line-clamp-2">
            {product.name}
          </h3>
        </Link>

        {product.short_description && (
          <p className="text-sm text-[#525E56] line-clamp-2 leading-relaxed">
            {product.short_description}
          </p>
        )}

        <div className="mt-auto pt-3 border-t border-[#E1E5E0]/70 space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <span
              className={`tabular-nums text-[15px] font-semibold ${
                product.price_on_request || !product.price
                  ? 'text-[#7F6428]'
                  : 'text-[#163827]'
              }`}
            >
              {priceLabel}
            </span>
            <span className="text-xs text-[#525E56] whitespace-nowrap shrink-0">
              {product.unit}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <Link
              to={`/produit/${product.slug}`}
              className="inline-flex items-center justify-center h-10 px-3 rounded-md border border-[#E1E5E0] text-xs sm:text-sm font-medium text-[#18201B] hover:border-[#163827] hover:text-[#163827] transition-colors whitespace-nowrap"
            >
              Voir le produit
            </Link>
            <button
              type="button"
              disabled={!isAvailable}
              onClick={handleAdd}
              className="inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-md bg-[#163827] text-white text-xs sm:text-sm font-medium hover:bg-[#1E4A34] disabled:bg-[#E1E5E0] disabled:text-[#525E56] disabled:cursor-not-allowed transition-colors whitespace-nowrap"
            >
              <ShoppingBag className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
              <span>Ajouter</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
