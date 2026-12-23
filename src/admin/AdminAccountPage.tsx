import { useEffect, useState, type FormEvent } from 'react';
import { LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { fetchAdminProfiles } from '../services/farmService';
import type { AdminProfile } from '../types';
import { useSeo } from '../utils/seo';

export function AdminAccountPage() {
  const { adminProfile, updatePassword, signOut } = useAuth();
  const { showToast } = useToast();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [profiles, setProfiles] = useState<AdminProfile[]>([]);

  useSeo({
    title: 'Compte administrateur — FERME ISHAN',
    path: '/admin/compte',
    noIndex: true,
  });

  useEffect(() => {
    fetchAdminProfiles()
      .then(setProfiles)
      .catch(() => {
        // Silencieux si le rôle ne permet pas de lister tous les comptes
      });
  }, []);

  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      showToast('Le mot de passe doit contenir au moins 8 caractères.', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('Les deux mots de passe ne correspondent pas.', 'error');
      return;
    }
    setSaving(true);
    try {
      await updatePassword(newPassword);
      setNewPassword('');
      setConfirmPassword('');
      showToast('Mot de passe mis à jour.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erreur de mise à jour.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#163827]">
          Compte administrateur
        </h1>
        <p className="mt-1 text-sm text-[#525E56]">
          Gérez votre mot de passe et consultez les comptes autorisés.
        </p>
      </div>

      {adminProfile && (
        <section className="bg-white border border-[#E1E5E0] rounded-lg p-6 space-y-2">
          <p className="text-sm text-[#525E56]">Compte connecté</p>
          <p className="text-base font-semibold text-[#18201B]">{adminProfile.full_name}</p>
          <p className="text-sm text-[#525E56]">
            {adminProfile.email} · Rôle : {adminProfile.role}
          </p>
        </section>
      )}

      <section className="bg-white border border-[#E1E5E0] rounded-lg p-6">
        <h2 className="text-base font-semibold text-[#163827] mb-4">
          Modifier le mot de passe
        </h2>
        <form onSubmit={handlePasswordChange} className="space-y-4">
          <div>
            <label htmlFor="acc-pw1" className="block text-sm font-medium text-[#18201B] mb-1.5">
              Nouveau mot de passe (8 caractères minimum)
            </label>
            <input
              id="acc-pw1"
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full h-11 px-3.5 rounded-md border border-[#E1E5E0] text-sm"
            />
          </div>
          <div>
            <label htmlFor="acc-pw2" className="block text-sm font-medium text-[#18201B] mb-1.5">
              Confirmer le nouveau mot de passe
            </label>
            <input
              id="acc-pw2"
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full h-11 px-3.5 rounded-md border border-[#E1E5E0] text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="h-11 px-5 rounded-md bg-[#163827] text-white text-sm font-semibold hover:bg-[#1E4A34] disabled:opacity-60"
          >
            {saving ? 'Mise à jour...' : 'Mettre à jour le mot de passe'}
          </button>
        </form>
      </section>

      {profiles.length > 0 && (
        <section className="bg-white border border-[#E1E5E0] rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E1E5E0]">
            <h2 className="text-base font-semibold text-[#163827]">
              Comptes administrateurs autorisés
            </h2>
          </div>
          <ul className="divide-y divide-[#E1E5E0]">
            {profiles.map((p) => (
              <li key={p.id} className="px-6 py-3.5 flex items-center justify-between gap-4 text-sm">
                <div>
                  <p className="font-medium text-[#18201B]">{p.full_name}</p>
                  <p className="text-xs text-[#525E56]">{p.email}</p>
                </div>
                <span className="text-xs text-[#525E56]">
                  {p.role} · {p.is_active ? 'Actif' : 'Inactif'}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="pt-2">
        <button
          type="button"
          onClick={() => void signOut()}
          className="inline-flex items-center gap-2 h-11 px-5 rounded-md border border-[#E1E5E0] bg-white text-sm font-medium text-[#912018] hover:border-[#912018]"
        >
          <LogOut className="w-4 h-4" />
          Se déconnecter
        </button>
      </div>
    </div>
  );
}
