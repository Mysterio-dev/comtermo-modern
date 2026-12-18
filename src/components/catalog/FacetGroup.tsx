import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '../../lib/cn';

interface FacetGroupProps {
  title: string;
  /** Раскрыт ли раздел при первом рендере. */
  defaultOpen?: boolean;
  /** Необязательная подсказка рядом с заголовком. */
  hint?: string;
  children: ReactNode;
}

/** Карточка-раздел фильтра: заголовок + сворачиваемое содержимое. */
export function FacetGroup({ title, defaultOpen = true, hint, children }: FacetGroupProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-line">
      <button
        type="button"
        onClick={() => setIsOpen((value) => !value)}
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between gap-2 text-left"
      >
        <span className="flex items-center gap-1.5 text-sm font-bold text-ink">
          {title}
          {hint ? (
            <span
              className="grid size-4 place-items-center rounded-full bg-paper text-[10px] font-bold text-ink/40"
              title={hint}
            >
              !
            </span>
          ) : null}
        </span>
        <ChevronDown
          className={cn(
            'size-4 shrink-0 text-ink/40 transition-transform duration-300',
            isOpen && 'rotate-180',
          )}
          aria-hidden="true"
        />
      </button>

      {isOpen ? <div className="mt-3.5">{children}</div> : null}
    </section>
  );
}

interface CheckboxRowProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Количество товаров у значения фильтра. */
  count?: number;
  /** Цветной маркер статуса слева. */
  dotClass?: string;
  /** Дополнительный контент справа (например, бейдж «СКИДКА»). */
  right?: ReactNode;
}

/** Строка фильтра с чекбоксом, счётчиком и опциональным маркером. */
export function CheckboxRow({
  label,
  checked,
  onChange,
  count,
  dotClass,
  right,
}: CheckboxRowProps) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 py-1.5 text-sm text-ink/85 transition-colors duration-200 hover:text-ink">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="size-4 shrink-0 cursor-pointer accent-brand-500"
      />

      {dotClass ? (
        <span className={cn('size-2 shrink-0 rounded-full', dotClass)} aria-hidden="true" />
      ) : null}

      <span className="min-w-0 flex-1 truncate">{label}</span>
      {right}
      {typeof count === 'number' ? (
        <span className="shrink-0 text-xs text-ink/40">{count}</span>
      ) : null}
    </label>
  );
}
