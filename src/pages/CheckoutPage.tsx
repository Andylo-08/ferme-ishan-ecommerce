import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ExternalLink, MessageCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useFarm } from '../context/FarmContext';
import { useToast } from '../context/ToastContext';
import { PAYMENT_METHODS_LIST } from '../lib/constants';
import { saveOrderRequest } from '../services/farmService';
import type { DeliveryMethod, PaymentMethod } from '../types';
import { buildWhatsAppOrderMessage, buildWhatsAppUrl, formatPrice } from '../utils/format';
import { useSeo } from '../utils/seo';

interface PreparedOrderState {
  whatsappUrl: string;
  orderReference: string;
  savedToDb: boolean;
  messagePreview: string;
}

export function CheckoutPage() {
  const { settings } = useFarm();
  const { items, totals, clearCart } = useCart();
  const { showToast } = useToast();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('pickup');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Espèces');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [prepared, setPrepared] = useState<PreparedOrderState | null>(null);

  useSeo({
    title: `Commander sur WhatsApp — ${settings.farm_name}`,
    description:
      'Préparez votre demande de commande FERME ISHAN et transmettez-la directement sur WhatsApp.',
    path: '/commande',
    noIndex: true,
  });

  if (items.length === 0 && !prepared) {
    return (
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-20 text-center">
        <h1 className="font-display text-3xl font-semibold text-[#163827]">
          Aucun article à commander
        </h1>
        <p className="mt-3 text-sm text-[#525E56]">
          Ajoutez d’abord des produits à votre panier avant de préparer une commande WhatsApp.
        </p>
        <Link
          to="/boutique"
          className="mt-6 inline-flex items-center justify-center h-11 px-6 rounded-md bg-[#163827] text-white text-sm font-medium hover:bg-[#1E4A34]"
        >
          Aller à la boutique
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setFormError(null);

    if (customerName.trim().length < 2) {
      setFormError('Veuillez renseigner votre nom complet.');
      return;
    }
    if (customerPhone.replace(/\D/g, '').length < 6) {
      setFormError('Veuillez saisir un numéro de téléphone valide.');
      return;
    }
    if (deliveryMethod === 'delivery' && deliveryAddress.trim().length < 4) {
      setFormError('Veuillez préciser votre adresse ou des indications pour la livraison.');
      return;
    }

    setSubmitting(true);
    try {
      let orderReference = '';
      let savedToDb = false;

      try {
        const result = await saveOrderRequest({
          customer_name: customerName,
          customer_phone: customerPhone,
          delivery_method: deliveryMethod,
          delivery_address: deliveryMethod === 'delivery' ? deliveryAddress : null,
          payment_method: paymentMethod,
          customer_comment: comment,
          items,
          knownSubtotal: totals.knownSubtotal,
          hasPriceOnRequest: totals.hasPriceOnRequest,
        });
        orderReference = result.orderReference;
        savedToDb = result.saved;
      } catch {
        // Ne bloque pas la commande WhatsApp si la sauvegarde DB rencontre un souci réseau
        savedToDb = false;
      }

      const message = buildWhatsAppOrderMessage({
        orderReference: orderReference || undefined,
        customerName,
        customerPhone,
        items,
        deliveryMethod,
        deliveryAddress,
        paymentMethod,
        comment,
        knownSubtotal: totals.knownSubtotal,
        hasPriceOnRequest: totals.hasPriceOnRequest,
      });

      const whatsappUrl = buildWhatsAppUrl(settings.whatsapp_primary, message);

      setPrepared({
        whatsappUrl,
        orderReference,
        savedToDb,
        messagePreview: message,
      });

      // Ouvre WhatsApp directement dans un nouvel onglet (déclenché par action utilisateur)
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
      showToast('Votre message de commande est prêt pour WhatsApp.', 'info');
    } finally {
      setSubmitting(false);
    }
  };

  if (prepared) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-6">
        <div className="bg-[#FAF7F0] border border-[#E6DAC0] rounded-lg p-6 sm:p-8">
          <h1 className="font-display text-3xl font-semibold text-[#163827]">
            Message WhatsApp prêt à envoyer
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#18201B] leading-relaxed">
            Votre message est prêt. Appuyez sur <strong>Envoyer</strong> dans WhatsApp pour
            transmettre votre demande à <strong>{settings.farm_name}</strong>. Votre commande ne
            sera prise en compte qu’après confirmation par la ferme.
          </p>
          {prepared.savedToDb && prepared.orderReference && (
            <p className="mt-3 text-xs text-[#525E56] leading-relaxed">
              Une demande portant la référence{' '}
              <strong className="tabular-nums text-[#18201B]">{prepared.orderReference}</strong> a
              été enregistrée sur le site. Attention : cet enregistrement ne signifie pas que le
              message a déjà été transmis sur WhatsApp.
            </p>
          )}
        </div>

        <div className="bg-white border border-[#E1E5E0] rounded-lg p-5 space-y-3">
          <h2 className="text-sm font-semibold text-[#18201B]">Aperçu du message préparé</h2>
          <pre className="whitespace-pre-wrap font-sans text-xs sm:text-sm text-[#525E56] bg-[#F6F7F5] border border-[#E1E5E0] rounded-md p-4 leading-relaxed">
            {prepared.messagePreview}
          </pre>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <a
            href={prepared.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 h-12 rounded-md bg-[#163827] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#1E4A34] transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            Ouvrir WhatsApp
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <button
            type="button"
            onClick={() => {
              clearCart();
              setPrepared(null);
            }}
            className="h-12 px-5 rounded-md border border-[#E1E5E0] text-sm font-medium text-[#18201B] hover:border-[#163827] transition-colors"
          >
            Vider le panier et terminer
          </button>
        </div>

        <p className="text-xs text-[#525E56] text-center">
          Vous pouvez aussi joindre {settings.farm_name} au{' '}
          <span className="tabular-nums font-medium">{settings.phone_primary}</span>
          {settings.phone_secondary ? ` ou au ${settings.phone_secondary}` : ''}.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
      <Link
        to="/panier"
        className="inline-flex items-center gap-2 text-sm font-medium text-[#525E56] hover:text-[#163827] mb-8"
      >
        <ArrowLeft className="w-4 h-4" />
        Retour au panier
      </Link>

      <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#163827]">
        Préparer ma commande
      </h1>
      <p className="mt-2.5 text-sm sm:text-base text-[#525E56] max-w-2xl">
        Renseignez vos coordonnées pour générer votre message structuré à envoyer sur WhatsApp.
        Aucun paiement automatique n’est effectué sur le site.
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start"
      >
        {/* Formulaire */}
        <div className="lg:col-span-7 space-y-8">
          {formError && (
            <div
              role="alert"
              className="bg-[#FDF3F2] border border-[#F0C7C2] text-[#7A271A] rounded-md p-4 text-sm"
            >
              {formError}
            </div>
          )}

          {/* Étape 1 : Coordonnées */}
          <fieldset className="space-y-4">
            <legend className="text-lg font-semibold text-[#163827]">
              1. Vos informations
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="customer-name" className="block text-sm font-medium text-[#18201B] mb-1.5">
                  Nom complet <span className="text-[#912018]">*</span>
                </label>
                <input
                  id="customer-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ex. Ibrahim Moussa"
                  className="w-full h-11 px-3.5 rounded-md border border-[#E1E5E0] bg-white text-sm text-[#18201B] focus:outline-none focus:border-[#163827]"
                />
              </div>

              <div>
                <label htmlFor="customer-phone" className="block text-sm font-medium text-[#18201B] mb-1.5">
                  Numéro de téléphone <span className="text-[#912018]">*</span>
                </label>
                <input
                  id="customer-phone"
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="Ex. +227 96 00 00 00"
                  className="w-full h-11 px-3.5 rounded-md border border-[#E1E5E0] bg-white text-sm text-[#18201B] tabular-nums focus:outline-none focus:border-[#163827]"
                />
              </div>
            </div>
          </fieldset>

          {/* Étape 2 : Mode de réception */}
          <fieldset className="space-y-4 pt-6 border-t border-[#E1E5E0]">
            <legend className="text-lg font-semibold text-[#163827]">
              2. Mode de réception
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label
                className={`cursor-pointer border rounded-lg p-4 transition-colors ${
                  deliveryMethod === 'pickup'
                    ? 'border-[#163827] bg-[#F3F7F4]'
                    : 'border-[#E1E5E0] bg-white hover:border-[#2E6A48]/50'
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="deliveryMethod"
                    checked={deliveryMethod === 'pickup'}
                    onChange={() => setDeliveryMethod('pickup')}
                    className="mt-1 accent-[#163827]"
                  />
                  <div>
                    <span className="block text-sm font-semibold text-[#18201B]">
                      Retrait sur place
                    </span>
                    <span className="block mt-1 text-xs text-[#525E56] leading-relaxed">
                      {settings.pickup_information}
                    </span>
                  </div>
                </div>
              </label>

              <label
                className={`cursor-pointer border rounded-lg p-4 transition-colors ${
                  deliveryMethod === 'delivery'
                    ? 'border-[#163827] bg-[#F3F7F4]'
                    : 'border-[#E1E5E0] bg-white hover:border-[#2E6A48]/50'
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="deliveryMethod"
                    checked={deliveryMethod === 'delivery'}
                    onChange={() => setDeliveryMethod('delivery')}
                    className="mt-1 accent-[#163827]"
                  />
                  <div>
                    <span className="block text-sm font-semibold text-[#18201B]">
                      Livraison à domicile
                    </span>
                    <span className="block mt-1 text-xs text-[#525E56] leading-relaxed">
                      Les frais éventuels seront confirmés par la ferme.
                    </span>
                  </div>
                </div>
              </label>
            </div>

            {deliveryMethod === 'delivery' && (
              <div>
                <label
                  htmlFor="delivery-address"
                  className="block text-sm font-medium text-[#18201B] mb-1.5"
                >
                  Adresse ou indications de livraison <span className="text-[#912018]">*</span>
                </label>
                <textarea
                  id="delivery-address"
                  rows={3}
                  required
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Quartier, rue, repère proche..."
                  className="w-full p-3.5 rounded-md border border-[#E1E5E0] bg-white text-sm text-[#18201B] focus:outline-none focus:border-[#163827]"
                />
                <p className="mt-1.5 text-xs text-[#525E56]">
                  Aucun tarif de livraison n’est facturé automatiquement : {settings.farm_name}{' '}
                  vous confirmera les modalités sur WhatsApp.
                </p>
              </div>
            )}
          </fieldset>

          {/* Étape 3 : Moyen de paiement */}
          <fieldset className="space-y-4 pt-6 border-t border-[#E1E5E0]">
            <legend className="text-lg font-semibold text-[#163827]">
              3. Moyen de paiement préféré
            </legend>
            <div className="grid grid-cols-3 gap-3">
              {PAYMENT_METHODS_LIST.map((method) => (
                <label
                  key={method}
                  className={`cursor-pointer border rounded-lg p-3.5 text-center transition-colors ${
                    paymentMethod === method
                      ? 'border-[#163827] bg-[#F3F7F4] text-[#163827]'
                      : 'border-[#E1E5E0] bg-white text-[#18201B] hover:border-[#2E6A48]/50'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={method}
                    checked={paymentMethod === method}
                    onChange={() => setPaymentMethod(method)}
                    className="sr-only"
                  />
                  <span className="text-sm font-semibold">{method}</span>
                </label>
              ))}
            </div>
            <p className="text-xs text-[#525E56]">
              Information uniquement : aucun code secret, mot de passe ou code de validation ne vous
              est demandé sur ce site.
            </p>
          </fieldset>

          {/* Commentaire facultatif */}
          <div className="pt-6 border-t border-[#E1E5E0]">
            <label htmlFor="order-comment" className="block text-sm font-medium text-[#18201B] mb-1.5">
              Commentaire (facultatif)
            </label>
            <textarea
              id="order-comment"
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Précision sur le créneau souhaité, la taille ou la race recherchée..."
              className="w-full p-3.5 rounded-md border border-[#E1E5E0] bg-white text-sm text-[#18201B] focus:outline-none focus:border-[#163827]"
            />
          </div>
        </div>

        {/* Étape 4 : Récapitulatif */}
        <aside className="lg:col-span-5 bg-[#F6F7F5] border border-[#E1E5E0] rounded-lg p-6 space-y-5 lg:sticky lg:top-24">
          <h2 className="text-lg font-semibold text-[#163827]">Récapitulatif de la demande</h2>

          <ul className="divide-y divide-[#E1E5E0] text-sm">
            {items.map((item) => {
              const unknown = item.price_on_request || !item.price || item.price <= 0;
              return (
                <li key={item.product_id} className="py-3 flex justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium text-[#18201B] truncate">{item.name}</p>
                    <p className="text-xs text-[#525E56] tabular-nums">
                      Quantité : {item.quantity} · {item.unit}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 tabular-nums font-medium ${
                      unknown ? 'text-[#7F6428]' : 'text-[#18201B]'
                    }`}
                  >
                    {unknown ? 'À confirmer' : formatPrice((item.price as number) * item.quantity)}
                  </span>
                </li>
              );
            })}
          </ul>

          <div className="pt-4 border-t border-[#E1E5E0] space-y-2 text-sm">
            <div className="flex justify-between gap-3">
              <span className="text-[#525E56]">Réception</span>
              <span className="font-medium text-[#18201B]">
                {deliveryMethod === 'delivery' ? 'Livraison à domicile' : 'Retrait sur place'}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-[#525E56]">Paiement préféré</span>
              <span className="font-medium text-[#18201B]">{paymentMethod}</span>
            </div>
            <div className="flex justify-between gap-3 pt-2 border-t border-[#E1E5E0]">
              <span className="font-semibold text-[#18201B]">Total provisoire</span>
              <span className="font-semibold text-[#163827] tabular-nums text-right">
                {totals.hasPriceOnRequest
                  ? totals.knownSubtotal > 0
                    ? `${formatPrice(totals.knownSubtotal)} + à confirmer`
                    : 'À confirmer'
                  : formatPrice(totals.knownSubtotal)}
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-12 rounded-md bg-[#163827] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#1E4A34] disabled:opacity-60 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            {submitting ? 'Préparation...' : 'Commander sur WhatsApp'}
          </button>

          <p className="text-xs text-[#525E56] leading-relaxed">
            En cliquant sur ce bouton, WhatsApp s’ouvre avec votre message prérempli. La commande
            ne sera prise en compte qu’après confirmation manuelle par {settings.farm_name}.
          </p>
        </aside>
      </form>
    </div>
  );
}
