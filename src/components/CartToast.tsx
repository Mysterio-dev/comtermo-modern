import { useEffect } from 'react';
import { Check, ShoppingCart, X } from 'lucide-react';

import { useCart } from '../state/cart';

/** Сколько миллисекунд показывать уведомление. */
const VISIBLE_MS = 3500;

/** «1 товар / 2 товара / 5 товаров». */
function pluralizeGoods(count: number): string {
  const lastTwo = count % 100;
  const lastOne = count % 10;

  if (lastOne === 1 && lastTwo !== 11) return 'товар';
  if (lastOne >= 2 && lastOne <= 4 && (lastTwo < 12 || lastTwo > 14)) return 'товара';
  return 'товаров';
}

/**
 * Всплывающее уведомление о добавлении товара в корзину.
 * Появляется справа сверху, под шапкой, и само скрывается.
 */
export function CartToast() {
  const { lastAdded, dismissLastAdded, totalCount } = useCart();

  useEffect(() => {
    if (!lastAdded) return;

    const timer = window.setTimeout(dismissLastAdded, VISIBLE_MS);
    return () => window.clearTimeout(timer);
  }, [lastAdded, dismissLastAdded]);

  if (!lastAdded) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-toast-in fixed right-4 top-36 z-[70] flex w-[min(360px,calc(100vw_-_2rem))] items-start gap-3 rounded-2xl bg-white p-4 shadow-2xl ring-1 ring-line sm:top-44"
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-green-50 text-green-600">
        <Check className="size-5" aria-hidden="true" />
      </span>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold text-ink">Товар добавлен в корзину</p>
        <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-ink/55">
          {lastAdded.name} — {lastAdded.quantity} шт.
        </p>
        <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700">
          <ShoppingCart className="size-3.5" aria-hidden="true" />В корзине {totalCount}{' '}
          {pluralizeGoods(totalCount)}
        </p>
      </div>

      <button
        type="button"
        onClick={dismissLastAdded}
        aria-label="Закрыть уведомление"
        className="shrink-0 rounded-lg p-1.5 text-ink/40 transition-colors duration-200 hover:bg-paper hover:text-ink"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}

export default CartToast;
