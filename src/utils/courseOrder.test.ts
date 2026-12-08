import { describe, expect, it } from 'vitest';
import { COURSE_MODULES, GLOSSARY } from '../constants/course';

/** Bí danh quá chung chung (giờ phiên, con số, từ thường) — không coi là dùng trước khái niệm. */
const GENERIC_ALIASES = new Set(['phiên Á', 'Phiên Á', 'đáy Á', 'đỉnh Á', '50%', 'Fibonacci']);
/** Nhãn trên chart quá ngắn để kèm giải thích; tooltip thuật ngữ đã lo phần đó. */
const SKIPPED_KEYS = new Set(['id', 'journalFactor', 'tone', 'kind', 'level', 'direction', 'source', 'image', 'path', 'label']);

function textsOf(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(textsOf);
  if (value && typeof value === 'object') return Object.entries(value).filter(([key]) => !SKIPPED_KEYS.has(key)).flatMap(([, item]) => textsOf(item));
  return [];
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

describe('course order', () => {
  it('a term from a later module is explained the first time a lesson uses it', () => {
    const moduleIndexOf = new Map(COURSE_MODULES.flatMap((module, index) => module.concepts.map((concept) => [concept.id, index] as const)));
    const terms = GLOSSARY.filter((term) => term.conceptId).flatMap((term) =>
      [term.term, ...(term.aliases ?? [])]
        .filter((text) => text.length >= 2 && !GENERIC_ALIASES.has(text))
        .map((text) => {
          const word = `(^|[^\\p{L}\\p{N}])${escapeRegExp(text)}`;
          return { conceptId: term.conceptId ?? '', text, pattern: new RegExp(`${word}([^\\p{L}\\p{N}]|$)`, 'u'), explained: new RegExp(`${word}\\s*[(–]`, 'u') };
        }),
    );
    const problems: string[] = [];
    COURSE_MODULES.forEach((module, moduleIndex) => {
      for (const concept of module.concepts) {
        const texts = textsOf(concept);
        for (const term of terms) {
          if ((moduleIndexOf.get(term.conceptId) ?? -1) <= moduleIndex) continue;
          const firstUse = texts.find((text) => term.pattern.test(text));
          if (firstUse && !term.explained.test(firstUse)) problems.push(`${concept.id}: "${term.text}" (bài ${term.conceptId}) cần giải thích ở lần đầu — ${firstUse}`);
        }
      }
    });
    expect(problems).toEqual([]);
  });
});
