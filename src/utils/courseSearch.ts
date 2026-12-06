import type { Concept, CourseModule, GlossaryTerm } from '../types/course';

export interface ConceptMatch {
  moduleId: string;
  moduleTitle: string;
  concept: Concept;
}

export function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

function conceptHaystack(concept: Concept): string {
  return normalizeText(
    [concept.name, concept.short ?? '', concept.summary, ...concept.identify, ...concept.use, concept.example, concept.journalFactor ?? ''].join(' '),
  );
}

export function searchConcepts(modules: CourseModule[], query: string): ConceptMatch[] {
  const needle = normalizeText(query);
  if (!needle) return [];
  const matches = modules.flatMap((module) =>
    module.concepts
      .filter((concept) => conceptHaystack(concept).includes(needle))
      .map((concept) => ({ moduleId: module.id, moduleTitle: module.title, concept })),
  );
  const isTitleMatch = (match: ConceptMatch) => normalizeText(`${match.concept.name} ${match.concept.short ?? ''}`).includes(needle);
  return [...matches.filter(isTitleMatch), ...matches.filter((match) => !isTitleMatch(match))];
}

export function searchGlossary(terms: GlossaryTerm[], query: string): GlossaryTerm[] {
  const needle = normalizeText(query);
  if (!needle) return terms;
  return terms.filter((term) => normalizeText(`${term.term} ${term.full} ${term.meaning}`).includes(needle));
}

export function findConceptModule(modules: CourseModule[], conceptId: string): string | null {
  return modules.find((module) => module.concepts.some((concept) => concept.id === conceptId))?.id ?? null;
}
