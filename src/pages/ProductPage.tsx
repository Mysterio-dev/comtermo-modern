import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  CircleCheck,
  CircleX,
  Clock,
  ZoomIn,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

import { AddToCartBlock } from '../components/catalog/CartControls';
import { CompareToggle, FavoriteToggle, QuickOrderButton } from '../components/ProductActions';
import { ProductLightbox } from '../components/catalog/ProductLightbox';
import { ProductSlider } from '../components/catalog/ProductSlider';
import { ArticleBadge } from '../components/catalog/ProductCard';
import { cn } from '../lib/cn';
import {
  STATUS_META,
  findCategory,
  findGroup,
  findProductById,
  getCategoryProducts,
  getProductDetails,
} from '../data/products';
import type { Product, ProductStatus } from '../data/products';

/** Заглушка для товаров без фото — тот же файл, что в карточках каталога. */
const NO_PHOTO_SRC = `${import.meta.env.BASE_URL}no-photo.jpg`;

/** Вкладки под описанием товара. */
const TABS = [
  { id: 'description', label: 'Описание' },
  { id: 'specs', label: 'Характеристики' },
  { id: 'delivery', label: 'Доставка' },
  { id: 'payment', label: 'Оплата' },
] as const;

type TabId = (typeof TABS)[number]['id'];

/** Круглые иконки статусов — как в карточках каталога. */
const STATUS_ICON: Record<ProductStatus, typeof Check> = {
  'in-stock': CircleCheck,
  preorder: Clock,
  archive: CircleX,
};

/** Строка характеристики: подпись — пунктирный «лидер» — значение. */
function SpecRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline gap-2 py-2 text-sm">
      <span className="shrink-0 text-ink/55">{label}</span>
      <span
        className="min-w-6 -translate-y-1 flex-1 border-b border-dotted border-line"
        aria-hidden="true"
      />
      <span className="shrink-0 text-right font-medium text-ink">{value}</span>
    </div>
  );
}

/**
 * Галерея товара: лента миниатюр, крупный кадр и полноэкранный просмотр.
 *
 * Лента показывается всегда (даже с одним фото — сейчас это заглушка),
 * а как только в данных появится несколько изображений (`product.gallery`),
 * миниатюры начнут переключать кадры. Клик по крупному фото открывает lightbox.
 */
