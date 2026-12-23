import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, MessageCircle, Phone } from 'lucide-react';
import { CategoryCard } from '../components/CategoryCard';
import { EmptyCatalogState } from '../components/EmptyCatalogState';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
import { useFarm } from '../context/FarmContext';
import { HERO_DEFAULT_IMAGE, REAL_SERVICES } from '../lib/constants';
import { fetchPublishedProducts } from '../services/farmService';
import type { Product } from '../types';
import { buildWhatsAppUrl, sanitizeTelHref } from '../utils/format';
import { useSeo } from '../utils/seo';

export function HomePage() {
  const { settings, categories } = useFarm();
  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState<string | null>(null);

  useSeo({
    title: `${settings.farm_name} — Élevage et vente à Niamey, Niger`,
    description:
      'FERME ISHAN à Niamey (quartier Koubia, près de la Pharmacie SONUCI) : poules, poussins, chèvres, vaches et poissons vivants. Commande directe par WhatsApp.',
    path: '/',
  });

  useEffect(() => {
    let active = true;
    setProductsLoading(true);
    setProductsError(null);
    fetchPublishedProducts()
      .then((list) => {
        if (!active) return;
        const available = list.filter(
          (p) => p.availability_status === 'available' && p.is_available
        );
        const featuredFirst = [...available].sort((a, b) => {
          if (a.is_featured !== b.is_featured) return a.is_featured ? -1 : 1;
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        });
        setProducts(featuredFirst.slice(0, 6));
      })
      .catch((err) => {
        if (!active) return;
        setProductsError(
          err instanceof Error ? err.message : 'Impossible de charger les produits.'
        );
      })
      .finally(() => {
        if (active) setProductsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const heroImage = settings.hero_image_url || HERO_DEFAULT_IMAGE;
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsapp_primary,
    'Bonjour FERME ISHAN, je souhaite obtenir des renseignements sur vos animaux et produits disponibles.'
  );

  return (
    <div>
      {/* 1. HERO */}
      <section className="relative bg-[#0E2419] text-white overflow-hidden">
        <div className="absolute inset-0">
          <SafeImage
            src={heroImage}
            alt="FERME ISHAN à Niamey, Niger"
            loading="eager"
            className="w-full h-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#0E2419]/90 via-[#0E2419]/65 to-[#0E2419]/30"
          />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-32">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm font-medium tracking-wide text-[#E6DAC0]">
              Niamey · Quartier Koubia · Pharmacie SONUCI
            </p>
            <h1 className="font-display-headline mt-3 text-[clamp(2.6rem,5vw,4.5rem)] font-semibold leading-[1.06] tracking-tight text-white">
              {settings.hero_title}
            </h1>
            <p className="mt-5 text-base sm:text-lg text-[#E8EEEA] leading-relaxed max-w-xl">
              {settings.hero_description}
            </p>

            <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-3.5">
              <Link
                to="/boutique"
                className="inline-flex items-center justify-center gap-2 h-12 px-7 rounded-md bg-white text-[#163827] text-sm font-semibold hover:bg-[#F6F7F5] transition-colors whitespace-nowrap"
              >
                Découvrir nos produits
                <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.75} />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center justify-center gap-2 h-12 px-7 rounded-md border border-white/45 text-white text-sm font-medium hover:bg-white/10 transition-colors whitespace-nowrap"
              >
                Nous contacter
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CATÉGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#163827]">
              Nos catégories
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#525E56] max-w-xl">
              Parcourez nos activités d’élevage et de vente à Niamey.
            </p>
          </div>
          <Link
            to="/categories"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#163827] border-b border-[#B5944E] pb-0.5 hover:text-[#2E6A48] transition-colors self-start sm:self-auto whitespace-nowrap"
          >
            Voir toutes les catégories
            <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>
      </section>

      {/* 3. PRODUITS DISPONIBLES */}
      <section className="bg-[#F6F7F5] border-y border-[#E1E5E0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#163827]">
                Produits disponibles
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#525E56] max-w-xl">
                Consultez les animaux et produits actuellement publiés. Les poissons sont vendus vivants et à l’unité.
              </p>
            </div>
            <Link
              to="/boutique"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#163827] border-b border-[#B5944E] pb-0.5 hover:text-[#2E6A48] transition-colors self-start sm:self-auto whitespace-nowrap"
            >
              Accéder à la boutique
              <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
            </Link>
          </div>

          {productsLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="bg-white border border-[#E1E5E0] rounded-lg overflow-hidden animate-pulse"
                >
                  <div className="aspect-[4/3] bg-[#E1E5E0]/70" />
                  <div className="p-5 space-y-3">
                    <div className="h-3 w-28 bg-[#E1E5E0]" />
                    <div className="h-5 w-4/5 bg-[#E1E5E0]" />
                    <div className="h-4 w-1/2 bg-[#E1E5E0]" />
                  </div>
                </div>
              ))}
            </div>
          ) : productsError ? (
            <EmptyCatalogState
              title="Catalogue momentanément indisponible"
              description={productsError}
            />
          ) : products.length === 0 ? (
            <EmptyCatalogState />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. PRÉSENTATION & SERVICES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div className="lg:col-span-5">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#163827]">
              À propos de {settings.farm_name}
            </h2>
            <div className="w-12 h-px bg-[#B5944E] mt-4 mb-6" />
            <p className="text-sm sm:text-base text-[#525E56] leading-relaxed whitespace-pre-line">
              {settings.about_text}
            </p>
            <div className="mt-7">
              <Link
                to="/a-propos"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#163827] border-b border-[#163827]/40 pb-0.5 hover:border-[#163827] transition-colors"
              >
                En savoir plus sur la ferme
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 divide-y divide-[#E1E5E0] border-t border-b border-[#E1E5E0]">
            {REAL_SERVICES.map((service, index) => (
              <div key={service.title} className="py-5 flex gap-5">
                <span className="tabular-nums text-sm font-semibold text-[#7F6428] shrink-0 pt-0.5">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3 className="text-base font-semibold text-[#18201B]">
                    {service.title}
                  </h3>
                  <p className="mt-1 text-sm text-[#525E56] leading-relaxed">
                    {service.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. PAIEMENT, LIVRAISON & RETRAIT */}
      <section className="bg-[#F6F7F5] border-t border-[#E1E5E0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="max-w-2xl mb-10">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#163827]">
              Paiement, livraison et retrait
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#525E56]">
              Les commandes se préparent sur le site puis se confirment directement avec la ferme sur WhatsApp ou par téléphone.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border border-[#E1E5E0] rounded-lg p-6">
              <h3 className="text-base font-semibold text-[#163827]">
                Moyens de paiement acceptés
              </h3>
              <p className="mt-3 text-lg font-semibold text-[#18201B] tracking-tight">
                {settings.payment_methods.join(' · ')}
              </p>
              <p className="mt-2.5 text-sm text-[#525E56] leading-relaxed">
                Le règlement s’effectue selon les modalités convenues avec {settings.farm_name}. Aucun code secret ni validation bancaire n’est demandé sur ce site.
              </p>
            </div>

            <div className="bg-white border border-[#E1E5E0] rounded-lg p-6">
              <h3 className="text-base font-semibold text-[#163827]">
                Livraison à domicile
              </h3>
              <p className="mt-3 text-sm text-[#525E56] leading-relaxed">
                {settings.delivery_information}
              </p>
            </div>

            <div className="bg-white border border-[#E1E5E0] rounded-lg p-6">
              <h3 className="text-base font-semibold text-[#163827]">
                Retrait sur place
              </h3>
              <p className="mt-3 text-sm text-[#525E56] leading-relaxed">
                {settings.pickup_information}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. CONTACT DIRECT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 border-t border-[#E1E5E0] pt-12">
          <div className="space-y-3 max-w-xl">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#163827]">
              Contacter {settings.farm_name}
            </h2>
            <p className="flex items-start gap-2.5 text-sm sm:text-base text-[#525E56]">
              <MapPin className="w-4 h-4 text-[#7F6428] shrink-0 mt-1" strokeWidth={1.75} />
              <span>{settings.address}</span>
            </p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 tabular-nums text-sm font-medium text-[#18201B]">
              <a
                href={sanitizeTelHref(settings.phone_primary)}
                className="inline-flex items-center gap-2 hover:text-[#163827] transition-colors"
              >
                <Phone className="w-4 h-4 text-[#2E6A48]" strokeWidth={1.75} />
                {settings.phone_primary}
              </a>
              {settings.phone_secondary && (
                <a
                  href={sanitizeTelHref(settings.phone_secondary)}
                  className="inline-flex items-center gap-2 hover:text-[#163827] transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#2E6A48]" strokeWidth={1.75} />
                  {settings.phone_secondary}
                </a>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-md bg-[#163827] text-white text-sm font-medium hover:bg-[#1E4A34] transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 shrink-0" strokeWidth={1.75} />
              Écrire sur WhatsApp
            </a>
            <Link
              to="/contact"
              className="inline-flex items-center justify-center h-12 px-6 rounded-md border border-[#E1E5E0] text-[#18201B] text-sm font-medium hover:border-[#163827] hover:text-[#163827] transition-colors whitespace-nowrap"
            >
              Voir les coordonnées
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
