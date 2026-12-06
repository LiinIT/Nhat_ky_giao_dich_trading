import { describe, expect, it } from 'vitest';
import { makeTrade } from '../test/tradeFactory';
import { findDuplicateGroups, isSameTrade, splitNewTrades } from './tradeDedupe';

const base = { account_id: 'acc', asset: 'XAUUSD', side: 'buy' as const, traded_at: '2026-12-01T10:15:00.000Z', entry: 2650.5, external_ticket: null };

describe('isSameTrade', () => {
  it('matches within the time tolerance and same entry', () => {
    expect(isSameTrade(base, { ...base, traded_at: '2026-12-01T10:16:30.000Z', asset: 'xauusd' })).toBe(true);
  });

  it('does not match across accounts, sides, prices or far times', () => {
    expect(isSameTrade(base, { ...base, account_id: 'other' })).toBe(false);
    expect(isSameTrade(base, { ...base, side: 'sell' })).toBe(false);
    expect(isSameTrade(base, { ...base, entry: 2651 })).toBe(false);
    expect(isSameTrade(base, { ...base, traded_at: '2026-12-01T10:20:00.000Z' })).toBe(false);
  });

  it('trusts tickets when both sides have one', () => {
    expect(isSameTrade({ ...base, external_ticket: '1' }, { ...base, external_ticket: '2' })).toBe(false);
    expect(isSameTrade({ ...base, external_ticket: '1' }, { ...base, external_ticket: '1', entry: 1 })).toBe(true);
  });

  it('matches a manual trade (no ticket) with an imported one', () => {
    expect(isSameTrade(base, { ...base, external_ticket: '5012345' })).toBe(true);
  });
});

describe('splitNewTrades', () => {
  it('drops rows already stored and repeated rows in the same file', () => {
    const incoming = [
      makeTrade({ ...base }),
      makeTrade({ ...base, traded_at: '2026-12-02T10:15:00.000Z' }),
      makeTrade({ ...base, traded_at: '2026-12-02T10:15:30.000Z' }),
      makeTrade({ ...base, traded_at: '2026-12-03T10:15:00.000Z' }),
    ];
    const split = splitNewTrades(incoming, [makeTrade({ ...base })]);
    expect(split.fresh.map((trade) => trade.traded_at)).toEqual(['2026-12-02T10:15:00.000Z', '2026-12-03T10:15:00.000Z']);
    expect(split.duplicateOfExisting).toBe(1);
    expect(split.duplicateInFile).toBe(1);
  });
});

describe('findDuplicateGroups', () => {
  it('keeps the most complete copy and removes the rest', () => {
    const imported = makeTrade({ ...base, id: 'imported', needs_review: true, created_at: '2026-12-01T00:00:00Z' });
    const annotated = makeTrade({ ...base, id: 'annotated', psychology: 'Bình tĩnh', note: 'ok', created_at: '2026-12-02T00:00:00Z' });
    const other = makeTrade({ ...base, id: 'other', traded_at: '2026-12-05T10:00:00.000Z' });
    const groups = findDuplicateGroups([imported, annotated, other]);
    expect(groups).toHaveLength(1);
    expect(groups[0].keep.id).toBe('annotated');
    expect(groups[0].remove.map((trade) => trade.id)).toEqual(['imported']);
  });

  it('prefers the oldest copy when equally complete', () => {
    const first = makeTrade({ ...base, id: 'first', created_at: '2026-12-01T00:00:00Z' });
    const second = makeTrade({ ...base, id: 'second', created_at: '2026-12-02T00:00:00Z' });
    expect(findDuplicateGroups([second, first])[0].keep.id).toBe('first');
  });
});
