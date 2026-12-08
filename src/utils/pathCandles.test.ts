import { describe, expect, it } from 'vitest';
import { buildPath, leg } from './pathCandles';

describe('buildPath', () => {
  const chart = buildPath({ start: 100, legs: [leg(105, 5, { name: 'top', high: 106 }), leg(98, 7, { name: 'sweep', low: 97 }), leg(101, 1, { name: 'gap', open: 102 })] });

  it('creates one candle per bar and records the last index of named legs', () => {
    expect(chart.candles).toHaveLength(13);
    expect(chart.at).toEqual({ top: 4, sweep: 11, gap: 12 });
  });

  it('ends every leg exactly at its target with forced wicks', () => {
    expect(chart.candles[4]).toMatchObject({ close: 105, high: 106 });
    expect(chart.candles[11]).toMatchObject({ close: 98, low: 97 });
    expect(chart.candles[12]).toMatchObject({ open: 102, close: 101 });
  });

  it('keeps swing extremes at leg ends and draws valid candles', () => {
    const firstLeg = chart.candles.slice(0, 5);
    expect(Math.max(...firstLeg.map((candle) => candle.high))).toBe(106);
    const valid = chart.candles.every((candle) => candle.high >= Math.max(candle.open, candle.close) && candle.low <= Math.min(candle.open, candle.close));
    expect(valid).toBe(true);
  });

  it('is deterministic for the same seed', () => {
    const again = buildPath({ start: 100, legs: [leg(105, 5, { name: 'top', high: 106 }), leg(98, 7, { name: 'sweep', low: 97 }), leg(101, 1, { name: 'gap', open: 102 })] });
    expect(again.candles).toEqual(chart.candles);
  });

  it('looks up named legs and rejects unknown names', () => {
    expect(chart.index('sweep')).toBe(11);
    expect(() => chart.index('missing')).toThrow('missing');
  });

  it('adds volume without changing candle shapes, honouring endVolume', () => {
    const legs = [leg(105, 5, { name: 'top', high: 106 }), leg(98, 7, { name: 'sweep', low: 97 }), leg(101, 1, { name: 'gap', open: 102 })];
    const withVolume = buildPath({ start: 100, legs: legs.map((item, index) => (index === 1 ? { ...item, volume: 0.5, endVolume: 3 } : item)) });
    expect(withVolume.candles.map(({ volume: _volume, ...candle }) => candle)).toEqual(chart.candles);
    expect(withVolume.candles[withVolume.index('sweep')].volume).toBe(3);
    expect(withVolume.candles.every((candle) => candle.volume !== undefined && candle.volume > 0)).toBe(true);
    expect(chart.candles.some((candle) => candle.volume !== undefined)).toBe(false);
  });
});
