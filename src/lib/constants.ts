import type {
  AvailabilityStatus,
  Category,
  FarmSettings,
  OrderStatus,
  PaymentMethod,
} from '../types';

export const SITE_URL = (
  import.meta.env.VITE_SITE_URL || 'https://ferme-ishan-omega.vercel.app'
).replace(/\/$/, '');

export const HERO_DEFAULT_IMAGE = '/src/assets/images/hero_ferme_ishan_1798043237377.jpg';

export const CATEGORY_DEFAULT_IMAGES: Record<string, string> = {
  'poules-et-volailles': '/src/assets/images/category_poules_volailles_1798043235158.jpg',
  poussins: '/src/assets/images/category_poussins_1798043237911.jpg',
  chevres: '/src/assets/images/category_chevres_1798043236199.jpg',
  'vaches-et-bovins': '/src/assets/images/category_vaches_bovins_1798043237066.jpg',
  'poissons-vivants': '/src/assets/images/category_poissons_vivants_1798043236923.jpg',
};

export const INITIAL_CATEGORIES: Category[] = [
  {
    id: 'cat-poules-et-volailles',
    name: 'Poules et volailles',
    slug: 'poules-et-volailles',
    description: 'Poules de différentes races',
    image_url: CATEGORY_DEFAULT_IMAGES['poules-et-volailles'],
    display_order: 1,
    is_active: true,
  },
  {
    id: 'cat-poussins',
    name: 'Poussins',
    slug: 'poussins',
    description: 'Poussins de différentes races',
    image_url: CATEGORY_DEFAULT_IMAGES.poussins,
    display_order: 2,
    is_active: true,
  },
  {
    id: 'cat-chevres',
    name: 'Chèvres',
    slug: 'chevres',
    description: 'Chèvres disponibles à la vente',
    image_url: CATEGORY_DEFAULT_IMAGES.chevres,
    display_order: 3,
    is_active: true,
  },
  {
    id: 'cat-vaches-et-bovins',
    name: 'Vaches et bovins',
    slug: 'vaches-et-bovins',
    description: 'Bovins disponibles à la vente',
    image_url: CATEGORY_DEFAULT_IMAGES['vaches-et-bovins'],
    display_order: 4,
    is_active: true,
  },
  {
    id: 'cat-poissons-vivants',
    name: 'Poissons vivants',
    slug: 'poissons-vivants',
    description: "Poissons vendus vivants et à l'unité",
    image_url: CATEGORY_DEFAULT_IMAGES['poissons-vivants'],
    display_order: 5,
    is_active: true,
  },
];

export const INITIAL_FARM_SETTINGS: FarmSettings = {
  id: 1,
  farm_name: 'FERME ISHAN',
  logo_url: null,
  description:
    "Entreprise agricole et d'élevage à Niamey, au Niger : vente de poules, poussins, chèvres, vaches et autres bovins, ainsi que de poissons vivants vendus à l'unité.",
  address: 'Quartier Koubia, à proximité de la Pharmacie SONUCI, Niamey, Niger',
  phone_primary: '+227 96 88 71 39',
  phone_secondary: '+227 97 08 26 43',
  whatsapp_primary: '22796887139',
  whatsapp_secondary: '22797082643',
  email: null,
  hero_title: 'FERME ISHAN',
  hero_description:
    "Élevage et vente de poules, poussins, chèvres, vaches et poissons vivants à Niamey, quartier Koubia, à proximité de la Pharmacie SONUCI.",
  hero_image_url: HERO_DEFAULT_IMAGE,
  about_text:
    "Installée à Niamey, au quartier Koubia à proximité de la Pharmacie SONUCI, FERME ISHAN propose à la vente des poules de différentes races, des poussins, des chèvres, des vaches et autres bovins, ainsi que des poissons vivants vendus à l'unité. Les commandes peuvent être préparées à l'unité ou en lot lorsque cela est pertinent, avec un échange direct par téléphone ou WhatsApp pour confirmer la disponibilité et les modalités.",
  delivery_information:
    "La livraison à domicile à Niamey est possible selon les modalités convenues avec la ferme. Les frais éventuels de livraison ne sont pas fixés à l'avance et sont confirmés directement par FERME ISHAN.",
  pickup_information:
    'Retrait auprès de FERME ISHAN, à proximité de la Pharmacie SONUCI, quartier Koubia, Niamey.',
  payment_methods: ['NITA', 'AMANA', 'Espèces'],
  social_links: {},
  show_unavailable_in_shop: true,
};

export const PAYMENT_METHODS_LIST: PaymentMethod[] = ['NITA', 'AMANA', 'Espèces'];

export const UNIT_SUGGESTIONS: string[] = [
  "À l'unité",
  'Par lot',
  'Par quantité',
];

export const AVAILABILITY_STATUS_LABELS: Record<AvailabilityStatus, string> = {
  available: 'Disponible',
  unavailable: 'Indisponible',
  out_of_stock: 'Épuisé',
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  new_request: 'Nouvelle demande',
  to_confirm: 'À confirmer',
  confirmed_manually: 'Confirmée manuellement',
  preparing: 'En préparation',
  completed: 'Livrée ou retirée',
  cancelled: 'Annulée',
};

export const ORDER_STATUS_LIST: OrderStatus[] = [
  'new_request',
  'to_confirm',
  'confirmed_manually',
  'preparing',
  'completed',
  'cancelled',
];

export const REAL_SERVICES = [
  {
    title: 'Différentes espèces et races',
    description:
      'Poules, poussins, chèvres, vaches et bovins, ainsi que des poissons vivants selon les disponibilités de la ferme.',
  },
  {
    title: "Commande à l'unité ou en lot",
    description:
      "Possibilité de commander à l'unité — notamment pour les poissons vivants — et en lot lorsque cela est pertinent.",
  },
  {
    title: 'Livraison à domicile',
    description:
      'Livraison possible selon les modalités convenues avec FERME ISHAN. Les frais éventuels sont confirmés lors de l’échange.',
  },
  {
    title: 'Retrait sur place',
    description:
      'Retrait directement auprès de FERME ISHAN, à proximité de la Pharmacie SONUCI, quartier Koubia, Niamey.',
  },
  {
    title: 'Contact direct',
    description:
      'Échange simple par téléphone ou WhatsApp pour vérifier les stocks, les prix et organiser votre commande.',
  },
];
