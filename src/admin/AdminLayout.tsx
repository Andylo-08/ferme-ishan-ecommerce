import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  ClipboardList,
  ExternalLink,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  UserCog,
  X,
} from 'lucide-react';
import { ToastContainer } from '../components/ToastContainer';
import { useAuth } from '../context/AuthContext';
import { useFarm } from '../context/FarmContext';

const ADMIN_NAV = [
  { to: '/admin', label: 'Tableau de bord', icon: LayoutDashboard, end: true },
  { to: '/admin/produits', label: 'Produits', icon: Package },
  { to: '/admin/categories', label: 'Catégories', icon: FolderTree },
  { to: '/admin/commandes', label: 'Commandes', icon: ClipboardList },
  { to: '/admin/parametres', label: 'Paramètres', icon: Settings },
  { to: '/admin/compte', label: 'Compte', icon: UserCog },
];

export function AdminLayout() {
  const { settings } = useFarm();
  const { adminProfile, signOut } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await signOut();
    navigate('/admin/connexion');
  };

  return (
    <div className="min-h-screen bg-[#F6F7F5] text-[#18201B] flex">
      {/* Sidebar desktop */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-[#0E2419] text-[#E8EEEA] border-r border-[#1E4A34]">
        <div className="h-16 px-6 flex items-center border-b border-white/10">
          <Link to="/admin" className="font-display text-2xl font-semibold text-white truncate">
            {settings.farm_name}
          </Link>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 h-11 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#1E4A34] text-white'
                      : 'text-[#C7D4CC] hover:text-white hover:bg-white/5'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-3">
          {adminProfile && (
            <div className="px-2">
              <p className="text-xs font-medium text-white truncate">{adminProfile.full_name}</p>
              <p className="text-[11px] text-[#A8B8AE] truncate">{adminProfile.email}</p>
            </div>
          )}
          <div className="flex flex-col gap-1.5">
            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-3 h-10 rounded-md text-xs font-medium text-[#E6DAC0] hover:bg-white/5 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Voir la boutique publique
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-2 px-3 h-10 rounded-md text-xs font-medium text-[#E8EEEA] hover:bg-white/10 transition-colors text-left"
            >
              <LogOut className="w-3.5 h-3.5" />
              Se déconnecter
            </button>
          </div>
        </div>
      </aside>

      {/* Drawer mobile */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] bg-[#0E2419] text-[#E8EEEA] flex flex-col z-10">
            <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
              <span className="font-display text-xl font-semibold text-white truncate">
                Administration
              </span>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Fermer le menu"
                className="p-2 text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1">
              {ADMIN_NAV.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3.5 h-12 rounded-md text-sm font-medium ${
                        isActive
                          ? 'bg-[#1E4A34] text-white'
                          : 'text-[#C7D4CC] hover:text-white hover:bg-white/5'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
            <div className="p-4 border-t border-white/10 space-y-2">
              <Link
                to="/"
                onClick={() => setSidebarOpen(false)}
                className="flex items-center gap-2 px-3 h-11 rounded-md text-sm text-[#E6DAC0] hover:bg-white/5"
              >
                <ExternalLink className="w-4 h-4" />
                Boutique publique
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-3 h-11 rounded-md text-sm text-white hover:bg-white/10"
              >
                <LogOut className="w-4 h-4" />
                Se déconnecter
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Contenu principal */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden sticky top-0 z-30 h-14 bg-white border-b border-[#E1E5E0] px-4 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Ouvrir le menu d'administration"
            className="p-2 -ml-2 text-[#163827]"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-display text-xl font-semibold text-[#163827] truncate">
            {settings.farm_name}
          </span>
          <Link
            to="/"
            className="text-xs font-medium text-[#525E56] hover:text-[#163827] whitespace-nowrap"
          >
            Boutique
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      <ToastContainer />
    </div>
  );
}
