import { Check, ChevronRight, Scale, Trash2, X } from 'lucide-react';
import { Link } from 'react-router-dom';

import { cn } from '../lib/cn';
import { STATUS_META, findProductById } from '../data/products';
import type { Product } from '../data/products';
import { useCart, useCartQuantity } from '../state/cart';
import { useCompare } from '../state/compare';

/** Заглушка для товаров без фото — как в карточке каталога. */
const NO_PHOTO_SRC = `${import.meta.env.BASE_URL}no-photo.jpg`;

interface CompareRow {
  label: string;
  value: (product: Product) => string;
}

/** Характеристики в таблице сравнения. */
const COMPARE_ROWS: CompareRow[] = [
  { label: 'Цена', value: (product) => `${product.price.toLocaleString('ru-RU')} руб.` },
  { label: 'Бренд', value: (product) => product.brand },
  { label: 'Наличие', value: (product) => STATUS_META[product.status].label },
  { label: 'Артикул', value: (product) => product.article },
  { label: 'Раздел', value: (product) => product.categoryLabel },
  { label: 'Группа товаров', value: (product) => product.groupLabel },
  { label: 'Гарантия', value: (product) => product.attributes.warranty ?? '—' },
  { label: 'Страна производства', value: (product) => product.attributes.country ?? '—' },
];

/** Ссылка на страницу товара. */
const productHref = (product: Product) =>
  `/catalog/${product.categoryId}/${product.groupId}/${product.id}`;

/** Кнопка покупки в таблице сравнения — та же логика, что у «В корзину» в каталоге. */
function CompareCartButton({ product }: { product: Product }) {
  const { addItem } = useCart();
  const inCartQuantity = useCartQuantity(product.id);
  const isArchived = product.status === 'archive';

  if (inCartQuantity > 0) {
    return (
      <Link
        to="/cart"
        className="inline-flex h-10 w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-green-600 px-4 text-sm font-semibold text-white transition-colors duration-300 hover:bg-green-700"
      >
        <Check className="size-4" aria-hidden="true" />В корзине
      </Link>
    );
  }

  return (
    <button
      type="button"
      disabled={isArchived}
      onClick={() => addItem({ id: product.id, name: product.name, price: product.price })}
      className="inline-flex h-10 w-full items-center justify-center whitespace-nowrap rounded-xl bg-accent-500 px-4 text-sm font-semibold text-white shadow-lg shadow-accent-500/25 transition-all duration-300 hover:bg-accent-600 hover:shadow-xl disabled:cursor-not-allowed disabled:bg-ink/20 disabled:shadow-none"
    >
      В корзину
    </button>
  );
}

/**
 * Страница «Сравнение товаров»: таблица характеристик выбранных позиций
 * (не более 4). Отличающиеся характеристики отмечены синей точкой.
 */
