/**
 * Объединяет частичный объект с дефолтными значениями.
 * - Все поля, которые не заданы, подставляются из defaults.
 * - Поля, которые есть в partial, остаются.
 */
export function mergeWithDefaults<T>(partial: Partial<T> | undefined, defaults: T): T {
  return { ...defaults, ...(partial ?? {}) };
}
