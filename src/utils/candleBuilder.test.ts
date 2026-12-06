import { describe, expect, it } from 'vitest';
import { buildCandles, priceRange } from './candleBuilder';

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
});
