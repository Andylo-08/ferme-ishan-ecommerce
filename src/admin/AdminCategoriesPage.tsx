import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { ArrowDown, ArrowUp, Edit2, Plus, Trash2, Upload, X } from 'lucide-react';
import { ConfirmModal } from '../components/ConfirmModal';
import { SafeImage } from '../components/SafeImage';
import { useFarm } from '../context/FarmContext';
import { useToast } from '../context/ToastContext';
import {
  countProductsInCategory,
  createCategory,
  deleteCategoryWithOptionalReassign,
  fetchCategories,
  updateCategory,
  uploadFarmImage,
} from '../services/farmService';
import type { Category } from '../types';
import { useSeo } from '../utils/seo';

export function AdminCategoriesPage() {
  const { refreshFarmData } = useFarm();
  const { showToast } = useToast();

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [storagePath, setStoragePath] = useState<string | null>(null);
  const [isActive, setIsActive] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [linkedProductsCount, setLinkedProductsCount] = useState(0);
  const [reassignTargetId, setReassignTargetId] = useState<string>('');
  const [deleting, setDeleting] = useState(false);

  useSeo({
    title: 'Catégories — Administration FERME ISHAN',
    path: '/admin/categories',
    noIndex: true,
  });

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await fetchCategories(true);
      setCategories(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de chargement.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setDescription('');
    setImageUrl(null);
    setStoragePath(null);
    setIsActive(true);
    setModalOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setName(cat.name);
    setDescription(cat.description);
    setImageUrl(cat.image_url);
    setStoragePath(cat.storage_path ?? null);
    setIsActive(cat.is_active);
    setModalOpen(true);
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadFarmImage(file, 'categories');
      setImageUrl(res.publicUrl);
      setStoragePath(res.storagePath);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload impossible.', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (saving || uploading) return;
    if (!name.trim()) return;
    setSaving(true);
    try {
      if (editing) {
        await updateCategory(editing.id, {
          name,
          description,
          image_url: imageUrl,
          storage_path: storagePath,
          is_active: isActive,
        });
        showToast('Catégorie modifiée.', 'success');
      } else {
        await createCategory({
          name,
          description,
          image_url: imageUrl,
          storage_path: storagePath,
          display_order: categories.length + 1,
          is_active: isActive,
        });
        showToast('Catégorie créée.', 'success');
      }
      setModalOpen(false);
      await loadCategories();
      await refreshFarmData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erreur d’enregistrement.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const moveOrder = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= categories.length) return;
    const current = categories[index];
    const swap = categories[targetIndex];
    try {
      await Promise.all([
        updateCategory(current.id, { display_order: swap.display_order }),
        updateCategory(swap.id, { display_order: current.display_order }),
      ]);
      await loadCategories();
      await refreshFarmData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Réorganisation impossible.', 'error');
    }
  };

  const requestDelete = async (cat: Category) => {
    try {
      const count = await countProductsInCategory(cat.id);
      setLinkedProductsCount(count);
      setReassignTargetId('');
      setDeleteTarget(cat);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Vérification impossible.', 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteCategoryWithOptionalReassign(
        deleteTarget.id,
        linkedProductsCount > 0 ? reassignTargetId || null : undefined
      );
      showToast('Catégorie supprimée.', 'success');
      setDeleteTarget(null);
      await loadCategories();
      await refreshFarmData();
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
            Catégories
          </h1>
          <p className="mt-1 text-sm text-[#525E56]">
            Gérez le nom, la description, l’image et l’ordre d’affichage de vos catégories.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-md bg-[#163827] text-white text-sm font-medium hover:bg-[#1E4A34] self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Ajouter une catégorie
        </button>
      </div>

      {error && (
        <div role="alert" className="bg-[#FDF3F2] border border-[#F0C7C2] text-[#7A271A] rounded-md p-4 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-[#525E56] py-8">Chargement des catégories...</p>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {categories.map((cat, idx) => (
            <div
              key={cat.id}
              className="bg-white border border-[#E1E5E0] rounded-lg p-4 flex flex-col sm:flex-row sm:items-center gap-4"
            >
              <div className="w-full sm:w-28 h-36 sm:h-20 rounded-md overflow-hidden bg-[#F6F7F5] shrink-0">
                <SafeImage
                  src={cat.image_url}
                  alt={cat.name}
                  fallbackLabel={cat.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 text-xs text-[#525E56]">
                  <span className="tabular-nums">Ordre {cat.display_order}</span>
                  <span aria-hidden="true">·</span>
                  <span>{cat.is_active ? 'Active' : 'Masquée'}</span>
                </div>
                <h2 className="text-base font-semibold text-[#18201B] mt-0.5">{cat.name}</h2>
                <p className="text-sm text-[#525E56] mt-0.5">{cat.description}</p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveOrder(idx, -1)}
                  aria-label="Monter"
                  className="h-9 w-9 inline-flex items-center justify-center rounded-md border border-[#E1E5E0] text-[#525E56] hover:text-[#163827] disabled:opacity-30"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={idx === categories.length - 1}
                  onClick={() => moveOrder(idx, 1)}
                  aria-label="Descendre"
                  className="h-9 w-9 inline-flex items-center justify-center rounded-md border border-[#E1E5E0] text-[#525E56] hover:text-[#163827] disabled:opacity-30"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(cat)}
                  aria-label="Modifier"
                  className="h-9 w-9 inline-flex items-center justify-center rounded-md border border-[#E1E5E0] text-[#525E56] hover:text-[#163827]"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => requestDelete(cat)}
                  aria-label="Supprimer"
                  className="h-9 w-9 inline-flex items-center justify-center rounded-md border border-[#E1E5E0] text-[#525E56] hover:text-[#912018]"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal création/édition */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#E1E5E0] rounded-lg w-full max-w-lg p-6 shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold text-[#163827]">
                {editing ? 'Modifier la catégorie' : 'Nouvelle catégorie'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Fermer"
                className="p-1 text-[#525E56]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label htmlFor="cat-name" className="block text-sm font-medium text-[#18201B] mb-1.5">
                  Nom <span className="text-[#912018]">*</span>
                </label>
                <input
                  id="cat-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-md border border-[#E1E5E0] text-sm focus:outline-none focus:border-[#163827]"
                />
              </div>

              <div>
                <label htmlFor="cat-desc" className="block text-sm font-medium text-[#18201B] mb-1.5">
                  Description
                </label>
                <textarea
                  id="cat-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-3.5 rounded-md border border-[#E1E5E0] text-sm focus:outline-none focus:border-[#163827]"
                />
              </div>

              <div className="space-y-2">
                <span className="block text-sm font-medium text-[#18201B]">Image</span>
                {imageUrl && (
                  <div className="aspect-[16/9] max-w-[240px] rounded-md overflow-hidden border border-[#E1E5E0]">
                    <SafeImage src={imageUrl} alt={name || 'Catégorie'} className="w-full h-full object-cover" />
                  </div>
                )}
                <label className="cursor-pointer inline-flex items-center gap-2 h-10 px-4 rounded-md border border-[#163827]/35 text-xs font-medium text-[#163827] hover:bg-[#F3F7F4]">
                  <Upload className="w-4 h-4" />
                  {uploading ? 'Envoi...' : 'Charger une image'}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    disabled={uploading}
                    onChange={handleImageUpload}
                    className="sr-only"
                  />
                </label>
              </div>

              <label className="inline-flex items-center gap-2.5 text-sm text-[#18201B] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 accent-[#163827]"
                />
                Catégorie visible sur le site
              </label>

              <div className="pt-4 flex justify-end gap-2.5 border-t border-[#E1E5E0]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-10 px-4 rounded-md border border-[#E1E5E0] text-sm font-medium"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="h-10 px-5 rounded-md bg-[#163827] text-white text-sm font-semibold disabled:opacity-60"
                >
                  {saving ? 'Enregistrement...' : 'Enregistrer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal confirmation suppression avec sécurité produits liés */}
      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Supprimer cette catégorie ?"
        description={
          deleteTarget
            ? linkedProductsCount > 0
              ? `Attention : cette catégorie contient actuellement ${linkedProductsCount} produit(s). Choisissez une autre catégorie vers laquelle les transférer avant la suppression (ou laisser sans catégorie).`
              : `La catégorie « ${deleteTarget.name} » sera définitivement supprimée.`
            : undefined
        }
        confirmLabel={linkedProductsCount > 0 ? 'Transférer et supprimer' : 'Supprimer'}
        destructive
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      >
        {linkedProductsCount > 0 && deleteTarget && (
          <div>
            <label
              htmlFor="reassign-category"
              className="block text-xs font-medium text-[#18201B] mb-1.5"
            >
              Catégorie de destination
            </label>
            <select
              id="reassign-category"
              value={reassignTargetId}
              onChange={(e) => setReassignTargetId(e.target.value)}
              className="w-full h-10 px-3 rounded-md border border-[#E1E5E0] text-sm bg-white"
            >
              <option value="">Aucune catégorie (détacher les produits)</option>
              {categories
                .filter((c) => c.id !== deleteTarget.id)
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
            </select>
          </div>
        )}
      </ConfirmModal>
    </div>
  );
}
