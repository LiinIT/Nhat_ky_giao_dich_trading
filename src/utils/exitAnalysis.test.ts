import { describe, expect, it } from 'vitest';
import { classifyExit, formatHolding, holdingMinutes, isStopAtEntry } from './exitAnalysis';

const buy = { side: 'buy' as const, entry: 100, stopLoss: 95, takeProfit: 115 };
const sell = { side: 'sell' as const, entry: 100, stopLoss: 105, takeProfit: 85 };

describe('classifyExit', () => {
  it('detects TP and SL for both sides, with slippage tolerance', () => {
    expect(classifyExit({ ...buy, exitPrice: 115 })).toBe('tp');
    expect(classifyExit({ ...buy, exitPrice: 114.7 })).toBe('tp');
    expect(classifyExit({ ...buy, exitPrice: 94.8 })).toBe('sl');
    expect(classifyExit({ ...sell, exitPrice: 85 })).toBe('tp');
    expect(classifyExit({ ...sell, exitPrice: 105.2 })).toBe('sl');
  });

  it('detects break-even, including stop moved to entry', () => {
    expect(classifyExit({ ...buy, stopLoss: 100, exitPrice: 100.01 })).toBe('breakeven');
    expect(classifyExit({ ...buy, exitPrice: 100.2 })).toBe('breakeven');
  });

  it('detects trailing stops locked in profit', () => {
    expect(classifyExit({ ...buy, stopLoss: 108, exitPrice: 108 })).toBe('trailing_stop');
    expect(classifyExit({ ...sell, stopLoss: 92, exitPrice: 92.1 })).toBe('trailing_stop');
  });

  it('detects early profit taking and early cuts', () => {
    expect(classifyExit({ ...buy, exitPrice: 108 })).toBe('early_profit');
    expect(classifyExit({ ...buy, exitPrice: 97 })).toBe('early_cut');
    expect(classifyExit({ ...sell, exitPrice: 103 })).toBe('early_cut');
  });

  it('works without SL/TP and returns null without prices', () => {
    expect(classifyExit({ side: 'buy', entry: 100, stopLoss: null, takeProfit: null, exitPrice: 101 })).toBe('early_profit');
    expect(classifyExit({ ...buy, exitPrice: null })).toBeNull();
  });
});

describe('isStopAtEntry', () => {
  it('recognises a stop moved to entry', () => {
    expect(isStopAtEntry({ ...buy, stopLoss: 100.02, exitPrice: null })).toBe(true);
    expect(isStopAtEntry({ ...buy, exitPrice: null })).toBe(false);
  });
});

describe('holding time', () => {
  it('computes and formats durations', () => {
    expect(holdingMinutes('2026-12-01T10:00:00Z', '2026-12-01T12:30:00Z')).toBe(150);
    expect(holdingMinutes('2026-12-01T10:00:00Z', null)).toBeNull();
    expect(formatHolding(45)).toBe('45 phút');
    expect(formatHolding(150)).toBe('2h30');
    expect(formatHolding(60 * 27)).toBe('1 ngày 3h');
  });
});
