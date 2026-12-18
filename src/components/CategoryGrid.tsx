import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

import { countCategoryProducts } from '../data/catalog';
import type { CatalogCategory } from '../types';

interface CategoryGridProps {
  /** Разделы каталога для карточек. */
  categories: CatalogCategory[];
  /** Заголовок секции. */
  title?: string;
  /** Подзаголовок секции. */
  subtitle?: string;
  /** Если задан — в шапке секции появится ссылка «Смотреть все». */
  allHref?: string;
}

/** Карточка: белый фон, скругление 2xl, лёгкая тень → «подъём» и большая тень на hover. */
const CARD_CLASS = [
  'group relative flex h-full flex-col rounded-2xl bg-white p-5 shadow-sm ring-1 ring-line',
  'transition-all duration-300 hover:-translate-y-1 hover:shadow-xl',
].join(' ');

/** Бейдж с количеством товаров — в правом верхнем углу карточки. */
const BADGE_CLASS =
  'absolute right-4 top-4 rounded-md bg-surface px-2 py-1 text-xs font-medium text-ink/55';

/** Ссылка на товарную группу внутри карточки. */
const GROUP_LINK_CLASS =
  'text-sm text-ink/70 transition-colors duration-200 hover:text-brand-700';

/**
 * Квадратный контейнер иконки: `p-3 bg-brand-50 rounded-xl`.
 * При наведении на карточку заливается синим, иконка становится белой.
 */
function IconBadge({ icon: Icon }: { icon: CatalogCategory['icon'] }) {
  return (
    <span className="shrink-0 rounded-xl bg-brand-50 p-3 transition-colors duration-300 group-hover:bg-brand-500">
      <Icon className="size-6 text-brand-600 transition-colors duration-300 group-hover:text-white" />
    </span>
  );
}

/** Карточка раздела каталога. */
function CategoryCard({ category }: { category: CatalogCategory }) {
  const total = countCategoryProducts(category);

  return (
    <article className={CARD_CLASS}>
      <span className={BADGE_CLASS} title="Количество товаров в разделе">
        {total.toLocaleString('ru-RU')}
      </span>

      <div className="flex items-start gap-4 pr-14">
        <IconBadge icon={category.icon} />

        <h3 className="pt-1 text-lg font-bold leading-tight text-ink">
          {/* Стрелка появляется и уезжает вправо при наведении на карточку. */}
          <Link to={category.href} className="inline-flex items-center gap-1.5 hover:text-brand-700">
            {category.label}
            <ArrowRight
              aria-hidden="true"
              className="size-5 -translate-x-1 text-brand-600 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100"
            />
          </Link>
        </h3>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-ink/55">{category.description}</p>

      {/* Товарные группы со счётчиками — без подчёркиваний и старого 3D-клипарта. */}
      <ul className="mt-4 space-y-2">
        {category.groups.map((group) => (
          <li key={group.id} className="flex items-baseline gap-1">
            <Link to={group.href} className={GROUP_LINK_CLASS}>
              {group.label}
            </Link>
            <span className="text-xs text-ink/40">
              ({group.count.toLocaleString('ru-RU')})
            </span>
          </li>
        ))}
      </ul>
    </article>
  );
}

/**
 * Сетка разделов каталога.
 * Mobile-first: 1 колонка → 2 (sm) → 3 (xl).
 */
export function CategoryGrid({
  categories,
  title = 'Каталог товаров',
  subtitle = 'Выберите раздел — инженеры ComTermo помогут подобрать оборудование под вашу задачу.',
  allHref,
}: CategoryGridProps) {
  return (
    <section aria-labelledby="catalog-grid-title" className="py-10 sm:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h2
            id="catalog-grid-title"
            className="text-2xl font-bold tracking-tight text-ink sm:text-3xl"
          >
            {title}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink/55">{subtitle}</p>
        </div>

        {allHref && (
          <Link
            to={allHref}
            className="group inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 transition-colors duration-200 hover:text-brand-800"
          >
            Смотреть все
            <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" />
          </Link>
        )}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {categories.map((category) => (
          <CategoryCard key={category.id} category={category} />
        ))}
      </div>
    </section>
  );
}

export default CategoryGrid;
