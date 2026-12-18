import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

/** Ключ localStorage для избранных товаров. */
const STORAGE_KEY = 'comtermo:favorites';

/** Читает список id из localStorage; при ошибке — пустой список. */
function readStoredIds(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];

    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === 'string')
      : [];
  } catch {
    return [];
  }
}

interface FavoritesContextValue {
  /** id товаров в избранном (в порядке добавления). */
  ids: string[];
  count: number;
  has: (productId: string) => boolean;
  /** Добавляет товар в избранное или убирает его оттуда. */
  toggle: (productId: string) => void;
  remove: (productId: string) => void;
  clear: () => void;
}

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

/**
 * Избранные товары. Список хранится в localStorage, поэтому переживает
 * перезагрузку страницы; при недоступном хранилище живёт только в памяти.
 */
export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>(readStoredIds);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch {
      // Хранилище недоступно (приватный режим) — избранное работает в памяти.
    }
  }, [ids]);

  const toggle = useCallback((productId: string) => {
    setIds((current) =>
      current.includes(productId)
        ? current.filter((id) => id !== productId)
        : [...current, productId],
    );
  }, []);

  const remove = useCallback((productId: string) => {
    setIds((current) => current.filter((id) => id !== productId));
  }, []);

  const clear = useCallback(() => setIds([]), []);

  const value = useMemo<FavoritesContextValue>(
    () => ({
      ids,
      count: ids.length,
      has: (productId: string) => ids.includes(productId),
      toggle,
      remove,
      clear,
    }),
    [ids, toggle, remove, clear],
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

/** Доступ к избранному. */
export function useFavorites(): FavoritesContextValue {
  const context = useContext(FavoritesContext);

  if (!context) {
    throw new Error('useFavorites должен использоваться внутри <FavoritesProvider>.');
  }

  return context;
}
