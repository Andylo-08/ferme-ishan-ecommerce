import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus, Trash2 } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { useCart } from '../context/CartContext';
import { useFarm } from '../context/FarmContext';
import { formatPrice } from '../utils/format';
import { useSeo } from '../utils/seo';

export function CartPage() {
  const { settings } = useFarm();
  const { items, totals, updateQuantity, removeItem, clearCart } = useCart();

  useSeo({
    title: `Mon panier — ${settings.farm_name}`,
    description: 'Vérifiez votre sélection avant de préparer votre demande de commande sur WhatsApp.',
    path: '/panier',
    noIndex: true,
  });

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-20 sm:py-24 text-center">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#163827]">
          Votre panier est vide
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#525E56] leading-relaxed">
          Parcourez la boutique pour ajouter des produits et préparer votre commande à transmettre sur WhatsApp.
        </p>
        <Link
          to="/boutique"
          className="mt-7 inline-flex items-center justify-center gap-2 h-11 px-6 rounded-md bg-[#163827] text-white text-sm font-medium hover:bg-[#1E4A34] transition-colors"
        >
          Découvrir la boutique
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
        <div>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#163827]">
            Mon panier
          </h1>
          <p className="mt-2 text-sm text-[#525E56] tabular-nums">
            {totals.totalItemsCount} article{totals.totalItemsCount > 1 ? 's' : ''} sélectionné
            {totals.totalItemsCount > 1 ? 's' : ''}
          </p>
        </div>
        <button
          type="button"
          onClick={clearCart}
          className="text-sm font-medium text-[#8B3A2B] hover:underline self-start sm:self-auto"
        >
          Vider le panier
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Liste des articles */}
        <div className="lg:col-span-8 divide-y divide-[#E1E5E0] border-t border-b border-[#E1E5E0]">
          {items.map((item) => {
            const isPriceUnknown =
              item.price_on_request || item.price === null || item.price <= 0;
            const minQty = Math.max(1, item.min_quantity || 1);
            const maxQty =
              item.stock_quantity !== null && item.stock_quantity > 0
                ? item.stock_quantity
                : undefined;

            return (
              <div key={item.product_id} className="py-5 flex gap-4 sm:gap-5">
                <Link
                  to={`/produit/${item.slug}`}
                  className="w-24 h-20 sm:w-28 sm:h-24 shrink-0 rounded-md overflow-hidden bg-[#F6F7F5] border border-[#E1E5E0]"
                >
                  <SafeImage
                    src={item.image_url}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </Link>

                <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs text-[#525E56]">
                        {item.category_name} · {item.unit}
                      </p>
                      <Link
                        to={`/produit/${item.slug}`}
                        className="block text-base font-semibold text-[#18201B] hover:text-[#163827] truncate"
                      >
                        {item.name}
                      </Link>
                      <p
                        className={`mt-0.5 text-sm tabular-nums ${
                          isPriceUnknown ? 'text-[#7F6428] font-medium' : 'text-[#525E56]'
                        }`}
                      >
                        {formatPrice(item.price, item.price_on_request)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.product_id)}
                      aria-label={`Supprimer ${item.name}`}
                      className="p-2 text-[#525E56] hover:text-[#8B3A2B] transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="inline-flex items-center border border-[#E1E5E0] rounded-md bg-white">
                      <button
                        type="button"
                        disabled={item.quantity <= minQty}
                        onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                        aria-label={`Diminuer la quantité de ${item.name}`}
                        className="w-9 h-9 inline-flex items-center justify-center text-[#18201B] hover:bg-[#F6F7F5] disabled:opacity-40"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-10 text-center text-sm font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={maxQty !== undefined && item.quantity >= maxQty}
                        onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                        aria-label={`Augmenter la quantité de ${item.name}`}
                        className="w-9 h-9 inline-flex items-center justify-center text-[#18201B] hover:bg-[#F6F7F5] disabled:opacity-40"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <p className="text-sm font-semibold tabular-nums text-[#18201B]">
                      {isPriceUnknown
                        ? 'À confirmer'
                        : formatPrice((item.price as number) * item.quantity)}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Récapitulatif */}
        <aside className="lg:col-span-4 bg-[#F6F7F5] border border-[#E1E5E0] rounded-lg p-6 space-y-5 lg:sticky lg:top-24">
          <h2 className="text-lg font-semibold text-[#163827]">Récapitulatif</h2>

          <dl className="space-y-3 text-sm">
            {totals.pricedItemsCount > 0 && (
              <div className="flex justify-between gap-4">
                <dt className="text-[#525E56]">Sous-total (prix connus)</dt>
                <dd className="font-semibold text-[#18201B] tabular-nums">
                  {formatPrice(totals.knownSubtotal)}
                </dd>
              </div>
            )}

            {totals.hasPriceOnRequest && (
              <div className="flex justify-between gap-4">
                <dt className="text-[#525E56]">Articles à confirmer</dt>
                <dd className="font-medium text-[#7F6428] tabular-nums">
                  {totals.priceOnRequestItemsCount} produit
                  {totals.priceOnRequestItemsCount > 1 ? 's' : ''}
                </dd>
              </div>
            )}

            <div className="pt-3 border-t border-[#E1E5E0] flex justify-between gap-4">
              <dt className="font-semibold text-[#18201B]">Montant final</dt>
              <dd className="font-semibold text-[#163827] tabular-nums text-right">
                {totals.hasPriceOnRequest
                  ? 'À confirmer par la ferme'
                  : formatPrice(totals.knownSubtotal)}
              </dd>
            </div>
          </dl>

          {totals.hasPriceOnRequest && (
            <p className="text-xs text-[#7F6428] bg-[#FAF7F0] border border-[#E6DAC0] rounded-md p-3 leading-relaxed">
              Votre panier contient des produits affichés « Prix sur demande ». Le montant total
              définitif ne peut pas encore être calculé automatiquement : il sera confirmé par{' '}
              {settings.farm_name}.
            </p>
          )}

          <p className="text-xs text-[#525E56] leading-relaxed">
            Les frais éventuels de livraison ne sont pas inclus et seront confirmés directement avec la ferme.
          </p>

          <Link
            to="/commande"
            className="w-full h-12 rounded-md bg-[#163827] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#1E4A34] transition-colors"
          >
            Préparer ma commande
            <ArrowRight className="w-4 h-4" />
          </Link>

          <Link
            to="/boutique"
            className="block text-center text-sm font-medium text-[#525E56] hover:text-[#163827] transition-colors"
          >
            Continuer mes achats
          </Link>
        </aside>
      </div>
    </div>
  );
}
