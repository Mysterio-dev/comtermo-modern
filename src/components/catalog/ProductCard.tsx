import { useEffect, useState } from 'react';
import { Check, CircleCheck, CircleX, Clock, Copy } from 'lucide-react';
import { Link } from 'react-router-dom';

import { cn } from '../../lib/cn';
import { STATUS_META } from '../../data/products';
import type { Product, ProductStatus } from '../../data/products';
import { CompareToggle, FavoriteToggle, QuickOrderButton } from '../ProductActions';
import { AddToCartBlock } from './CartControls';

/** Варианты отображения списка товаров. */
export type ViewMode = 'grid' | 'list' | 'compact';

/** Круглые иконки статусов: наличие — «чек» в круге, отсутствие — крестик в круге. */
const STATUS_ICON: Record<ProductStatus, typeof Check> = {
  'in-stock': CircleCheck,
  preorder: Clock,
  archive: CircleX,
};

/** Заглушка для товаров без фото — файл заказчика `public/no-photo.jpg`. */
const NO_PHOTO_SRC = `${import.meta.env.BASE_URL}no-photo.jpg`;

/**
 * Фото товара: если API отдаёт ссылку (`product.image`) — показываем её,
 * иначе (или если картинка не загрузилась) — заглушку «NO PHOTO».
 */
function ProductImage({ product, className }: { product: Product; className?: string }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const realImage = product.image && product.image !== failedSrc ? product.image : null;

  return (
    <div className={cn('relative shrink-0 overflow-hidden rounded-xl bg-paper', className)}>
      <img
        src={realImage ?? NO_PHOTO_SRC}
        alt={product.name}
        loading="lazy"
        onError={() => setFailedSrc(realImage ?? NO_PHOTO_SRC)}
        className={cn(
          'size-full transition-transform duration-500 group-hover:scale-105',
          realImage ? 'object-cover' : 'object-contain',
        )}
      />

      {product.discount ? (
        <span className="absolute left-2 top-2 rounded-lg bg-accent-500 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-lg">
          Скидка
        </span>
      ) : null}

      {/* Действия с товаром: избранное и сравнение. */}
      <div className="absolute right-2 top-2 z-10 flex flex-col gap-1.5">
        <FavoriteToggle productId={product.id} />
        <CompareToggle productId={product.id} />
      </div>
    </div>
  );
}

/** Наличие, сроки получения и подходящая иконка для каждого статуса. */
function Availability({ product }: { product: Product }) {
  const status = STATUS_META[product.status];
  const Icon = STATUS_ICON[product.status];

  return (
    <div className="flex flex-col gap-1 text-xs">
      <span className={cn('inline-flex items-center gap-1.5 font-semibold', status.text)}>
        <Icon className="size-4 shrink-0" aria-hidden="true" />
        {status.label}
      </span>

      {product.status === 'archive' ? (
        <span className="text-ink/40">Товар недоступен к заказу</span>
      ) : (
        <>
          <span className="text-ink/55">Самовывоз {product.pickupDate}</span>
          <span className="text-ink/55">Доставка {product.deliveryDate}</span>
        </>
      )}
    </div>
  );
}

/** Артикул серым цветом: клик копирует значение в буфер обмена. */
export function ArticleBadge({ article, className }: { article: string; className?: string }) {
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (!isCopied) return;

    const timer = window.setTimeout(() => setIsCopied(false), 1600);
    return () => window.clearTimeout(timer);
  }, [isCopied]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(article);
      setIsCopied(true);
    } catch {
      setIsCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      title="Скопировать артикул"
      className={cn(
        'group/copy inline-flex items-center gap-1.5 font-medium text-ink/45 transition-colors duration-200 hover:text-ink/70',
        className,
      )}
    >
      <span>Артикул: {article}</span>

      {isCopied ? (
        <>
          <Check className="size-3.5 text-green-600" aria-hidden="true" />
          <span className="font-semibold text-green-600">Скопировано</span>
        </>
      ) : (
        <Copy
          className="size-3.5 opacity-0 transition-opacity duration-200 group-hover/copy:opacity-100"
          aria-hidden="true"
        />
      )}

      {/* Объявление для скринридеров. */}
      <span aria-live="polite" className="sr-only">
        {isCopied ? 'Артикул скопирован' : ''}
      </span>
    </button>
  );
}

