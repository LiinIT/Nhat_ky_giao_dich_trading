import type { AccountTransaction, TradingAccount } from '../types/account';
import type { Trade } from '../types/trade';
import { localDateKey } from './stats';

export interface CapitalBase {
  initial: number;
  deposits: number;
  withdrawals: number;
  netInvested: number;
}

function inScope(accountId: string | null, scope: string | null): boolean {
  return scope === null || accountId === scope;
}

export function capitalBase(accounts: TradingAccount[], transactions: AccountTransaction[], scope: string | null): CapitalBase {
  const scopedAccounts = accounts.filter((account) => inScope(account.id, scope));
  const ids = new Set(scopedAccounts.map((account) => account.id));
  const scopedTransactions = transactions.filter((transaction) => ids.has(transaction.account_id));
  const initial = scopedAccounts.reduce((sum, account) => sum + account.initial_balance, 0);
  const deposits = scopedTransactions.filter((t) => t.type === 'deposit').reduce((sum, t) => sum + t.amount, 0);
  const withdrawals = scopedTransactions.filter((t) => t.type === 'withdraw').reduce((sum, t) => sum + t.amount, 0);
  return { initial, deposits, withdrawals, netInvested: initial + deposits - withdrawals };
}

export interface BalancePoint {
  date: string;
  label: string;
  balance: number;
  invested: number;
  pnl: number;
  transfer: number;
}

const round = (value: number) => Math.round(value * 100) / 100;

export function balanceSeries(
  accounts: TradingAccount[],
  transactions: AccountTransaction[],
  trades: Trade[],
  scope: string | null,
): BalancePoint[] {
  const scopedAccounts = accounts.filter((account) => inScope(account.id, scope));
  const ids = new Set(scopedAccounts.map((account) => account.id));
  const days = new Map<string, { pnl: number; transfer: number }>();
  const bump = (date: string, field: 'pnl' | 'transfer', amount: number) => {
    const day = days.get(date) ?? { pnl: 0, transfer: 0 };
    day[field] += amount;
    days.set(date, day);
  };
  for (const transaction of transactions) {
    if (!ids.has(transaction.account_id)) continue;
    bump(transaction.occurred_at.slice(0, 10), 'transfer', transaction.type === 'deposit' ? transaction.amount : -transaction.amount);
  }
  for (const trade of trades) {
    if (trade.result === 'open' || trade.pnl === null) continue;
    if (scope !== null && trade.account_id !== scope) continue;
    if (scope === null && trade.account_id !== null && !ids.has(trade.account_id)) continue;
    bump(localDateKey(trade.closed_at ?? trade.traded_at), 'pnl', trade.pnl);
  }
  let invested = scopedAccounts.reduce((sum, account) => sum + account.initial_balance, 0);
  let pnl = 0;
  return [...days.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, day]) => {
      invested += day.transfer;
      pnl += day.pnl;
      const [, month, dayOfMonth] = date.split('-');
      return {
        date,
        label: `${dayOfMonth}/${month}`,
        balance: round(invested + pnl),
        invested: round(invested),
        pnl: round(pnl),
        transfer: round(day.transfer),
      };
    });
}

export function toPercent(value: number, base: number): number {
  return base > 0 ? round((value / base) * 100) : 0;
}
