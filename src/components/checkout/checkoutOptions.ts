/**
 * Данные и типы шагов оформления заказа: способы доставки, способы оплаты
 * с пояснениями и связь между ними. Хранятся отдельно, чтобы форму,
 * сводку заказа и финальный экран можно было переиспользовать без циклов импортов.
 */

/** Способ доставки заказа. */
export type DeliveryMethod = 'pickup' | 'msk' | 'mo' | 'tk';

/** Значение селекта «Доставка в» (пустая строка — ничего не выбрано). */
export type DeliveryValue = '' | DeliveryMethod;

/** Способ оплаты заказа. */
export type PaymentMethod = 'cash-courier' | 'qr-courier' | 'cash-pickup' | 'bank' | 'qr-pickup';

/** Способы доставки — как на текущем сайте. */
export const DELIVERY_OPTIONS: Array<{ value: DeliveryValue; label: string }> = [
  { value: '', label: 'Выберите способ доставки' },
  { value: 'msk', label: 'Москва (в пределах МКАД)' },
  { value: 'mo', label: 'Область (в пределах 100 км от МКАД)' },
  { value: 'tk', label: 'Доставка транспортной компанией' },
  { value: 'pickup', label: 'Самовывоз (Москва, ул. Дорожная, д. 54, к. 5)' },
];

/** Возможные значения временного интервала доставки. */
export const TIME_SLOT_OPTIONS = [
  'с 9-00 до 23-00',
  'с 9-00 до 13-00',
  'с 13-00 до 18-00',
  'с 18-00 до 22-00',
];

/** Транспортные компании для доставки ТК. */
export const TRANSPORT_COMPANIES = [
  'СДЭК',
  'Деловые линии',
  'ПЭК',
  'Байкал Сервис',
  'КИТ',
  'DPD',
  'Почта России',
];

/** Способы оплаты с пояснением для покупателя. */
export const PAYMENT_METHODS: Array<{
  value: PaymentMethod;
  label: string;
  description: string;
}> = [
  {
    value: 'cash-courier',
    label: 'Наличными курьеру при получении',
    description:
      'Оплата наличными курьеру в момент получения заказа. Курьер принимает оплату при доставке и выдаёт кассовый чек. Сумма к оплате известна заранее — менеджер подтвердит её по телефону.',
  },
  {
    value: 'qr-courier',
    label: 'По QR-коду при получении',
    description:
      'Оплата по QR-коду при получении заказа. Отсканируйте код курьеру и оплатите покупку через приложение банка или Систему Быстрых Платежей (СБП) — деньги приходят на счёт магазина мгновенно.',
  },
  {
    value: 'cash-pickup',
    label: 'Оплата наличными в пункте самовывоза',
    description:
      'Данный способ оплаты предусматривает оплату товара при получении в пункте самовывоза и позволяет сэкономить на доставке. Также данный способ оплаты обязателен при сумме заказа более 200 000 руб. в качестве 100 % предоплаты.',
  },
  {
    value: 'bank',
    label: 'Банковский перевод',
    description:
      'Оплата по безналичному расчёту. Мы выставим счёт для физического или юридического лица — заказ уйдёт в обработку после поступления денег на счёт магазина.',
  },
  {
    value: 'qr-pickup',
    label: 'Оплата по QR-коду в пункте самовывоза',
    description:
      'Данный способ оплаты предусматривает оплату товара по QR-коду при получении в пункте самовывоза. Это безопасный способ перевода денег с помощью специального графического знака (кода), в котором зашифрованы платёжные данные продавца. Оплата происходит через Систему Быстрых Платежей (СБП). Исключение составляют товары со статусом «Под заказ», реализация и доставка которых осуществляется после внесения покупателем 100 % предоплаты стоимости товара.',
  },
];

/** Доступные способы оплаты для каждого способа доставки. */
export const DELIVERY_PAYMENTS: Record<DeliveryMethod, PaymentMethod[]> = {
  pickup: ['cash-pickup', 'bank', 'qr-pickup'],
  msk: ['cash-courier', 'qr-courier', 'cash-pickup', 'bank', 'qr-pickup'],
  mo: ['cash-courier', 'qr-courier', 'cash-pickup', 'bank', 'qr-pickup'],
  tk: ['bank', 'qr-pickup'],
};

/** Способ оплаты по умолчанию для каждого способа доставки. */
export const DEFAULT_PAYMENT: Record<DeliveryMethod, PaymentMethod> = {
  pickup: 'cash-pickup',
  msk: 'qr-pickup',
  mo: 'qr-pickup',
  tk: 'qr-pickup',
};

/** Подпись способа доставки по значению. */
export function getDeliveryLabel(value: string): string | undefined {
  return DELIVERY_OPTIONS.find((option) => option.value === value)?.label;
}

/** Подпись способа оплаты по значению. */
export function getPaymentLabel(value: string): string | undefined {
  return PAYMENT_METHODS.find((method) => method.value === value)?.label;
}

/** Доступные способы оплаты для выбранного способа доставки. */
export function getPaymentsForDelivery(value: string): typeof PAYMENT_METHODS {
  const allowed = value ? DELIVERY_PAYMENTS[value as DeliveryMethod] : undefined;

  return allowed ? PAYMENT_METHODS.filter((method) => allowed.includes(method.value)) : [];
}
