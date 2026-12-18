import { useEffect, useState } from 'react';

/**
 * Отслеживает media-query и возвращает актуальное состояние совпадения.
 * Мега-меню использует хук, чтобы отрисовать либо desktop-панель,
 * либо мобильный drawer с аккордеоном (разная разметка, а не только CSS).
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() =>
    typeof window === 'undefined' ? false : window.matchMedia(query).matches,
  );

  useEffect(() => {
    const mediaQueryList = window.matchMedia(query);
    const handleChange = (event: MediaQueryListEvent) => setMatches(event.matches);

    setMatches(mediaQueryList.matches);
    mediaQueryList.addEventListener('change', handleChange);

    return () => mediaQueryList.removeEventListener('change', handleChange);
  }, [query]);

  return matches;
}
