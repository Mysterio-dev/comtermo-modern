import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronRight, LayoutGrid, Phone, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

import { useMediaQuery } from '../hooks/useMediaQuery';
import { cn } from '../lib/cn';
import type { CatalogCategory } from '../types';

interface MegaMenuProps {
  /** Разделы каталога: левый список + правое содержимое. */
  categories: CatalogCategory[];
  /** Открыто ли мега-меню (управляется кнопкой «Каталог товаров»). */
  open: boolean;
  onClose: () => void;
}

/* ------------------------------------------------------------------ */
/* Стили-константы: держат длинные цепочки классов вне JSX.            */
/* ------------------------------------------------------------------ */

/**
 * Пункт левого списка разделов.
 * Активный: белый фон + полоса слева (border-l-4 border-brand-500) + тень.
 * Неактивный: hover:bg-surface. Прозрачная полоса всегда присутствует,
 * поэтому при переключении контент не «прыгает».
 */
const sidebarItemClass = (isActive: boolean) =>
  cn(
    'group/item flex w-full items-center gap-3 border-l-4 py-2.5 pl-4 pr-3 text-left text-sm transition-colors duration-200',
    isActive
      ? 'border-brand-500 bg-white font-semibold text-brand-700 shadow-sm'
      : 'border-transparent text-ink/85 hover:bg-surface',
  );

/** Ссылка подкатегории: сдвиг вправо на hover (микро-интеракция translate-x-0.5). */
const subLinkClass = (highlight?: boolean) =>
  cn(
    'inline-flex text-sm transition-all duration-200 hover:translate-x-0.5',
    highlight ? 'font-medium text-brand-600' : 'text-ink/70 hover:text-brand-700',
  );

/* ------------------------------------------------------------------ */
/* Вспомогательный блок                                               */
/* ------------------------------------------------------------------ */

