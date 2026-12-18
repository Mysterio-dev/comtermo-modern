import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

import { cn } from '../lib/cn';

interface ScrollTopButtonProps {
  /** Прокрутка (px), после которой кнопка появляется. */
  threshold?: number;
}

/**
 * Плавающая кнопка «Наверх»: появляется после прокрутки первого экрана
 * и плавно возвращает пользователя к началу страницы.
 */
export function ScrollTopButton({ threshold = 400 }: ScrollTopButtonProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsVisible(window.scrollY > threshold);

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [threshold]);

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Наверх"
      className={cn(
        'fixed bottom-6 right-6 z-30 flex flex-col items-center gap-1 transition-all duration-300',
        isVisible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0',
      )}
    >
      <span className="grid size-11 place-items-center rounded-full bg-white text-ink shadow-xl ring-1 ring-line transition-colors duration-300 hover:bg-brand-500 hover:text-white">
        <ArrowUp className="size-5" />
      </span>
      <span className="rounded-full bg-ink/80 px-2 py-0.5 text-[10px] font-semibold text-white/80">
        Наверх
      </span>
    </button>
  );
}

export default ScrollTopButton;