function ProductGallery({
  images,
  alt,
  productId,
}: {
  images: string[];
  alt: string;
  productId: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  return (
    <div className="flex gap-4">
      <div className="flex w-20 shrink-0 flex-col gap-3">
        {images.map((image, index) => (
          <button
            key={`${image}-${index}`}
            type="button"
            onClick={() => setActiveIndex(index)}
            aria-label={`Фото ${index + 1}`}
            aria-current={index === activeIndex ? 'true' : undefined}
            className={cn(
              'overflow-hidden rounded-xl border-2 bg-white transition-colors duration-200',
              index === activeIndex ? 'border-accent-500' : 'border-line hover:border-accent-300',
            )}
          >
            <img src={image} alt="" className="aspect-square w-full object-contain p-1" />
          </button>
        ))}
      </div>

      <div className="group relative min-w-0 flex-1 overflow-hidden rounded-2xl bg-white ring-1 ring-line">
        <button
          type="button"
          onClick={() => setIsLightboxOpen(true)}
          aria-label="Открыть фото на весь экран"
          className="block w-full cursor-zoom-in"
        >
          <img
            src={images[activeIndex]}
            alt={alt}
            className="aspect-square w-full object-contain p-6 sm:p-10"
          />
        </button>

        <span className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-lg bg-white/95 px-2.5 py-1.5 text-xs font-medium text-ink/60 opacity-0 shadow-sm ring-1 ring-line transition-opacity duration-300 group-hover:opacity-100">
          <ZoomIn className="size-3.5" aria-hidden="true" />
          Увеличить
        </span>

        {/* Действия с товаром поверх фото — такие же иконки, как в карточке каталога. */}
        <div className="absolute right-3 top-3 z-10 flex flex-col gap-2">
          <FavoriteToggle productId={productId} />
          <CompareToggle productId={productId} />
        </div>
      </div>

      {isLightboxOpen ? (
        <ProductLightbox
          images={images}
          alt={alt}
          index={activeIndex}
          onIndexChange={setActiveIndex}
          onClose={() => setIsLightboxOpen(false)}
        />
      ) : null}
    </div>
  );
}

/** Карточка покупки: цена, количество, кнопка и условия получения. */
function PurchaseCard({
  product,
  onOpenFeedback,
}: {
  product: Product;
  onOpenFeedback: () => void;
}) {
  const status = STATUS_META[product.status];
  const Icon = STATUS_ICON[product.status];
  const isArchived = product.status === 'archive';

  return (
    <aside className="flex flex-col gap-5 self-start rounded-2xl bg-white ring-1 ring-line shadow-sm p-5 lg:sticky lg:top-40">
      <div>
        {product.discount && product.oldPrice ? (
          <span className="mb-2 inline-flex rounded-md bg-accent-500 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
            Скидка
          </span>
        ) : null}

        <p className="text-xs text-ink/45">Цена за 1 шт.</p>
        <div className="mt-1 flex flex-wrap items-baseline gap-2">
          <span className="text-3xl font-bold tracking-tight text-ink">
            {product.price.toLocaleString('ru-RU')} руб.
          </span>
          {product.oldPrice ? (
            <span className="text-sm text-ink/40 line-through">
              {product.oldPrice.toLocaleString('ru-RU')} руб.
            </span>
          ) : null}
        </div>
      </div>

      <AddToCartBlock product={product} variant="page" />

      <QuickOrderButton product={product} className="w-full py-3" />

      <div className="flex flex-col gap-2 border-t border-line pt-4 text-sm">
        <span className={cn('inline-flex items-center gap-1.5 font-semibold', status.text)}>
          <Icon className="size-4 shrink-0" aria-hidden="true" />
          {status.label}
        </span>

        {isArchived ? (
          <span className="text-ink/45">Товар недоступен к заказу</span>
        ) : (
          <>
            <span className="text-ink/60">Доставка {product.deliveryDate}</span>
            <span className="text-ink/60">Самовывоз {product.pickupDate}</span>
          </>
        )}
      </div>

      <button
        type="button"
        onClick={onOpenFeedback}
        className="inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-white px-4 py-3 text-sm font-semibold text-ink transition-colors duration-200 hover:border-accent-300 hover:bg-accent-50 hover:text-accent-700"
      >
        Задать вопрос о товаре
      </button>
    </aside>
  );
}

/** Вкладка «Описание»: текст о товаре и файлы для загрузки. */
function DescriptionTab({ details }: { details: ReturnType<typeof getProductDetails> }) {
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]">
      <div className="flex flex-col gap-4 text-sm leading-relaxed text-ink/70">
        {details.description.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>

      <div>
        <p className="text-sm font-bold text-ink">Файлы для загрузки:</p>

        <div className="mt-3 flex flex-col gap-3">
          {details.documents.map((document) => (
            <a
              key={document.href}
              href={document.href}
              download
              className="group flex items-center gap-3 rounded-xl border border-line bg-white p-3 transition-colors duration-200 hover:border-brand-300 hover:bg-brand-50/40"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-red-50 text-[10px] font-bold text-red-600">
                PDF
              </span>
              <span className="min-w-0 text-sm font-medium text-ink group-hover:text-brand-700">
                {document.title}.pdf
              </span>
            </a>
          ))}
        </div>

        <p className="mt-3 text-xs leading-relaxed text-ink/45">
          Понадобился другой документ? Напишите нам — вышлем по e-mail.
        </p>
      </div>
    </div>
  );
}

/** Вкладки «Доставка» и «Оплата» — статичные текстовые блоки. */
function InfoTab({ kind, product }: { kind: 'delivery' | 'payment'; product: Product }) {
  const blocks =
    kind === 'delivery'
      ? [
          {
            title: 'Доставка по Москве',
            paragraphs: [
              `Ближайшая дата — ${product.deliveryDate}. Свой автопарк: привезём в удобный интервал, подъём на этаж и занос — по договорённости.`,
              'Стоимость считаем по адресу и весу заказа, для крупногабаритного оборудования — отдельный расчёт.',
            ],
          },
          {
            title: 'Самовывоз со склада',
            paragraphs: [
              `Готовность к ${product.pickupDate}: г. Москва, ул. Дорожная, д. 54, к. 5 (Таможенный терминал «Чертановский»).`,
              'Доставка в регионы — транспортными компаниями: срок и стоимость уточнит менеджер.',
            ],
          },
        ]
      : [
          {
            title: 'Для физических лиц',
            paragraphs: [
              'Наличными при получении, картой в офисе или онлайн — после подтверждения заказа менеджером.',
              'Для розничных покупок доступна рассрочка от банков-партнёров.',
            ],
          },
          {
            title: 'Для юридических лиц',
            paragraphs: [
              'Оплата по счёту с НДС: работаем по договору и предоставляем полный пакет документов (счёт, УПД, счёт-фактуру).',
              'Отсрочка платежа — по договорённости с менеджером.',
            ],
          },
        ];

  return (
    <div className="grid gap-8 text-sm leading-relaxed text-ink/70 md:grid-cols-2">
      {blocks.map((block) => (
        <div key={block.title}>
          <p className="font-bold text-ink">{block.title}</p>
          {block.paragraphs.map((paragraph) => (
            <p key={paragraph} className="mt-2">
              {paragraph}
            </p>
          ))}
        </div>
      ))}
    </div>
  );
}

