import { describe, expect, it } from 'vitest';
import { COMBOS, COURSE_MODULES, GLOSSARY } from '../constants/course';
import { ENTRY_FACTOR_GROUPS } from '../constants/entryFactorGroups';
import type { Diagram } from '../types/course';
import { findConceptModule, normalizeText, searchConcepts, searchGlossary } from './courseSearch';

const allConcepts = COURSE_MODULES.flatMap((module) => module.concepts);
const allFactors = new Set(ENTRY_FACTOR_GROUPS.flatMap((group) => group.factors));

function annotationIndexes(diagram: Diagram): number[] {
  return diagram.annotations.flatMap((annotation) => {
    if (annotation.kind === 'mark') return [annotation.at];
    if (annotation.kind === 'segment') return [annotation.from, annotation.to];
    return [annotation.from, annotation.to].filter((index): index is number => index !== undefined);
  });
}

describe('course content integrity', () => {
  it('has unique concept ids', () => {
    const ids = allConcepts.map((concept) => concept.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('links every glossary term to an existing concept', () => {
    const ids = new Set(allConcepts.map((concept) => concept.id));
    const broken = GLOSSARY.filter((term) => term.conceptId && !ids.has(term.conceptId)).map((term) => term.term);
    expect(broken).toEqual([]);
  });

  it('uses journal factors that exist in the entry factor picker', () => {
    const missing = allConcepts.filter((concept) => concept.journalFactor && !allFactors.has(concept.journalFactor)).map((concept) => concept.id);
    expect(missing).toEqual([]);
  });

  it('keeps diagram annotations inside the candle range', () => {
    const diagrams = [...allConcepts, ...COMBOS].flatMap((item) => (item.diagram ? [{ id: item.id, diagram: item.diagram }] : []));
    const broken = diagrams.filter(({ diagram }) => annotationIndexes(diagram).some((index) => index < 0 || index >= diagram.candles.length));
    expect(broken.map(({ id }) => id)).toEqual([]);
  });
});

describe('course search', () => {
  it('ignores Vietnamese accents and case', () => {
    expect(normalizeText('Thanh Khoản Đáy')).toBe('thanh khoan day');
    expect(searchConcepts(COURSE_MODULES, 'thanh khoan').map((match) => match.concept.id)).toContain('liquidity');
  });

  it('finds concepts by abbreviation and glossary terms by meaning', () => {
    expect(searchConcepts(COURSE_MODULES, 'fvg')[0]?.concept.id).toBe('fvg');
    expect(searchGlossary(GLOSSARY, 'cắt lỗ của phe bán').map((term) => term.term)).toContain('BSL');
    expect(searchGlossary(GLOSSARY, '')).toHaveLength(GLOSSARY.length);
  });

  it('finds the module of a concept', () => {
    expect(findConceptModule(COURSE_MODULES, 'order-block')).toBe('smc');
    expect(findConceptModule(COURSE_MODULES, 'missing')).toBeNull();
  });
});
