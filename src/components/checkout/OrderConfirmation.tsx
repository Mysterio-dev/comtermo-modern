import { useState } from 'react';
import { CircleCheck, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';

import type { CartLine } from '../../state/cart';
import { getDeliveryLabel, getPaymentLabel } from './checkoutOptions';
import type { CheckoutData } from './CheckoutForm';

interface OrderConfirmationProps {
  /** Контактные данные заказа. */
  data: CheckoutData;
  /** Состав заказа (снимок на момент оформления). */
  items: CartLine[];
  /** Возврат в каталог. */
  onContinue: () => void;
}

/** Третий шаг: заказ принят — номер, состав заказа и контакты покупателя. */
export function OrderConfirmation({ data, items, onContinue }: OrderConfirmationProps) {
  // Номер заказа формируется один раз; в продакшене приходит из API.
  const [orderNumber] = useState(() => `CT-${Date.now().toString().slice(-6)}`);

  const isCompany = data.buyerType === 'company';
  const itemsCount = items.reduce((sum, line) => sum + line.quantity, 0);
  const total = items.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const delivery = getDeliveryLabel(data.delivery);
  const payment = getPaymentLabel(data.payment);

  const rows = [
    {
      label: 'Покупатель',
      value: isCompany
        ? data.companyName
        : `${data.lastName} ${data.firstName} ${data.middleName}`.trim(),
    },
    ...(isCompany && data.inn ? [{ label: 'ИНН', value: data.inn }] : []),
    { label: 'Телефон', value: data.phone },
    { label: 'Email', value: data.email },
    { label: 'Способ доставки', value: delivery ?? 'уточнит менеджер' },
    { label: 'Способ оплаты', value: payment ?? 'уточнит менеджер' },
    { label: 'Состав заказа', value: `${items.length} поз. · ${itemsCount} шт.` },
    { label: 'Сумма заказа', value: `${total.toLocaleString('ru-RU')} руб.` },
  ];

  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 py-12 sm:py-16">
      <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
        <span className="grid size-16 place-items-center rounded-full bg-green-50 text-green-600">
          <CircleCheck className="size-8" aria-hidden="true" />
        </span>

        <h1 className="mt-4 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Заказ оформлен
        </h1>

        <p className="mt-2 text-sm leading-relaxed text-ink/60">
          Номер заказа — <b className="text-ink">{orderNumber}</b>. Менеджер свяжется по телефону{' '}
          <b className="text-ink">{data.phone}</b> в течение рабочего дня: подтвердит состав заказа,
          сроки доставки и способ оплаты.
        </p>
      </div>

      <dl className="mx-auto mt-8 grid max-w-3xl gap-x-8 gap-y-4 rounded-2xl bg-white p-5 text-sm shadow-sm ring-1 ring-line sm:grid-cols-2 sm:p-6">
        {rows.map((row) => (
          <div key={row.label} className="flex min-w-0 flex-col gap-0.5">
            <dt className="text-ink/55">{row.label}</dt>
            <dd className="truncate font-semibold text-ink" title={row.value}>
              {row.value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mx-auto mt-8 flex max-w-3xl flex-col gap-3 sm:flex-row sm:justify-center">
        <button
          type="button"
          onClick={onContinue}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-500 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand-500/25 transition-colors duration-200 hover:bg-brand-600"
        >
          <ShoppingBag className="size-4" aria-hidden="true" />
          Продолжить покупки
        </button>

        <Link
          to="/"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-line px-6 py-3.5 text-sm font-semibold text-ink transition-colors duration-200 hover:bg-paper"
        >
          На главную
        </Link>
      </div>
    </div>
  );
}

export default OrderConfirmation;
