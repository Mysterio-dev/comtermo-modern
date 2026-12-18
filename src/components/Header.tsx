import { useState } from 'react';
import {
  Heart,
  LayoutGrid,
  Mail,
  MapPin,
  Menu,
  Phone,
  Scale,
  ShoppingCart,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';

import { Logo } from './Logo';
import { MegaMenu } from './MegaMenu';
import { SearchBox } from './SearchBox';
import { cn } from '../lib/cn';
import { useCart } from '../state/cart';
import { useCompare } from '../state/compare';
import { useFavorites } from '../state/favorites';
import type { CatalogCategory } from '../types';

interface HeaderProps {
  /** Разделы каталога, которые показывает мега-меню. */
  categories: CatalogCategory[];
  /** Открывает модальное окно обратной связи. */
  onOpenFeedback: () => void;
}

/** Служебные ссылки шапки. */
const utilityLinks = [
  { label: 'Оплата', href: '/payment' },
  { label: 'Доставка', href: '/delivery' },
  { label: 'Гарантия', href: '/warranty' },
  { label: 'Контакты', href: '/contacts' },
];

const PHONE_LABEL = '+7 (495) 643-18-90';
const PHONE_HREF = 'tel:+74956431890';

/** Шапка сайта: служебная полоса, логотип, навигация, поиск и кнопка мега-меню. */
export function Header({ categories, onOpenFeedback }: HeaderProps) {
  const { totalCount } = useCart();
  const { count: favoritesCount } = useFavorites();
  const { count: compareCount } = useCompare();
  const [isCatalogOpen, setIsCatalogOpen] = useState(false);
  const [isNavOpen, setIsNavOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
      {/* Служебная полоса: город, контакты, корзина. */}
      <div className="hidden bg-ink text-white/70 sm:block">
        <div className="mx-auto flex w-full max-w-[1240px] items-center justify-between gap-4 px-4 py-2 text-xs">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="size-3.5 text-brand-300" />
            Ваш город: Москва
          </span>

          <div className="flex items-center gap-5">
            <a
              href="mailto:info@comtermo.ru"
              className="inline-flex items-center gap-1.5 transition-colors duration-200 hover:text-white"
            >
              <Mail className="size-3.5" />
              info@comtermo.ru
            </a>
            <Link
              to="/cart"
              className="inline-flex items-center gap-1.5 transition-colors duration-200 hover:text-white"
            >
              <ShoppingCart className="size-3.5" />
              Корзина
              <span className="rounded-full bg-brand-500 px-1.5 text-[10px] font-bold text-white">
                {totalCount}
              </span>
            </Link>
          </div>
        </div>
      </div>

      {/* Основная строка: логотип, навигация, телефон. */}
      <div className="mx-auto flex w-full max-w-[1240px] items-center justify-between gap-4 px-4 py-4">
        <Link to="/" className="flex shrink-0 items-center" aria-label="ComTermo — на главную">
          {/* Оригинальный логотип из брендбука — файл `public/logo.png`. */}
          <Logo src={`${import.meta.env.BASE_URL}logo.png`} className="h-9 sm:h-10" />
        </Link>

        <nav className="hidden items-center gap-6 lg:flex">
          {utilityLinks.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              className="text-sm font-medium text-ink/70 transition-colors duration-200 hover:text-brand-700"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Избранное и сравнение — со счётчиками, как в крупных маркетплейсах. */}
          <Link
            to="/favorites"
            aria-label={`Избранное: ${favoritesCount}`}
            title="Избранное"
            className="relative inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-line text-ink/70 transition-colors duration-200 hover:border-accent-300 hover:bg-accent-50 hover:text-accent-700 sm:size-11"
          >
            <Heart className="size-5" aria-hidden="true" />
            {favoritesCount > 0 ? (
              <span className="absolute -right-1.5 -top-1.5 grid min-w-5 place-items-center rounded-full bg-accent-500 px-1 text-[10px] font-bold leading-5 text-white shadow">
                {favoritesCount}
              </span>
            ) : null}
          </Link>

          <Link
            to="/compare"
            aria-label={`Сравнение товаров: ${compareCount}`}
            title="Сравнение товаров"
            className="relative inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-line text-ink/70 transition-colors duration-200 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 sm:size-11"
          >
            <Scale className="size-5" aria-hidden="true" />
            {compareCount > 0 ? (
              <span className="absolute -right-1.5 -top-1.5 grid min-w-5 place-items-center rounded-full bg-brand-500 px-1 text-[10px] font-bold leading-5 text-white shadow">
                {compareCount}
              </span>
            ) : null}
          </Link>

          <a href={PHONE_HREF} className="hidden text-right md:block">
            <span className="block text-base font-bold text-ink">{PHONE_LABEL}</span>
            <span className="block text-xs text-ink/55">пн–пт 9:00–18:00</span>
          </a>

          <button
            type="button"
            onClick={() => setIsNavOpen((value) => !value)}
            aria-expanded={isNavOpen}
            aria-label="Открыть меню"
            className="inline-flex size-11 items-center justify-center rounded-xl border border-line text-ink/70 transition-colors duration-200 hover:bg-surface lg:hidden"
          >
            {isNavOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {/* Мобильная навигация. */}
      {isNavOpen && (
        <div className="border-t border-line bg-white px-4 py-3 lg:hidden">
          <nav className="grid gap-1">
            {utilityLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-ink/85 transition-colors duration-200 hover:bg-surface"
              >
                {link.label}
              </Link>
            ))}

            <Link
              to="/favorites"
              className="inline-flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-ink/85 transition-colors duration-200 hover:bg-surface"
            >
              <Heart className="size-4 text-accent-500" aria-hidden="true" />
              Избранное
              {favoritesCount > 0 ? (
                <span className="ml-auto rounded-full bg-accent-500 px-1.5 text-[10px] font-bold leading-5 text-white">
                  {favoritesCount}
                </span>
              ) : null}
            </Link>

            <Link
              to="/compare"
              className="inline-flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-ink/85 transition-colors duration-200 hover:bg-surface"
            >
              <Scale className="size-4 text-brand-600" aria-hidden="true" />
              Сравнение товаров
              {compareCount > 0 ? (
                <span className="ml-auto rounded-full bg-brand-500 px-1.5 text-[10px] font-bold leading-5 text-white">
                  {compareCount}
                </span>
              ) : null}
            </Link>

            <a
              href={PHONE_HREF}
              className="mt-1 inline-flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-bold text-ink"
            >
              <Phone className="size-4 text-brand-600" />
              {PHONE_LABEL}
            </a>

            {/* Обратная связь из мобильного меню: закрываем меню и открываем форму. */}
            <button
              type="button"
              onClick={() => {
                setIsNavOpen(false);
                onOpenFeedback();
              }}
              className="mt-1 inline-flex items-center justify-center rounded-lg bg-accent-500 px-3 py-2.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-accent-600"
            >
              Обратная связь
            </button>
          </nav>
        </div>
      )}

      {/* Строка поиска: кнопка мега-меню, поиск, «Найти», обратная связь. */}
      <div className="mx-auto w-full max-w-[1240px] px-4 pb-4">
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Кнопка-триггер каталога: при открытом меню показывает «✕». */}
          <button
            type="button"
            onClick={() => setIsCatalogOpen((value) => !value)}
            aria-expanded={isCatalogOpen}
            aria-haspopup="true"
            data-catalog-trigger
            className={cn(
              'inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-lg transition-all duration-300 sm:px-5',
              isCatalogOpen
                ? 'bg-brand-600 shadow-brand-600/30'
                : 'bg-brand-500 shadow-brand-500/30 hover:bg-brand-600 hover:shadow-xl',
            )}
          >
            {isCatalogOpen ? (
              <X className="size-5" aria-hidden="true" />
            ) : (
              <LayoutGrid className="size-5" aria-hidden="true" />
            )}
            <span className="hidden whitespace-nowrap sm:inline">Каталог товаров</span>
          </button>

          <SearchBox />

          <button
            type="button"
            onClick={onOpenFeedback}
            className="hidden shrink-0 items-center rounded-xl bg-accent-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-accent-500/25 transition-all duration-300 hover:bg-accent-600 hover:shadow-xl xl:inline-flex"
          >
            <span className="whitespace-nowrap">Обратная связь</span>
          </button>
        </div>
      </div>

      {/*
        Мега-меню вынесено на уровень шапки: на desktop это полноширинная панель,
        прижатая к нижней кромке шапки (как в М.Видео), на mobile — drawer с аккордеоном.
      */}
      <MegaMenu
        categories={categories}
        open={isCatalogOpen}
        onClose={() => setIsCatalogOpen(false)}
      />
    </header>
  );
}

export default Header;
