import { ChevronLeft, ChevronRight } from 'lucide-react';

import { cn } from '../../lib/cn';

interface PaginationProps {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
}

/** Формирует список страниц с «многоточиями»: 1 … 4 5 6 … 12 */
function buildPages(page: number, pageCount: number): Array<number | 'gap'> {
  if (pageCount <= 7) {
    return Array.from({ length: pageCount }, (_, index) => index + 1);
  }

  const pages: Array<number | 'gap'> = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(pageCount - 1, page + 1);

  if (start > 2) pages.push('gap');
  for (let current = start; current <= end; current += 1) pages.push(current);
  if (end < pageCount - 1) pages.push('gap');
  pages.push(pageCount);

  return pages;
}

/** Постраничная навигация по списку товаров. */
export function Pagination({ page, pageCount, onPageChange }: PaginationProps) {
  if (pageCount <= 1) return null;

  const pages = buildPages(page, pageCount);
  const arrowClass =
    'grid size-9 place-items-center rounded-xl border border-line text-ink/70 transition-colors duration-200 hover:bg-paper disabled:cursor-not-allowed disabled:opacity-40';

  return (
    <nav aria-label="Постраничная навигация" className="mt-8 flex items-center justify-center gap-2">
      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        aria-label="Предыдущая страница"
        className={arrowClass}
      >
        <ChevronLeft className="size-4" />
      </button>

      {pages.map((item, index) =>
        item === 'gap' ? (
          <span key={`gap-${index}`} className="px-1 text-ink/40">
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            onClick={() => onPageChange(item)}
            aria-current={item === page ? 'page' : undefined}
            className={cn(
              'grid size-9 place-items-center rounded-xl text-sm font-semibold transition-colors duration-200',
              item === page
                ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/30'
                : 'border border-line text-ink/70 hover:bg-paper',
            )}
          >
            {item}
          </button>
        ),
      )}

      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= pageCount}
        aria-label="Следующая страница"
        className={arrowClass}
      >
        <ChevronRight className="size-4" />
      </button>
    </nav>
  );
}

export default Pagination;
