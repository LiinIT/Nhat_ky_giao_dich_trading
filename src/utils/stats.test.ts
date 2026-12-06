import { describe, expect, it } from 'vitest';
import { makeTrade } from '../test/tradeFactory';
import { breakdownBy, buildDailyEquityCurve, buildEquityCurve, complianceKey, dailyResults, dayDisplay, computeStats, excursionSummary, rDistribution, tradesInMonth } from './stats';

const at = (day: number) => `2026-03-${String(day).padStart(2, '0')}T10:00:00.000Z`;

describe('computeStats', () => {
  const trades = [
    makeTrade({ traded_at: at(1), result: 'win', rr_achieved: 2 }),
    makeTrade({ traded_at: at(2), result: 'loss', rr_achieved: -1 }),
    makeTrade({ traded_at: at(3), result: 'loss', rr_achieved: -1 }),
    makeTrade({ traded_at: at(4), result: 'breakeven', rr_achieved: 0 }),
    makeTrade({ traded_at: at(5), result: 'win', rr_achieved: 3 }),
    makeTrade({ traded_at: at(6), result: 'open', rr_achieved: null }),
  ];
  const stats = computeStats(trades);

  it('counts trades and excludes open ones from closed stats', () => {
    expect(stats.totalTrades).toBe(6);
    expect(stats.closedTrades).toBe(5);
    expect(stats.breakevens).toBe(1);
  });

  it('computes win rate over decisive trades only', () => {
    expect(stats.winRate).toBe(50);
  });

  it('computes R totals, expectancy and profit factor', () => {
    expect(stats.totalR).toBe(3);
    expect(stats.averageR).toBe(0.6);
    expect(stats.profitFactor).toBe(2.5);
  });

  it('computes drawdown from equity peak', () => {
    expect(stats.maxDrawdownR).toBe(-2);
    expect(stats.currentDrawdownR).toBe(0);
    expect(stats.longestLossStreak).toBe(2);
  });

  it('returns null profit factor when there is no loss', () => {
    expect(computeStats([makeTrade({ rr_achieved: 2 })]).profitFactor).toBeNull();
  });

  it('handles empty input', () => {
    expect(computeStats([])).toMatchObject({ totalTrades: 0, winRate: 0, totalR: 0, maxDrawdownR: 0 });
  });
});

describe('buildEquityCurve', () => {
  it('sorts by time regardless of input order', () => {
    const curve = buildEquityCurve([
      makeTrade({ traded_at: at(2), rr_achieved: -1, result: 'loss' }),
      makeTrade({ traded_at: at(1), rr_achieved: 2 }),
    ]);
    expect(curve.map((point) => point.cumulativeR)).toEqual([2, 1]);
    expect(curve[1].drawdownR).toBe(-1);
  });
});

describe('breakdownBy', () => {
  it('counts a trade in every group it belongs to', () => {
    const rows = breakdownBy(
      [makeTrade({ entry_factors: ['FVG', 'OB'], rr_achieved: 2 }), makeTrade({ entry_factors: ['FVG'], rr_achieved: -1, result: 'loss' })],
      (trade) => trade.entry_factors,
    );
    expect(rows.find((row) => row.key === 'FVG')).toMatchObject({ trades: 2, totalR: 1 });
    expect(rows.find((row) => row.key === 'OB')).toMatchObject({ trades: 1, totalR: 2 });
  });
});

describe('rDistribution', () => {
  it('clamps outliers into edge buckets', () => {
    const buckets = rDistribution([makeTrade({ rr_achieved: -5, result: 'loss' }), makeTrade({ rr_achieved: 10 })]);
    expect(buckets[0].count).toBe(1);
    expect(buckets.at(-1)?.count).toBe(1);
  });
});

describe('excursionSummary', () => {
  it('averages MAE/MFE only over trades that have the data', () => {
    const summary = excursionSummary([
      makeTrade({ result: 'win', rr_achieved: 2, mae_r: 0.4, mfe_r: 3 }),
      makeTrade({ result: 'win', rr_achieved: 2, mae_r: 0.6, mfe_r: 2 }),
      makeTrade({ result: 'loss', rr_achieved: -1, mfe_r: 0.8 }),
      makeTrade({ result: 'win', rr_achieved: 5 }),
    ]);
    expect(summary).toMatchObject({ sampleSize: 3, avgMaeWinners: 0.5, avgMfeWinners: 2.5, avgRWinners: 2, avgMfeLosers: 0.8 });
  });
});

