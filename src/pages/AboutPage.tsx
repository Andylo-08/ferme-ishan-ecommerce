import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useFarm } from '../context/FarmContext';
import { REAL_SERVICES } from '../lib/constants';
import { useSeo } from '../utils/seo';

export function AboutPage() {
  const { settings, categories } = useFarm();

  useSeo({
    title: `À propos — ${settings.farm_name}`,
    description:
      'Présentation de FERME ISHAN, entreprise agricole et d’élevage située à Niamey, quartier Koubia, à proximité de la Pharmacie SONUCI.',
    path: '/a-propos',
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="max-w-3xl">
        <p className="text-xs font-medium text-[#7F6428]">Niamey, Niger</p>
        <h1 className="font-display mt-2 text-4xl sm:text-5xl font-semibold text-[#163827]">
          À propos de {settings.farm_name}
        </h1>
        <div className="w-14 h-px bg-[#B5944E] mt-5 mb-7" />
        <p className="text-base sm:text-lg text-[#18201B] leading-relaxed whitespace-pre-line">
          {settings.about_text}
        </p>
      </div>

      <div className="mt-14 pt-12 border-t border-[#E1E5E0] grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#163827]">
            Nos activités
          </h2>
          <ul className="mt-6 divide-y divide-[#E1E5E0] border-t border-b border-[#E1E5E0]">
            {categories.map((cat) => (
              <li key={cat.id} className="py-4 flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-semibold text-[#18201B]">{cat.name}</h3>
                  <p className="text-sm text-[#525E56] mt-0.5">{cat.description}</p>
                </div>
                <Link
                  to={`/boutique?categorie=${encodeURIComponent(cat.slug)}`}
                  className="text-sm font-medium text-[#163827] hover:text-[#2E6A48] whitespace-nowrap shrink-0"
                >
                  Consulter
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#163827]">
            Nos services
          </h2>
          <ul className="mt-6 space-y-5">
            {REAL_SERVICES.map((service) => (
              <li key={service.title} className="bg-[#F6F7F5] border border-[#E1E5E0] rounded-lg p-5">
                <h3 className="text-base font-semibold text-[#18201B]">{service.title}</h3>
                <p className="mt-1.5 text-sm text-[#525E56] leading-relaxed">
                  {service.description}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-14 pt-10 border-t border-[#E1E5E0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-sm text-[#525E56]">{settings.address}</p>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/boutique"
            className="inline-flex items-center gap-2 h-11 px-5 rounded-md bg-[#163827] text-white text-sm font-medium hover:bg-[#1E4A34] transition-colors whitespace-nowrap"
          >
            Découvrir la boutique
            <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
          </Link>
          <Link
            to="/contact"
            className="inline-flex items-center h-11 px-5 rounded-md border border-[#E1E5E0] text-sm font-medium text-[#18201B] hover:border-[#163827] transition-colors whitespace-nowrap"
          >
            Nous contacter
          </Link>
        </div>
      </div>
    </div>
  );
}
