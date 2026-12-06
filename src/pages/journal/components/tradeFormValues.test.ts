import { describe, expect, it } from 'vitest';
import { computeRiskReward, isValidDecimal, toDuplicateFormValues } from './tradeFormValues';
import { makeTrade } from '../../../test/tradeFactory';

describe('computeRiskReward', () => {
  it('works for both long and short', () => {
    expect(computeRiskReward('100', '95', '115')).toBe(3);
    expect(computeRiskReward('100', '105', '90')).toBe(2);
  });

  it('accepts comma decimals and rejects incomplete input', () => {
    expect(computeRiskReward('1,1', '1,09', '1,13')).toBe(3);
    expect(computeRiskReward('100', '', '110')).toBeNull();
    expect(computeRiskReward('100', '100', '110')).toBeNull();
  });
});

describe('isValidDecimal', () => {
  it('allows empty and numeric text only', () => {
    expect(isValidDecimal('')).toBe(true);
    expect(isValidDecimal('-1.5')).toBe(true);
    expect(isValidDecimal('abc')).toBe(false);
  });
});

describe('toDuplicateFormValues', () => {
  it('keeps the setup but resets prices, outcome and notes', () => {
    const values = toDuplicateFormValues(
      makeTrade({ asset: 'BTCUSDT', psychology: 'FOMO', entry: 100, rr_achieved: 2, result: 'win', note: 'x', rules_followed: ['a'] }),
    );
    expect(values).toMatchObject({ asset: 'BTCUSDT', psychology: 'FOMO', entry: '', rr_achieved: '', result: 'open', note: '', rules_followed: [] });
  });
});
