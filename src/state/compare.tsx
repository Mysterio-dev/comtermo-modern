import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

/** Ключ localStorage для списка сравнения. */
const STORAGE_KEY = 'comtermo:compare';

/** Сколько товаров можно сравнивать одновременно. */
export const MAX_COMPARE = 4;

/** Читает список id из localStorage; при ошибке — пустой список. */
function readStoredIds(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];

    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter((id): id is string => typeof id === 'string')
      .slice(0, MAX_COMPARE);
  } catch {
    return [];
  }
}

interface CompareContextValue {
  /** id товаров в сравнении (в порядке добавления). */
  ids: string[];
  count: number;
  max: number;
  /** Достигнут ли лимит сравнения. */
  isFull: boolean;
  has: (productId: string) => boolean;
  /** Добавляет товар к сравнению или убирает его оттуда (с учётом лимита). */
  toggle: (productId: string) => void;
  remove: (productId: string) => void;
  clear: () => void;
}

const CompareContext = createContext<CompareContextValue | null>(null);

/**
 * Сравнение товаров: не более {@link MAX_COMPARE} позиций, список хранится
 * в localStorage и переживает перезагрузку страницы.
 */
export function CompareProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>(readStoredIds);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch {
      // Хранилище недоступно — сравнение работает в памяти.
    }
  }, [ids]);

  const toggle = useCallback((productId: string) => {
    setIds((current) => {
      if (current.includes(productId)) {
        return current.filter((id) => id !== productId);
      }

      if (current.length >= MAX_COMPARE) return current;

      return [...current, productId];
    });
  }, []);

  const remove = useCallback((productId: string) => {
    setIds((current) => current.filter((id) => id !== productId));
  }, []);

  const clear = useCallback(() => setIds([]), []);

  const value = useMemo<CompareContextValue>(
    () => ({
      ids,
      count: ids.length,
      max: MAX_COMPARE,
      isFull: ids.length >= MAX_COMPARE,
      has: (productId: string) => ids.includes(productId),
      toggle,
      remove,
      clear,
    }),
    [ids, toggle, remove, clear],
  );

  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
}

/** Доступ к сравнению товаров. */
export function useCompare(): CompareContextValue {
  const context = useContext(CompareContext);

  if (!context) {
    throw new Error('useCompare должен использоваться внутри <CompareProvider>.');
  }

  return context;
}
