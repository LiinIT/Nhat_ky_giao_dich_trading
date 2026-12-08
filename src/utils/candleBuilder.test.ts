import { describe, expect, it } from 'vitest';
import { buildCandles, priceRange, volumeAverage } from './candleBuilder';

describe('buildCandles', () => {
  it('chains opens from previous closes and adds default wicks', () => {
    const candles = buildCandles(50, [55, { c: 52, l: 40 }]);
    expect(candles[0]).toEqual({ open: 50, close: 55, high: 56.5, low: 48.5 });
    expect(candles[1]).toEqual({ open: 55, close: 52, high: 56.5, low: 40 });
  });

  it('can leave a fair value gap between candle 1 high and candle 3 low', () => {
    const [first, , third] = buildCandles(50, [51, 62, 64]);
    expect(third.low).toBeGreaterThan(first.high);
  });

  it('computes the price range including extra levels', () => {
    expect(priceRange(buildCandles(50, [55]), [70])).toEqual({ min: 48.5, max: 70 });
  });

  it('passes volume through and supports a custom wick', () => {
    const [candle] = buildCandles(100, [{ c: 102, v: 1.5 }], 0.5);
    expect(candle).toEqual({ open: 100, close: 102, high: 102.5, low: 99.5, volume: 1.5 });
  });

  it('averages volume over the available window', () => {
    expect(volumeAverage([2, 4, 6, 8], 2)).toEqual([2, 3, 5, 7]);
  });
});
