import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { COMBO_DISTINCTIONS, COMBOS, COURSE_MODULES, GLOSSARY } from '../constants/course';
import { ENTRY_FACTOR_GROUPS } from '../constants/entryFactorGroups';
import type { Diagram } from '../types/course';
import { findConceptModule, normalizeText, searchConcepts, searchGlossary } from './courseSearch';

const allConcepts = COURSE_MODULES.flatMap((module) => module.concepts);
const allFactors = new Set(ENTRY_FACTOR_GROUPS.flatMap((group) => group.factors));
const allDiagrams: { id: string; diagram: Diagram }[] = [
  ...allConcepts.flatMap((concept) => (concept.diagram ? [{ id: concept.id, diagram: concept.diagram }] : [])),
  ...allConcepts.flatMap((concept) => (concept.slides ?? []).map((slide) => ({ id: `${concept.id} / ${slide.title}`, diagram: slide }))),
  ...COMBOS.flatMap((combo) => combo.slides.map((slide) => ({ id: `${combo.id} / ${slide.title}`, diagram: slide }))),
];
const MIN_COMBO_CANDLES = 50;
const MAX_COMBO_CANDLES = 100;

function annotationIndexes(diagram: Diagram): number[] {
  return diagram.annotations.flatMap((annotation) => {
    if (annotation.kind === 'mark' || annotation.kind === 'divider' || annotation.kind === 'volumeMark' || annotation.kind === 'callout') return [annotation.at];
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
    const broken = allDiagrams.filter(({ diagram }) => annotationIndexes(diagram).some((index) => index < 0 || index >= diagram.candles.length));
    expect(broken.map(({ id }) => id)).toEqual([]);
  });

  it('draws candles whose wicks wrap the body', () => {
    const broken = allDiagrams.filter(({ diagram }) =>
      diagram.candles.some((candle) => candle.high < Math.max(candle.open, candle.close) || candle.low > Math.min(candle.open, candle.close)),
    );
    expect(broken.map(({ id }) => id)).toEqual([]);
  });

  it('gives volume to every candle of a diagram or to none', () => {
    const partial = allDiagrams.filter(({ diagram }) => {
      const withVolume = diagram.candles.filter((candle) => candle.volume !== undefined).length;
      return withVolume > 0 && withVolume < diagram.candles.length;
    });
    expect(partial.map(({ id }) => id)).toEqual([]);
  });

  it('gives every concept and combo a diagram, and every concept common mistakes', () => {
    const withoutDiagram = [...allConcepts.filter((concept) => !concept.diagram && !concept.slides?.length), ...COMBOS.filter((combo) => combo.slides.length === 0)].map((item) => item.id);
    const withoutMistakes = allConcepts.filter((concept) => !concept.mistakes?.length).map((concept) => concept.id);
    expect(withoutDiagram).toEqual([]);
    expect(withoutMistakes).toEqual([]);
  });

  it('draws every combo slide wide enough (50–100 candles) with unique slide titles', () => {
    const outOfRange = COMBOS.flatMap((combo) => combo.slides)
      .filter((slide) => slide.candles.length < MIN_COMBO_CANDLES || slide.candles.length > MAX_COMBO_CANDLES)
      .map((slide) => `${slide.title}: ${slide.candles.length}`);
    expect(outOfRange).toEqual([]);
    expect(COMBOS.filter((combo) => new Set(combo.slides.map((slide) => slide.title)).size !== combo.slides.length).map((combo) => combo.id)).toEqual([]);
  });

  it('has no duplicated list items that would collide as React keys', () => {
    const lists = [
      ...allConcepts.flatMap((concept) => [concept.identify, concept.use, concept.parts ?? [], concept.mistakes ?? []]),
      ...COMBOS.flatMap((combo) => [combo.steps, combo.ingredients, combo.avoid]),
      ...COMBOS.flatMap((combo) => combo.examples ?? []).map((example) => example.reasons),
      GLOSSARY.map((term) => term.term),
    ];
    expect(lists.filter((list) => new Set(list).size !== list.length)).toEqual([]);
  });

  it('has unique combo ids and compares every combo with existing, different combos', () => {
    const comboIds = COMBOS.map((combo) => combo.id);
    expect(new Set(comboIds).size).toBe(comboIds.length);
    expect(comboIds.filter((id) => !COMBO_DISTINCTIONS[id]?.length)).toEqual([]);
    const broken = Object.entries(COMBO_DISTINCTIONS).flatMap(([id, items]) =>
      [id, ...items.map((item) => item.comboId)].filter((ref, index) => !comboIds.includes(ref) || (index > 0 && ref === id)),
    );
    expect(broken).toEqual([]);
    const duplicated = Object.entries(COMBO_DISTINCTIONS).filter(([, items]) => new Set(items.map((item) => item.comboId)).size !== items.length);
    expect(duplicated.map(([id]) => id)).toEqual([]);
  });

  it('uses every lesson image exactly once, and every example image exists', () => {
    const lessonFiles = readdirSync('public/lessons').filter((file) => file.endsWith('.jpg')).sort();
    const usedImages = COMBOS.flatMap((combo) => combo.examples ?? []).map((example) => example.image);
    expect([...usedImages].sort()).toEqual(lessonFiles);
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

  it('searches inside usage and examples, ranking title matches first', () => {
    const ids = searchConcepts(COURSE_MODULES, 'nwog').map((match) => match.concept.id);
    expect(ids[0]).toBe('opening-gap');
    expect(searchConcepts(COURSE_MODULES, 'CE').map((match) => match.concept.id)).toContain('opening-gap');
  });

  it('finds the module of a concept', () => {
    expect(findConceptModule(COURSE_MODULES, 'order-block')).toBe('smc');
    expect(findConceptModule(COURSE_MODULES, 'missing')).toBeNull();
  });
});
