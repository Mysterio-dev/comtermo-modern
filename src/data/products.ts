import { catalogCategories } from './catalog';
import type { CatalogCategory, NavGroup } from '../types';

/** Статус наличия товара. */
export type ProductStatus = 'in-stock' | 'preorder' | 'archive';

/** Товар каталога. */
export interface Product {
  id: string;
  article: string;
  name: string;
  /** Ссылка на фото товара: в мок-данных не заполнена — рисуется иллюстрация раздела. */
  image?: string;
  /** Галерея фото для страницы товара (первое считается главным). */
  gallery?: string[];
  categoryId: string;
  categoryLabel: string;
  groupId: string;
  groupLabel: string;
  brand: string;
  price: number;
  oldPrice?: number;
  discount: boolean;
  status: ProductStatus;
  pickupDate: string;
  deliveryDate: string;
  /** Дополнительные параметры для фасетных фильтров. */
  attributes: Record<string, string>;
}

/** Подписи и цветовые маркеры статусов (используются в фильтре и карточке). */
export const STATUS_META: Record<ProductStatus, { label: string; dot: string; text: string }> = {
  'in-stock': { label: 'В наличии', dot: 'bg-green-500', text: 'text-green-600' },
  preorder: { label: 'Под заказ', dot: 'bg-red-500', text: 'text-red-600' },
  archive: { label: 'Нет в наличии', dot: 'bg-ink/30', text: 'text-ink/40' },
};

/** Бренды-производители (мок-список для фасета «Производитель»). */
export const BRANDS = [
  'ARDERIA',
  'Ariston',
  'Atlantic',
  'BAXI',
  'Ballu',
  'Beretta',
  'BOILERA',
  'Bosch',
  'CORDIVARI',
  'De Dietrich',
  'Electrolux',
  'Ferroli',
  'Grundfos',
  'Hajdu',
  'Kermi',
  'Navien',
  'Pedrollo',
  'Purmo',
  'Rehau',
  'Rommer',
  'Shinhoo',
  'STOUT',
  'Valtec',
  'Wilo',
];

/** Дополнительные фасеты с вариантами значений. */
export const FACETS: Array<{ id: string; label: string; options: string[] }> = [
  {
    id: 'warranty',
    label: 'Гарантия от производителя',
    options: ['1 год', '2 года', '3 года', '5 лет'],
  },
  {
    id: 'country',
    label: 'Страна производства',
    options: ['Россия', 'Италия', 'Германия', 'Китай', 'Турция'],
  },
];

/** Сколько товаров генерируем на группу (в реальном API здесь была бы пагинация). */
export const PRODUCTS_PER_GROUP = 12;

/** Детерминированный ГПСЧ (mulberry32): данные не меняются между рендерами. */
function createRandom(seed: number): () => number {
  let state = seed >>> 0;

  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** Семя из строки — стабильный «шум» для каждой группы товаров. */
function hashString(value: string): number {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  }
  return hash;
}

const MODEL_PREFIXES = [
  'EVO',
  'FAST',
  'PRO',
  'SMART',
  'PRIME',
  'COMFORT',
  'STREAM',
  'THERMO',
  'AQUA',
  'OPTIMA',
  'TITAN',
];

const MODEL_SUFFIXES = ['10 N', '11 B', '14 C', '24 F', '30 S', '50 W', '80 L', '100 XL', '150 Pro'];

/** Дата в формате 18.12.26. */
function formatShortDate(date: Date): string {
  return [
    String(date.getDate()).padStart(2, '0'),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getFullYear()).slice(-2),
  ].join('.');
}

/** Сдвиг даты на N дней от сегодня — для сроков самовывоза и доставки. */
function addDays(days: number): Date {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
}

/** Генерирует предсказуемый список товаров для товарной группы. */
function buildGroupProducts(category: CatalogCategory, group: NavGroup): Product[] {
  const random = createRandom(hashString(`${category.id}-${group.id}`));

  return Array.from({ length: PRODUCTS_PER_GROUP }, (_, index) => {
    const brand = BRANDS[Math.floor(random() * BRANDS.length)];
    const model = `${MODEL_PREFIXES[Math.floor(random() * MODEL_PREFIXES.length)]} ${
      MODEL_SUFFIXES[Math.floor(random() * MODEL_SUFFIXES.length)]
    }`;
    const price = 1900 + Math.floor(random() * 118000);
    const roll = random();
    const status: ProductStatus =
      roll > 0.85 ? 'archive' : roll > 0.65 ? 'preorder' : 'in-stock';
    const discount = status !== 'archive' && random() > 0.72;

    return {
      id: `${group.id}-${index + 1}`,
      article: String(3630000 + Math.floor(random() * 90000)),
      name: `${group.label} ${brand} ${model}`,
      categoryId: category.id,
      categoryLabel: category.label,
      groupId: group.id,
      groupLabel: group.label,
      brand,
      price,
      oldPrice: discount ? Math.round(price * 1.25) : undefined,
      discount,
      status,
      pickupDate: formatShortDate(addDays(1 + Math.floor(random() * 4))),
      deliveryDate: formatShortDate(addDays(3 + Math.floor(random() * 7))),
      attributes: Object.fromEntries(
        FACETS.map((facet) => [
          facet.id,
          facet.options[Math.floor(random() * facet.options.length)],
        ]),
      ),
    };
  });
}

