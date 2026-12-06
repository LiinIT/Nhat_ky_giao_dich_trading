import type { AccountTransaction, TradingAccount } from '../../../types/account';
import type { Trade } from '../../../types/trade';

export interface AccountSummary {
  deposits: number;
  withdrawals: number;
  realizedPnl: number;
  balance: number;
  returnPercent: number | null;
}

export function summarizeAccount(account: TradingAccount, transactions: AccountTransaction[], trades: Trade[]): AccountSummary {
  const own = transactions.filter((tx) => tx.account_id === account.id);
  const deposits = own.filter((tx) => tx.type === 'deposit').reduce((sum, tx) => sum + tx.amount, 0);
  const withdrawals = own.filter((tx) => tx.type === 'withdraw').reduce((sum, tx) => sum + tx.amount, 0);
  const realizedPnl = trades
    .filter((trade) => trade.account_id === account.id && trade.result !== 'open')
    .reduce((sum, trade) => sum + (trade.pnl ?? 0), 0);
  const invested = account.initial_balance + deposits;
  return {
    deposits,
    withdrawals,
    realizedPnl,
    balance: invested - withdrawals + realizedPnl,
    returnPercent: invested > 0 ? (realizedPnl / invested) * 100 : null,
  };
}
