import { useMemo, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import { cn } from '../../lib/cn';
import { BRANDS, FACETS, STATUS_META } from '../../data/products';
import type { ProductStatus } from '../../data/products';
import { catalogCategories } from '../../data/catalog';
import { CheckboxRow, FacetGroup } from './FacetGroup';
import { PriceRange } from './PriceRange';

/** Состояние фильтров каталога. */
export interface CatalogFilters {
  categoryId: string | null;
  groupId: string | null;
  /** Диапазон цены: [от, до]. */
  price: [number, number];
  statuses: ProductStatus[];
  onlyDiscount: boolean;
  brands: string[];
  /** facetId -> выбранные значения. */
  attributes: Record<string, string[]>;
}

/** Счётчики значений фильтров, посчитанные по текущей выборке. */
export interface FacetCounts {
  total: number;
  priceMin: number;
  priceMax: number;
  statuses: Record<ProductStatus, number>;
  discount: number;
  brands: Record<string, number>;
  attributes: Record<string, Record<string, number>>;
}

/** Переключает значение в мультивыборе (для чекбоксов фильтра). */
function toggleInList<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

/**
 * Дерево разделов: родитель — категория (со стрелкой), дети — товарные группы.
 * Выбор раздела меняет URL каталога.
 */
function CategoryTree({ categoryId, groupId }: { categoryId: string | null; groupId: string | null }) {
  const navigate = useNavigate();
  const [openId, setOpenId] = useState<string | null>(categoryId);

  return (
    <div className="flex flex-col">
      {catalogCategories.map((category) => {
        const isOpen = openId === category.id;
        const isCategoryActive = category.id === categoryId && !groupId;

        return (
          <div key={category.id}>
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? null : category.id)}
                aria-label={isOpen ? 'Свернуть раздел' : 'Развернуть раздел'}
                aria-expanded={isOpen}
                className="grid size-7 shrink-0 place-items-center rounded-lg text-ink/40 transition-colors duration-200 hover:bg-paper hover:text-ink"
              >
                <ChevronRight
                  className={cn(
                    'size-3.5 transition-transform duration-300',
                    isOpen && 'rotate-90',
                  )}
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                onClick={() => navigate(`/catalog/${category.id}`)}
                className={cn(
                  'min-w-0 flex-1 truncate rounded-lg px-2 py-1.5 text-left text-sm transition-colors duration-200',
                  isCategoryActive
                    ? 'bg-paper font-semibold text-ink'
                    : 'text-ink/70 hover:bg-paper hover:text-ink',
                )}
              >
                {category.label}
              </button>
            </div>

            {isOpen ? (
              <ul className="mb-1 flex flex-col gap-0.5 pl-7">
                {category.groups.map((group) => {
                  const isGroupActive = category.id === categoryId && group.id === groupId;

                  return (
                    <li key={group.id}>
                      <button
                        type="button"
                        onClick={() => navigate(`/catalog/${category.id}/${group.id}`)}
                        className={cn(
                          'w-full truncate rounded-lg px-2 py-1.5 text-left text-sm transition-colors duration-200',
                          isGroupActive
                            ? 'bg-paper font-semibold text-ink'
                            : 'text-ink/60 hover:bg-paper hover:text-ink',
                        )}
                      >
                        {group.label}
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

interface FilterSidebarProps {
  filters: CatalogFilters;
  counts: FacetCounts;
  /** Частичное обновление состояния фильтров. */
  onChange: (patch: Partial<CatalogFilters>) => void;
  /** Сброс всех фильтров. */
  onReset: () => void;
  /** Кнопка «Показать»: на мобильных закрывает панель фильтров. */
  onApply?: () => void;
}

/**
 * Панель фильтров каталога: категория, цена, статус, скидка,
 * производитель с поиском и дополнительные параметры.
 */
export function FilterSidebar({ filters, counts, onChange, onReset, onApply }: FilterSidebarProps) {
  const [brandQuery, setBrandQuery] = useState('');
  const [showAllParams, setShowAllParams] = useState(false);

  /** Бренды с учётом поиска, отсортированные по количеству товаров. */
  const visibleBrands = useMemo(() => {
    const query = brandQuery.trim().toLowerCase();

    return BRANDS.filter((brand) => brand.toLowerCase().includes(query))
      .map((brand) => ({ brand, count: counts.brands[brand] ?? 0 }))
      .sort((first, second) => second.count - first.count);
  }, [brandQuery, counts.brands]);

  const activeCount =
    filters.statuses.length +
    filters.brands.length +
    (filters.onlyDiscount ? 1 : 0) +
    Object.values(filters.attributes).reduce((sum, values) => sum + values.length, 0);

  return (
    <div className="flex flex-col gap-4">
      <FacetGroup title="Категория">
        <CategoryTree categoryId={filters.categoryId} groupId={filters.groupId} />
      </FacetGroup>

      <FacetGroup title="Цена, ₽">
        <PriceRange
          min={counts.priceMin}
          max={counts.priceMax}
          value={filters.price}
          onChange={(price) => onChange({ price })}
        />
      </FacetGroup>

      <FacetGroup title="Статус">
        <div className="flex flex-col">
          {(Object.keys(STATUS_META) as ProductStatus[]).map((status) => (
            <CheckboxRow
              key={status}
              label={STATUS_META[status].label}
              dotClass={STATUS_META[status].dot}
              checked={filters.statuses.includes(status)}
              count={counts.statuses[status] ?? 0}
              onChange={() => onChange({ statuses: toggleInList(filters.statuses, status) })}
            />
          ))}

          <CheckboxRow
            label="Только со скидкой"
            checked={filters.onlyDiscount}
            count={counts.discount}
            right={
              <span className="rounded-md bg-accent-500 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                Скидка
              </span>
            }
            onChange={(checked) => onChange({ onlyDiscount: checked })}
          />
        </div>
      </FacetGroup>

      <FacetGroup title="Производитель" hint="Можно выбрать несколько брендов">
        <label htmlFor="brand-search" className="sr-only">
          Поиск бренда
        </label>
        <input
          id="brand-search"
          type="search"
          value={brandQuery}
          onChange={(event) => setBrandQuery(event.target.value)}
          placeholder="Найти бренд…"
          className="w-full rounded-xl border border-line bg-paper px-3 py-2.5 text-sm text-ink outline-none transition-all duration-300 placeholder:text-ink/40 focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-500/15"
        />

        <div className="mt-2 max-h-64 overflow-y-auto pr-1">
          {visibleBrands.map(({ brand, count }) => (
            <CheckboxRow
              key={brand}
              label={brand}
              count={count}
              checked={filters.brands.includes(brand)}
              onChange={() => onChange({ brands: toggleInList(filters.brands, brand) })}
            />
          ))}

          {visibleBrands.length === 0 ? (
            <p className="py-2 text-sm text-ink/40">Бренды не найдены</p>
          ) : null}
        </div>
      </FacetGroup>

      {/* Дополнительные параметры раскрываются по ссылке ниже. */}
      {showAllParams
        ? FACETS.map((facet) => (
            <FacetGroup key={facet.id} title={facet.label} defaultOpen={false}>
              <div className="flex flex-col">
                {facet.options.map((option) => (
                  <CheckboxRow
                    key={option}
                    label={option}
                    count={counts.attributes[facet.id]?.[option] ?? 0}
                    checked={(filters.attributes[facet.id] ?? []).includes(option)}
                    onChange={() =>
                      onChange({
                        attributes: {
                          ...filters.attributes,
                          [facet.id]: toggleInList(filters.attributes[facet.id] ?? [], option),
                        },
                      })
                    }
                  />
                ))}
              </div>
            </FacetGroup>
          ))
        : null}

      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={onApply}
          className="w-full rounded-xl bg-accent-500 px-4 py-3 text-sm font-bold uppercase tracking-wide text-white shadow-lg shadow-accent-500/25 transition-all duration-300 hover:bg-accent-600 hover:shadow-xl"
        >
          Показать
        </button>

        <button
          type="button"
          onClick={onReset}
          disabled={activeCount === 0}
          className="w-full rounded-xl border border-line bg-white px-4 py-3 text-sm font-semibold text-ink transition-colors duration-200 hover:bg-paper disabled:cursor-not-allowed disabled:opacity-40"
        >
          Сбросить
        </button>

        {!showAllParams ? (
          <button
            type="button"
            onClick={() => setShowAllParams(true)}
            className="mx-auto inline-flex items-center gap-1.5 py-1 text-sm font-semibold text-brand-600 transition-colors duration-200 hover:text-brand-800"
          >
            Весь список параметров
            <ChevronRight className="size-4 rotate-90" aria-hidden="true" />
          </button>
        ) : null}
      </div>

    </div>
  );
}

export default FilterSidebar;