/** Полный список товаров каталога (мок). */
export const allProducts: Product[] = catalogCategories.flatMap((category) =>
  category.groups.flatMap((group) => buildGroupProducts(category, group)),
);

/** Раздел каталога по id. */
export function findCategory(categoryId?: string): CatalogCategory | undefined {
  return catalogCategories.find((category) => category.id === categoryId);
}

/** Товар по id — для внутренней страницы товара. */
export function findProductById(productId?: string): Product | undefined {
  return allProducts.find((product) => product.id === productId);
}

/** Детали товара для внутренней страницы: характеристики, описание, файлы. */
export interface ProductDetails {
  specs: Array<{ label: string; value: string }>;
  description: string[];
  documents: Array<{ title: string; href: string }>;
}

/**
 * Характеристики и описание для страницы товара (мок).
 * Значения детерминированы по id товара, поэтому страница не «дрожит» при перерендере.
 * В продакшене характеристики приходят из CMS вместе с карточкой товара.
 */
export function getProductDetails(product: Product): ProductDetails {
  const random = createRandom(hashString(`details-${product.id}`));
  const model = product.name.split(' ').slice(-2).join(' ');
  const warranty = product.attributes.warranty ?? '1 год';
  const country = product.attributes.country ?? 'Россия';

  const specs = [
    { label: 'Тип', value: product.groupLabel },
    { label: 'Серия', value: `Серия ${model}` },
    { label: 'Мощность, кВт', value: (0.5 + random() * 30).toFixed(1) },
    { label: 'Производительность, л/мин', value: String(4 + Math.round(random() * 40)) },
    { label: 'Макс. температура нагрева, °C', value: String(60 + Math.round(random() * 30)) },
    {
      label: 'Габариты (В×Ш×Г), мм',
      value: `${400 + Math.round(random() * 500)}×${300 + Math.round(random() * 400)}×${
        150 + Math.round(random() * 300)
      }`,
    },
    { label: 'Вес, кг', value: String(3 + Math.round(random() * 70)) },
    { label: 'Производитель', value: product.brand },
    { label: 'Страна производителя', value: country },
    { label: 'Гарантия', value: warranty },
  ];

  const description = [
    `«${product.name}» — позиция из раздела «${product.categoryLabel}», группа «${product.groupLabel}». Производитель — ${product.brand}, страна производства: ${country}, гарантия ${warranty}.`,
    'Товар поставляется официально, с полным пакетом документов и заводской гарантией. Перед покупкой рекомендуем уточнить комплектацию у наших инженеров: они бесплатно проверят совместимость с вашей системой и помогут подобрать аналог, если модели нет на складе.',
    `Отгружаем со склада в Москве: ${product.pickupDate} — самовывоз, ${product.deliveryDate} — доставка по городу и в регионы. Оплата наличными, картой или по счёту для юридических лиц.`,
  ];

  return {
    specs,
    description,
    // Файлы-заглушки лежат в public/docs — их заменят документы из CMS.
    documents: [
      { title: 'Руководство по эксплуатации', href: `${import.meta.env.BASE_URL}docs/manual.pdf` },
      { title: 'Сертификат соответствия', href: `${import.meta.env.BASE_URL}docs/certificate.pdf` },
    ],
  };
}

/** Группа внутри раздела по id. */
export function findGroup(category?: CatalogCategory, groupId?: string): NavGroup | undefined {
  return category?.groups.find((group) => group.id === groupId);
}

/** Товары выбранного раздела (и, если задана, его товарной группы). */
export function getCategoryProducts(categoryId?: string, groupId?: string): Product[] {
  return allProducts.filter(
    (product) =>
      (!categoryId || product.categoryId === categoryId) &&
      (!groupId || product.groupId === groupId),
  );
}
