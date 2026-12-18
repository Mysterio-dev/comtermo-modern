import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { CircleCheck, LoaderCircle, X } from 'lucide-react';
import { Link } from 'react-router-dom';

import { cn } from '../lib/cn';
import { formatPhone } from './FeedbackModal';
import { FieldLabel } from './checkout/FormControls';
import type { Product } from '../data/products';

/** Заглушка для товаров без фото — как в карточке каталога. */
const NO_PHOTO_SRC = `${import.meta.env.BASE_URL}no-photo.jpg`;

/** Минимальное количество цифр в телефоне. */
const MIN_PHONE_DIGITS = 11;

interface QuickOrderModalProps {
  /** Товар, который заказывают в один клик. */
  product: Product;
  onClose: () => void;
}

type QuickOrderStatus = 'idle' | 'submitting' | 'success';

/** Общие классы полей ввода формы. */
const inputClass = (hasError: boolean) =>
  cn(
    'w-full rounded-xl border bg-white px-4 py-3 text-sm text-ink outline-none transition-all duration-300 placeholder:text-ink/35',
    hasError
      ? 'border-red-300 focus:border-red-500 focus:ring-4 focus:ring-red-500/10'
      : 'border-line focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15',
  );

/**
 * Модальная форма «Заказ в 1 клик»: выбранный товар, имя и телефон.
 * После отправки показывает экран успеха — менеджер перезвонит для оформления.
 */
export function QuickOrderModal({ product, onClose }: QuickOrderModalProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const [status, setStatus] = useState<QuickOrderStatus>('idle');
  const nameInputRef = useRef<HTMLInputElement>(null);

  // Закрытие по Escape, блокировка прокрутки под окном и стартовый фокус.
  useEffect(() => {
    nameInputRef.current?.focus();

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
  }, [onClose]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors: { name?: string; phone?: string } = {};
    if (name.trim().length < 2) nextErrors.name = 'Укажите имя — минимум 2 символа.';
    if (phone.replace(/\D/g, '').length < MIN_PHONE_DIGITS) {
      nextErrors.phone = 'Телефон в формате +7 (999) 123-45-67.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setStatus('submitting');

    try {
      // ИНТЕГРАЦИЯ: замените заглушку реальным запросом к API заказа в 1 клик.
      await new Promise((resolve) => setTimeout(resolve, 900));
      setStatus('success');
    } catch {
      setStatus('idle');
    }
  };

  const isSubmitting = status === 'submitting';

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-4">
      {/* Затемнение: клик по фону закрывает окно. */}
      <button
        type="button"
        aria-label="Закрыть оформление заказа"
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default bg-ink/50 backdrop-blur-sm"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-order-title"
        tabIndex={-1}
        className="relative flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl outline-none sm:rounded-3xl"
      >
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
          <h2 id="quick-order-title" className="text-lg font-bold text-ink">
            Заказ в 1 клик
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="rounded-full p-2 text-ink/40 transition-colors duration-200 hover:bg-surface hover:text-ink"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6">
          {status === 'success' ? (
            <div className="flex flex-col items-center py-4 text-center">
              <span className="grid size-16 place-items-center rounded-full bg-green-50 text-green-600">
                <CircleCheck className="size-8" aria-hidden="true" />
              </span>
              <p className="mt-4 text-lg font-bold text-ink">Заявка отправлена</p>
              <p className="mt-2 text-sm leading-relaxed text-ink/60">
                Менеджер перезвонит по номеру <b className="text-ink">{phone}</b> в течение 15 минут,
                подтвердит наличие и оформит заказ на «{product.name}».
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 w-full rounded-xl bg-brand-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-500/25 transition-colors duration-200 hover:bg-brand-600"
              >
                Отлично
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
              {/* Выбранный товар */}
              <div className="flex items-center gap-3 rounded-2xl bg-paper p-3 ring-1 ring-line">
                <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-white ring-1 ring-line/70">
                  <img
                    src={product.image ?? NO_PHOTO_SRC}
                    alt={product.name}
                    className={cn('size-full', product.image ? 'object-cover' : 'object-contain')}
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block line-clamp-2 text-sm font-semibold leading-snug text-ink">
                    {product.name}
                  </span>
                  <span className="mt-1 block text-xs text-ink/50">
                    Артикул: {product.article}
                  </span>
                </span>
                <span className="shrink-0 text-right text-sm font-bold text-ink">
                  {product.price.toLocaleString('ru-RU')}&nbsp;руб.
                </span>
              </div>

              <div className="flex flex-col gap-1.5">
                <FieldLabel htmlFor="quick-order-name" required>
                  Ваше имя
                </FieldLabel>
                <input
                  ref={nameInputRef}
                  id="quick-order-name"
                  type="text"
                  autoComplete="name"
                  placeholder="Иван"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    setErrors((current) => ({ ...current, name: undefined }));
                  }}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'quick-order-name-error' : undefined}
                  className={inputClass(Boolean(errors.name))}
                />
                {errors.name ? (
                  <p id="quick-order-name-error" role="alert" className="text-xs font-medium text-red-600">
                    {errors.name}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col gap-1.5">
                <FieldLabel htmlFor="quick-order-phone" required>
                  Телефон
                </FieldLabel>
                <input
                  id="quick-order-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="+7 (495) 123-45-67"
                  value={phone}
                  onChange={(event) => {
                    setPhone(formatPhone(event.target.value));
                    setErrors((current) => ({ ...current, phone: undefined }));
                  }}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? 'quick-order-phone-error' : undefined}
                  className={inputClass(Boolean(errors.phone))}
                />
                {errors.phone ? (
                  <p id="quick-order-phone-error" role="alert" className="text-xs font-medium text-red-600">
                    {errors.phone}
                  </p>
                ) : null}
              </div>

              <p className="text-xs leading-relaxed text-ink/50">
                Нажимая кнопку, вы соглашаетесь с{' '}
                <Link
                  to="/privacy"
                  onClick={onClose}
                  className="font-medium text-brand-600 underline-offset-2 hover:underline"
                >
                  политикой конфиденциальности
                </Link>
                .
              </p>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent-500 px-6 py-3.5 text-sm font-bold uppercase tracking-wide text-white shadow-lg shadow-accent-500/30 transition-all duration-300 hover:bg-accent-600 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSubmitting ? (
                  <>
                    <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                    Отправляем…
                  </>
                ) : (
                  'Заказать'
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default QuickOrderModal;
