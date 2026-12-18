import { useEffect, useRef, useState } from 'react';
import { Check, ChevronsUpDown } from 'lucide-react';

import { cn } from '../../lib/cn';

interface SortSelectProps<T extends string> {
  value: T;
  options: Array<{ value: T; label: string }>;
  onChange: (value: T) => void;
  /** Подпись для скринридеров. */
  label: string;
}

/**
 * Кастомный выпадающий список вместо системного `<select>`:
 * кнопка с текущим значением и всплывающий список вариантов с галочкой у выбранного.
 * Закрывается по клику вне и по Escape, варианты доступны с клавиатуры (Tab + Enter).
 */
export function SortSelect<T extends string>({ value, options, onChange, label }: SortSelectProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const current = options.find((option) => option.value === value) ?? options[0];

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={label}
        onClick={() => setIsOpen((open) => !open)}
        className={cn(
          'inline-flex min-w-[13rem] items-center justify-between gap-3 rounded-xl border bg-white py-2.5 pl-3.5 pr-3 text-sm font-medium text-ink transition-all duration-300',
          isOpen
            ? 'border-brand-500 ring-4 ring-brand-500/15'
            : 'border-line hover:border-brand-300',
        )}
      >
        <span className="truncate">{current?.label}</span>
        <ChevronsUpDown
          className={cn(
            'size-4 shrink-0 text-ink/40 transition-colors duration-200',
            isOpen && 'text-brand-600',
          )}
          aria-hidden="true"
        />
      </button>

      {isOpen ? (
        <div
          role="listbox"
          aria-label={label}
          className="animate-toast-in absolute left-0 top-full z-30 mt-2 w-full min-w-[13rem] overflow-hidden rounded-xl border border-line bg-white py-1 shadow-2xl"
        >
          {options.map((option) => {
            const isActive = option.value === value;

            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={isActive}
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
                className={cn(
                  'flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left text-sm transition-colors duration-200',
                  isActive
                    ? 'bg-brand-50 font-semibold text-brand-700'
                    : 'text-ink/85 hover:bg-paper hover:text-ink',
                )}
              >
                <span className="truncate">{option.label}</span>
                {isActive ? <Check className="size-4 shrink-0" aria-hidden="true" /> : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

export default SortSelect;
