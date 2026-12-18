import { useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowLeft, HelpCircle } from 'lucide-react';

import { cn } from '../../lib/cn';
// Маску телефона переиспользуем из формы обратной связи.
import { formatPhone } from '../FeedbackModal';
import { SortSelect } from '../catalog/SortSelect';
import {
  DEFAULT_PAYMENT,
  DELIVERY_OPTIONS,
  DELIVERY_PAYMENTS,
  TIME_SLOT_OPTIONS,
  TRANSPORT_COMPANIES,
} from './checkoutOptions';
import type { DeliveryMethod, DeliveryValue, PaymentMethod } from './checkoutOptions';
import { FieldLabel, InfoBanner, TextArea, TextField, Toggle } from './FormControls';
import { PaymentMethods } from './PaymentMethods';

/** Тип покупателя. */
export type BuyerType = 'person' | 'company';

/** Контактные данные заказа и параметры доставки. */
export interface CheckoutData {
  buyerType: BuyerType;
  lastName: string;
  firstName: string;
  middleName: string;
  phone: string;
  extraPhone: string;
  email: string;
  delivery: string;
  payment: string;
  companyName: string;
  inn: string;
  /** Комментарий к заказу. */
  additionalInfo: string;
  /** Поля адреса доставки. */
  distance: string;
  district: string;
  city: string;
  street: string;
  house: string;
  timeSlot: string;
  /** Грузополучатель (доставка транспортной компанией). */
  transportCompany: string;
  hardPackaging: boolean;
  recipientLastName: string;
  recipientFirstName: string;
  recipientMiddleName: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
const MIN_PHONE_DIGITS = 11;

/** Способы доставки, для которых заполняется адрес. */
const ADDRESS_DELIVERIES: DeliveryMethod[] = ['msk', 'mo', 'tk'];

/** Опции селекта транспортных компаний. */
const TRANSPORT_OPTIONS = [
  { value: '', label: 'Выберите компанию' },
  ...TRANSPORT_COMPANIES.map((company) => ({ value: company, label: company })),
];

/** Опции селекта временного интервала. */
const TIME_SLOT_SELECT_OPTIONS = TIME_SLOT_OPTIONS.map((slot) => ({ value: slot, label: slot }));

/** Пустая форма заказа. */
const EMPTY_DATA: CheckoutData = {
  buyerType: 'person',
  lastName: '',
  firstName: '',
  middleName: '',
  phone: '',
  extraPhone: '',
  email: '',
  delivery: '',
  payment: '',
  companyName: '',
  inn: '',
  additionalInfo: '',
  distance: '',
  district: '',
  city: '',
  street: '',
  house: '',
  timeSlot: TIME_SLOT_OPTIONS[0],
  transportCompany: '',
  hardPackaging: false,
  recipientLastName: '',
  recipientFirstName: '',
  recipientMiddleName: '',
};

/** Текстовые поля формы (без типа покупателя, доп. телефона и тумблера упаковки). */
type FieldName = Exclude<keyof CheckoutData, 'buyerType' | 'extraPhone' | 'hardPackaging'>;

/** Заголовок секции формы. */
function SectionTitle({ children }: { children: string }) {
  return <h2 className="mt-8 text-lg font-bold text-ink">{children}</h2>;
}

interface CheckoutFormProps {
  /** Возврат к составу заказа. */
  onBack: () => void;
  /** Заказ готов — отдаём заполненные данные. */
  onSubmit: (data: CheckoutData) => void;
  /** Открывает форму обратной связи. */
  onAskQuestion: () => void;
  /** Ранее заполненные данные — чтобы при возврате со шага подтверждения поля не терялись. */
  initialData?: CheckoutData | null;
}

/**
 * Второй шаг оформления: контактные данные покупателя, параметры доставки
 * и способ оплаты. Набор полей и способов оплаты зависит от выбранного способа
 * доставки, поэтому секции показываются условно. Поля проверяются на клиенте.
 */
export function CheckoutForm({ onBack, onSubmit, onAskQuestion, initialData }: CheckoutFormProps) {
  const [data, setData] = useState<CheckoutData>(() => initialData ?? EMPTY_DATA);
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  /** Показывает подтверждение после нажатия «Расчёт стоимости доставки». */
  const [costRequested, setCostRequested] = useState(false);

  const isCompany = data.buyerType === 'company';
  const delivery = data.delivery as DeliveryMethod | '';
  const isAddressDelivery = ADDRESS_DELIVERIES.includes(delivery as DeliveryMethod);

  /** Обновляет поле и снимает его ошибку. */
  const update = (field: FieldName) => (value: string) => {
    setData((current) => ({
      ...current,
      [field]: field === 'phone' ? formatPhone(value) : value,
    }));

    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  /** Смена способа доставки: подбираем доступный способ оплаты и сбрасываем ошибки. */
  const handleDeliveryChange = (value: string) => {
    setData((current) => {
      const allowed = value ? DELIVERY_PAYMENTS[value as DeliveryMethod] : [];
      const keep = allowed.includes(current.payment as PaymentMethod);

      return {
        ...current,
        delivery: value,
        payment: keep ? current.payment : value ? DEFAULT_PAYMENT[value as DeliveryMethod] : '',
      };
    });

    setErrors((current) => {
      const next = { ...current };
      delete next.delivery;
      delete next.payment;
      return next;
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const next: Partial<Record<FieldName, string>> = {};
    if (data.lastName.trim().length < 2) next.lastName = 'Укажите фамилию.';
    if (data.firstName.trim().length < 2) next.firstName = 'Укажите имя.';
    if (data.middleName.trim().length < 2) next.middleName = 'Укажите отчество.';
    if (data.phone.replace(/\D/g, '').length < MIN_PHONE_DIGITS) {
      next.phone = 'Телефон в формате +7 (999) 123-45-67.';
    }
    if (!EMAIL_PATTERN.test(data.email.trim())) next.email = 'Укажите корректный email.';

    if (isCompany) {
      if (data.companyName.trim().length < 2) next.companyName = 'Укажите название организации.';
      if (!/^\d{10}(\d{2})?$/.test(data.inn.replace(/\D/g, ''))) next.inn = 'ИНН — 10 или 12 цифр.';
    }

    if (!delivery) {
      next.delivery = 'Выберите способ доставки.';
    } else if (delivery === 'tk') {
      if (!data.transportCompany) next.transportCompany = 'Выберите транспортную компанию.';
      if (data.recipientLastName.trim().length < 2) next.recipientLastName = 'Укажите фамилию.';
      if (data.recipientFirstName.trim().length < 2) next.recipientFirstName = 'Укажите имя.';
      if (data.recipientMiddleName.trim().length < 2) next.recipientMiddleName = 'Укажите отчество.';
      if (data.city.trim().length < 2) next.city = 'Укажите город.';
      if (data.street.trim().length < 2) next.street = 'Укажите улицу.';
      if (!data.house.trim()) next.house = 'Укажите дом.';
    } else if (delivery === 'mo') {
      if (!data.distance.trim()) next.distance = 'Укажите расстояние от МКАД.';
      if (data.city.trim().length < 2) next.city = 'Укажите город.';
      if (data.street.trim().length < 2) next.street = 'Укажите улицу.';
      if (!data.house.trim()) next.house = 'Укажите дом.';
      if (!data.timeSlot.trim()) next.timeSlot = 'Укажите интервал.';
    } else if (delivery === 'msk') {
      if (data.street.trim().length < 2) next.street = 'Укажите улицу.';
      if (!data.house.trim()) next.house = 'Укажите дом.';
      if (!data.timeSlot.trim()) next.timeSlot = 'Укажите интервал.';
    }

    if (!data.payment) next.payment = 'Выберите способ оплаты.';

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    onSubmit(data);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="mx-auto w-full max-w-[1240px] px-4 py-6">
      <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">Оформление заказа</h1>
      <p className="mt-1 text-sm text-ink/55">
        Заполните контактные данные — менеджер подтвердит заказ и рассчитает доставку.
      </p>

      <SectionTitle>Контактные данные</SectionTitle>

      <div
        role="tablist"
        aria-label="Тип покупателя"
        className="mt-4 flex flex-wrap gap-1 rounded-2xl bg-surface p-1"
      >
        {[
          { id: 'person' as BuyerType, label: 'Физическое лицо' },
          { id: 'company' as BuyerType, label: 'Юридическое лицо' },
        ].map((option) => (
          <button
            key={option.id}
            type="button"
            role="tab"
            aria-selected={data.buyerType === option.id}
            onClick={() => setData((current) => ({ ...current, buyerType: option.id }))}
            className={cn(
              'flex-1 rounded-xl px-5 py-3 text-xs font-bold uppercase tracking-wide transition-colors duration-300 sm:text-sm',
              data.buyerType === option.id
                ? 'bg-white text-ink shadow-sm'
                : 'text-ink/50 hover:text-ink',
            )}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className="mt-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-line sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {isCompany ? (
            <>
              <TextField
                id="companyName"
                label="Название организации"
                required
                value={data.companyName}
                onChange={update('companyName')}
                error={errors.companyName}
                placeholder="ООО «Ромашка»"
              />
              <TextField
                id="inn"
                label="ИНН"
                required
                inputMode="numeric"
                value={data.inn}
                onChange={update('inn')}
                error={errors.inn}
                placeholder="7712345678"
              />
            </>
          ) : null}

          <TextField
            id="lastName"
            label="Фамилия"
            required
            value={data.lastName}
            onChange={update('lastName')}
            error={errors.lastName}
            placeholder="Введите фамилию"
          />
          <TextField
            id="firstName"
            label="Имя"
            required
            value={data.firstName}
            onChange={update('firstName')}
            error={errors.firstName}
            placeholder="Введите имя"
          />
          <TextField
            id="middleName"
            label="Отчество"
            required
            value={data.middleName}
            onChange={update('middleName')}
            error={errors.middleName}
            placeholder="Введите отчество"
          />
          <TextField
            id="phone"
            label="Телефон"
            required
            inputMode="tel"
            value={data.phone}
            onChange={update('phone')}
            error={errors.phone}
            placeholder="+7 (495) 123-45-67"
          />
          <TextField
            id="extraPhone"
            label="Дополнительный телефон"
            inputMode="tel"
            value={data.extraPhone}
            onChange={(value) => setData((current) => ({ ...current, extraPhone: value }))}
            placeholder="+7 (495) 123-45-67"
          />
          <TextField
            id="email"
            label="Email"
            required
            inputMode="email"
            value={data.email}
            onChange={update('email')}
            error={errors.email}
            placeholder="pokupatel@mail.ru"
          />

          <div className="flex flex-col gap-1.5 sm:col-span-2 lg:col-span-3">
            <FieldLabel required>Доставка в</FieldLabel>

            <SortSelect
              value={data.delivery as DeliveryValue}
              options={DELIVERY_OPTIONS}
              onChange={handleDeliveryChange}
              label="Способ доставки"
            />

            {errors.delivery ? (
              <p role="alert" className="text-xs font-medium text-red-600">
                {errors.delivery}
              </p>
            ) : null}
          </div>
        </div>
      </div>

      {/* Самовывоз — только комментарий к заказу */}
      {delivery === 'pickup' ? (
        <>
          <SectionTitle>Дополнительная информация</SectionTitle>

          <div className="mt-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-line sm:p-6">
            <TextArea
              id="additionalInfo"
              label="Дополнительная информация, которая может быть полезна для доставки вашего заказа"
              value={data.additionalInfo}
              onChange={update('additionalInfo')}
              rows={4}
            />
          </div>
        </>
      ) : null}

      {/* Доставка ТК — грузополучатель */}
      {delivery === 'tk' ? (
        <>
          <SectionTitle>Грузополучатель</SectionTitle>

          <div className="mt-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-line sm:p-6">
            <InfoBanner>Обратите внимание, страхование в нашем магазине обязательно!</InfoBanner>

            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <FieldLabel required>Транспортная компания</FieldLabel>

                <SortSelect
                  value={data.transportCompany}
                  options={TRANSPORT_OPTIONS}
                  onChange={update('transportCompany')}
                  label="Транспортная компания"
                />

                {errors.transportCompany ? (
                  <p role="alert" className="text-xs font-medium text-red-600">
                    {errors.transportCompany}
                  </p>
                ) : null}
              </div>

              <div className="sm:col-span-2">
                <Toggle
                  label="Жёсткая упаковка"
                  required
                  checked={data.hardPackaging}
                  onChange={(checked) => setData((current) => ({ ...current, hardPackaging: checked }))}
                  onLabel="Да, с жёсткой упаковкой"
                  offLabel="Нет, без жёсткой упаковки"
                />
              </div>

              <TextField
                id="recipientLastName"
                label="Фамилия"
                required
                value={data.recipientLastName}
                onChange={update('recipientLastName')}
                error={errors.recipientLastName}
                placeholder="Введите фамилию"
              />
              <TextField
                id="recipientFirstName"
                label="Имя"
                required
                value={data.recipientFirstName}
                onChange={update('recipientFirstName')}
                error={errors.recipientFirstName}
                placeholder="Введите имя"
              />
              <TextField
                id="recipientMiddleName"
                label="Отчество"
                required
                value={data.recipientMiddleName}
                onChange={update('recipientMiddleName')}
                error={errors.recipientMiddleName}
                placeholder="Введите отчество"
              />
            </div>
          </div>
        </>
      ) : null}

      {/* Москва / Область / ТК — адрес доставки */}
      {isAddressDelivery ? (
        <>
          <SectionTitle>Адрес доставки</SectionTitle>

          {delivery === 'mo' ? (
            <button
              type="button"
              onClick={() => setCostRequested(true)}
              className="mt-4 flex w-full items-center justify-center gap-3 rounded-2xl bg-accent-500 px-6 py-5 text-base font-semibold text-white shadow-lg shadow-accent-500/25 transition-all duration-300 hover:bg-accent-600 hover:shadow-xl"
            >
              <span
                className="grid size-8 place-items-center rounded-full bg-white text-base font-bold text-accent-600"
                aria-hidden="true"
              >
                ₽
              </span>
              Расчет стоимости доставки
            </button>
          ) : null}

          {delivery === 'mo' && costRequested ? (
            <p className="mt-3 text-sm font-medium text-green-600">
              Заявка на расчёт стоимости доставки отправлена — менеджер свяжется с вами.
            </p>
          ) : null}

          <div className="mt-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-line sm:p-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {delivery === 'mo' ? (
                <TextField
                  id="distance"
                  label="Удалённость от МКАД (км)"
                  required
                  inputMode="numeric"
                  value={data.distance}
                  onChange={update('distance')}
                  error={errors.distance}
                  placeholder="Введите расстояние от МКАД"
                />
              ) : null}

              {delivery === 'mo' || delivery === 'tk' ? (
                <TextField
                  id="district"
                  label="Район"
                  value={data.district}
                  onChange={update('district')}
                  placeholder="Введите район"
                />
              ) : null}

              {delivery === 'mo' || delivery === 'tk' ? (
                <TextField
                  id="city"
                  label="Город"
                  required
                  value={data.city}
                  onChange={update('city')}
                  error={errors.city}
                  placeholder="Введите город"
                />
              ) : null}

              <TextField
                id="street"
                label="Улица"
                required
                value={data.street}
                onChange={update('street')}
                error={errors.street}
                placeholder="Введите улицу"
              />
              <TextField
                id="house"
                label="Дом"
                required
                value={data.house}
                onChange={update('house')}
                error={errors.house}
                placeholder="Введите дом"
              />

              {delivery === 'msk' || delivery === 'mo' ? (
                <div className="flex flex-col gap-1.5">
                  <FieldLabel required>Временной интервал</FieldLabel>

                  <SortSelect
                    value={data.timeSlot}
                    options={TIME_SLOT_SELECT_OPTIONS}
                    onChange={update('timeSlot')}
                    label="Временной интервал"
                  />

                  {errors.timeSlot ? (
                    <p role="alert" className="text-xs font-medium text-red-600">
                      {errors.timeSlot}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </div>

            {delivery === 'msk' ? (
              <InfoBanner className="mt-4">
                Из расчета общей суммы заказа, для Вас доставка по Москве бесплатна. Доставка заказа
                осуществляется строго до подъезда. Разгрузка и подъём на нужный этаж доставленного
                товара осуществляется покупателем.
              </InfoBanner>
            ) : null}

            <div className="mt-4">
              <TextArea
                id="additionalInfo"
                label="Дополнительная информация, которая может быть полезна для доставки вашего заказа"
                value={data.additionalInfo}
                onChange={update('additionalInfo')}
                rows={4}
              />
            </div>

            {delivery === 'mo' ? (
              <InfoBanner className="mt-4">
                Обратите внимание, что доставка заказа осуществляется строго до подъезда. Разгрузка
                и подъём на нужный этаж доставленного товара осуществляется покупателем.
              </InfoBanner>
            ) : null}
          </div>
        </>
      ) : null}

      {/* Способы оплаты зависят от выбранного способа доставки */}
      <SectionTitle>Способ оплаты</SectionTitle>

      <div className="mt-4">
        <PaymentMethods
          delivery={data.delivery}
          value={data.payment}
          onChange={update('payment')}
        />

        {errors.payment ? (
          <p role="alert" className="mt-2 text-xs font-medium text-red-600">
            {errors.payment}
          </p>
        ) : null}
      </div>

      <div className="mt-6 flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-line sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-line px-5 py-3 text-sm font-semibold text-ink transition-colors duration-200 hover:bg-paper"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Назад
        </button>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
          <button
            type="button"
            onClick={onAskQuestion}
            className="inline-flex items-center justify-center gap-1.5 text-sm font-medium text-ink/55 transition-colors duration-200 hover:text-brand-700"
          >
            <HelpCircle className="size-4" aria-hidden="true" />
            Задать вопрос менеджеру
          </button>

          <button
            type="submit"
            className="rounded-xl bg-accent-500 px-8 py-3 text-sm font-bold uppercase tracking-wide text-white shadow-lg shadow-accent-500/25 transition-all duration-300 hover:bg-accent-600 hover:shadow-xl"
          >
            Далее
          </button>
        </div>
      </div>
    </form>
  );
}

export default CheckoutForm;


