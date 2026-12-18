import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent, KeyboardEvent as ReactKeyboardEvent, ReactNode } from 'react';
import {
  ArrowRight,
  ChevronRight,
  LayoutGrid,
  PackageSearch,
  Search,
  SearchX,
  TrendingUp,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

import { HighlightedText } from './HighlightedText';
import {
  POPULAR_QUERIES,
  getQuerySuggestions,
  pluralizeGoods,
  searchCatalog,
  searchProducts,
} from '../data/search';
import type { CatalogSearchHit } from '../data/search';
import type { Product } from '../data/products';
import { cn } from '../lib/cn';

/** Заглушка для товаров без фото — как в карточке каталога. */
const NO_PHOTO_SRC = `${import.meta.env.BASE_URL}no-photo.jpg`;

/** Сколько показывать в выпадающей панели. */
const SUGGESTIONS_LIMIT = 7;
const CATALOG_LIMIT = 3;
const PRODUCT_LIMIT = 4;

interface SearchBoxProps {
  /** Дополнительные классы контейнера формы (обычно `min-w-0 flex-1`). */
  className?: string;
}

/** Заголовок секции выпадающей панели. */
function SectionTitle({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <p className="flex items-center gap-1.5 px-3 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-wider text-ink/40">
      <Icon className="size-3.5 text-accent-500" aria-hidden="true" />
      {children}
    </p>
  );
}

/** Строка-опция выпадающей панели: hover и активное состояние с клавиатуры. */
const optionRowClass = (active: boolean) =>
  cn(
    'group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors duration-150',
    active ? 'bg-brand-50' : 'hover:bg-surface',
  );

/**
 * Умный поиск в шапке: поле ввода с выпадающей панелью подсказок.
 *
 * В панели — продолжения запроса («котел» → «котел двухконтурный»), найденные
 * разделы каталога, несколько товаров с ценой и строка «Показать все результаты».
 * Поддерживает управление с клавиатуры (↑ ↓ Enter Esc) и ARIA-атрибуты combobox.
 */
export function SearchBox({ className }: SearchBoxProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const containerRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  // На странице результатов держим в поле актуальный запрос из URL
  // и закрываем панель при любом переходе.
  useEffect(() => {
    if (location.pathname === '/search') {
      const params = new URLSearchParams(location.search);
      setQuery(params.get('q') ?? '');
    }

    setIsOpen(false);
    setActiveIndex(-1);
  }, [location.pathname, location.search]);

  const trimmed = query.trim();
  const isQueryEmpty = trimmed.length === 0;

  const suggestions = useMemo(() => getQuerySuggestions(trimmed, SUGGESTIONS_LIMIT), [trimmed]);
  const catalogHits = useMemo(() => searchCatalog(trimmed, CATALOG_LIMIT), [trimmed]);
  const productHits = useMemo(() => searchProducts(trimmed), [trimmed]);
  const previewProducts = useMemo(() => productHits.slice(0, PRODUCT_LIMIT), [productHits]);

  // Индексы опций для навигации с клавиатуры: подсказки → разделы → товары → «все результаты».
  const catalogOffset = suggestions.length;
  const productOffset = catalogOffset + catalogHits.length;
  const allResultsIndex = productOffset + previewProducts.length;
  const hasAnyResult =
    suggestions.length > 0 || catalogHits.length > 0 || previewProducts.length > 0;
  const optionCount = isQueryEmpty
    ? POPULAR_QUERIES.length
    : hasAnyResult
      ? allResultsIndex + 1
      : 0;

  const close = useCallback(() => {
    setIsOpen(false);
    setActiveIndex(-1);
  }, []);

  const navigateToSearch = useCallback(
    (value: string) => {
      const target = value.trim();
      if (!target) return;

      close();
      navigate(`/search?q=${encodeURIComponent(target)}`);
    },
    [close, navigate],
  );

  const navigateToPath = useCallback(
    (path: string) => {
      close();
      navigate(path);
    },
    [close, navigate],
  );

  const selectCatalog = useCallback(
    (hit: CatalogSearchHit) => navigateToPath(hit.href),
    [navigateToPath],
  );

  const selectProduct = useCallback(
    (product: Product) =>
      navigateToPath(`/catalog/${product.categoryId}/${product.groupId}/${product.id}`),
    [navigateToPath],
  );

  const selectByIndex = useCallback(
    (index: number) => {
      if (isQueryEmpty) {
        const popular = POPULAR_QUERIES[index];
        if (popular) navigateToSearch(popular);
        return;
      }

      if (index < catalogOffset) {
        const phrase = suggestions[index];
        if (phrase) navigateToSearch(phrase);
        return;
      }

      if (index < productOffset) {
        const hit = catalogHits[index - catalogOffset];
        if (hit) selectCatalog(hit);
        return;
      }

      if (index < allResultsIndex) {
        const hit = previewProducts[index - productOffset];
        if (hit) selectProduct(hit.product);
        return;
      }

      if (index === allResultsIndex) navigateToSearch(trimmed);
    },
    [
      allResultsIndex,
      catalogHits,
      catalogOffset,
      isQueryEmpty,
      navigateToSearch,
      previewProducts,
      productOffset,
      selectCatalog,
      selectProduct,
      suggestions,
      trimmed,
    ],
  );

  // Клик вне поиска закрывает панель (клик по кнопке каталога тоже).
  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (target && containerRef.current?.contains(target)) return;
      close();
    };

    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [close, isOpen]);

  // Активная с клавиатуры строка не должна уезжать за пределы прокрутки панели.
  useEffect(() => {
    if (activeIndex < 0) return;
    document.getElementById(`search-option-${activeIndex}`)?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  const handleClear = () => {
    setQuery('');
    setActiveIndex(-1);
    setIsOpen(true);
    inputRef.current?.focus();
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      if (isOpen) {
        event.preventDefault();
        close();
      }
      return;
    }

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (optionCount === 0) return;
      event.preventDefault();

      if (!isOpen) {
        setIsOpen(true);
        return;
      }

      setActiveIndex((current) => {
        if (current < 0) return event.key === 'ArrowDown' ? 0 : optionCount - 1;

        return event.key === 'ArrowDown'
          ? (current + 1) % optionCount
          : (current - 1 + optionCount) % optionCount;
      });
      return;
    }

    // Enter на активной подсказке открывает именно её; иначе сработает submit формы.
    if (event.key === 'Enter' && isOpen && activeIndex >= 0 && activeIndex < optionCount) {
      event.preventDefault();
      selectByIndex(activeIndex);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isQueryEmpty) {
      inputRef.current?.focus();
      setIsOpen(true);
      return;
    }

    navigateToSearch(trimmed);
  };

  return (
    <form
      ref={containerRef}
      role="search"
      onSubmit={handleSubmit}
      className={cn('relative flex min-w-0 flex-1 items-center gap-2 sm:gap-3', className)}
    >
      <div className="relative min-w-0 flex-1">
        <label htmlFor="site-search" className="sr-only">
          Поиск по каталогу
        </label>
        <Search
          className={cn(
            'pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 transition-colors duration-200',
            isOpen ? 'text-brand-600' : 'text-ink/40',
          )}
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          id="site-search"
          type="search"
          role="combobox"
          autoComplete="off"
          spellCheck={false}
          placeholder="Искать товары, бренды или артикул"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setIsOpen(true);
            setActiveIndex(-1);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          aria-expanded={isOpen}
          aria-controls="site-search-listbox"
          aria-autocomplete="list"
          aria-activedescendant={activeIndex >= 0 ? `search-option-${activeIndex}` : undefined}
          className="w-full rounded-xl border border-line bg-paper py-3 pl-11 pr-10 text-sm text-ink outline-none transition-all duration-300 placeholder:text-ink/40 focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-500/15 [&::-webkit-search-cancel-button]:hidden"
        />

        {query.length > 0 ? (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Очистить поиск"
            className="absolute right-3 top-1/2 inline-flex size-6 -translate-y-1/2 items-center justify-center rounded-full text-ink/40 transition-colors duration-200 hover:bg-surface hover:text-ink"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <button
        type="submit"
        className="hidden rounded-xl bg-brand-500 px-6 py-3 text-sm font-semibold text-white transition-colors duration-300 hover:bg-brand-600 sm:block"
      >
        Найти
      </button>

      {isOpen ? (
        <div className="absolute left-0 right-0 top-[calc(100%+0.5rem)] z-[60] overflow-hidden rounded-2xl border border-line bg-white shadow-2xl shadow-ink/15 animate-dropdown-in">
          {isQueryEmpty ? (
            <div className="p-3">
              <SectionTitle icon={TrendingUp}>Популярные запросы</SectionTitle>
              <div
                id="site-search-listbox"
                role="listbox"
                aria-label="Популярные запросы"
                className="mt-2 flex flex-wrap gap-2"
              >
                {POPULAR_QUERIES.map((item, index) => (
                  <button
                    key={item}
                    id={`search-option-${index}`}
                    type="button"
                    role="option"
                    aria-selected={activeIndex === index}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => navigateToSearch(item)}
                    className={cn(
                      'rounded-full border px-3.5 py-1.5 text-sm transition-colors duration-200',
                      activeIndex === index
                        ? 'border-brand-500 bg-brand-50 font-medium text-brand-700'
                        : 'border-line bg-paper text-ink/75 hover:border-brand-300 hover:bg-brand-50/60 hover:text-brand-700',
                    )}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          ) : !hasAnyResult ? (
            <div className="px-5 py-6 text-center">
              <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-paper text-ink/40">
                <SearchX className="size-6" aria-hidden="true" />
              </span>
              <p className="mt-3 text-sm font-semibold text-ink">
                По запросу «{trimmed}» ничего не найдено
              </p>
              <p className="mt-1 text-xs text-ink/55">
                Проверьте написание или попробуйте более общий запрос.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {POPULAR_QUERIES.slice(0, 5).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => navigateToSearch(item)}
                    className="rounded-full border border-line bg-paper px-3 py-1.5 text-xs text-ink/70 transition-colors duration-200 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div
              id="site-search-listbox"
              role="listbox"
              aria-label="Подсказки поиска"
              className="max-h-[min(72vh,34rem)] overflow-y-auto overscroll-contain p-2"
            >
              {suggestions.length > 0 ? (
                <section aria-label="Поисковые подсказки">
                  <SectionTitle icon={TrendingUp}>Поисковые подсказки</SectionTitle>
                  <ul>
                    {suggestions.map((phrase, index) => {
                      const optionIndex = index;
                      const isActive = activeIndex === optionIndex;

                      return (
                        <li key={phrase}>
                          <button
                            id={`search-option-${optionIndex}`}
                            type="button"
                            role="option"
                            aria-selected={isActive}
                            onMouseEnter={() => setActiveIndex(optionIndex)}
                            onClick={() => navigateToSearch(phrase)}
                            className={optionRowClass(isActive)}
                          >
                            <Search
                              className={cn(
                                'size-4 shrink-0 transition-colors duration-150',
                                isActive ? 'text-brand-600' : 'text-ink/35',
                              )}
                              aria-hidden="true"
                            />
                            <span className="min-w-0 flex-1 truncate text-sm text-ink">
                              <HighlightedText text={phrase} query={trimmed} />
                            </span>
                            <ArrowRight
                              className={cn(
                                'size-4 shrink-0 text-brand-500 transition-all duration-200',
                                isActive ? 'translate-x-0 opacity-100' : '-translate-x-1 opacity-0',
                              )}
                              aria-hidden="true"
                            />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ) : null}

              {catalogHits.length > 0 ? (
                <section
                  aria-label="Разделы каталога"
                  className="mt-1 border-t border-line/70 pt-1 first:mt-0 first:border-t-0 first:pt-0"
                >
                  <SectionTitle icon={LayoutGrid}>Разделы каталога</SectionTitle>
                  <ul>
                    {catalogHits.map((hit, index) => {
                      const optionIndex = catalogOffset + index;
                      const isActive = activeIndex === optionIndex;
                      const Icon = hit.category.icon;

                      return (
                        <li key={hit.href}>
                          <button
                            id={`search-option-${optionIndex}`}
                            type="button"
                            role="option"
                            aria-selected={isActive}
                            onMouseEnter={() => setActiveIndex(optionIndex)}
                            onClick={() => selectCatalog(hit)}
                            className={optionRowClass(isActive)}
                          >
                            <span
                              className={cn(
                                'grid size-9 shrink-0 place-items-center rounded-xl transition-colors duration-200',
                                isActive ? 'bg-brand-500 text-white' : 'bg-brand-50 text-brand-600',
                              )}
                            >
                              <Icon className="size-5" aria-hidden="true" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-medium text-ink">
                                <HighlightedText text={hit.label} query={trimmed} />
                              </span>
                              <span className="block truncate text-xs text-ink/50">{hit.hint}</span>
                            </span>
                            <ChevronRight
                              className={cn(
                                'size-4 shrink-0 transition-transform duration-200',
                                isActive ? 'translate-x-0.5 text-brand-600' : 'text-ink/30',
                              )}
                              aria-hidden="true"
                            />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ) : null}

              {previewProducts.length > 0 ? (
                <section
                  aria-label="Товары"
                  className="mt-1 border-t border-line/70 pt-1 first:mt-0 first:border-t-0 first:pt-0"
                >
                  <SectionTitle icon={PackageSearch}>Товары</SectionTitle>
                  <ul>
                    {previewProducts.map(({ product }, index) => {
                      const optionIndex = productOffset + index;
                      const isActive = activeIndex === optionIndex;

                      return (
                        <li key={product.id}>
                          <button
                            id={`search-option-${optionIndex}`}
                            type="button"
                            role="option"
                            aria-selected={isActive}
                            onMouseEnter={() => setActiveIndex(optionIndex)}
                            onClick={() => selectProduct(product)}
                            className={optionRowClass(isActive)}
                          >
                            <span className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-paper ring-1 ring-line/70">
                              <img
                                src={product.image ?? NO_PHOTO_SRC}
                                alt=""
                                loading="lazy"
                                className={cn(
                                  'size-full',
                                  product.image ? 'object-cover' : 'object-contain',
                                )}
                              />
                            </span>

                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-medium text-ink">
                                <HighlightedText text={product.name} query={trimmed} />
                              </span>
                              <span className="mt-0.5 block truncate text-xs text-ink/50">
                                {product.brand} · {product.groupLabel}
                              </span>
                            </span>

                            <span className="shrink-0 text-right">
                              {product.oldPrice ? (
                                <span className="block text-[11px] text-ink/40 line-through">
                                  {product.oldPrice.toLocaleString('ru-RU')} руб.
                                </span>
                              ) : null}
                              <span
                                className={cn(
                                  'block text-sm font-bold',
                                  product.discount ? 'text-accent-600' : 'text-ink',
                                )}
                              >
                                {product.price.toLocaleString('ru-RU')} руб.
                              </span>
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ) : null}

              <div className="mt-1 border-t border-line/70 pt-1">
                <button
                  id={`search-option-${allResultsIndex}`}
                  type="button"
                  role="option"
                  aria-selected={activeIndex === allResultsIndex}
                  onMouseEnter={() => setActiveIndex(allResultsIndex)}
                  onClick={() => navigateToSearch(trimmed)}
                  className={cn(optionRowClass(activeIndex === allResultsIndex), 'justify-between')}
                >
                  <span className="flex items-center gap-2 text-sm font-semibold text-brand-700">
                    <ArrowRight className="size-4" aria-hidden="true" />
                    Показать все результаты
                  </span>
                  <span className="flex items-center gap-2 text-xs text-ink/50">
                    {productHits.length.toLocaleString('ru-RU')} {pluralizeGoods(productHits.length)}
                    <kbd className="hidden rounded-md border border-line bg-paper px-1.5 py-0.5 font-sans text-[10px] font-semibold text-ink/50 sm:inline">
                      Enter
                    </kbd>
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>
      ) : null}
    </form>
  );
}

export default SearchBox;
