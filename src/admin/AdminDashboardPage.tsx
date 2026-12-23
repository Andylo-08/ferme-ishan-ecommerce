import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Plus } from 'lucide-react';
import { ORDER_STATUS_LABELS } from '../lib/constants';
import { fetchDashboardStats } from '../services/farmService';
import type { Order } from '../types';
import { formatDateTime, formatPrice } from '../utils/format';
import { useSeo } from '../utils/seo';

interface DashboardStats {
  totalProducts: number;
  publishedProducts: number;
  unavailableProducts: number;
  totalCategories: number;
  totalOrders: number;
  pendingOrders: number;
  recentOrders: Order[];
}

export function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useSeo({
    title: 'Tableau de bord — Administration FERME ISHAN',
    path: '/admin',
    noIndex: true,
  });

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchDashboardStats()
      .then((data) => {
        if (active) setStats(data);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Impossible de charger les indicateurs du tableau de bord.'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const cards = stats
    ? [
        { label: 'Produits enregistrés', value: stats.totalProducts, to: '/admin/produits' },
        { label: 'Produits publiés', value: stats.publishedProducts, to: '/admin/produits' },
        {
          label: 'Produits indisponibles',
          value: stats.unavailableProducts,
          to: '/admin/produits',
        },
        { label: 'Catégories', value: stats.totalCategories, to: '/admin/categories' },
        {
          label: 'Demandes enregistrées',
          value: stats.totalOrders,
          to: '/admin/commandes',
        },
        { label: 'À confirmer / nouvelles', value: stats.pendingOrders, to: '/admin/commandes' },
      ]
    : [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#163827]">
            Tableau de bord
          </h1>
          <p className="mt-1 text-sm text-[#525E56]">
            Données en temps réel issues de votre base Supabase.
          </p>
        </div>
        <Link
          to="/admin/produits?nouveau=1"
          className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-md bg-[#163827] text-white text-sm font-medium hover:bg-[#1E4A34] transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Ajouter un produit
        </Link>
      </div>

      {error && (
        <div role="alert" className="bg-[#FDF3F2] border border-[#F0C7C2] text-[#7A271A] rounded-md p-4 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="bg-white border border-[#E1E5E0] rounded-lg p-5 h-24" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {cards.map((card) => (
            <Link
              key={card.label}
              to={card.to}
              className="bg-white border border-[#E1E5E0] rounded-lg p-5 hover:border-[#163827]/40 transition-colors"
            >
              <p className="text-xs sm:text-sm text-[#525E56]">{card.label}</p>
              <p className="mt-2 text-2xl sm:text-3xl font-semibold text-[#163827] tabular-nums">
                {card.value}
              </p>
            </Link>
          ))}
        </div>
      )}

      {/* Dernières demandes */}
      <section className="bg-white border border-[#E1E5E0] rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E1E5E0] flex items-center justify-between gap-4">
          <h2 className="text-base font-semibold text-[#18201B]">
            Dernières demandes de commande
          </h2>
          <Link
            to="/admin/commandes"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#163827] hover:underline whitespace-nowrap"
          >
            Tout voir
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {!loading && (!stats || (stats.recentOrders ?? []).length === 0) ? (
          <div className="p-8 text-center text-sm text-[#525E56]">
            Aucune demande de commande enregistrée pour le moment.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F6F7F5] text-xs text-[#525E56]">
                <tr>
                  <th className="px-5 py-3 font-medium">Référence</th>
                  <th className="px-5 py-3 font-medium">Client</th>
                  <th className="px-5 py-3 font-medium">Date</th>
                  <th className="px-5 py-3 font-medium">Montant provisoire</th>
                  <th className="px-5 py-3 font-medium">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E1E5E0]">
                {(stats?.recentOrders ?? []).map((order) => (
                  <tr key={order.id} className="hover:bg-[#F6F7F5]/60">
                    <td className="px-5 py-3 font-medium tabular-nums text-[#163827] whitespace-nowrap">
                      {order.order_reference}
                    </td>
                    <td className="px-5 py-3 text-[#18201B] whitespace-nowrap">
                      {order.customer_name}
                    </td>
                    <td className="px-5 py-3 text-[#525E56] tabular-nums whitespace-nowrap">
                      {formatDateTime(order.created_at)}
                    </td>
                    <td className="px-5 py-3 tabular-nums text-[#18201B] whitespace-nowrap">
                      {order.has_price_to_confirm
                        ? 'À confirmer'
                        : formatPrice(order.estimated_total)}
                    </td>
                    <td className="px-5 py-3 text-[#525E56] whitespace-nowrap">
                      {ORDER_STATUS_LABELS[order.status]}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
