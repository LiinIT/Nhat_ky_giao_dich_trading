import { COURSE_EN } from './locales/en/course';
import { i18n } from '.';

const UNTRANSLATED_KEYS = new Set(['id', 'comboId', 'conceptId', 'journalFactor', 'level', 'direction', 'source', 'image', 'tone', 'kind', 'path', 'requires', 'side', 'labelSide']);

export function translateCourseData<T>(data: T, dictionary: Record<string, string>): T {
  const cache = new WeakMap<object, unknown>();
  const walk = (value: unknown): unknown => {
    if (typeof value === 'string') return dictionary[value] ?? value;
    if (!value || typeof value !== 'object') return value;
    const cached = cache.get(value);
    if (cached) return cached;
    if (Array.isArray(value)) {
      const copy: unknown[] = [];
      cache.set(value, copy);
      value.forEach((item) => copy.push(walk(item)));
      return copy;
    }
    const copy: Record<string, unknown> = {};
    cache.set(value, copy);
    for (const [key, child] of Object.entries(value)) copy[key] = UNTRANSLATED_KEYS.has(key) ? child : walk(child);
    return copy;
  };
  return walk(data) as T;
}

export function localizeCourse<T>(data: T): T {
  return i18n.language === 'en' ? translateCourseData(data, COURSE_EN) : data;
}
