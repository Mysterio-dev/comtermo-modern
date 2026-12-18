import { useEffect, useMemo, useState } from 'react';
import { ChevronRight, SlidersHorizontal, X } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

import { CatalogToolbar } from '../components/catalog/CatalogToolbar';
import type { SortMode } from '../components/catalog/CatalogToolbar';
import { FilterSidebar } from '../components/catalog/FilterSidebar';
import type { CatalogFilters, FacetCounts } from '../components/catalog/FilterSidebar';
import { Pagination } from '../components/catalog/Pagination';
import { ProductCard } from '../components/catalog/ProductCard';
import type { ViewMode } from '../components/catalog/ProductCard';
import { cn } from '../lib/cn';
import { catalogCategories } from '../data/catalog';
import { FACETS, findCategory, getCategoryProducts } from '../data/products';
import type { ProductStatus } from '../data/products';

/** Сколько товаров показывать на странице по умолчанию. */
const DEFAULT_PAGE_SIZE = 12;

/** Начальное состояние фильтров. */
const EMPTY_FILTERS: CatalogFilters = {
  categoryId: null,
  groupId: null,
  price: [0, 0],
  statuses: [],
  onlyDiscount: false,
  brands: [],
  attributes: {},
};

/**
 * Страница каталога: хлебные крошки, чипы подкатегорий, панель фильтров,
 * сортировка, три режима списка и постраничная навигация.
 *
 * Раздел и группа берутся из URL (`/catalog/:categoryId/:groupId`),
 * остальные фильтры живут в состоянии страницы.
 */
