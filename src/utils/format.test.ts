import { describe, expect, it } from 'vitest';
import { formatSignedMoney } from './format';

describe('formatSignedMoney', () => {
  it('uses $ for USD and a code suffix for other currencies', () => {
    expect(formatSignedMoney(120.5)).toMatch(/^\+\$120[.,]50$/);
    expect(formatSignedMoney(-45)).toMatch(/^-\$45[.,]00$/);
    expect(formatSignedMoney(10, 'eur')).toMatch(/^\+10[.,]00 EUR$/);
    expect(formatSignedMoney(null)).toBe('—');
  });
});
