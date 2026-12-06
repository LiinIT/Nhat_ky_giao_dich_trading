import { describe, expect, it } from 'vitest';
import { makeTrade } from '../test/tradeFactory';
import { disciplineLevel, disciplineScore } from './discipline';

const at = (day: number, hour = 10) => new Date(2026, 11, day, hour).toISOString();

describe('disciplineScore', () => {
  it('returns null without closed trades', () => {
    expect(disciplineScore([])).toBeNull();
  });

  it('scores 100 for perfectly disciplined trades', () => {
    const trades = Array.from({ length: 5 }, (_, i) => makeTrade({ traded_at: at(i + 1), is_standard_setup: true, stop_loss: 1, rules_total: 3, rules_followed: ['a', 'b', 'c'] }));
    expect(disciplineScore(trades)?.score).toBe(100);
  });

  it('penalises missing stops, off-setup trades and oversized losses', () => {
    const trades = [
      makeTrade({ traded_at: at(1), is_standard_setup: false, stop_loss: null, result: 'loss', rr_achieved: -2 }),
      makeTrade({ traded_at: at(2), is_standard_setup: true, stop_loss: 1 }),
    ];
    const result = disciplineScore(trades);
    expect(result?.score).toBeLessThan(70);
    expect(result?.components.find((c) => c.key === 'loss-size')?.value).toBe(0);
  });

  it('only uses the most recent 20 closed trades', () => {
    const trades = Array.from({ length: 30 }, (_, i) => makeTrade({ traded_at: at(1, i % 24), stop_loss: 1, is_standard_setup: true }));
    expect(disciplineScore(trades)?.sample).toBe(20);
  });

  it('labels the level', () => {
    expect(disciplineLevel(85).tone).toBe('profit');
    expect(disciplineLevel(65).tone).toBe('warn');
    expect(disciplineLevel(40).tone).toBe('loss');
  });
});
