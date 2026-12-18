import { ChevronRight, Heart, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';

import { ProductCard } from '../components/catalog/ProductCard';
import { findProductById } from '../data/products';
import type { Product } from '../data/products';
import { pluralizeGoods } from '../data/search';
import { useFavorites } from '../state/favorites';

/**
 * Страница «Избранное»: товары, отмеченные сердечком в карточках.
 * Список хранится в localStorage, поэтому переживает перезагрузку.
 */
export function FavoritesPage() {
  const { ids, count, clear } = useFavorites();

  const products = ids
    .map((id) => findProductById(id))
    .filter((product): product is Product => Boolean(product));

  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 pt-6">
      <nav
        aria-label="Хлебные крошки"
        className="flex flex-wrap items-center gap-1.5 text-xs text-ink/55"
      >
        <Link to="/" className="text-brand-600 transition-colors duration-200 hover:text-brand-800">
          Интернет-магазин ComTermo
        </Link>
        <ChevronRight className="size-3" aria-hidden="true" />
        <span className="text-ink/70">Избранное</span>
      </nav>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">Избранное</h1>
          <p className="mt-1 text-sm text-ink/55">
            {count > 0
              ? `${count.toLocaleString('ru-RU')} ${pluralizeGoods(count)} в списке`
              : 'Сохраняйте понравившиеся товары, чтобы вернуться к ним позже'}
          </p>
        </div>

        {products.length > 0 ? (
          <button
            type="button"
            onClick={clear}
            className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-red-600 transition-colors duration-200 hover:bg-red-50"
          >
            <Trash2 className="size-4" aria-hidden="true" />
            Очистить избранное
          </button>
        ) : null}
      </div>

      {products.length > 0 ? (
        <div className="mt-6 grid gap-5 pb-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} view="grid" />
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-2xl bg-white p-10 text-center shadow-sm ring-1 ring-line">
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-accent-50 text-accent-500">
            <Heart className="size-7" aria-hidden="true" />
          </span>
          <p className="mt-4 text-lg font-bold text-ink">В избранном пока пусто</p>
          <p className="mt-1.5 text-sm text-ink/55">
            Нажмите на сердечко в карточке товара — он появится здесь.
          </p>
          <Link
            to="/catalog"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-500 px-5 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-brand-600"
          >
            Перейти в каталог
          </Link>
        </div>
      )}
    </div>
  );
}

export default FavoritesPage;
