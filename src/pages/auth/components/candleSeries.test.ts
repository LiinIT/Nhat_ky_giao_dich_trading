import { describe, expect, it } from 'vitest';
import { generateCandles, movingAverage } from './candleSeries';

describe('candleSeries', () => {
  it('is deterministic and keeps prices in range', () => {
    const first = generateCandles(50, 7);
    expect(generateCandles(50, 7)).toEqual(first);
    for (const candle of first) {
      expect(candle.high).toBeGreaterThanOrEqual(Math.max(candle.open, candle.close));
      expect(candle.low).toBeLessThanOrEqual(Math.min(candle.open, candle.close));
    }
  });

  it('computes a moving average of closes', () => {
    const candles = [10, 20, 30].map((close) => ({ open: close, close, high: close, low: close }));
    expect(movingAverage(candles, 2)).toEqual([10, 15, 25]);
  });
});
