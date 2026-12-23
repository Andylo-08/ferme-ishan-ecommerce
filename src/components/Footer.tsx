import { Link } from 'react-router-dom';
import { useFarm } from '../context/FarmContext';
import { buildWhatsAppUrl, isSafeUrl, sanitizeTelHref } from '../utils/format';

export function Footer() {
  const { settings, categories } = useFarm();
  const year = new Date().getFullYear();

  const whatsappHref = buildWhatsAppUrl(
    settings.whatsapp_primary,
    'Bonjour FERME ISHAN, je souhaite obtenir des renseignements sur vos produits.'
  );

  return (
    <footer className="bg-[#0E2419] text-[#E8EEEA] border-t border-[#1E4A34]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
          {/* Identité */}
          <div className="space-y-4">
            <Link to="/" className="inline-block">
              {isSafeUrl(settings.logo_url) && settings.logo_url ? (
                <img
                  src={settings.logo_url}
                  alt={settings.farm_name}
                  referrerPolicy="no-referrer"
                  className="h-10 w-auto max-w-[160px] object-contain brightness-0 invert"
                />
              ) : (
                <span className="font-display text-2xl font-semibold tracking-tight text-white">
                  {settings.farm_name}
                </span>
              )}
            </Link>
            <p className="text-sm text-[#C7D4CC] leading-relaxed">
              {settings.description}
            </p>
            <p className="text-xs text-[#C7D4CC] pt-1">
              Paiements acceptés : {settings.payment_methods.join(' · ')}
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="text-sm font-semibold text-[#E6DAC0] mb-4">Navigation</h3>
            <ul className="space-y-2.5 text-sm text-[#C7D4CC]">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  Accueil
                </Link>
              </li>
              <li>
                <Link to="/boutique" className="hover:text-white transition-colors">
                  Boutique
                </Link>
              </li>
              <li>
                <Link to="/categories" className="hover:text-white transition-colors">
                  Nos catégories
                </Link>
              </li>
              <li>
                <Link to="/a-propos" className="hover:text-white transition-colors">
                  À propos
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/panier" className="hover:text-white transition-colors">
                  Mon panier
                </Link>
              </li>
            </ul>
          </div>

          {/* Catégories */}
          <div>
            <h3 className="text-sm font-semibold text-[#E6DAC0] mb-4">Catégories</h3>
            <ul className="space-y-2.5 text-sm text-[#C7D4CC]">
              {categories.slice(0, 6).map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/boutique?categorie=${encodeURIComponent(cat.slug)}`}
                    className="hover:text-white transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Coordonnées */}
          <div className="space-y-3 text-sm text-[#C7D4CC]">
            <h3 className="text-sm font-semibold text-[#E6DAC0] mb-4">Coordonnées</h3>
            <p className="leading-relaxed">{settings.address}</p>
            <div className="space-y-1.5 pt-1 tabular-nums">
              <p>
                <a
                  href={sanitizeTelHref(settings.phone_primary)}
                  className="hover:text-white transition-colors"
                >
                  {settings.phone_primary}
                </a>
              </p>
              {settings.phone_secondary && (
                <p>
                  <a
                    href={sanitizeTelHref(settings.phone_secondary)}
                    className="hover:text-white transition-colors"
                  >
                    {settings.phone_secondary}
                  </a>
                </p>
              )}
              {settings.email && (
                <p>
                  <a
                    href={`mailto:${settings.email}`}
                    className="hover:text-white transition-colors break-all"
                  >
                    {settings.email}
                  </a>
                </p>
              )}
            </div>
            <div className="pt-2">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center text-sm font-medium text-[#E6DAC0] border-b border-[#B5944E] pb-0.5 hover:text-white hover:border-white transition-colors"
              >
                Contacter sur WhatsApp
              </a>
            </div>
          </div>
        </div>

        {/* Bas de pied de page */}
        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#A8B8AE]">
          <p>
            © {year} {settings.farm_name}. Tous droits réservés.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link to="/mentions-legales" className="hover:text-white transition-colors">
              Mentions légales
            </Link>
            <Link to="/politique-confidentialite" className="hover:text-white transition-colors">
              Politique de confidentialité
            </Link>
            <Link to="/admin" className="hover:text-white transition-colors">
              Administration
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
