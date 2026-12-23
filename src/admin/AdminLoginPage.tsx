import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useFarm } from '../context/FarmContext';
import { useSeo } from '../utils/seo';

export function AdminLoginPage() {
  const { settings } = useFarm();
  const { isConfigured, isAdmin, loading, authError, signIn, requestPasswordReset } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'reset'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useSeo({
    title: `Connexion administration — ${settings.farm_name}`,
    description: 'Accès privé réservé aux administrateurs autorisés de FERME ISHAN.',
    path: '/admin/connexion',
    noIndex: true,
  });

  if (!loading && isConfigured && isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setSuccess(null);
    setSubmitting(true);
    try {
      await signIn(email, password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Connexion impossible.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setSuccess(null);
    if (!email.trim()) {
      setError('Veuillez renseigner votre adresse e-mail.');
      return;
    }
    setSubmitting(true);
    try {
      await requestPasswordReset(email);
      setSuccess(
        'Si cette adresse correspond à un compte administrateur, un lien de réinitialisation vient de vous être envoyé.'
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Envoi impossible.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F7F5] flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#525E56] hover:text-[#163827] mb-5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Retour à la boutique
          </Link>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#163827]">
            {settings.farm_name}
          </h1>
          <p className="mt-1.5 text-sm text-[#525E56]">
            {mode === 'login'
              ? 'Espace d’administration sécurisé'
              : 'Réinitialiser votre mot de passe'}
          </p>
        </div>

        {!isConfigured ? (
          <div className="bg-white border border-[#E6DAC0] rounded-lg p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#7F6428]">
              Configuration Supabase requise
            </h2>
            <p className="text-sm text-[#525E56] leading-relaxed">
              L’espace d’administration utilise Supabase Auth et PostgreSQL pour protéger vos
              données. Aucun mot de passe par défaut n’est intégré au code.
            </p>
            <ol className="text-sm text-[#18201B] space-y-2 list-decimal list-inside">
              <li>Créez un projet Supabase et exécutez les scripts du dossier <code className="text-xs bg-[#F6F7F5] px-1.5 py-0.5 rounded">supabase/</code>.</li>
              <li>
                Renseignez <code className="text-xs bg-[#F6F7F5] px-1.5 py-0.5 rounded">VITE_SUPABASE_URL</code> et{' '}
                <code className="text-xs bg-[#F6F7F5] px-1.5 py-0.5 rounded">VITE_SUPABASE_ANON_KEY</code> dans vos variables d’environnement (local ou Vercel).
              </li>
              <li>Créez votre compte propriétaire dans Supabase Authentication puis ajoutez son UUID dans <code className="text-xs bg-[#F6F7F5] px-1.5 py-0.5 rounded">admin_profiles</code>.</li>
            </ol>
            <p className="text-xs text-[#525E56] pt-2 border-t border-[#E1E5E0]">
              Consultez le fichier <strong>README.md</strong> pour suivre le guide pas à pas.
            </p>
          </div>
        ) : (
          <div className="bg-white border border-[#E1E5E0] rounded-lg p-6 sm:p-8 shadow-sm">
            {(error || authError) && (
              <div
                role="alert"
                className="mb-5 bg-[#FDF3F2] border border-[#F0C7C2] text-[#7A271A] rounded-md p-3.5 text-sm"
              >
                {error || authError}
              </div>
            )}

            {success && (
              <div
                role="status"
                className="mb-5 bg-[#F3F7F4] border border-[#C6D8CC] text-[#163827] rounded-md p-3.5 text-sm"
              >
                {success}
              </div>
            )}

            {mode === 'login' ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label
                    htmlFor="admin-email"
                    className="block text-sm font-medium text-[#18201B] mb-1.5"
                  >
                    Adresse e-mail
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="votre-email@exemple.com"
                    className="w-full h-11 px-3.5 rounded-md border border-[#E1E5E0] text-sm focus:outline-none focus:border-[#163827]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-password"
                    className="block text-sm font-medium text-[#18201B] mb-1.5"
                  >
                    Mot de passe
                  </label>
                  <div className="relative">
                    <input
                      id="admin-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Votre mot de passe"
                      className="w-full h-11 pl-3.5 pr-11 rounded-md border border-[#E1E5E0] text-sm focus:outline-none focus:border-[#163827]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label={
                        showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'
                      }
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#525E56] hover:text-[#18201B]"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-11 rounded-md bg-[#163827] text-white text-sm font-semibold hover:bg-[#1E4A34] disabled:opacity-60 transition-colors mt-2"
                >
                  {submitting ? 'Connexion...' : 'Se connecter'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMode('reset');
                    setError(null);
                    setSuccess(null);
                  }}
                  className="w-full text-center text-xs font-medium text-[#525E56] hover:text-[#163827] pt-2"
                >
                  Mot de passe oublié ?
                </button>
              </form>
            ) : (
              <form onSubmit={handleReset} className="space-y-4">
                <div>
                  <label
                    htmlFor="reset-email"
                    className="block text-sm font-medium text-[#18201B] mb-1.5"
                  >
                    Adresse e-mail du compte
                  </label>
                  <input
                    id="reset-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="votre-email@exemple.com"
                    className="w-full h-11 px-3.5 rounded-md border border-[#E1E5E0] text-sm focus:outline-none focus:border-[#163827]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-11 rounded-md bg-[#163827] text-white text-sm font-semibold hover:bg-[#1E4A34] disabled:opacity-60 transition-colors"
                >
                  {submitting ? 'Envoi...' : 'Envoyer le lien de réinitialisation'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError(null);
                    setSuccess(null);
                  }}
                  className="w-full text-center text-xs font-medium text-[#525E56] hover:text-[#163827] pt-2"
                >
                  Retour à la connexion
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