describe('complianceKey', () => {
  it('classifies checklist compliance', () => {
    expect(complianceKey(makeTrade({ rules_total: 0 }))).toBe('(Không có checklist)');
    expect(complianceKey(makeTrade({ rules_total: 2, rules_followed: ['a', 'b'] }))).toBe('Tuân thủ 100%');
    expect(complianceKey(makeTrade({ rules_total: 3, rules_followed: ['a'] }))).toBe('Có vi phạm quy tắc');
  });
});

describe('tradesInMonth', () => {
  it('filters by local calendar month', () => {
    const trades = [
      makeTrade({ traded_at: new Date(2026, 11, 1, 0, 30).toISOString() }),
      makeTrade({ traded_at: new Date(2026, 10, 30, 23, 30).toISOString() }),
    ];
    expect(tradesInMonth(trades, 2026, 11)).toHaveLength(1);
    expect(tradesInMonth(trades, 2026, 10)).toHaveLength(1);
  });
});

describe('buildDailyEquityCurve', () => {
  it('aggregates R per local day and tracks drawdown', () => {
    const at = (day: number, hour: number) => new Date(2026, 11, day, hour).toISOString();
    const points = buildDailyEquityCurve([
      makeTrade({ traded_at: at(1, 9), rr_achieved: 2 }),
      makeTrade({ traded_at: at(1, 15), rr_achieved: -1, result: 'loss' }),
      makeTrade({ traded_at: at(2, 10), rr_achieved: -2, result: 'loss' }),
    ]);
    expect(points.map((point) => [point.label, point.dailyR, point.cumulativeR, point.drawdownR, point.trades])).toEqual([
      ['01/12', 1, 1, 0, 2],
      ['02/12', -2, -1, -2, 1],
    ]);
  });
});

describe('dailyResults', () => {
  it('sums R and money per day and counts trades without R', () => {
    const at = (hour: number) => new Date(2026, 11, 3, hour).toISOString();
    const [day] = [...dailyResults([
      makeTrade({ traded_at: at(9), rr_achieved: 2, pnl: 200 }),
      makeTrade({ traded_at: at(11), rr_achieved: null, pnl: -50, result: 'loss', needs_review: true }),
    ]).values()];
    expect(day).toMatchObject({ totalR: 2, pnl: 150, trades: 2, missingR: 1 });
  });
});

describe('dayDisplay', () => {
  const day = (overrides: Partial<{ totalR: number; pnl: number; trades: number; missingR: number }>) => ({
    date: '2026-12-03', totalR: 0, pnl: 0, trades: 1, missingR: 0, ...overrides,
  });

  it('follows R when R and PnL agree', () => {
    expect(dayDisplay(day({ totalR: 2, pnl: 200 }))).toMatchObject({ tone: 'profit', isRDetermined: true });
  });

  it('marks R undetermined and follows PnL when they disagree', () => {
    expect(dayDisplay(day({ totalR: -1, pnl: 150, trades: 2, missingR: 1 }))).toMatchObject({ tone: 'profit', isRDetermined: false });
    expect(dayDisplay(day({ totalR: 1, pnl: -80 }))).toMatchObject({ tone: 'loss', isRDetermined: false });
  });

  it('follows PnL when no trade has R', () => {
    expect(dayDisplay(day({ pnl: -50, missingR: 1 }))).toMatchObject({ tone: 'loss', isRDetermined: false });
  });

  it('flags partial R when some trades lack R but signs agree', () => {
    expect(dayDisplay(day({ totalR: 2, pnl: 300, trades: 3, missingR: 1 }))).toMatchObject({ tone: 'profit', isRPartial: true });
  });
});

describe('money metrics', () => {
  it('computes PnL totals, profit factor and drawdown alongside R', () => {
    const at = (day: number) => new Date(2026, 11, day, 10).toISOString();
    const trades = [
      makeTrade({ traded_at: at(1), rr_achieved: 2, pnl: 300 }),
      makeTrade({ traded_at: at(2), rr_achieved: -1, pnl: -150, result: 'loss' }),
      makeTrade({ traded_at: at(3), rr_achieved: -1, pnl: -100, result: 'loss' }),
    ];
    const stats = computeStats(trades);
    expect(stats).toMatchObject({ totalPnl: 50, profitFactorPnl: 1.2, maxDrawdownPnl: -250, currentDrawdownPnl: -250 });
    expect(stats.averagePnl).toBeCloseTo(16.67, 2);
    expect(buildDailyEquityCurve(trades).map((point) => point.cumulativePnl)).toEqual([300, 150, 50]);
    expect(breakdownBy(trades, (trade) => [trade.asset])[0]).toMatchObject({ totalPnl: 50 });
  });
});
