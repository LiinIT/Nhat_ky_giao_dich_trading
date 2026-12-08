import { describe, expect, it } from 'vitest';
import { randomIndex } from './randomPick';

describe('randomIndex', () => {
  it('stays in range', () => {
    expect(randomIndex(5, null, () => 0)).toBe(0);
    expect(randomIndex(5, null, () => 0.999)).toBe(4);
  });

  it('never returns the excluded index', () => {
    for (const value of [0, 0.2, 0.5, 0.8, 0.999]) expect(randomIndex(3, 1, () => value)).not.toBe(1);
    expect(randomIndex(3, 2, () => 0.999)).toBe(1);
  });

  it('handles tiny lists', () => {
    expect(randomIndex(1, 0)).toBe(0);
    expect(randomIndex(0)).toBe(0);
  });
});
