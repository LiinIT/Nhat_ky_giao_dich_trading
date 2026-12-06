import { describe, expect, it } from 'vitest';
import type { AccountTransaction, TradingAccount } from '../types/account';
import { makeTrade } from '../test/tradeFactory';
import { balanceSeries, capitalBase, toPercent } from './capital';

const account = (id: string, initial: number): TradingAccount => ({
  id, name: id, broker: null, market_type: 'forex', currency: 'USD', initial_balance: initial, is_active: true, created_at: '2026-11-01T00:00:00Z',
});
const transfer = (accountId: string, type: 'deposit' | 'withdraw', amount: number, date: string): AccountTransaction => ({
  id: `${accountId}-${date}-${type}`, account_id: accountId, type, amount, occurred_at: date, note: null, created_at: date,
});

describe('capital', () => {
  const accounts = [account('a', 10_000), account('b', 5_000)];
  const transactions = [transfer('a', 'deposit', 2_000, '2026-12-02'), transfer('a', 'withdraw', 500, '2026-12-04'), transfer('b', 'deposit', 100, '2026-12-03')];

  it('computes net invested capital per scope', () => {
    expect(capitalBase(accounts, transactions, 'a')).toEqual({ initial: 10_000, deposits: 2_000, withdrawals: 500, netInvested: 11_500 });
    expect(capitalBase(accounts, transactions, null).netInvested).toBe(16_600);
  });

  it('builds a daily balance series from transfers and closed trade PnL', () => {
    const trades = [
      makeTrade({ account_id: 'a', traded_at: new Date(2026, 11, 1, 10).toISOString(), pnl: 300 }),
      makeTrade({ account_id: 'a', traded_at: new Date(2026, 11, 3, 10).toISOString(), pnl: -100, result: 'loss' }),
      makeTrade({ account_id: 'b', traded_at: new Date(2026, 11, 3, 10).toISOString(), pnl: 999 }),
    ];
    const series = balanceSeries(accounts, transactions, trades, 'a');
    expect(series.map((point) => [point.date, point.balance, point.transfer])).toEqual([
      ['2026-12-01', 10_300, 0],
      ['2026-12-02', 12_300, 2_000],
      ['2026-12-03', 12_200, 0],
      ['2026-12-04', 11_700, -500],
    ]);
  });

  it('converts to percent of a base', () => {
    expect(toPercent(250, 10_000)).toBe(2.5);
    expect(toPercent(250, 0)).toBe(0);
  });
});
