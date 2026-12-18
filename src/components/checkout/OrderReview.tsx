import { useState } from 'react';
import { ArrowLeft, Check, CircleCheck, CircleX, Clock, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

import { cn } from '../../lib/cn';
import { Checkbox } from '../Checkbox';
import { findProductById, STATUS_META } from '../../data/products';
import type { ProductStatus } from '../../data/products';
import type { CartLine } from '../../state/cart';
import { getDeliveryLabel, getPaymentLabel } from './checkoutOptions';
import type { CheckoutData } from './CheckoutForm';

/** Заглушка для товаров без фото — тот же файл, что в каталоге. */
const NO_PHOTO_SRC = `${import.meta.env.BASE_URL}no-photo.jpg`;

/** Круглые иконки статусов наличия — как в карточке товара. */
const STATUS_ICON: Record<ProductStatus, typeof Check> = {
  'in-stock': CircleCheck,
  preorder: Clock,
  archive: CircleX,
};

/**
 * Сетка строки состава заказа: на узких экранах позиция — карточка (в столбик),
 * на широких — строка таблицы с заголовками из тех же колонок.
 */
const ROW_GRID =
  'xl:grid xl:grid-cols-[2rem_4.5rem_minmax(0,1fr)_8.5rem_7rem_8rem] xl:items-center xl:gap-4';

interface OrderReviewProps {
  /** Контактные данные, заполненные на втором шаге. */
  data: CheckoutData;
  /** Состав заказа — что и сколько покупатель подтверждает. */
  items: CartLine[];
  /** Возврат к контактным данным. */
  onBack: () => void;
  /** Заказ подтверждён — можно отправлять. */
  onConfirm: () => void;
}

/**
 * Третий шаг — подтверждение заказа. Слева вся информация о заказе и состав
 * корзины, справа — карточка подтверждения с согласием и итоговой суммой.
 */
export function OrderReview({ data, items, onBack, onConfirm }: OrderReviewProps) {
  /** Согласие с офертой и обработкой персональных данных. */
  const [agreed, setAgreed] = useState(false);

  const isCompany = data.buyerType === 'company';
  const itemsCount = items.reduce((sum, line) => sum + line.quantity, 0);
  const total = items.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const deliveryLabel = getDeliveryLabel(data.delivery) ?? '—';
  const paymentLabel = getPaymentLabel(data.payment) ?? '—';
  /** Адрес доставки одной строкой: район, город, улица, дом. */
  const address = [data.district, data.city, data.street, data.house]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(', ');

  /** Строки «Контактные данные»: для юрлица и ТК добавляем нужные детали. */
  const contactRows = [
    ...(isCompany
      ? [
          { label: 'Организация', value: data.companyName },
          { label: 'ИНН', value: data.inn },
        ]
      : []),
    { label: 'Фамилия', value: data.lastName },
    { label: 'Имя', value: data.firstName },
    { label: 'Отчество', value: data.middleName },
    { label: 'Телефон', value: data.phone },
    { label: 'Email', value: data.email },
    { label: 'Доставка в', value: deliveryLabel },
    ...(data.delivery === 'tk'
      ? [{ label: 'Транспортная компания', value: data.transportCompany }]
      : []),
    ...(address ? [{ label: 'Адрес', value: address }] : []),
  ];

  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 pt-6">
      {/* Хлебные крошки */}
      <nav
        aria-label="Хлебные крошки"
        className="flex flex-wrap items-center gap-1.5 text-xs text-ink/55"
      >
        <Link to="/" className="text-brand-600 transition-colors duration-200 hover:text-brand-800">
          Интернет-магазин ComTermo
        </Link>
        <span aria-hidden="true">›</span>
        <Link to="/catalog" className="text-brand-600 transition-colors duration-200 hover:text-brand-800">
          Каталог
        </Link>
        <span aria-hidden="true">›</span>
        <span className="text-ink/70">Корзина</span>
      </nav>

      <h1 className="mt-3 text-2xl font-bold tracking-tight text-ink sm:text-3xl">Корзина</h1>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex flex-col gap-8">
          {/* Информация о заказе: контакты и способ оплаты */}
          <section>
            <h2 className="text-lg font-bold text-ink">Информация о заказе</h2>

            <div className="mt-3 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-line sm:p-6">
              {/* Контактам отдаём основную ширину карточки, способу оплаты — фиксированную:
                  длинные значения («Доставка в», адрес) не переносятся на вторую строку. */}
              <div className="grid gap-8 sm:grid-cols-[minmax(0,1fr)_minmax(0,15rem)] sm:gap-0">
                <div className="sm:pr-8">
                  <h3 className="text-xs font-bold uppercase tracking-wide text-ink/70">
                    Контактные данные
                  </h3>

                  <dl className="mt-3">
                    {contactRows.map((row, index) => (
                      <div
                        key={row.label}
                        className={cn(
                          'flex items-start justify-between gap-4 py-2.5 text-sm',
                          index > 0 && 'border-t border-line',
                        )}
                      >
                        <dt className="shrink-0 whitespace-nowrap pt-0.5 text-xs font-semibold uppercase tracking-wide text-ink/45">
                          {row.label}
                        </dt>
                        <dd className="min-w-0 flex-1 break-words text-right font-semibold leading-snug text-ink">
                          {row.value || '—'}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div className="border-t border-line pt-6 sm:border-l sm:border-t-0 sm:pl-8 sm:pt-0">
                  <h3 className="text-xs font-bold uppercase tracking-wide text-ink/70">
                    Способ оплаты
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-ink/75">{paymentLabel}</p>
                </div>
              </div>
            </div>
          </section>

          {/* Состав заказа */}
          <section>
            <h2 className="text-lg font-bold text-ink">Состав заказа</h2>

            <div className="mt-3 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-line">
              {/* Шапка таблицы — только на широких экранах */}
              <div
                className={cn(
                  'hidden border-b border-line px-5 py-3 text-[11px] font-bold uppercase tracking-wide text-ink/45',
                  ROW_GRID,
                )}
              >
                <span>№</span>
                <span>Фото</span>
                <span>Товар</span>
                <span>Наличие</span>
                <span>Кол-во</span>
                <span className="text-right">Стоимость</span>
              </div>

              <ul className="divide-y divide-line">
                {items.map((line, index) => {
                  const product = findProductById(line.productId);
                  const status = product ? STATUS_META[product.status] : null;
                  const StatusIcon = product ? STATUS_ICON[product.status] : null;
                  const isArchive = product?.status === 'archive';

                  return (
                    <li key={line.productId} className={cn('flex flex-col gap-3 p-4 sm:p-5', ROW_GRID)}>
                      {/* Фото и название: на широких экранах «растворяются» в колонках таблицы */}
                      <div className="flex items-start gap-3 xl:contents">
                        <span className="hidden text-sm tabular-nums text-ink/45 xl:block">{index + 1}</span>

                        <img
                          src={product?.image ?? NO_PHOTO_SRC}
                          alt={line.name}
                          className="size-16 shrink-0 rounded-xl bg-paper object-contain xl:size-14"
                        />

                        <div className="min-w-0 flex-1">
                          <p className="text-xs text-ink/45">Артикул: {product?.article ?? '—'}</p>
                          <p className="mt-1 text-sm font-semibold leading-snug text-ink">
                            {product ? (
                              <Link
                                to={`/catalog/${product.categoryId}/${product.groupId}/${product.id}`}
                                className="transition-colors duration-200 hover:text-brand-700"
                              >
                                {line.name}
                              </Link>
                            ) : (
                              line.name
                            )}
                          </p>
                        </div>
                      </div>

                      {/* Наличие и сроки получения */}
                      <div className="flex flex-col gap-0.5 text-xs">
                        {status && StatusIcon ? (
                          <>
                            <span
                              className={cn('inline-flex items-center gap-1.5 font-semibold', status.text)}
                            >
                              <StatusIcon className="size-4 shrink-0" aria-hidden="true" />
                              {status.label}
                            </span>

                            {!isArchive ? (
                              <>
                                <span className="text-ink/55">Доставка {product?.deliveryDate}</span>
                                <span className="text-ink/55">Самовывоз {product?.pickupDate}</span>
                              </>
                            ) : null}
                          </>
                        ) : (
                          <span className="text-ink/40">Наличие уточнит менеджер</span>
                        )}
                      </div>

                      {/* Цена за единицу и количество */}
                      <div className="text-sm">
                        <p className="tabular-nums text-ink/70">
                          {line.price.toLocaleString('ru-RU')} руб.
                        </p>
                        <p className="text-xs text-ink/45">{line.quantity} шт.</p>
                      </div>

                      {/* Стоимость позиции */}
                      <div className="text-lg font-bold tracking-tight text-ink tabular-nums xl:text-right">
                        {(line.price * line.quantity).toLocaleString('ru-RU')}&nbsp;руб.
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>

        </div>

        {/* Подтверждение заказа. Заголовок и отступы карточки повторяют левую колонку,
            поэтому «Информация о заказе» и «Подтверждение заказа» стоят на одном уровне. */}
        <aside className="self-start lg:sticky lg:top-40">
          <h2 className="text-lg font-bold text-ink">Подтверждение заказа</h2>

          <div className="mt-3 flex flex-col gap-5 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-line">
            <p className="text-xs leading-relaxed text-ink/55">
              Проверьте данные — после подтверждения менеджер свяжется с вами.
            </p>

            <dl className="flex flex-col gap-2 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-ink/60">Товары ({itemsCount} шт.)</dt>
                <dd className="whitespace-nowrap font-semibold tabular-nums text-ink">
                  {total.toLocaleString('ru-RU')}&nbsp;руб.
                </dd>
              </div>

              <div className="flex items-center justify-between gap-4">
                <dt className="text-ink/60">Доставка</dt>
                <dd className="whitespace-nowrap font-semibold text-ink">рассчитает менеджер</dd>
              </div>
            </dl>

            <div className="flex items-baseline justify-between gap-4 border-t border-line pt-4">
              <span className="text-base font-bold text-ink">Итоговая сумма</span>
              <span className="whitespace-nowrap text-2xl font-bold tracking-tight tabular-nums text-ink">
                {total.toLocaleString('ru-RU')}&nbsp;руб.
              </span>
            </div>

            {/* Согласие с офертой. Клик по ссылкам внутри подписи не переключает чекбокс. */}
            <label className="flex cursor-pointer items-start gap-2.5">
              <Checkbox
                checked={agreed}
                onChange={(event) => setAgreed(event.target.checked)}
                className="mt-0.5"
              />

              <span className="text-xs leading-relaxed text-ink/60">
                <span className="text-red-500">*</span> Я принимаю условия{' '}
                <Link
                  to="/offer"
                  className="font-semibold text-brand-600 underline decoration-brand-300 underline-offset-2 transition-colors duration-200 hover:text-brand-800"
                >
                  договора-оферты
                </Link>{' '}
                и даю согласие на обработку своих персональных данных.{' '}
                <Link
                  to="/privacy"
                  className="font-semibold text-brand-600 underline decoration-brand-300 underline-offset-2 transition-colors duration-200 hover:text-brand-800"
                >
                  Политика конфиденциальности
                </Link>
              </span>
            </label>

            <button
              type="button"
              disabled={!agreed}
              onClick={onConfirm}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent-500 px-6 py-3.5 text-sm font-bold uppercase tracking-wide text-white shadow-lg shadow-accent-500/25 transition-all duration-300 hover:bg-accent-600 hover:shadow-xl disabled:cursor-not-allowed disabled:bg-ink/20 disabled:shadow-none"
            >
              <ShieldCheck className="size-4" aria-hidden="true" />
              Подтвердить
            </button>

            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-line px-6 py-3 text-sm font-semibold text-ink transition-colors duration-200 hover:bg-paper"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Назад
            </button>

            <p className="text-xs leading-relaxed text-ink/45">
              После подтверждения заказ получит статус «В обработке», а менеджер перезвонит для
              уточнения деталей.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default OrderReview;

