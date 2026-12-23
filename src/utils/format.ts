import type { CartItem, DeliveryMethod, PaymentMethod } from '../types';

/**
 * Formate un montant en FCFA avec espaces fines et sans jamais afficher 0 FCFA
 * lorsqu'un prix n'est pas renseigné ou est sur demande.
 */
export function formatPrice(price: number | null | undefined, priceOnRequest?: boolean): string {
  if (priceOnRequest || price === null || price === undefined || price <= 0) {
    return 'Prix sur demande';
  }
  const formatted = new Intl.NumberFormat('fr-FR', {
    maximumFractionDigits: 0,
  }).format(Math.round(price));
  return `${formatted} FCFA`;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function sanitizePhoneDigits(phone: string): string {
  return phone.replace(/\D/g, '');
}

export function sanitizeTelHref(phone: string): string {
  const cleaned = phone.replace(/[^\d+]/g, '');
  return `tel:${cleaned}`;
}

export function isSafeUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function generateOrderReference(): string {
  const now = new Date();
  const y = String(now.getFullYear()).slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `FI-${y}${m}${d}-${rand}`;
}

export function generateProductReference(name: string): string {
  const prefix = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z]/g, '')
    .substring(0, 3)
    .toUpperCase() || 'PRD';
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${rand}`;
}

export function buildWhatsAppUrl(phoneDigits: string, message: string): string {
  const cleanPhone = sanitizePhoneDigits(phoneDigits);
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${cleanPhone}?text=${encoded}`;
}

export interface WhatsAppOrderPayload {
  orderReference?: string;
  customerName: string;
  customerPhone: string;
  items: CartItem[];
  deliveryMethod: DeliveryMethod;
  deliveryAddress?: string;
  paymentMethod: PaymentMethod;
  comment?: string;
  knownSubtotal: number;
  hasPriceOnRequest: boolean;
}

export function buildWhatsAppOrderMessage(payload: WhatsAppOrderPayload): string {
  const lines: string[] = [
    'Bonjour FERME ISHAN,',
    '',
    'Je souhaite passer une commande.',
  ];

  if (payload.orderReference) {
    lines.push(`Référence : ${payload.orderReference}`);
  }

  lines.push(
    '',
    'INFORMATIONS DU CLIENT',
    '',
    `Nom : ${payload.customerName.trim()}`,
    `Téléphone : ${payload.customerPhone.trim()}`,
    '',
    'PRODUITS COMMANDÉS',
    ''
  );

  for (const item of payload.items) {
    const unitPriceLabel =
      item.price_on_request || item.price === null || item.price <= 0
        ? 'à confirmer'
        : `${formatPrice(item.price)} (${item.unit})`;
    const lineSuffix =
      item.price_on_request || item.price === null || item.price <= 0
        ? ''
        : ` — Sous-total : ${formatPrice(item.price * item.quantity)}`;
    lines.push(
      `- ${item.name} — Quantité : ${item.quantity} — Prix : ${unitPriceLabel}${lineSuffix}`
    );
  }

  lines.push('');
  lines.push(
    `Mode de réception : ${
      payload.deliveryMethod === 'delivery' ? 'Livraison à domicile' : 'Retrait sur place'
    }`
  );

  if (payload.deliveryMethod === 'delivery') {
    lines.push('');
    lines.push(`Adresse : ${(payload.deliveryAddress ?? '').trim() || 'À préciser'}`);
  }

  lines.push('');
  lines.push(`Moyen de paiement préféré : ${payload.paymentMethod}`);
  lines.push('');

  if (payload.hasPriceOnRequest) {
    if (payload.knownSubtotal > 0) {
      lines.push(
        `Total provisoire : ${formatPrice(payload.knownSubtotal)} + articles à confirmer`
      );
    } else {
      lines.push('Total provisoire : à confirmer par FERME ISHAN');
    }
  } else {
    lines.push(`Total provisoire : ${formatPrice(payload.knownSubtotal)}`);
  }

  if (payload.comment && payload.comment.trim()) {
    lines.push('');
    lines.push(`Commentaire : ${payload.comment.trim()}`);
  }

  lines.push('');
  lines.push('Merci de me confirmer la disponibilité et les modalités de ma commande.');

  return lines.join('\n');
}

export function buildProductInquiryMessage(
  productName: string,
  unit: string,
  price: number | null,
  priceOnRequest: boolean
): string {
  const priceText = formatPrice(price, priceOnRequest);
  return [
    'Bonjour FERME ISHAN,',
    '',
    `Je souhaite obtenir des informations sur le produit suivant :`,
    `- ${productName} (${unit})`,
    `- Tarif affiché : ${priceText}`,
    '',
    'Pouvez-vous me confirmer la disponibilité et les modalités ?',
  ].join('\n');
}

export function formatShortDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}
