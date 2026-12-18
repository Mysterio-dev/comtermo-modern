import { useMemo } from 'react';
import { ChevronRight, SearchX, TrendingUp } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';

import { ProductCard } from '../components/catalog/ProductCard';
import {
  POPULAR_QUERIES,
  getQuerySuggestions,
  pluralizeGoods,
  searchProducts,
} from '../data/search';

/**
 * Страница результатов поиска (`/search?q=...`).
 *
 * Показывает найденные товары сеткой карточек, уточняющие подсказки
 * «Возможно, вы искали» и блок популярных запросов, если ничего не нашлось.
 */
export function SearchPage() {
  const [searchParams] = useSearchParams();
  const query = (searchParams.get('q') ?? '').trim();

  const hits = useMemo(() => (query ? searchProducts(query) : []), [query]);

  // «Возможно, вы искали»: уточняющие подсказки, не совпадающие с самим запросом.
  const suggestions = useMemo(() => {
    if (!query) return [];

    return getQuerySuggestions(query, 5).filter(
      (item) => item.toLowerCase() !== query.toLowerCase(),
    );
  }, [query]);

  const hasResults = query.length > 0 && hits.length > 0;

  return (
    <div>
      <div className="mx-auto w-full max-w-[1240px] px-4 pt-6">
        <nav
          aria-label="Хлебные крошки"
          className="flex flex-wrap items-center gap-1.5 text-xs text-ink/55"
        >
          <Link to="/" className="text-brand-600 transition-colors duration-200 hover:text-brand-800">
            Интернет-магазин ComTermo
          </Link>
          <ChevronRight className="size-3" aria-hidden="true" />
          <span className="text-ink/70">Поиск</span>
        </nav>

        <h1 className="mt-4 text-3xl font-bold tracking-tight text-ink">
          {query ? 'Результаты поиска' : 'Поиск по каталогу'}
        </h1>

        {query ? (
          <p className="mt-2 text-sm text-ink/60">
            По запросу <span className="font-semibold text-ink">«{query}»</span>{' '}
            {hasResults
              ? `найдено ${hits.length.toLocaleString('ru-RU')} ${pluralizeGoods(hits.length)}`
              : 'ничего не найдено'}
          </p>
        ) : (
          <p className="mt-2 text-sm text-ink/60">
            Введите название товара, бренд или артикул в строке поиска — подсказки появятся
            прямо под полем.
          </p>
        )}

        {suggestions.length > 0 ? (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-ink/40">
              Возможно, вы искали:
            </span>
            {suggestions.map((item) => (
              <Link
                key={item}
                to={`/search?q=${encodeURIComponent(item)}`}
                className="rounded-full border border-line bg-white px-3.5 py-1.5 text-sm text-ink/75 transition-colors duration-200 hover:border-brand-300 hover:bg-brand-50/60 hover:text-brand-700"
              >
                {item}
              </Link>
            ))}
          </div>
        ) : null}
      </div>

      <div className="mt-6 bg-paper py-8">
        <div className="mx-auto w-full max-w-[1240px] px-4">
          {hasResults ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {hits.map(({ product }) => (
                <ProductCard key={product.id} product={product} view="grid" />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl bg-white p-8 shadow-sm ring-1 ring-line sm:p-10">
              <div className="mx-auto max-w-xl text-center">
                <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-paper text-ink/40">
                  <SearchX className="size-7" aria-hidden="true" />
                </span>
                <p className="mt-4 text-lg font-bold text-ink">
                  {query ? `По запросу «${query}» ничего не найдено` : 'Начните искать товары'}
                </p>
                <p className="mt-1.5 text-sm text-ink/55">
                  {query
                    ? 'Проверьте написание или попробуйте более общий запрос. Например:'
                    : 'Попробуйте один из популярных запросов:'}
                </p>
              </div>

              <div className="mx-auto mt-5 flex max-w-2xl flex-wrap justify-center gap-2">
                {POPULAR_QUERIES.map((item) => (
                  <Link
                    key={item}
                    to={`/search?q=${encodeURIComponent(item)}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-3.5 py-1.5 text-sm text-ink/75 transition-colors duration-200 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
                  >
                    <TrendingUp className="size-3.5 text-accent-500" aria-hidden="true" />
                    {item}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default SearchPage;
