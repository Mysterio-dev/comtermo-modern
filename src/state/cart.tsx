import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

/** Позиция корзины. */
export interface CartLine {
  productId: string;
  name: string;
  price: number;
  quantity: number;
}

/** Товар, который можно положить в корзину. */
export interface CartItemInput {
  id: string;
  name: string;
  price: number;
}

interface CartContextValue {
  lines: CartLine[];
  /** Общее количество единиц товара — для счётчика в шапке. */
  totalCount: number;
  totalPrice: number;
  addItem: (item: CartItemInput, quantity?: number) => void;
  /** Меняет количество позиции; 0 или меньше — удаляет позицию. */
  updateQuantity: (productId: string, quantity: number) => void;
  /** Убирает товар из корзины. */
  removeItem: (productId: string) => void;
  /** Последняя добавленная позиция — для всплывающего уведомления. */
  lastAdded: { name: string; quantity: number } | null;
  dismissLastAdded: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

/**
 * Простая корзина в памяти приложения.
 * Без сохранения между сессиями — в продакшене здесь будет API/`localStorage`.
 */
export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [lastAdded, setLastAdded] = useState<{ name: string; quantity: number } | null>(null);

  const addItem = useCallback((item: CartItemInput, quantity = 1) => {
    setLines((current) => {
      const existing = current.find((line) => line.productId === item.id);

      if (existing) {
        return current.map((line) =>
          line.productId === item.id ? { ...line, quantity: line.quantity + quantity } : line,
        );
      }

      return [...current, { productId: item.id, name: item.name, price: item.price, quantity }];
    });

    // Новый объект каждый раз — уведомление перезапускает свой таймер.
    setLastAdded({ name: item.name, quantity });
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    setLines((current) =>
      quantity <= 0
        ? current.filter((line) => line.productId !== productId)
        : current.map((line) => (line.productId === productId ? { ...line, quantity } : line)),
    );
  }, []);

  const removeItem = useCallback((productId: string) => {
    setLines((current) => current.filter((line) => line.productId !== productId));
  }, []);

  const dismissLastAdded = useCallback(() => setLastAdded(null), []);

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      totalCount: lines.reduce((sum, line) => sum + line.quantity, 0),
      totalPrice: lines.reduce((sum, line) => sum + line.price * line.quantity, 0),
      addItem,
      updateQuantity,
      removeItem,
      lastAdded,
      dismissLastAdded,
    }),
    [lines, addItem, updateQuantity, removeItem, lastAdded, dismissLastAdded],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

/** Доступ к корзине. */
export function useCart(): CartContextValue {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error('useCart должен использоваться внутри <CartProvider>.');
  }

  return context;
}

/**
 * Сколько единиц товара уже в корзине (0 — товара нет).
 * Используется кнопками «В корзину», чтобы держать состояние «В корзине».
 */
export function useCartQuantity(productId: string): number {
  const { lines } = useCart();

  return lines.find((line) => line.productId === productId)?.quantity ?? 0;
}
