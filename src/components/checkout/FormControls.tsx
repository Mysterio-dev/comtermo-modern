import type { ReactNode } from 'react';
import { Info } from 'lucide-react';

import { cn } from '../../lib/cn';

/** Подпись поля: капс, звёздочка у обязательных. */
export function FieldLabel({
  htmlFor,
  required = false,
  className,
  children,
}: {
  htmlFor?: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const content = (
    <>
      {children}
      {required ? <span className="text-red-500"> *</span> : null}
    </>
  );
  const classes = cn('text-xs font-bold uppercase tracking-wide text-ink/70', className);

  return htmlFor ? (
    <label htmlFor={htmlFor} className={classes}>
      {content}
    </label>
  ) : (
    <span className={classes}>{content}</span>
  );
}

/** Текстовое поле с проверкой и сообщением об ошибке. */
export function TextField({
  id,
  label,
  value,
  onChange,
  error,
  placeholder,
  required = false,
  className,
  inputMode = 'text',
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  placeholder?: string;
  required?: boolean;
  className?: string;
  inputMode?: 'text' | 'tel' | 'email' | 'numeric';
}) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <FieldLabel htmlFor={id} required={required}>
        {label}
      </FieldLabel>

      <input
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        inputMode={inputMode}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(
          'w-full rounded-xl border bg-white px-4 py-3 text-sm text-ink outline-none transition-all duration-300 placeholder:text-ink/35',
          error
            ? 'border-red-300 focus:border-red-500 focus:ring-4 focus:ring-red-500/10'
            : 'border-line focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15',
        )}
      />

      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs font-medium text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** Многострочное поле для комментариев к заказу. */
export function TextArea({
  id,
  label,
  value,
  onChange,
  placeholder,
  rows = 4,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <FieldLabel htmlFor={id} className="text-ink/45">
        {label}
      </FieldLabel>

      <textarea
        id={id}
        value={value}
        rows={rows}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full resize-y rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition-all duration-300 placeholder:text-ink/35 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15"
      />
    </div>
  );
}

/** Жёлтая подсказка со значком информации — важные условия доставки. */
export function InfoBanner({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        'flex items-start gap-3 rounded-xl border-l-4 border-amber-400 bg-amber-50 px-4 py-3.5 text-sm leading-relaxed text-amber-900',
        className,
      )}
    >
      <Info className="mt-0.5 size-5 shrink-0 text-amber-500" aria-hidden="true" />
      <p>{children}</p>
    </div>
  );
}

/** Тумблер «да/нет» с подписью состояния (жёсткая упаковка). */
export function Toggle({
  label,
  checked,
  onChange,
  onLabel,
  offLabel,
  required = false,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  onLabel: string;
  offLabel: string;
  required?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <FieldLabel required={required}>{label}</FieldLabel>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          'flex min-h-[46px] w-full items-center gap-3 rounded-xl border bg-white px-4 py-2.5 text-sm font-medium text-ink transition-all duration-300',
          checked ? 'border-brand-500 ring-4 ring-brand-500/15' : 'border-line hover:border-brand-300',
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            'relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300',
            checked ? 'bg-brand-500' : 'bg-ink/20',
          )}
        >
          <span
            className={cn(
              'absolute top-0.5 size-5 rounded-full bg-white shadow transition-all duration-300',
              checked ? 'left-[1.375rem]' : 'left-0.5',
            )}
          />
        </span>
        {checked ? onLabel : offLabel}
      </button>
    </div>
  );
}
