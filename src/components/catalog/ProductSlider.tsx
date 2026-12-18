import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';

import { cn } from '../../lib/cn';
import type { Product } from '../../data/products';
import { ProductCard } from './ProductCard';

const arrowClass =
  'absolute top-[34%] hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white text-ink shadow-xl ring-1 ring-line transition-colors duration-200 hover:bg-brand-500 hover:text-white lg:grid';

/**
 * Слайдер товаров: горизонтальная лента со «снапом» по карточкам
 * и стрелками прокрутки (появляются, когда есть что листать).
 */
export function ProductSlider({ products }: { products: Product[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  /** Доступность стрелок зависит от текущей позиции прокрутки. */
  const updateArrows = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    setCanScrollLeft(track.scrollLeft > 4);
    setCanScrollRight(track.scrollLeft + track.clientWidth < track.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateArrows();
    window.addEventListener('resize', updateArrows);

    return () => window.removeEventListener('resize', updateArrows);
  }, [updateArrows, products.length]);

  /** Прокрутка на ширину одной карточки. */
  const scrollByCard = (direction: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;

    const card = track.firstElementChild as HTMLElement | null;
    const step = card ? card.getBoundingClientRect().width + 20 : track.clientWidth * 0.8;

    track.scrollBy({ left: step * direction, behavior: 'smooth' });
  };

  return (
    <div className="relative">
      <div
        ref={trackRef}
        onScroll={updateArrows}
        // relative обязателен: sr-only-элементы карточек (position: absolute) должны
        // позиционироваться внутри слайда и обрезаться треком, иначе они растягивают
        // страницу по горизонтали и появляется лишний боковой скролл.
        className="relative flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {products.map((product) => (
          <div
            key={product.id}
            className="w-[80%] shrink-0 snap-start sm:w-[calc(50%-0.625rem)] lg:w-[calc(33.333%-0.834rem)] xl:w-[calc(25%-0.9375rem)]"
          >
            <ProductCard product={product} view="grid" />
          </div>
        ))}
      </div>

      {canScrollLeft ? (
        <button
          type="button"
          onClick={() => scrollByCard(-1)}
          aria-label="Предыдущие товары"
          className={cn(arrowClass, '-left-4')}
        >
          <ArrowLeft className="size-5" />
        </button>
      ) : null}

      {canScrollRight ? (
        <button
          type="button"
          onClick={() => scrollByCard(1)}
          aria-label="Следующие товары"
          className={cn(arrowClass, '-right-4')}
        >
          <ArrowRight className="size-5" />
        </button>
      ) : null}
    </div>
  );
}

export default ProductSlider;
