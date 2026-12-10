export interface TradingAccount {
  id: string;
  name: string;
  broker: string | null;
  market_type: string;
  currency: string;
  initial_balance: number;
  amount_per_r?: number | null;
  is_active: boolean;
  created_at: string;
}

export type TradingAccountInput = Omit<TradingAccount, 'id' | 'created_at'>;

export type TransactionType = 'deposit' | 'withdraw';

export interface AccountTransaction {
  id: string;
  account_id: string;
  type: TransactionType;
  amount: number;
  occurred_at: string;
  note: string | null;
  created_at: string;
}

export type AccountTransactionInput = Omit<AccountTransaction, 'id' | 'created_at'>;
