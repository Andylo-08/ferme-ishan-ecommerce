import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { INITIAL_CATEGORIES, INITIAL_FARM_SETTINGS } from '../lib/constants';
import { fetchCategories, fetchFarmSettings } from '../services/farmService';
import type { Category, FarmSettings } from '../types';

interface FarmContextValue {
  settings: FarmSettings;
  categories: Category[];
  loading: boolean;
  error: string | null;
  refreshFarmData: () => Promise<void>;
}

const FarmContext = createContext<FarmContextValue | null>(null);

export function FarmProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<FarmSettings>(INITIAL_FARM_SETTINGS);
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const refreshFarmData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [nextSettings, nextCategories] = await Promise.all([
        fetchFarmSettings(),
        fetchCategories(false),
      ]);
      setSettings(nextSettings ?? INITIAL_FARM_SETTINGS);
      setCategories(Array.isArray(nextCategories) ? nextCategories : INITIAL_CATEGORIES);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Impossible de récupérer les informations de FERME ISHAN.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshFarmData();
  }, [refreshFarmData]);

  const value = useMemo(
    () => ({ settings, categories, loading, error, refreshFarmData }),
    [settings, categories, loading, error, refreshFarmData]
  );

  return <FarmContext.Provider value={value}>{children}</FarmContext.Provider>;
}

export function useFarm(): FarmContextValue {
  const ctx = useContext(FarmContext);
  if (!ctx) {
    throw new Error('useFarm doit être utilisé dans un FarmProvider.');
  }
  return ctx;
}
