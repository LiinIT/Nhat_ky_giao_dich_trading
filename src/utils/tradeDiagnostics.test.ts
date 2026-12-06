import { describe, expect, it } from 'vitest';
import { makeTrade } from '../test/tradeFactory';
import { diagnoseTrades } from './tradeDiagnostics';

const day = (n: number, hour = 10) => new Date(2026, 10, n, hour).toISOString();

function series(count: number, overrides: (index: number) => Parameters<typeof makeTrade>[0]) {
  return Array.from({ length: count }, (_, index) => makeTrade({ traded_at: day(index + 1), ...overrides(index) }));
}

describe('diagnoseTrades', () => {
  it('returns nothing for too few trades', () => {
    expect(diagnoseTrades(series(3, () => ({})))).toEqual([]);
  });

  it('flags a losing psychology state with reason and fix', () => {
    const trades = [
      ...series(6, () => ({ psychology: 'FOMO', result: 'loss', rr_achieved: -1 })),
      ...series(6, (i) => ({ traded_at: day(i + 10), psychology: 'Bình tĩnh', result: 'win', rr_achieved: 2 })),
    ];
    const diagnostic = diagnoseTrades(trades).find((item) => item.id === 'psychology-state');
    expect(diagnostic).toMatchObject({ category: 'psychology', severity: 'high' });
    expect(diagnostic?.title).toContain('FOMO');
    expect(diagnostic?.reason.length).toBeGreaterThan(10);
    expect(diagnostic?.fix.length).toBeGreaterThan(10);
  });

  it('flags off-setup trades and counter-trend trades', () => {
    const trades = [
      ...series(6, () => ({ is_standard_setup: false, side: 'buy', trend_large: 'Giảm', result: 'loss', rr_achieved: -1 })),
      ...series(6, (i) => ({ traded_at: day(i + 10), is_standard_setup: true, side: 'buy', trend_large: 'Tăng', result: 'win', rr_achieved: 2 })),
    ];
    const ids = diagnoseTrades(trades).map((item) => item.id);
    expect(ids).toContain('off-setup');
    expect(ids).toContain('counter-trend');
  });

  it('detects revenge trades opened right after a loss', () => {
    const trades: ReturnType<typeof makeTrade>[] = [];
    for (let i = 0; i < 6; i += 1) {
      trades.push(makeTrade({ traded_at: new Date(2026, 10, i + 1, 9).toISOString(), closed_at: new Date(2026, 10, i + 1, 9, 30).toISOString(), result: 'loss', rr_achieved: -1 }));
      trades.push(makeTrade({ traded_at: new Date(2026, 10, i + 1, 9, 45).toISOString(), result: 'loss', rr_achieved: -1.5 }));
      trades.push(makeTrade({ traded_at: new Date(2026, 10, i + 1, 15).toISOString(), result: 'win', rr_achieved: 2 }));
    }
    expect(diagnoseTrades(trades).map((item) => item.id)).toContain('revenge');
  });

  it('reports missing stop losses and early profit taking', () => {
    const trades = series(10, (i) => ({
      stop_loss: i < 5 ? null : 1,
      result: 'win',
      rr_achieved: 0.5,
      exit_type: i < 7 ? 'early_profit' : 'tp',
    }));
    const ids = diagnoseTrades(trades).map((item) => item.id);
    expect(ids).toContain('no-stop');
    expect(ids).toContain('early-profit');
  });

  it('lists strengths last', () => {
    const trades = [
      ...series(6, () => ({ asset: 'XAUUSD', result: 'win', rr_achieved: 2 })),
      ...series(6, (i) => ({ traded_at: day(i + 10), asset: 'EURUSD', result: 'loss', rr_achieved: -1 })),
    ];
    const diagnostics = diagnoseTrades(trades);
    expect(diagnostics.at(-1)?.severity).toBe('positive');
    expect(diagnostics.some((item) => item.title.includes('XAUUSD') && item.category === 'strength')).toBe(true);
  });
});
