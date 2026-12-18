import { useId } from 'react';

import { cn } from '../lib/cn';

interface LogoProps {
  /** Классы размера логотипа (по умолчанию — высота 36px). */
  className?: string;
  /** Показывать текстовую часть «ComTermo» (по умолчанию — да). */
  withWordmark?: boolean;
  /**
   * Путь к готовому файлу логотипа из брендбука (например, `/comtermo-logo.png`,
   * файл кладётся в папку `public/`). Если задан — рендерится `<img>`.
   * Достаточно положить оригинал в `public/` и написать `<Logo src="/comtermo-logo.png" />`.
   */
  src?: string;
  /** Цвет надписи: тёмная для светлых фонов, светлая — для тёмного футера. */
  tone?: 'dark' | 'light';
}

/* Контуры фирменной капли: внешняя форма, внутреннее «отверстие» маски и блик. */
const DROP_OUTER = 'M60 4C44 33 20 60 20 84A40 40 0 0 0 100 84C100 60 76 33 60 4Z';
const DROP_INNER = 'M60 42C54 54 45 66 45 86A15 15 0 0 0 75 86C75 66 66 54 60 42Z';
const DROP_GLOSS = 'M34 74C35 55 46 38 56 24';

/**
 * Логотип ComTermo.
 *
 * Знак — капля с градиентом «оранжевый → красный → голубой» (цвета бренда
 * #ff7800 и #00a1de), текстовая часть набрана фирменным шрифтом Inter.
 * SVG полностью векторный, поэтому одинаково резкий в шапке и футере,
 * а `useId` гарантирует уникальные id градиента и маски для каждого экземпляра.
 */
export function Logo({ className, withWordmark = true, src, tone = 'dark' }: LogoProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const gradientId = `comtermo-drop-${uid}`;
  const maskId = `comtermo-drop-mask-${uid}`;

  // Вариант с готовым файлом из брендбука.
  if (src) {
    return <img src={src} alt="ComTermo" className={cn('h-9 w-auto', className)} />;
  }

  return (
    <span className="inline-flex items-center gap-2 sm:gap-2.5">
      {/* Знак декоративен: название озвучивает текстовая часть или aria-label ссылки. */}
      <svg
        viewBox="0 0 120 132"
        className={cn('h-9 w-auto shrink-0', className)}
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          {/* Градиент по диагонали: оранжевый сверху → красный → голубой снизу-справа. */}
          <linearGradient id={gradientId} x1="8%" y1="0%" x2="92%" y2="100%">
            <stop offset="0%" stopColor="#ff9a2e" />
            <stop offset="24%" stopColor="#ff7800" />
            <stop offset="54%" stopColor="#f7442c" />
            <stop offset="78%" stopColor="#12a2dc" />
            <stop offset="100%" stopColor="#00a1de" />
          </linearGradient>

          {/* Маска вырезает середину — получается «капля в капле». */}
          <mask id={maskId}>
            <rect width="120" height="132" fill="#ffffff" />
            <path d={DROP_INNER} fill="#000000" />
          </mask>
        </defs>

        <path d={DROP_OUTER} fill={`url(#${gradientId})`} mask={`url(#${maskId})`} />

        {/* Глянцевый блик по внутренней кромке. */}
        <path
          d={DROP_GLOSS}
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.35"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </svg>

      {withWordmark ? (
        <span
          className={cn(
            'text-xl font-medium tracking-tight sm:text-[22px]',
            tone === 'light' ? 'text-white' : 'text-ink',
          )}
        >
          ComTermo
        </span>
      ) : null}
    </span>
  );
}

export default Logo;
