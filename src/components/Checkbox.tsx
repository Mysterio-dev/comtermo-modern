import type { InputHTMLAttributes } from 'react';
import { Check } from 'lucide-react';

import { cn } from '../lib/cn';

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  /** Дополнительные классы обёртки (например, отступ сверху у многострочной подписи). */
  className?: string;
}

/**
 * Чекбокс в стиле ComTermo: скруглённый квадрат, при выборе — фирменная
 * заливка с белой галочкой внутри. Нативный `input` остаётся для доступности
 * и работы с формами, а рисуется поверх него иконка.
 */
export function Checkbox({ className, ...props }: CheckboxProps) {
  return (
    <span className={cn('relative inline-flex size-5 shrink-0', className)}>
      <input
        type="checkbox"
        {...props}
        className="peer size-5 cursor-pointer appearance-none rounded-md border-2 border-line bg-white transition-all duration-200 hover:border-brand-400 checked:border-brand-500 checked:bg-brand-500 checked:hover:border-brand-600 checked:hover:bg-brand-600 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25 disabled:cursor-not-allowed disabled:opacity-50"
      />

      <Check
        aria-hidden="true"
        strokeWidth={3.5}
        className="pointer-events-none absolute inset-0 m-auto size-3.5 text-white opacity-0 transition-opacity duration-200 peer-checked:opacity-100"
      />
    </span>
  );
}

export default Checkbox;
