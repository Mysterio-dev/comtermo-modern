import { LayoutGrid, List, Rows3, SlidersHorizontal } from 'lucide-react';

import { cn } from '../../lib/cn';
import type { ViewMode } from './ProductCard';
import { SortSelect } from './SortSelect';

/** Варианты сортировки. */
export type SortMode = 'popular' | 'price-asc' | 'price-desc' | 'name';

export const SORT_OPTIONS: Array<{ value: SortMode; label: string }> = [
  { value: 'popular', label: 'По популярности' },
  { value: 'price-asc', label: 'Сначала дешёвые' },
  { value: 'price-desc', label: 'Сначала дорогие' },
  { value: 'name', label: 'По названию' },
];

/** Варианты «Показать: 12 24 36». */
export const PAGE_SIZES = [12, 24, 36];

const VIEW_OPTIONS: Array<{ value: ViewMode; label: string; icon: typeof LayoutGrid }> = [
  { value: 'grid', label: 'Плитки', icon: LayoutGrid },
  { value: 'list', label: 'Список', icon: List },
  { value: 'compact', label: 'Компактно', icon: Rows3 },
];

interface CatalogToolbarProps {
  /** Сколько товаров найдено после фильтрации. */
  total: number;
  sort: SortMode;
  onSortChange: (sort: SortMode) => void;
  pageSize: number;
  onPageSizeChange: (size: number) => void;
  view: ViewMode;
  onViewChange: (view: ViewMode) => void;
  /** Открывает панель фильтров на мобильных. */
  onOpenFilters: () => void;
  /** Число активных фильтров — для бейджа на кнопке. */
  activeFiltersCount: number;
}

/** Панель над списком товаров: сортировка, размер страницы и режим отображения. */
export function CatalogToolbar({
  total,
  sort,
  onSortChange,
  pageSize,
  onPageSizeChange,
  view,
  onViewChange,
  onOpenFilters,
  activeFiltersCount,
}: CatalogToolbarProps) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-line">
      {/* Сортировка — кастомный список вместо системного select */}
      <SortSelect
        value={sort}
        options={SORT_OPTIONS}
        onChange={onSortChange}
        label="Сортировка товаров"
      />

      {/* Фильтры доступны в drawer'е на мобильных */}
      <button
        type="button"
        onClick={onOpenFilters}
        className="inline-flex items-center gap-2 rounded-xl border border-line px-3.5 py-2.5 text-sm font-semibold text-ink transition-colors duration-200 hover:bg-paper lg:hidden"
      >
        <SlidersHorizontal className="size-4" aria-hidden="true" />
        Фильтры
        {activeFiltersCount > 0 ? (
          <span className="rounded-full bg-brand-500 px-1.5 text-xs font-bold text-white">
            {activeFiltersCount}
          </span>
        ) : null}
      </button>

      <span className="ml-auto text-sm text-ink/55">
        Найдено: <b className="text-ink">{total.toLocaleString('ru-RU')}</b>
      </span>

      {/* Сколько товаров показывать */}
      <div className="hidden items-center gap-1 text-sm text-ink/55 md:flex">
        Показать:
        {PAGE_SIZES.map((size) => (
          <button
            key={size}
            type="button"
            onClick={() => onPageSizeChange(size)}
            aria-pressed={size === pageSize}
            className={cn(
              'rounded-lg px-2 py-1 font-semibold transition-colors duration-200',
              size === pageSize
                ? 'bg-brand-50 text-brand-700'
                : 'text-ink/55 hover:bg-paper hover:text-ink',
            )}
          >
            {size}
          </button>
        ))}
      </div>

      {/* Режим отображения списка */}
      <div className="flex items-center gap-1 rounded-xl bg-paper p-1">
        {VIEW_OPTIONS.map(({ value, label, icon: Icon }) => (
          <button
            key={value}
            type="button"
            onClick={() => onViewChange(value)}
            aria-label={label}
            aria-pressed={value === view}
            title={label}
            className={cn(
              'grid size-8 place-items-center rounded-lg transition-colors duration-200',
              value === view
                ? 'bg-white text-brand-600 shadow-sm'
                : 'text-ink/40 hover:text-ink',
            )}
          >
            <Icon className="size-4" />
          </button>
        ))}
      </div>
    </div>
  );
}

export default CatalogToolbar;
