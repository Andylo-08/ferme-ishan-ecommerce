import { useCallback, useEffect, useMemo, useState } from 'react';
import { MessageCircle, Trash2 } from 'lucide-react';
import { ConfirmModal } from '../components/ConfirmModal';
import { useToast } from '../context/ToastContext';
import { ORDER_STATUS_LABELS, ORDER_STATUS_LIST } from '../lib/constants';
import { deleteOrder, fetchOrdersAdmin, updateOrderStatus } from '../services/farmService';
import type { Order, OrderStatus } from '../types';
import { buildWhatsAppUrl, formatDateTime, formatPrice } from '../utils/format';
import { useSeo } from '../utils/seo';

export function AdminOrdersPage() {
  const { showToast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Order | null>(null);
  const [deleting, setDeleting] = useState(false);

  useSeo({
    title: 'Commandes — Administration FERME ISHAN',
    path: '/admin/commandes',
    noIndex: true,
  });

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await fetchOrdersAdmin();
      setOrders(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de chargement.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  const filtered = useMemo(() => {
    if (statusFilter === 'all') return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  const handleStatusChange = async (orderId: string, nextStatus: OrderStatus) => {
    try {
      await updateOrderStatus(orderId, nextStatus);
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
      );
      if (selectedOrder?.id === orderId) {
        setSelectedOrder((prev) => (prev ? { ...prev, status: nextStatus } : null));
      }
      showToast(`Statut modifié : ${ORDER_STATUS_LABELS[nextStatus]}.`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Mise à jour impossible.', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteOrder(deleteTarget.id);
      showToast('Demande supprimée.', 'success');
      if (selectedOrder?.id === deleteTarget.id) setSelectedOrder(null);
      setDeleteTarget(null);
      void loadOrders();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Suppression impossible.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#163827]">
            Demandes de commande
          </h1>
          <p className="mt-1 text-sm text-[#525E56]">
            Faites évoluer manuellement chaque statut après confirmation sur WhatsApp ou téléphone.
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as OrderStatus | 'all')}
          aria-label="Filtrer par statut"
          className="h-11 px-3 rounded-md border border-[#E1E5E0] bg-white text-sm sm:w-56"
        >
          <option value="all">Tous les statuts</option>
          {ORDER_STATUS_LIST.map((st) => (
            <option key={st} value={st}>
              {ORDER_STATUS_LABELS[st]}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div role="alert" className="bg-[#FDF3F2] border border-[#F0C7C2] text-[#7A271A] rounded-md p-4 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-[#525E56] py-8">Chargement des demandes...</p>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-[#E1E5E0] rounded-lg p-10 text-center text-sm text-[#525E56]">
          Aucune demande de commande pour ce filtre.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Liste */}
          <div className="lg:col-span-7 space-y-3">
            {filtered.map((order) => (
              <div
                key={order.id}
                onClick={() => setSelectedOrder(order)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') setSelectedOrder(order);
                }}
                className={`bg-white border rounded-lg p-4 cursor-pointer transition-colors ${
                  selectedOrder?.id === order.id
                    ? 'border-[#163827] ring-1 ring-[#163827]'
                    : 'border-[#E1E5E0] hover:border-[#2E6A48]/50'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold tabular-nums text-[#163827]">
                    {order.order_reference}
                  </span>
                  <span className="text-xs font-medium text-[#525E56]">
                    {ORDER_STATUS_LABELS[order.status]}
                  </span>
                </div>
                <p className="mt-1 text-base font-semibold text-[#18201B]">
                  {order.customer_name}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-[#525E56] tabular-nums">
                  <span>{order.customer_phone}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {order.delivery_method === 'delivery' ? 'Livraison' : 'Retrait sur place'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{order.payment_method}</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatDateTime(order.created_at)}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Détail */}
          <div className="lg:col-span-5 lg:sticky lg:top-6">
            {selectedOrder ? (
              <div className="bg-white border border-[#E1E5E0] rounded-lg p-5 space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs tabular-nums text-[#7F6428] font-semibold">
                      {selectedOrder.order_reference}
                    </p>
                    <h2 className="text-lg font-semibold text-[#18201B] mt-0.5">
                      {selectedOrder.customer_name}
                    </h2>
                    <p className="text-sm text-[#525E56] tabular-nums">
                      {selectedOrder.customer_phone}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(selectedOrder)}
                    aria-label="Supprimer cette demande"
                    className="p-2 text-[#525E56] hover:text-[#912018]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div>
                  <label htmlFor="order-status-select" className="block text-xs font-medium text-[#525E56] mb-1.5">
                    Statut de la demande (manuel)
                  </label>
                  <select
                    id="order-status-select"
                    value={selectedOrder.status}
                    onChange={(e) =>
                      handleStatusChange(selectedOrder.id, e.target.value as OrderStatus)
                    }
                    className="w-full h-10 px-3 rounded-md border border-[#E1E5E0] text-sm bg-white"
                  >
                    {ORDER_STATUS_LIST.map((st) => (
                      <option key={st} value={st}>
                        {ORDER_STATUS_LABELS[st]}
                      </option>
                    ))}
                  </select>
                </div>

                <dl className="border-t border-[#E1E5E0] pt-4 space-y-2 text-sm">
                  <div className="flex justify-between gap-3">
                    <dt className="text-[#525E56]">Réception</dt>
                    <dd className="font-medium text-[#18201B]">
                      {selectedOrder.delivery_method === 'delivery'
                        ? 'Livraison à domicile'
                        : 'Retrait sur place'}
                    </dd>
                  </div>
                  {selectedOrder.delivery_address && (
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#525E56]">Adresse</dt>
                      <dd className="text-right text-[#18201B]">
                        {selectedOrder.delivery_address}
                      </dd>
                    </div>
                  )}
                  <div className="flex justify-between gap-3">
                    <dt className="text-[#525E56]">Paiement préféré</dt>
                    <dd className="font-medium text-[#18201B]">
                      {selectedOrder.payment_method}
                    </dd>
                  </div>
                </dl>

                {selectedOrder.customer_comment && (
                  <div className="bg-[#F6F7F5] rounded-md p-3 text-sm text-[#525E56]">
                    <p className="text-xs font-medium text-[#18201B] mb-1">Commentaire client</p>
                    <p>{selectedOrder.customer_comment}</p>
                  </div>
                )}

                <div className="border-t border-[#E1E5E0] pt-4 space-y-2">
                  <h3 className="text-sm font-semibold text-[#18201B]">Produits</h3>
                  <ul className="divide-y divide-[#E1E5E0]/70 text-sm">
                    {(selectedOrder.items ?? []).map((item) => (
                      <li key={item.id} className="py-2 flex justify-between gap-3">
                        <div>
                          <p className="font-medium text-[#18201B]">
                            {item.product_name_snapshot}
                          </p>
                          <p className="text-xs text-[#525E56] tabular-nums">
                            {item.quantity} × {item.unit_snapshot}
                          </p>
                        </div>
                        <span className="tabular-nums text-right shrink-0">
                          {item.price_to_confirm
                            ? 'À confirmer'
                            : formatPrice(item.line_total)}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="pt-2 border-t border-[#E1E5E0] flex justify-between text-sm font-semibold text-[#163827]">
                    <span>Total provisoire</span>
                    <span className="tabular-nums">
                      {selectedOrder.has_price_to_confirm
                        ? selectedOrder.subtotal
                          ? `${formatPrice(selectedOrder.subtotal)} + à confirmer`
                          : 'À confirmer'
                        : formatPrice(selectedOrder.estimated_total)}
                    </span>
                  </div>
                </div>

                <a
                  href={buildWhatsAppUrl(
                    selectedOrder.customer_phone,
                    `Bonjour ${selectedOrder.customer_name}, concernant votre demande ${selectedOrder.order_reference} auprès de FERME ISHAN : `
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full h-11 rounded-md bg-[#163827] text-white text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-[#1E4A34]"
                >
                  <MessageCircle className="w-4 h-4" />
                  Répondre au client sur WhatsApp
                </a>
              </div>
            ) : (
              <div className="bg-white border border-[#E1E5E0] rounded-lg p-8 text-center text-sm text-[#525E56]">
                Sélectionnez une demande dans la liste pour afficher ses détails.
              </div>
            )}
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Supprimer cette demande ?"
        description={
          deleteTarget
            ? `La demande ${deleteTarget.order_reference} sera définitivement supprimée.`
            : undefined
        }
        confirmLabel="Supprimer"
        destructive
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
