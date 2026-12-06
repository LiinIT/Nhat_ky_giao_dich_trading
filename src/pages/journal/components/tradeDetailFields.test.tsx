import { describe, expect, it } from 'vitest';
import { makeTrade } from '../../../test/tradeFactory';
import { buildTradeDetailFields } from './tradeDetailFields';

const labelsOf = (...args: Parameters<typeof buildTradeDetailFields>) => buildTradeDetailFields(...args).map((field) => field.label);

describe('buildTradeDetailFields', () => {
  it('hides fields without a value but keeps the R:R warning', () => {
    expect(labelsOf(makeTrade({ timeframe: null, rr_achieved: null }), undefined)).toEqual(['R:R đạt']);
  });

  it('shows filled values, checked flags and the entry factor list', () => {
    const trade = makeTrade({ entry: 2650, mae_r: 0.3, hit_2r: true, rules_total: 3, entry_factors: ['FVG', 'OB H4'] });
    const labels = labelsOf(trade, 'FTMO');
    expect(labels).toEqual(expect.arrayContaining(['Tài khoản', 'TF', 'Entry', 'MAE / MFE', '2R', 'Quy tắc tuân thủ', 'Yếu tố vào lệnh (2)']));
    expect(labels).not.toContain('3R');
    expect(labels).not.toContain('SL / TP');
  });

  it('formats a missing MAE or MFE without a stray R', () => {
    const field = buildTradeDetailFields(makeTrade({ mae_r: 0.5 }), undefined).find((item) => item.label === 'MAE / MFE');
    expect(field?.content).toBe('0,5R / —');
  });
});
