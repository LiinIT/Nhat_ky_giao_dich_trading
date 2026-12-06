import { describe, expect, it } from 'vitest';
import { makeTrade } from '../test/tradeFactory';
import { currentLossStreak, evaluateRisk } from './riskLimits';

const now = new Date('2026-05-10T15:00:00');
const today = (hour: number) => new Date(`2026-05-10T${String(hour).padStart(2, '0')}:00:00`).toISOString();

describe('evaluateRisk', () => {
  const trades = [
    makeTrade({ traded_at: new Date('2026-05-09T10:00:00').toISOString(), result: 'win', rr_achieved: 2 }),
    makeTrade({ traded_at: today(9), result: 'loss', rr_achieved: -1 }),
    makeTrade({ traded_at: today(10), result: 'loss', rr_achieved: -1 }),
    makeTrade({ traded_at: today(11), result: 'loss', rr_achieved: -1 }),
  ];

  it('reports no violation when limits are empty', () => {
    expect(evaluateRisk(trades, {}, now).violations).toEqual([]);
  });

  it('only counts today for daily stats', () => {
    const status = evaluateRisk(trades, {}, now);
    expect(status.todayR).toBe(-3);
    expect(status.todayTrades).toBe(3);
  });

  it('flags every breached limit', () => {
    const status = evaluateRisk(trades, { dailyLossLimitR: 3, maxTradesPerDay: 3, maxConsecutiveLosses: 3 }, now);
    expect(status.violations).toHaveLength(3);
  });

  it('does not flag limits that are not reached', () => {
    expect(evaluateRisk(trades, { dailyLossLimitR: 4, maxTradesPerDay: 5, maxConsecutiveLosses: 4 }, now).violations).toEqual([]);
  });
});

describe('currentLossStreak', () => {
  it('ignores open trades and stops at the last non-loss', () => {
    expect(
      currentLossStreak([
        makeTrade({ traded_at: today(8), result: 'loss', rr_achieved: -1 }),
        makeTrade({ traded_at: today(9), result: 'win', rr_achieved: 1 }),
        makeTrade({ traded_at: today(10), result: 'loss', rr_achieved: -1 }),
        makeTrade({ traded_at: today(11), result: 'open', rr_achieved: null }),
      ]),
    ).toBe(1);
  });
});
