import { describe, expect, it } from 'vitest';
import { formatCompactMoney, formatSignedMoney } from './format';

describe('formatSignedMoney', () => {
  it('puts $ before the amount for USD and a code suffix for other currencies', () => {
    expect(formatSignedMoney(200)).toBe('+$200.00');
    expect(formatSignedMoney(-1234.5)).toBe('-$1,234.50');
    expect(formatSignedMoney(10, 'eur')).toBe('+10.00 EUR');
    expect(formatCompactMoney(1250)).toBe('+$1.3K');
    expect(formatSignedMoney(null)).toBe('—');
  });
});
