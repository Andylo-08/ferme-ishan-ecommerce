import type { Session, User } from '@supabase/supabase-js';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { SITE_URL } from '../lib/constants';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { AdminProfile } from '../types';

interface AuthContextValue {
  isConfigured: boolean;
  session: Session | null;
  user: User | null;
  adminProfile: AdminProfile | null;
  isAdmin: boolean;
  loading: boolean;
  authError: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<void>;
  updatePassword: (newPassword: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [adminProfile, setAdminProfile] = useState<AdminProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [authError, setAuthError] = useState<string | null>(null);

  const loadAdminProfile = useCallback(async (userId: string) => {
    if (!supabase) {
      setAdminProfile(null);
      return;
    }
    const { data, error } = await supabase
      .from('admin_profiles')
      .select('*')
      .eq('id', userId)
      .eq('is_active', true)
      .maybeSingle();

    if (error || !data) {
      setAdminProfile(null);
      if (error) {
        setAuthError("Impossible de vérifier vos droits d'administration.");
      } else {
        setAuthError(
          "Ce compte n'est pas autorisé à accéder à l'administration de FERME ISHAN."
        );
      }
      return;
    }

    setAuthError(null);
    setAdminProfile(data as AdminProfile);
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }

    const client = supabase;
    let isMounted = true;

    const bootstrap = async () => {
      try {
        const { data } = await client.auth.getSession();
        if (!isMounted) return;
        setSession(data.session);
        if (data.session?.user) {
          await loadAdminProfile(data.session.user.id);
        } else {
          setAdminProfile(null);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    void bootstrap();

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession?.user) {
        void loadAdminProfile(nextSession.user.id);
      } else {
        setAdminProfile(null);
        setAuthError(null);
      }
    });

    return () => {
      isMounted = false;
      listener.subscription.unsubscribe();
    };
  }, [loadAdminProfile]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      if (!supabase) {
        throw new Error(
          "Supabase n'est pas encore configuré. Configurez VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY."
        );
      }
      setAuthError(null);
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        throw new Error('Adresse e-mail ou mot de passe incorrect.');
      }

      if (data.user) {
        const { data: profile, error: profileErr } = await supabase
          .from('admin_profiles')
          .select('*')
          .eq('id', data.user.id)
          .eq('is_active', true)
          .maybeSingle();

        if (profileErr || !profile) {
          await supabase.auth.signOut();
          throw new Error(
            "Ce compte n'est pas enregistré comme administrateur actif dans FERME ISHAN."
          );
        }
        setAdminProfile(profile as AdminProfile);
      }
    },
    []
  );

  const signOut = useCallback(async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setSession(null);
    setAdminProfile(null);
    setAuthError(null);
  }, []);

  const requestPasswordReset = useCallback(async (email: string) => {
    if (!supabase) {
      throw new Error("Supabase n'est pas configuré.");
    }
    const redirectOrigin =
      typeof window !== 'undefined' ? window.location.origin : SITE_URL;
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${redirectOrigin}/admin/connexion`,
    });
    if (error) {
      throw new Error(
        "Impossible d'envoyer le lien de réinitialisation. Vérifiez l'adresse e-mail."
      );
    }
  }, []);

  const updatePassword = useCallback(async (newPassword: string) => {
    if (!supabase) {
      throw new Error("Supabase n'est pas configuré.");
    }
    if (newPassword.length < 8) {
      throw new Error('Le mot de passe doit contenir au moins 8 caractères.');
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      throw new Error(`Mise à jour du mot de passe impossible : ${error.message}`);
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      isConfigured: isSupabaseConfigured,
      session,
      user: session?.user ?? null,
      adminProfile,
      isAdmin: Boolean(session?.user && adminProfile?.is_active),
      loading,
      authError,
      signIn,
      signOut,
      requestPasswordReset,
      updatePassword,
    }),
    [session, adminProfile, loading, authError, signIn, signOut, requestPasswordReset, updatePassword]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth doit être utilisé dans un AuthProvider.');
  }
  return ctx;
}
