import { cn } from '../../lib/cn';

interface PriceRangeProps {
  /** Минимально возможная цена в выборке. */
  min: number;
  /** Максимально возможная цена в выборке. */
  max: number;
  /** Текущие границы: [от, до]. */
  value: [number, number];
  onChange: (value: [number, number]) => void;
}

/** Стили ползунков: «шляпки» кликабельны, сам трек — сквозной. */
const RANGE_CLASS = cn(
  'pointer-events-none absolute inset-x-0 bottom-1 h-5 w-full appearance-none bg-transparent outline-none',
  '[&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:cursor-grab',
  '[&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full',
  '[&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:bg-accent-500',
  '[&::-webkit-slider-thumb]:shadow-md [&::-webkit-slider-thumb]:transition-transform',
  '[&::-webkit-slider-thumb]:active:cursor-grabbing [&::-webkit-slider-thumb]:active:scale-110',
  '[&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:size-5 [&::-moz-range-thumb]:cursor-grab',
  '[&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-white',
  '[&::-moz-range-thumb]:bg-accent-500 [&::-moz-range-thumb]:shadow-md',
);

/**
 * Диапазон цены: два числовых поля и сдвоенный слайдер,
 * как в фильтре на текущем сайте.
 */
export function PriceRange({ min, max, value, onChange }: PriceRangeProps) {
  const [from, to] = value;
  const span = Math.max(1, max - min);
  const fromPercent = ((from - min) / span) * 100;
  const toPercent = ((to - min) / span) * 100;

  /** Приводит числовой ввод к допустимым границам и не даёт «перевернуть» диапазон. */
  const handleInput = (isFrom: boolean) => (rawValue: string) => {
    const parsed = Number(rawValue.replace(/\D/g, ''));
    if (Number.isNaN(parsed)) return;

    onChange(isFrom ? [Math.min(parsed, to), to] : [from, Math.max(parsed, from)]);
  };

  const numberClass =
    'w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm text-ink outline-none transition-all duration-300 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15';

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <label className="sr-only" htmlFor="price-from">
          Цена от
        </label>
        <input
          id="price-from"
          type="text"
          inputMode="numeric"
          value={from}
          onChange={(event) => handleInput(true)(event.target.value)}
          className={numberClass}
        />

        <label className="sr-only" htmlFor="price-to">
          Цена до
        </label>
        <input
          id="price-to"
          type="text"
          inputMode="numeric"
          value={to}
          onChange={(event) => handleInput(false)(event.target.value)}
          className={numberClass}
        />
      </div>

      {/* Трек и две «шляпки» слайдера. */}
      <div className="relative h-6">
        <div className="absolute inset-x-0 bottom-2 h-1.5 rounded-full bg-line" />
        <div
          className="absolute bottom-2 h-1.5 rounded-full bg-accent-500"
          style={{ left: `${fromPercent}%`, width: `${Math.max(0, toPercent - fromPercent)}%` }}
        />

        <input
          type="range"
          min={min}
          max={max}
          step={100}
          value={from}
          aria-label="Цена от"
          onChange={(event) =>
            onChange([Math.min(Number(event.target.value), to), to])
          }
          className={RANGE_CLASS}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={100}
          value={to}
          aria-label="Цена до"
          onChange={(event) =>
            onChange([from, Math.max(Number(event.target.value), from)])
          }
          className={RANGE_CLASS}
        />
      </div>
    </div>
  );
}