/**
 * Внутренняя страница товара: хлебные крошки, галерея, основные характеристики,
 * карточка покупки со «залипающей» кнопкой и вкладки с описанием,
 * характеристиками, доставкой и оплатой. Внизу — похожие товары.
 */
export function ProductPage({ onOpenFeedback }: { onOpenFeedback: () => void }) {
  const { categoryId, groupId, productId } = useParams();
  const product = findProductById(productId);
  const category = findCategory(categoryId);
  const group = findGroup(category, groupId);

  const [activeTab, setActiveTab] = useState<TabId>('description');

  const details = useMemo(() => (product ? getProductDetails(product) : null), [product]);

  /** Похожие товары — из той же товарной группы, кроме текущего. */
  const related = useMemo(() => {
    if (!product) return [];

    return getCategoryProducts(product.categoryId)
      .filter((item) => item.id !== product.id)
      .slice(0, 8);
  }, [product]);

  if (!product || !details) {
    return (
      <div className="mx-auto w-full max-w-[1240px] px-4 py-20 text-center">
        <p className="text-xl font-bold text-ink">Товар не найден</p>
        <p className="mt-2 text-sm text-ink/55">
          Возможно, он снят с производства или ссылка устарела.
        </p>
        <Link
          to="/catalog"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-500 px-5 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-brand-600"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Перейти в каталог
        </Link>
      </div>
    );
  }

  const images = product.gallery?.length ? product.gallery : [NO_PHOTO_SRC];
  const model = product.name.split(' ').slice(-2).join(' ');

  return (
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
              className="text-brand-600 transition-colors duration-200 hover:text-brand-800"
            >
              {category.label}
            </Link>
          </>
        ) : null}

        {group ? (
          <>
            <ChevronRight className="size-3" aria-hidden="true" />
            <Link
              to={`/catalog/${product.categoryId}/${product.groupId}`}
              className="text-brand-600 transition-colors duration-200 hover:text-brand-800"
            >
              {group.label}
            </Link>
          </>
        ) : null}

        <ChevronRight className="size-3" aria-hidden="true" />
        <span>{product.brand}</span>
        <ChevronRight className="size-3" aria-hidden="true" />
        <span>Серия {model}</span>
        <ChevronRight className="size-3" aria-hidden="true" />
        <span className="text-ink/70">{product.name}</span>
      </nav>

      <h1 className="mt-4 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
        {product.name}
      </h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="grid gap-8 md:grid-cols-2">
          <ProductGallery images={images} alt={product.name} productId={product.id} />

          <div className="min-w-0">
            <ArticleBadge article={product.article} className="text-xs uppercase tracking-wide" />

            <h2 className="mt-4 text-lg font-bold text-ink">Основные характеристики</h2>

            <div className="mt-2 flex flex-col">
              {details.specs.slice(0, 8).map((spec) => (
                <SpecRow key={spec.label} label={spec.label} value={spec.value} />
              ))}
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('specs')}
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 transition-colors duration-200 hover:text-brand-800"
            >
              Все характеристики
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <PurchaseCard product={product} onOpenFeedback={onOpenFeedback} />
      </div>

      {/* Вкладки */}
      <div className="mt-12">
        <div
          role="tablist"
          aria-label="Информация о товаре"
          className="flex flex-wrap gap-1 rounded-2xl bg-surface p-1"
        >
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={tab.id === activeTab}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'flex-1 rounded-xl px-5 py-3 text-sm font-semibold transition-colors duration-300',
                tab.id === activeTab ? 'bg-white text-ink shadow-sm' : 'text-ink/55 hover:text-ink',
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div
          role="tabpanel"
          className="mt-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-line sm:p-8"
        >
          {activeTab === 'description' ? <DescriptionTab details={details} /> : null}

          {activeTab === 'specs' ? (
            <div className="grid gap-x-10 md:grid-cols-2">
              {details.specs.map((spec) => (
                <SpecRow key={spec.label} label={spec.label} value={spec.value} />
              ))}
            </div>
          ) : null}

          {activeTab === 'delivery' ? <InfoTab kind="delivery" product={product} /> : null}
          {activeTab === 'payment' ? <InfoTab kind="payment" product={product} /> : null}
        </div>
      </div>

      {/* Популярные товары раздела — слайдер */}
      {related.length > 0 ? (
        <section className="mt-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-2xl font-bold tracking-tight text-ink">Популярные товары</h2>
            <Link
              to={`/catalog/${product.categoryId}`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 transition-colors duration-200 hover:text-brand-800"
            >
              Все товары раздела
              <ChevronRight className="size-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-6">
            <ProductSlider products={related} />
          </div>
        </section>
      ) : null}
    </div>
  );
}

export default ProductPage;
