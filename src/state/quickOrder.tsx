import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import { QuickOrderModal } from '../components/QuickOrderModal';
import type { Product } from '../data/products';

interface QuickOrderContextValue {
  /** Открывает форму «Заказ в 1 клик» для выбранного товара. */
  openQuickOrder: (product: Product) => void;
}

const QuickOrderContext = createContext<QuickOrderContextValue | null>(null);

/**
 * «Заказ в 1 клик»: одно модальное окно на всё приложение.
 * Карточки товаров и страница товара вызывают {@link useQuickOrder},
 * а провайдер сам рисует форму для выбранного товара.
 */
export function QuickOrderProvider({ children }: { children: ReactNode }) {
  const [product, setProduct] = useState<Product | null>(null);

  const openQuickOrder = useCallback((next: Product) => setProduct(next), []);
  const close = useCallback(() => setProduct(null), []);

  const value = useMemo<QuickOrderContextValue>(() => ({ openQuickOrder }), [openQuickOrder]);

  return (
    <QuickOrderContext.Provider value={value}>
      {children}
      {product ? <QuickOrderModal product={product} onClose={close} /> : null}
    </QuickOrderContext.Provider>
  );
}

/** Доступ к форме «Заказ в 1 клик». */
export function useQuickOrder(): QuickOrderContextValue {
  const context = useContext(QuickOrderContext);

  if (!context) {
    throw new Error('useQuickOrder должен использоваться внутри <QuickOrderProvider>.');
  }

  return context;
}
