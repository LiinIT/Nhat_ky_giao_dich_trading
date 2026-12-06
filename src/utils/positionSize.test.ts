import { describe, expect, it } from 'vitest';
import { calculatePositionSize } from './positionSize';

describe('calculatePositionSize', () => {
  it('sizes a forex position', () => {
    const result = calculatePositionSize({ balance: 10_000, riskPercent: 1, entry: 1.1, stopLoss: 1.095, unitsPerLot: 100_000, quoteToAccountRate: 1 });
    expect(result?.riskAmount).toBe(100);
    expect(result?.units).toBeCloseTo(20_000);
    expect(result?.lots).toBeCloseTo(0.2);
  });

  it('returns null for zero stop distance', () => {
    expect(calculatePositionSize({ balance: 1000, riskPercent: 1, entry: 5, stopLoss: 5, unitsPerLot: 1, quoteToAccountRate: 1 })).toBeNull();
  });
});
