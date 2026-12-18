import { Heart, Scale } from 'lucide-react';

import { cn } from '../lib/cn';
import type { Product } from '../data/products';
import { useCompare } from '../state/compare';
import { useFavorites } from '../state/favorites';
import { useQuickOrder } from '../state/quickOrder';

type ToggleVariant = 'icon' | 'wide';

interface ToggleProps {
  productId: string;
  /** `icon` — круглая кнопка поверх фото товара, `wide` — широкая кнопка на странице товара. */
  variant?: ToggleVariant;
  className?: string;
}

/** Общий вид круглых кнопок поверх фото в карточке товара. */
const ICON_BUTTON_CLASS =
  'grid size-8 place-items-center rounded-full shadow-md ring-1 backdrop-blur transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50';

/** Кнопка «В избранное»: сердечко поверх фото или подпись-кнопка на странице товара. */
export function FavoriteToggle({ productId, variant = 'icon', className }: ToggleProps) {
  const { has, toggle } = useFavorites();
  const active = has(productId);
  const label = active ? 'Убрать из избранного' : 'В избранное';

  if (variant === 'wide') {
    return (
      <button
        type="button"
        onClick={() => toggle(productId)}
        aria-pressed={active}
        className={cn(
          'inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors duration-200',
          active
            ? 'border-accent-300 bg-accent-50 text-accent-700'
            : 'border-line bg-white text-ink hover:border-accent-300 hover:bg-accent-50 hover:text-accent-700',
          className,
        )}
      >
        <Heart
          className={cn('size-4', active ? 'fill-accent-500 text-accent-500' : 'text-ink/50')}
          aria-hidden="true"
        />
        {active ? 'В избранном' : 'В избранное'}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => toggle(productId)}
      aria-pressed={active}
      aria-label={label}
      title={label}
      className={cn(
        ICON_BUTTON_CLASS,
        active
          ? 'bg-accent-500 text-white ring-accent-500 hover:bg-accent-600'
          : 'bg-white/95 text-ink/60 ring-line hover:text-accent-600 hover:ring-accent-300',
        className,
      )}
    >
      <Heart className={cn('size-4', active && 'fill-current')} aria-hidden="true" />
    </button>
  );
}

/** Кнопка сравнения: весы поверх фото или подпись-кнопка на странице товара. */
export function CompareToggle({ productId, variant = 'icon', className }: ToggleProps) {
  const { has, toggle, isFull, max } = useCompare();
  const active = has(productId);
  const blocked = !active && isFull;
  const label = blocked
    ? `Можно сравнить не более ${max} товаров`
    : active
      ? 'Убрать из сравнения'
      : 'Добавить к сравнению';

  if (variant === 'wide') {
    return (
      <button
        type="button"
        onClick={() => toggle(productId)}
        disabled={blocked}
        aria-pressed={active}
        title={blocked ? label : undefined}
        className={cn(
          'inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50',
          active
            ? 'border-brand-300 bg-brand-50 text-brand-700'
            : 'border-line bg-white text-ink hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700',
          className,
        )}
      >
        <Scale
          className={cn('size-4', active ? 'text-brand-600' : 'text-ink/50')}
          aria-hidden="true"
        />
        {active ? 'В сравнении' : 'Сравнить'}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => toggle(productId)}
      disabled={blocked}
      aria-pressed={active}
      aria-label={label}
      title={label}
      className={cn(
        ICON_BUTTON_CLASS,
        active
          ? 'bg-brand-500 text-white ring-brand-500 hover:bg-brand-600'
          : 'bg-white/95 text-ink/60 ring-line hover:text-brand-600 hover:ring-brand-300',
        className,
      )}
    >
      <Scale className="size-4" aria-hidden="true" />
    </button>
  );
}

/** Кнопка «Заказать в 1 клик» — открывает форму быстрого заказа. */
export function QuickOrderButton({
  product,
  className,
}: {
  product: Product;
  className?: string;
}) {
  const { openQuickOrder } = useQuickOrder();
  const isArchived = product.status === 'archive';

  return (
    <button
      type="button"
      disabled={isArchived}
      onClick={() => openQuickOrder(product)}
      className={cn(
        'inline-flex items-center justify-center rounded-xl border border-accent-200 bg-accent-50/60 px-4 py-2.5 text-sm font-semibold text-accent-700 transition-colors duration-200 hover:border-accent-300 hover:bg-accent-100 disabled:cursor-not-allowed disabled:border-line disabled:bg-paper disabled:text-ink/35',
        className,
      )}
    >
      Заказать в 1 клик
    </button>
  );
}
