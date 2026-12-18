import type { LucideIcon } from 'lucide-react';

/** Ссылка внутри группы мега-меню (например, «Газовые котлы»). */
export interface NavLink {
  label: string;
  href: string;
  /** Акцентная (продвигаемая) ссылка: бренд, хит продаж. */
  highlight?: boolean;
}

/** Товарная группа каталога: «Котлы», «Горелки», «Дымоходы» и т.д. */
export interface NavGroup {
  id: string;
  label: string;
  href: string;
  /** Количество товаров в группе — используется в карточках сетки категорий. */
  count: number;
  links: NavLink[];
}

/** Раздел каталога: элемент левого списка мега-меню и карточка сетки категорий. */
export interface CatalogCategory {
  id: string;
  label: string;
  href: string;
  /** Иконка lucide-react, обёрнутая в квадратный контейнер карточки. */
  icon: LucideIcon;
  /** Промо-описание группы товаров (используется в мобильном аккордеоне). */
  description: string;
  groups: NavGroup[];
}