/** Сетка товарных групп раздела — общая часть для desktop и mobile. */
function GroupsGrid({ category, className }: { category: CatalogCategory; className?: string }) {
  return (
    <div className={cn('grid gap-8', className)}>
      {category.groups.map((group) => (
        <div key={group.id} className="min-w-0">
          {/* Заголовок группы: text-lg font-bold text-ink */}
          <Link
            to={group.href}
            className="text-lg font-bold text-ink transition-colors duration-200 hover:text-brand-700"
          >
            {group.label}
          </Link>
          <ul className="mt-3 space-y-2">
            {group.links.map((link) => (
              <li key={link.href}>
                <Link to={link.href} className={subLinkClass(link.highlight)}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Основной компонент                                                 */
/* ------------------------------------------------------------------ */

/**
 * Мега-меню каталога ComTermo.
 *
 * - Desktop (`md+`): панель раскрывается **на всю ширину и высоту экрана**
 *   под шапкой: слева список разделов, справа колонки товарных групп.
 *   Затемнения нет — панель просто перекрывает страницу,
 *   закрывается по «✕», Escape и клику вне панели.
 * - Mobile: полноэкранный drawer, разделы раскрываются аккордеоном.
 */
export function MegaMenu({ categories, open, onClose }: MegaMenuProps) {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const [activeId, setActiveId] = useState(() => categories[0]?.id ?? '');
  const [expandedId, setExpandedId] = useState<string | null>(() =>
    open ? (categories[0]?.id ?? null) : null,
  );
  /** Высота панели = высота окна минус шапка (раскрытие «на весь экран»). */
  const [panelHeight, setPanelHeight] = useState<number | undefined>(undefined);
  const panelRef = useRef<HTMLDivElement>(null);

  const activeCategory = categories.find((category) => category.id === activeId) ?? categories[0];

  // Закрытие по Escape + блокировка прокрутки страницы под открытой панелью.
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    document.addEventListener('keydown', handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  // Закрытие по клику вне панели. Кнопка-триггер помечена `data-catalog-trigger`:
  // иначе клик по ней сначала закрывал бы меню, а затем снова открывал.
  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;
      if (panelRef.current?.contains(target)) return;
      if (target.closest('[data-catalog-trigger]')) return;
      onClose();
    };

    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [open, onClose]);

  // Замер высоты панели: от нижней кромки шапки до низа окна.
  useEffect(() => {
    if (!open || !isDesktop) return;

    const updateHeight = () => {
      const top = panelRef.current?.getBoundingClientRect().top ?? 0;
      setPanelHeight(Math.max(0, window.innerHeight - Math.round(top)));
    };

    updateHeight();
    window.addEventListener('resize', updateHeight);
    return () => window.removeEventListener('resize', updateHeight);
  }, [open, isDesktop]);

  // Переход по ссылке каталога закрывает меню: страница меняется под ним.
  const { pathname } = useLocation();
  const previousPathRef = useRef(pathname);

  useEffect(() => {
    if (previousPathRef.current === pathname) return;

    previousPathRef.current = pathname;
    onClose();
  }, [pathname, onClose]);

  // Фокус на панель при открытии — навигация с клавиатуры.
  useEffect(() => {
    if (open) panelRef.current?.focus();
  }, [open, isDesktop]);

  // На мобильном сразу раскрываем раздел, который был активен на десктопе.
  useEffect(() => {
    if (open && !isDesktop) setExpandedId(activeId);
  }, [open, isDesktop, activeId]);

  const handleToggleAccordion = useCallback((categoryId: string) => {
    setExpandedId((current) => (current === categoryId ? null : categoryId));
  }, []);

  if (!open) return null;

  /* --------- MOBILE: полноэкранный drawer с аккордеоном --------- */
  if (!isDesktop) {
    return (
      <div
        className="fixed inset-0 z-50 md:hidden"
        role="dialog"
        aria-modal="true"
        aria-label="Каталог товаров"
      >
        {/* Прозрачная зона справа от drawer: тап по ней закрывает меню (без затемнения). */}
        <button
          type="button"
          aria-label="Закрыть каталог"
          onClick={onClose}
          className="absolute inset-0 h-full w-full cursor-default bg-transparent"
        />

        <div
          ref={panelRef}
          tabIndex={-1}
          className="absolute inset-y-0 left-0 flex w-[88%] max-w-sm flex-col bg-white shadow-2xl outline-none"
        >
          <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-4">
            <span className="flex items-center gap-2 text-base font-bold text-ink">
              <LayoutGrid className="size-5 text-brand-600" />
              Каталог товаров
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Закрыть каталог"
              className="rounded-lg p-2 text-ink/55 transition-colors duration-200 hover:bg-surface hover:text-ink"
            >
              <X className="size-5" />
            </button>
          </header>

          <div className="flex-1 overflow-y-auto overscroll-contain pb-6">
            <ul className="divide-y divide-line">
              {categories.map((category) => {
                const isExpanded = expandedId === category.id;
                const Icon = category.icon;

                return (
                  <li key={category.id}>
                    <button
                      type="button"
                      onClick={() => handleToggleAccordion(category.id)}
                      aria-expanded={isExpanded}
                      className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors duration-200 hover:bg-surface"
                    >
                      <span
                        className={cn(
                          'shrink-0 rounded-xl p-2 transition-colors duration-300',
                          isExpanded ? 'bg-brand-500' : 'bg-brand-50',
                        )}
                      >
                        <Icon className={cn('size-5', isExpanded ? 'text-white' : 'text-brand-600')} />
                      </span>
                      <span className="flex-1 text-sm font-semibold text-ink">
                        {category.label}
                      </span>
                      <ChevronRight
                        className={cn(
                          'size-4 shrink-0 text-ink/40 transition-transform duration-300',
                          isExpanded && 'rotate-90 text-brand-600',
                        )}
                      />
                    </button>

                    {isExpanded && (
                      <div className="bg-paper/60 px-4 pb-5 pt-1">
                        <p className="text-xs leading-relaxed text-ink/55">
                          {category.description}
                        </p>
                        <GroupsGrid
                          category={category}
                          className="mt-4 grid-cols-1 sm:grid-cols-2"
                        />
                        <Link
                          to={category.href}
                          className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-brand-600"
                        >
                          Все товары раздела
                          <ArrowRight className="size-4" />
                        </Link>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>

            <div className="px-4 pt-6">
              <a
                href="tel:+74956431890"
                className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-line px-4 py-3 text-sm font-semibold text-ink/85"
              >
                <Phone className="size-4 text-brand-600" />
                +7 (495) 643-18-90
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* --- DESKTOP: панель на всю ширину и высоту экрана, без затемнения --- */
  return (
    <div
      ref={panelRef}
      tabIndex={-1}
      aria-label="Каталог товаров"
      style={{ height: panelHeight }}
      className="absolute inset-x-0 top-full z-50 hidden h-[70vh] flex-col overflow-hidden bg-white shadow-2xl outline-none md:flex"
    >
      <div className="mx-auto flex min-h-0 w-full max-w-[1240px] flex-1 px-4">
        {/* Левый список: серый столбец на всю высоту, активный пункт — белый с полосой слева. */}
        <aside className="w-72 shrink-0 overflow-y-auto bg-paper py-3">
          {categories.map((category) => {
            const isActive = category.id === activeCategory?.id;

            return (
              <button
                key={category.id}
                type="button"
                onMouseEnter={() => setActiveId(category.id)}
                onFocus={() => setActiveId(category.id)}
                onClick={() => setActiveId(category.id)}
                aria-current={isActive ? 'true' : undefined}
                className={sidebarItemClass(isActive)}
              >
                <span className="min-w-0 flex-1 text-left leading-snug">{category.label}</span>
                <ChevronRight
                  className={cn(
                    'size-4 shrink-0 transition-colors duration-200',
                    isActive ? 'text-brand-600' : 'text-ink/30 group-hover/item:text-ink/40',
                  )}
                />
              </button>
            );
          })}
        </aside>

        {/* Правое содержимое: колонки групп (gap-8) со своим скроллом. */}
        <div className="min-h-0 min-w-0 flex-1 overflow-y-auto px-8 py-6">
          {activeCategory && (
            <>
              <div className="flex flex-wrap items-end justify-between gap-3">
                <h2 className="text-2xl font-bold tracking-tight text-ink">
                  {activeCategory.label}
                </h2>
                <Link
                  to={activeCategory.href}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 transition-colors duration-200 hover:text-brand-800"
                >
                  Все товары раздела
                  <ArrowRight className="size-4" />
                </Link>
              </div>

              <GroupsGrid
                category={activeCategory}
                className="mt-6 grid-cols-2 lg:grid-cols-3"
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default MegaMenu;
