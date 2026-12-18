import { useState } from 'react';
import { Check, Minus, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';

import { cn } from '../../lib/cn';
import type { Product } from '../../data/products';
import { useCart, useCartQuantity } from '../../state/cart';

interface AddToCartBlockProps {
  product: Product;
  /** `card` — карточка в списке, `compact` — плотная строка, `page` — страница товара. */
  variant?: 'card' | 'compact' | 'page';
  className?: string;
}

/**
 * Размеры кнопки фиксированы по высоте, а подписи «В корзину» и «В корзине»
 * одной длины — поэтому при смене состояния раскладка не «прыгает».
 */
const BUTTON_SIZE: Record<'card' | 'compact' | 'page', string> = {
  card: 'h-10 px-4 text-sm',
  compact: 'h-10 px-4 text-sm',
  page: 'h-12 px-6 text-base',
};

/**
 * Блок покупки: шаг количества и кнопка «В корзину».
 *
 * Пока товара нет в корзине — оранжевая кнопка добавляет выбранное количество.
 * Как только товар добавлен, кнопка становится зелёной ссылкой **«В корзине»**,
 * которая ведёт на страницу корзины (повторное нажатие «возвращает» туда же),
 * а шаг количества приглушается — количество меняется уже в корзине.
 */
export function AddToCartBlock({ product, variant = 'card', className }: AddToCartBlockProps) {
  const { addItem, updateQuantity } = useCart();
  const inCartQuantity = useCartQuantity(product.id);
  const [localQuantity, setLocalQuantity] = useState(1);

  const isArchived = product.status === 'archive';
  const isInCart = inCartQuantity > 0;
  const isPage = variant === 'page';

  /** Пока товара нет в корзине — локальное количество, после добавления — количество в корзине. */
  const quantity = isInCart ? inCartQuantity : localQuantity;

  const stepButton = cn(
    'grid place-items-center rounded-lg text-ink/60 transition-colors duration-200 hover:bg-paper hover:text-ink disabled:opacity-40 disabled:hover:bg-transparent',
    isPage ? 'size-9' : 'size-8',
  );

  /**
   * «−»: если товар в корзине — уменьшаем количество корзины
   * (до нуля — товар уезжает из корзины, и кнопка возвращается в исходный вид),
   * иначе просто уменьшаем локальный шаг.
   */
  const decrease = () => {
    if (isInCart) {
      updateQuantity(product.id, inCartQuantity - 1);
      // Товар уехал из корзины — шаг снова начинается с единицы.
      if (inCartQuantity <= 1) setLocalQuantity(1);
      return;
    }

    setLocalQuantity((value) => Math.max(1, value - 1));
  };

  const increase = () => {
    if (isInCart) {
      updateQuantity(product.id, Math.min(999, inCartQuantity + 1));
      return;
    }

    setLocalQuantity((value) => Math.min(999, value + 1));
  };

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div className={cn('flex items-center gap-2', variant === 'compact' && 'mt-3')}>
        {variant === 'compact' ? (
          <span className="shrink-0 text-xs text-ink/55">{quantity} шт.</span>
        ) : (
          <div
            title={isInCart ? 'Количество в корзине' : undefined}
            className={cn(
              'flex shrink-0 items-center rounded-xl border border-line bg-white p-1',
              isPage && 'h-12',
            )}
          >
            <button
              type="button"
              onClick={decrease}
              disabled={!isInCart && quantity <= 1}
              aria-label="Уменьшить количество"
              className={stepButton}
            >
              <Minus className={isPage ? 'size-5' : 'size-4'} />
            </button>

            <span
              className={cn(
                'text-center font-semibold text-ink',
                isPage ? 'w-10 text-base' : 'w-8 text-sm',
              )}
            >
              {quantity}
            </span>

            <button
              type="button"
              onClick={increase}
              aria-label="Увеличить количество"
              className={stepButton}
            >
              <Plus className={isPage ? 'size-5' : 'size-4'} />
            </button>
          </div>
        )}

        {isInCart ? (
          <Link
            to="/cart"
            className={cn(
              'inline-flex min-w-0 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl font-semibold text-white transition-colors duration-300',
              BUTTON_SIZE[variant],
              'bg-green-600 hover:bg-green-700',
            )}
          >
            <Check className={isPage ? 'size-5' : 'size-4'} aria-hidden="true" />
            В корзине
          </Link>
        ) : (
          <button
            type="button"
            disabled={isArchived}
            onClick={() =>
              addItem({ id: product.id, name: product.name, price: product.price }, quantity)
            }
            className={cn(
              'inline-flex min-w-0 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl font-semibold text-white transition-colors duration-300',
              BUTTON_SIZE[variant],
              'bg-accent-500 shadow-lg shadow-accent-500/25 hover:bg-accent-600 hover:shadow-xl disabled:cursor-not-allowed disabled:bg-ink/20 disabled:shadow-none',
            )}
          >
            В корзину
          </button>
        )}
      </div>

      {isPage && isInCart ? (
        <p className="text-xs leading-relaxed text-ink/50">
          В корзине {inCartQuantity} шт. — количество можно менять здесь или на странице{' '}
          <Link to="/cart" className="font-medium text-brand-700 hover:text-brand-800">
            корзины
          </Link>
          .
        </p>
      ) : null}
    </div>
  );
}

export default AddToCartBlock;
