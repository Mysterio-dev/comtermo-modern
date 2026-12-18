/** Тип значения условия для {@link cn}. */
export type ClassValue = string | false | null | undefined;

/**
 * Минимальный хелпер для склейки классов (аналог `clsx` без внешней зависимости).
 * Falsy-значения отбрасываются, поэтому удобно писать условную стилизацию:
 *
 * ```ts
 * cn('px-4', isActive && 'bg-white', 'rounded-xl')
 * ```
 */
export function cn(...classes: ClassValue[]): string {
  return classes.filter(Boolean).join(' ');
}
