import { describe, expect, it } from 'vitest';
import { COMBOS, GLOSSARY } from '../constants/course';
import { buildTermMatchers, findLabelTerms } from './chartTerms';

const matchers = buildTermMatchers(GLOSSARY);
const termsOf = (label: string) => findLabelTerms(label, matchers).map((term) => term.term);

describe('findLabelTerms', () => {
  it('finds abbreviations inside chart labels', () => {
    expect(termsOf('2. CHoCH')).toEqual(['CHoCH']);
    expect(termsOf('OB H4 (Discount)')).toEqual(['OB']);
    expect(termsOf('CRT Low (TP2)')).toEqual(['CRT', 'TP']);
  });

  it('lists several terms in label order', () => {
    expect(termsOf('FVG giảm → IFVG')).toEqual(['FVG', 'IFVG']);
    expect(termsOf('1. Quét PDH')).toEqual(['Sweep', 'PDH / PDL']);
  });

  it('matches Vietnamese aliases but not words that only contain them', () => {
    expect(termsOf('Retest → Entry')).toEqual(['Retest', 'Entry']);
    expect(termsOf('3. Vào')).toEqual(['Entry']);
    expect(termsOf('Giá vào vùng → xuống M15')).toEqual([]);
    expect(termsOf('BSL')).toEqual(['BSL']);
    expect(termsOf('IFVG')).toEqual(['IFVG']);
  });

  it('returns nothing for empty or unrelated labels', () => {
    expect(termsOf('')).toEqual([]);
    expect(termsOf('11:00')).toEqual([]);
  });

  it('explains most labels on the combo charts', () => {
    const labels = [...new Set(COMBOS.flatMap((combo) => combo.slides.flatMap((slide) => slide.annotations.map((annotation) => annotation.label))).filter(Boolean))];
    const explained = labels.filter((label) => findLabelTerms(label, matchers).length > 0);
    expect(explained.length / labels.length).toBeGreaterThan(0.85);
  });
});
