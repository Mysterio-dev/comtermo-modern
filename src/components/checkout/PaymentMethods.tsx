import { cn } from '../../lib/cn';
import { getPaymentsForDelivery } from './checkoutOptions';
import type { PaymentMethod } from './checkoutOptions';

interface PaymentMethodsProps {
  /** Выбранный способ доставки — определяет доступные способы оплаты. */
  delivery: string;
  /** Текущий выбранный способ оплаты. */
  value: string;
  onChange: (value: PaymentMethod) => void;
}

/**
 * Способы оплаты в виде карточек-радио: набор зависит от способа доставки,
 * под выбранным вариантом выводится понятное пояснение.
 */
export function PaymentMethods({ delivery, value, onChange }: PaymentMethodsProps) {
  const methods = getPaymentsForDelivery(delivery);
  const active = methods.find((method) => method.value === value);

  if (methods.length === 0) {
    return (
      <p className="rounded-2xl bg-white px-5 py-4 text-sm text-ink/55 ring-1 ring-line">
        Сначала выберите способ доставки — мы покажем подходящие способы оплаты.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div
        role="radiogroup"
        aria-label="Способ оплаты"
        className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(13rem,1fr))]"
      >
        {methods.map((method) => {
          const selected = method.value === value;

          return (
            <button
              key={method.value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(method.value)}
              className={cn(
                'flex items-center gap-3 rounded-xl border-2 bg-white px-4 py-3.5 text-left text-sm font-semibold text-ink transition-all duration-200',
                selected
                  ? 'border-accent-500 shadow-sm'
                  : 'border-line hover:border-brand-300 hover:shadow-sm',
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'grid size-5 shrink-0 place-items-center rounded-full border-2 transition-colors duration-200',
                  selected ? 'border-brand-500' : 'border-ink/25',
                )}
              >
                {selected ? <span className="size-2 rounded-full bg-brand-500" /> : null}
              </span>

              <span className="leading-snug">{method.label}</span>
            </button>
          );
        })}
      </div>

      {active ? (
        <div className="rounded-xl bg-brand-50 px-4 py-3.5 ring-1 ring-brand-100">
          <p className="text-sm font-bold text-ink">{active.label}</p>
          <p className="mt-1 text-xs leading-relaxed text-ink/65">{active.description}</p>
        </div>
      ) : null}
    </div>
  );
}

export default PaymentMethods;