/** Артикул и название товара со ссылкой на страницу товара. */
function ProductHeading({ product, className }: { product: Product; className?: string }) {
  return (
    <div className={cn('min-w-0', className)}>
      <ArticleBadge article={product.article} className="text-xs" />

      <h3 className="mt-1.5 text-sm font-semibold leading-snug text-ink">
        <Link
          to={`/catalog/${product.categoryId}/${product.groupId}/${product.id}`}
          className="transition-colors duration-200 hover:text-brand-700"
        >
          {product.name}
        </Link>
      </h3>
    </div>
  );
}

/** Цена с подписью «за 1 шт.» и зачёркнутой старой ценой при скидке. */
function Price({ product, className }: { product: Product; className?: string }) {
  return (
    <div className={cn('flex flex-col', className)}>
      {product.oldPrice ? (
        <span className="text-xs text-ink/40 line-through">
          {product.oldPrice.toLocaleString('ru-RU')} руб.
        </span>
      ) : null}
      <span className="text-xs text-ink/40">Цена за 1 шт.</span>
      <span className="text-2xl font-bold tracking-tight text-ink">
        {product.price.toLocaleString('ru-RU')} руб.
      </span>
    </div>
  );
}

/**
 * Карточка товара в трёх режимах: плитка (`grid`), список (`list`)
 * и компактная строка (`compact`).
 *
 * Блок покупки прижат к низу карточки (`mt-auto`), поэтому во всех карточках ряда
 * он стоит на одной линии. Кнопка держит состояние «В корзине», пока товар в корзине.
 */
export function ProductCard({ product, view }: { product: Product; view: ViewMode }) {
  if (view === 'compact') {
    return (
      <article className="flex flex-col gap-3 rounded-xl bg-white p-3.5 shadow-sm ring-1 ring-line transition-colors duration-200 hover:ring-brand-200 sm:flex-row sm:items-center sm:gap-5">
        <ProductHeading product={product} className="flex-1" />
        <span className="shrink-0 text-xs text-ink/55">
          {STATUS_META[product.status].label} · самовывоз {product.pickupDate}
        </span>
        <span className="shrink-0 text-lg font-bold text-ink">
          {product.price.toLocaleString('ru-RU')} руб.
        </span>
        <div className="shrink-0 sm:w-56">
          <AddToCartBlock product={product} variant="compact" />
        </div>
      </article>
    );
  }

  if (view === 'list') {
    return (
      <article className="flex flex-col gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-line transition-all duration-300 hover:shadow-xl sm:flex-row">
        <ProductImage product={product} className="h-40 w-full sm:w-40" />

        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <ProductHeading product={product} />
          <Availability product={product} />

          <div className="mt-auto flex flex-col gap-3 border-t border-line pt-3 sm:flex-row sm:items-end sm:justify-between">
            <Price product={product} />
            <div className="flex shrink-0 flex-col gap-2 sm:w-64">
              <AddToCartBlock product={product} />
              <QuickOrderButton product={product} className="w-full" />
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex h-full flex-col rounded-2xl bg-white p-4 shadow-sm ring-1 ring-line transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
      <ProductImage product={product} className="aspect-square w-full" />
      <ProductHeading product={product} className="mt-4" />
      <Price product={product} className="mt-3" />

      <div className="mt-3 border-t border-line pt-3">
        <Availability product={product} />
      </div>

      <div className="mt-auto pt-4">
        <AddToCartBlock product={product} />
        <QuickOrderButton product={product} className="mt-2 w-full" />
      </div>
    </article>
  );
}

export default ProductCard;
