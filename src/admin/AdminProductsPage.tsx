import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Copy, Edit2, Eye, EyeOff, Plus, Search, Trash2 } from 'lucide-react';
import { ConfirmModal } from '../components/ConfirmModal';
import { SafeImage } from '../components/SafeImage';
import { useToast } from '../context/ToastContext';
import { AVAILABILITY_STATUS_LABELS } from '../lib/constants';
import {
  deleteProduct,
  duplicateProduct,
  fetchAllProductsAdmin,
  fetchCategories,
  getPrimaryProductImage,
  updateProduct,
} from '../services/farmService';
import type { Category, Product } from '../types';
import { formatPrice } from '../utils/format';
import { useSeo } from '../utils/seo';
import { AdminProductFormModal } from './AdminProductFormModal';

export function AdminProductsPage() {
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');

  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  useSeo({
    title: 'Produits — Administration FERME ISHAN',
    path: '/admin/produits',
    noIndex: true,
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [prods, cats] = await Promise.all([
        fetchAllProductsAdmin(),
        fetchCategories(true),
      ]);
      setProducts(prods);
      setCategories(cats);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de charger les produits.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    if (searchParams.get('nouveau') === '1') {
      setEditingProduct(null);
      setFormOpen(true);
      const next = new URLSearchParams(searchParams);
      next.delete('nouveau');
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (filterCategory !== 'all' && p.category_id !== filterCategory) return false;
      if (q) {
        const text = `${p.name} ${p.reference ?? ''} ${p.category?.name ?? ''} ${p.species_or_breed ?? ''}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [products, searchQuery, filterCategory]);

  const handleTogglePublished = async (product: Product) => {
    try {
      await updateProduct(product.id, { is_published: !product.is_published });
      showToast(
        product.is_published ? 'Produit dépublié.' : 'Produit publié sur la boutique.',
        'success'
      );
      void loadData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erreur de mise à jour.', 'error');
    }
  };

  const handleToggleAvailability = async (product: Product) => {
    const nextStatus =
      product.availability_status === 'available' ? 'unavailable' : 'available';
    try {
      await updateProduct(product.id, { availability_status: nextStatus });
      showToast(`Statut mis à jour : ${AVAILABILITY_STATUS_LABELS[nextStatus]}.`, 'success');
      void loadData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erreur de mise à jour.', 'error');
    }
  };

  const handleDuplicate = async (product: Product) => {
    try {
      await duplicateProduct(product);
      showToast('Produit dupliqué en brouillon.', 'success');
      void loadData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Duplication impossible.', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteProduct(deleteTarget);
      showToast('Produit supprimé.', 'success');
      setDeleteTarget(null);
      void loadData();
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
            Produits
          </h1>
          <p className="mt-1 text-sm text-[#525E56]">
            Ajoutez, modifiez, publiez ou retirez vos produits et gérez leurs photos et stocks.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingProduct(null);
            setFormOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-md bg-[#163827] text-white text-sm font-medium hover:bg-[#1E4A34] self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Ajouter un produit
        </button>
      </div>

      {/* Filtres */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#525E56] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher par nom, référence ou race..."
            className="w-full h-11 pl-10 pr-3.5 rounded-md border border-[#E1E5E0] bg-white text-sm focus:outline-none focus:border-[#163827]"
          />
        </div>
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          aria-label="Filtrer par catégorie"
          className="h-11 px-3 rounded-md border border-[#E1E5E0] bg-white text-sm sm:w-56 focus:outline-none focus:border-[#163827]"
        >
          <option value="all">Toutes les catégories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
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
        <p className="text-sm text-[#525E56] py-8">Chargement des produits...</p>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-white border border-[#E1E5E0] rounded-lg p-10 text-center">
          <p className="text-sm text-[#525E56]">
            {products.length === 0
              ? 'Aucun produit enregistré pour le moment.'
              : 'Aucun produit ne correspond à votre filtre.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {filteredProducts.map((product) => {
            const img = getPrimaryProductImage(product);
            const isAvailable = product.availability_status === 'available';

            return (
              <div
                key={product.id}
                className="bg-white border border-[#E1E5E0] rounded-lg p-4 flex flex-col sm:flex-row sm:items-center gap-4"
              >
                <div className="w-full sm:w-24 h-40 sm:h-20 rounded-md overflow-hidden bg-[#F6F7F5] shrink-0">
                  <SafeImage
                    src={img?.image_url}
                    alt={product.name}
                    fallbackLabel={product.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#525E56]">
                    <span>{product.category?.name ?? 'Sans catégorie'}</span>
                    <span aria-hidden="true">·</span>
                    <span>{product.is_published ? 'Publié' : 'Brouillon'}</span>
                    <span aria-hidden="true">·</span>
                    <span className={isAvailable ? 'text-[#2E6A48]' : 'text-[#8B3A2B]'}>
                      {AVAILABILITY_STATUS_LABELS[product.availability_status]}
                    </span>
                    {product.stock_quantity !== null && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">Stock : {product.stock_quantity}</span>
                      </>
                    )}
                  </div>
                  <h2 className="text-base font-semibold text-[#18201B] truncate">
                    {product.name}
                  </h2>
                  <p className="text-sm font-medium tabular-nums text-[#163827]">
                    {formatPrice(product.price, product.price_on_request)}{' '}
                    <span className="text-xs font-normal text-[#525E56]">· {product.unit}</span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#E1E5E0]">
                  <button
                    type="button"
                    onClick={() => handleToggleAvailability(product)}
                    className="h-9 px-3 rounded-md border border-[#E1E5E0] text-xs font-medium text-[#18201B] hover:border-[#163827]"
                  >
                    {isAvailable ? 'Marquer indisponible' : 'Marquer disponible'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTogglePublished(product)}
                    title={product.is_published ? 'Dépublier' : 'Publier'}
                    className="h-9 w-9 inline-flex items-center justify-center rounded-md border border-[#E1E5E0] text-[#525E56] hover:text-[#163827]"
                  >
                    {product.is_published ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDuplicate(product)}
                    title="Dupliquer"
                    className="h-9 w-9 inline-flex items-center justify-center rounded-md border border-[#E1E5E0] text-[#525E56] hover:text-[#163827]"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProduct(product);
                      setFormOpen(true);
                    }}
                    title="Modifier"
                    className="h-9 w-9 inline-flex items-center justify-center rounded-md border border-[#E1E5E0] text-[#525E56] hover:text-[#163827]"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(product)}
                    title="Supprimer"
                    className="h-9 w-9 inline-flex items-center justify-center rounded-md border border-[#E1E5E0] text-[#525E56] hover:text-[#912018]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <AdminProductFormModal
        open={formOpen}
        product={editingProduct}
        categories={categories}
        onClose={() => setFormOpen(false)}
        onSaved={() => {
          showToast(
            editingProduct ? 'Produit mis à jour.' : 'Produit ajouté.',
            'success'
          );
          void loadData();
        }}
      />

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Supprimer ce produit ?"
        description={
          deleteTarget
            ? `Le produit « ${deleteTarget.name} » et ses photos associées seront définitivement supprimés.`
            : undefined
        }
        confirmLabel="Supprimer"
        destructive
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
