import { useCallback, useEffect } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';

interface ProductLightboxProps {
  images: string[];
  alt: string;
  /** Индекс текущего кадра. */
  index: number;
  onIndexChange: (index: number) => void;
  onClose: () => void;
}

const arrowClass =
  'grid size-11 place-items-center rounded-full bg-white/95 text-ink shadow-lg transition-colors duration-200 hover:bg-brand-500 hover:text-white';

/**
 * Полноэкранный просмотр фото товара.
 * Закрывается по Escape и клику по фону, кадры листаются стрелками и клавишами ← →.
 */
export function ProductLightbox({
  images,
  alt,
  index,
  onIndexChange,
  onClose,
}: ProductLightboxProps) {
  const hasMultiple = images.length > 1;

  const showPrev = useCallback(
    () => onIndexChange((index - 1 + images.length) % images.length),
    [index, images.length, onIndexChange],
  );

  const showNext = useCallback(
    () => onIndexChange((index + 1) % images.length),
    [index, images.length, onIndexChange],
  );

  // Клавиатура и блокировка прокрутки страницы под просмотром.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (!hasMultiple) return;
      if (event.key === 'ArrowLeft') showPrev();
      if (event.key === 'ArrowRight') showNext();
    };

    document.addEventListener('keydown', handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [hasMultiple, onClose, showPrev, showNext]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Просмотр фото товара"
      className="fixed inset-0 z-[80] flex items-center justify-center p-4"
    >
      <button
        type="button"
        aria-label="Закрыть просмотр"
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-zoom-out bg-ink/80 backdrop-blur-sm"
      />

      <div className="relative flex max-h-full w-full max-w-3xl flex-col items-center gap-4">
        <img
          src={images[index]}
          alt={alt}
          className="max-h-[72vh] w-auto rounded-2xl bg-white object-contain p-4"
        />

        {hasMultiple ? (
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={showPrev}
              aria-label="Предыдущее фото"
              className={arrowClass}
            >
              <ArrowLeft className="size-5" />
            </button>

            <span className="text-sm font-medium text-white/85">
              {index + 1} / {images.length}
            </span>

            <button
              type="button"
              onClick={showNext}
              aria-label="Следующее фото"
              className={arrowClass}
            >
              <ArrowRight className="size-5" />
            </button>
          </div>
        ) : null}
      </div>

      <button
        type="button"
        onClick={onClose}
        aria-label="Закрыть просмотр"
        className="absolute right-4 top-4 grid size-11 place-items-center rounded-full bg-white/95 text-ink shadow-lg transition-colors duration-200 hover:bg-accent-500 hover:text-white"
      >
        <X className="size-5" />
      </button>
    </div>
  );
}

export default ProductLightbox;
