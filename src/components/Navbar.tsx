import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useFarm } from '../context/FarmContext';
import { isSafeUrl } from '../utils/format';

const NAV_LINKS = [
  { to: '/', label: 'Accueil', end: true },
  { to: '/boutique', label: 'Boutique' },
  { to: '/categories', label: 'Nos catégories' },
  { to: '/a-propos', label: 'À propos' },
  { to: '/contact', label: 'Contact' },
];

export function Navbar() {
  const { settings } = useFarm();
  const { totals } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  const hasLogo = isSafeUrl(settings.logo_url);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#E1E5E0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1 : Marque (un seul élément lisible sur une ligne) */}
        <Link
          to="/"
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 text-[#163827] hover:text-[#1E4A34] transition-colors"
        >
          {hasLogo && settings.logo_url ? (
            <img
              src={settings.logo_url}
              alt={settings.farm_name}
              referrerPolicy="no-referrer"
              className="h-9 w-auto max-w-[140px] object-contain"
            />
          ) : (
            <span className="font-display text-2xl sm:text-[26px] font-semibold tracking-tight leading-none">
              {settings.farm_name}
            </span>
          )}
        </Link>

        {/* Zone 2 : Navigation principale (desktop) */}
        <nav
          aria-label="Navigation principale"
          className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#525E56]"
        >
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 py-1 border-b transition-colors ${
                  isActive
                    ? 'text-[#163827] border-[#B5944E]'
                    : 'border-transparent hover:text-[#163827] hover:border-[#E1E5E0]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3 : Action principale Panier + hamburger mobile */}
        <div className="flex items-center gap-2 shrink-0">
          <Link
            to="/panier"
            aria-label={`Panier (${totals.totalItemsCount} article${totals.totalItemsCount > 1 ? 's' : ''})`}
            className="inline-flex items-center gap-2 px-3.5 sm:px-4 h-10 sm:h-11 rounded-md bg-[#163827] text-white text-sm font-medium hover:bg-[#1E4A34] transition-colors whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            <span className="hidden sm:inline">Panier</span>
            <span className="tabular-nums text-xs font-semibold pl-1 border-l border-white/25">
              {totals.totalItemsCount}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-md text-[#163827] hover:bg-[#F6F7F5] transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Menu mobile */}
      {mobileOpen && (
        <nav
          aria-label="Navigation mobile"
          className="lg:hidden border-t border-[#E1E5E0] bg-white px-4 py-3"
        >
          <ul className="divide-y divide-[#E1E5E0]/70">
            {NAV_LINKS.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center h-12 text-base font-medium transition-colors ${
                      isActive ? 'text-[#163827]' : 'text-[#525E56] hover:text-[#163827]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