export function ComparePage() {
  const { ids, count, max, remove, clear } = useCompare();

  const products = ids
    .map((id) => findProductById(id))
    .filter((product): product is Product => Boolean(product));

  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 pb-12 pt-6">
      <nav
        aria-label="Хлебные крошки"
        className="flex flex-wrap items-center gap-1.5 text-xs text-ink/55"
      >
        <Link to="/" className="text-brand-600 transition-colors duration-200 hover:text-brand-800">
          Интернет-магазин ComTermo
        </Link>
        <ChevronRight className="size-3" aria-hidden="true" />
        <span className="text-ink/70">Сравнение товаров</span>
      </nav>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Сравнение товаров
          </h1>
          <p className="mt-1 text-sm text-ink/55">
            {count > 0
              ? `${count} из ${max} — отмечено товаров для сравнения`
              : `Можно сравнить до ${max} товаров одновременно`}
          </p>
        </div>

        {products.length > 0 ? (
          <button
            type="button"
            onClick={clear}
            className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-red-600 transition-colors duration-200 hover:bg-red-50"
          >
            <Trash2 className="size-4" aria-hidden="true" />
            Очистить сравнение
          </button>
        ) : null}
      </div>

      {products.length > 0 ? (
        <>
          <div className="mt-6 overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-line">
            <table className="w-full min-w-[980px] border-collapse text-left text-sm">
              <caption className="sr-only">Сравнение выбранных товаров</caption>

              <thead>
                <tr>
                  <th
                    scope="col"
                    className="sticky left-0 z-10 w-52 bg-white px-5 py-5 align-bottom text-xs font-bold uppercase tracking-wide text-ink/45"
                  >
                    Характеристика
                  </th>

                  {products.map((product) => (
                    <th
                      key={product.id}
                      scope="col"
                      className="min-w-[220px] border-l border-line px-5 py-5 align-top font-normal"
                    >
                      <div className="relative overflow-hidden rounded-xl bg-paper ring-1 ring-line/70">
                        <Link
                          to={productHref(product)}
                          aria-label={product.name}
                          className="group block"
                        >
                          <img
                            src={product.image ?? NO_PHOTO_SRC}
                            alt={product.name}
                            loading="lazy"
                            className={cn(
                              'aspect-square w-full transition-transform duration-500 group-hover:scale-105',
                              product.image ? 'object-cover' : 'object-contain',
                            )}
                          />
                        </Link>

                        {product.discount ? (
                          <span className="absolute left-2 top-2 rounded-lg bg-accent-500 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-lg">
                            Скидка
                          </span>
                        ) : null}

                        {/* Кнопка удаления — такая же круглая, как иконки действий в каталоге. */}
                        <button
                          type="button"
                          onClick={() => remove(product.id)}
                          aria-label={`Убрать «${product.name}» из сравнения`}
                          title="Убрать из сравнения"
                          className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-white/95 text-ink/55 shadow-md ring-1 ring-line backdrop-blur transition-colors duration-200 hover:bg-red-50 hover:text-red-600 hover:ring-red-200"
                        >
                          <X className="size-4" aria-hidden="true" />
                        </button>
                      </div>

                      <Link
                        to={productHref(product)}
                        className="mt-3 block text-sm font-semibold leading-snug text-ink transition-colors duration-200 hover:text-brand-700"
                      >
                        {product.name}
                      </Link>

                      <p className="mt-2 flex flex-wrap items-baseline gap-2">
                        <span className="text-lg font-bold tracking-tight text-ink">
                          {product.price.toLocaleString('ru-RU')} руб.
                        </span>
                        {product.oldPrice ? (
                          <span className="text-xs text-ink/40 line-through">
                            {product.oldPrice.toLocaleString('ru-RU')} руб.
                          </span>
                        ) : null}
                      </p>
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {COMPARE_ROWS.map((row) => {
                  const values = products.map(row.value);
                  const differs = new Set(values).size > 1;

                  return (
                    <tr key={row.label} className="border-t border-line">
                      <th
                        scope="row"
                        className={cn(
                          'sticky left-0 z-10 bg-white px-5 py-4 align-top text-xs font-semibold',
                          differs ? 'text-ink' : 'text-ink/45',
                        )}
                      >
                        <span className="inline-flex items-center gap-1.5">
                          {differs ? (
                            <span
                              className="size-1.5 shrink-0 rounded-full bg-brand-500"
                              aria-hidden="true"
                            />
                          ) : null}
                          {row.label}
                        </span>
                      </th>

                      {values.map((value, index) => (
                        <td
                          key={products[index].id}
                          className={cn(
                            'border-l border-line px-5 py-4 align-top',
                            differs ? 'font-medium text-ink' : 'text-ink/70',
                          )}
                        >
                          {value}
                        </td>
                      ))}
                    </tr>
                  );
                })}

                <tr className="border-t border-line">
                  <th
                    scope="row"
                    className="sticky left-0 z-10 bg-white px-5 py-5 align-middle text-xs font-semibold text-ink/45"
                  >
                    Покупка
                  </th>

                  {products.map((product) => (
                    <td key={product.id} className="border-l border-line px-5 py-5 align-middle">
                      <CompareCartButton product={product} />
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>

          <p className="mt-3 text-xs text-ink/45">
            Синей точкой отмечены характеристики, которые отличаются у выбранных товаров.
          </p>
        </>
      ) : (
        <div className="mt-6 rounded-2xl bg-white p-10 text-center shadow-sm ring-1 ring-line">
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-brand-50 text-brand-600">
            <Scale className="size-7" aria-hidden="true" />
          </span>
          <p className="mt-4 text-lg font-bold text-ink">Список сравнения пуст</p>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-ink/55">
            Нажмите на весы в карточке товара, чтобы добавить позиции к сравнению, — характеристики
            покажутся рядом, а отличия будут подсвечены.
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

export default ComparePage;