export function CatalogPage() {
  const { categoryId, groupId } = useParams();
  const category = findCategory(categoryId);
  const group = category?.groups.find((item) => item.id === groupId);

  /** Товары раздела — база для счётчиков фильтров. */
  const categoryProducts = useMemo(() => getCategoryProducts(categoryId), [categoryId]);

  /** Границы цены в текущем разделе. */
  const priceBounds = useMemo<[number, number]>(() => {
    if (categoryProducts.length === 0) return [0, 0];

    const prices = categoryProducts.map((product) => product.price);
    return [Math.min(...prices), Math.max(...prices)];
  }, [categoryProducts]);

  // Диапазон цены инициализируем сразу границами раздела — иначе на первом
  // рендере фильтр «0–0» отсечёт все товары (важно и для SSR).
  const [filters, setFilters] = useState<CatalogFilters>(() => ({
    ...EMPTY_FILTERS,
    price: priceBounds,
  }));
  const [sort, setSort] = useState<SortMode>('popular');
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [page, setPage] = useState(1);
  const [view, setView] = useState<ViewMode>('grid');
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

  // При смене раздела сбрасываем фильтры и возвращаемся на первую страницу.
  useEffect(() => {
    setFilters({
      ...EMPTY_FILTERS,
      categoryId: categoryId ?? null,
      groupId: groupId ?? null,
      price: priceBounds,
    });
    setPage(1);
  }, [categoryId, groupId, priceBounds]);

  // Блокируем прокрутку страницы под мобильным drawer'ом фильтров.
  useEffect(() => {
    if (!isFiltersOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isFiltersOpen]);

  const handleFilterChange = (patch: Partial<CatalogFilters>) => {
    setFilters((current) => ({ ...current, ...patch }));
    setPage(1);
  };

  const handleReset = () => {
    setFilters({
      ...EMPTY_FILTERS,
      categoryId: categoryId ?? null,
      groupId: groupId ?? null,
      price: priceBounds,
    });
    setPage(1);
  };

  /** Товары после применения фильтров. */
  const filtered = useMemo(() => {
    const [min, max] = filters.price;

    return categoryProducts.filter((product) => {
      if (groupId && product.groupId !== groupId) return false;
      if (product.price < min || product.price > max) return false;
      if (filters.statuses.length > 0 && !filters.statuses.includes(product.status)) return false;
      if (filters.onlyDiscount && !product.discount) return false;
      if (filters.brands.length > 0 && !filters.brands.includes(product.brand)) return false;

      return FACETS.every((facet) => {
        const selected = filters.attributes[facet.id] ?? [];
        return selected.length === 0 || selected.includes(product.attributes[facet.id]);
      });
    });
  }, [categoryProducts, filters, groupId]);

  /** Отсортированный список. */
  const sorted = useMemo(() => {
    const list = [...filtered];

    switch (sort) {
      case 'price-asc':
        return list.sort((first, second) => first.price - second.price);
      case 'price-desc':
        return list.sort((first, second) => second.price - first.price);
      case 'name':
        return list.sort((first, second) => first.name.localeCompare(second.name, 'ru'));
      default:
        // «По популярности»: товары со скидкой — выше, затем по цене.
        return list.sort(
          (first, second) =>
            Number(second.discount) - Number(first.discount) || first.price - second.price,
        );
    }
  }, [filtered, sort]);

  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const pageItems = sorted.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  /** Счётчики для фасетов — по товарам раздела (и группы из URL). */
  const counts = useMemo<FacetCounts>(() => {
    const statuses: Record<ProductStatus, number> = { 'in-stock': 0, preorder: 0, archive: 0 };
    const brands: Record<string, number> = {};
    const attributes: Record<string, Record<string, number>> = {};

    const scope = categoryProducts.filter((product) => !groupId || product.groupId === groupId);

    scope.forEach((product) => {
      statuses[product.status] += 1;
      brands[product.brand] = (brands[product.brand] ?? 0) + 1;

      FACETS.forEach((facet) => {
        const value = product.attributes[facet.id];
        attributes[facet.id] = attributes[facet.id] ?? {};
        attributes[facet.id][value] = (attributes[facet.id][value] ?? 0) + 1;
      });
    });

    return {
      total: scope.length,
      priceMin: priceBounds[0],
      priceMax: priceBounds[1],
      statuses,
      discount: scope.filter((product) => product.discount).length,
      brands,
      attributes,
    };
  }, [categoryProducts, groupId, priceBounds]);

  const title = group?.label ?? category?.label ?? 'Каталог товаров';

  /** Чипы подкатегорий: внутри раздела — его группы, в общем каталоге — разделы. */
  const chips = category
    ? [
        {
          id: 'all',
          label: 'Все товары раздела',
          href: `/catalog/${category.id}`,
          isActive: !groupId,
        },
        ...category.groups.map((item) => ({
          id: item.id,
          label: item.label,
          href: `/catalog/${category.id}/${item.id}`,
          isActive: item.id === groupId,
        })),
      ]
    : catalogCategories.map((item) => ({
        id: item.id,
        label: item.label,
        href: `/catalog/${item.id}`,
        isActive: false,
      }));

  /** Общие пропсы панели фильтров — используются и в сайдбаре, и в drawer'е. */
  const sidebarProps = { filters, counts, onChange: handleFilterChange, onReset: handleReset };

  /** Сколько фильтров активно — для бейджа на кнопке «Фильтры». */
  const activeFiltersCount =
    filters.statuses.length +
    filters.brands.length +
    (filters.onlyDiscount ? 1 : 0) +
    Object.values(filters.attributes).reduce((sum, values) => sum + values.length, 0);

  return (
    <div>
      {/* Крошки, заголовок раздела и чипы подкатегорий */}
      <div className="mx-auto w-full max-w-[1240px] px-4 pt-6">
        <nav
          aria-label="Хлебные крошки"
          className="flex flex-wrap items-center gap-1.5 text-xs text-ink/55"
        >
          <Link to="/" className="text-brand-600 transition-colors duration-200 hover:text-brand-800">
            Интернет-магазин ComTermo
          </Link>
          <ChevronRight className="size-3" aria-hidden="true" />
          <Link
            to="/catalog"
            className="text-brand-600 transition-colors duration-200 hover:text-brand-800"
          >
            Каталог
          </Link>

          {category ? (
            <>
              <ChevronRight className="size-3" aria-hidden="true" />
              <Link
                to={`/catalog/${category.id}`}
                className={cn(
                  'transition-colors duration-200',
                  group ? 'text-brand-600 hover:text-brand-800' : 'text-ink/70',
                )}
              >
                {category.label}
              </Link>
            </>
          ) : null}

          {group ? (
            <>
              <ChevronRight className="size-3" aria-hidden="true" />
              <span className="text-ink/70">{group.label}</span>
            </>
          ) : null}
        </nav>

        <h1 className="mt-4 text-3xl font-bold tracking-tight text-ink">{title}</h1>

        <div className="mt-5 flex flex-wrap gap-2">
          {chips.map((chip) => (
            <Link
              key={chip.id}
              to={chip.href}
              className={cn(
                'rounded-full border px-4 py-2 text-sm transition-colors duration-200',
                chip.isActive
                  ? 'border-brand-500 bg-brand-50 font-semibold text-brand-700'
                  : 'border-line bg-white text-ink/70 hover:border-brand-200 hover:text-brand-700',
              )}
            >
              {chip.label}
            </Link>
          ))}
        </div>
      </div>

      {/* Серая полоса: фильтры слева, товары справа */}
      <div className="mt-8 bg-paper py-8">
        <div className="mx-auto flex w-full max-w-[1240px] items-start gap-6 px-4">
          <aside className="sticky top-40 hidden max-h-[calc(100vh_-_12rem)] w-72 shrink-0 overflow-y-auto lg:block">
            <FilterSidebar {...sidebarProps} />
          </aside>

          <div className="min-w-0 flex-1">
            <CatalogToolbar
              total={sorted.length}
              sort={sort}
              onSortChange={setSort}
              pageSize={pageSize}
              onPageSizeChange={(size) => {
                setPageSize(size);
                setPage(1);
              }}
              view={view}
              onViewChange={setView}
              onOpenFilters={() => setIsFiltersOpen(true)}
              activeFiltersCount={activeFiltersCount}
            />

            {pageItems.length === 0 ? (
              <div className="mt-6 rounded-2xl bg-white p-10 text-center shadow-sm ring-1 ring-line">
                <p className="font-semibold text-ink">Ничего не найдено</p>
                <p className="mt-1 text-sm text-ink/55">
                  Попробуйте изменить параметры фильтра или сбросить его.
                </p>
                <button
                  type="button"
                  onClick={handleReset}
                  className="mt-4 rounded-xl border border-line px-4 py-2.5 text-sm font-semibold text-ink transition-colors duration-200 hover:bg-paper"
                >
                  Сбросить фильтры
                </button>
              </div>
            ) : (
              <div
                className={cn(
                  'mt-6',
                  view === 'grid'
                    ? 'grid gap-5 sm:grid-cols-2 xl:grid-cols-3'
                    : 'flex flex-col gap-4',
                )}
              >
                {pageItems.map((product) => (
                  <ProductCard key={product.id} product={product} view={view} />
                ))}
              </div>
            )}

            <Pagination
              page={currentPage}
              pageCount={pageCount}
              onPageChange={(nextPage) => {
                setPage(nextPage);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </div>
        </div>
      </div>

      {/* Drawer с фильтрами для мобильных и планшетов */}
      {isFiltersOpen ? (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Фильтры"
        >
          {/* Прозрачная зона слева от drawer'а: тап по ней закрывает фильтры. */}
          <button
            type="button"
            aria-label="Закрыть фильтры"
            onClick={() => setIsFiltersOpen(false)}
            className="absolute inset-0 h-full w-full cursor-default bg-transparent"
          />

          <div className="absolute inset-y-0 right-0 flex w-[92%] max-w-sm flex-col bg-paper shadow-2xl">
            <header className="flex items-center justify-between gap-3 border-b border-line bg-white px-4 py-4">
              <span className="flex items-center gap-2 font-bold text-ink">
                <SlidersHorizontal className="size-5 text-brand-600" aria-hidden="true" />
                Фильтры
              </span>
              <button
                type="button"
                onClick={() => setIsFiltersOpen(false)}
                aria-label="Закрыть фильтры"
                className="rounded-lg p-2 text-ink/55 transition-colors duration-200 hover:bg-paper hover:text-ink"
              >
                <X className="size-5" />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto p-4">
              <FilterSidebar {...sidebarProps} onApply={() => setIsFiltersOpen(false)} />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default CatalogPage;
