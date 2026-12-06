import type { GlossaryTerm } from '../types/course';

const MAX_TERMS = 3;
const TERM_SEPARATOR = ' / ';
const IGNORED_KEYS = new Set(['R']);

interface TermMatcher {
  term: GlossaryTerm;
  pattern: RegExp;
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function keyPattern(key: string): RegExp {
  return new RegExp(`(?<![\\p{L}])${escapeRegExp(key)}(?![\\p{L}])`, 'u');
}

export function buildTermMatchers(glossary: GlossaryTerm[]): TermMatcher[] {
  return glossary.flatMap((term) =>
    [...term.term.split(TERM_SEPARATOR), ...(term.aliases ?? [])]
      .filter((key) => !IGNORED_KEYS.has(key))
      .map((key) => ({ term, pattern: keyPattern(key) })),
  );
}

export function findLabelTerms(label: string, matchers: TermMatcher[]): GlossaryTerm[] {
  const hits = matchers
    .map(({ term, pattern }) => ({ term, index: label.search(pattern) }))
    .filter((hit) => hit.index >= 0)
    .sort((a, b) => a.index - b.index);
  return [...new Set(hits.map((hit) => hit.term))].slice(0, MAX_TERMS);
}
