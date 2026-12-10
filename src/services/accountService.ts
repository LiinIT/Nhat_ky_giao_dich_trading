import { supabase } from '../lib/supabase';
import { log } from '../lib/logger';
import type {
  AccountTransaction,
  AccountTransactionInput,
  TradingAccount,
  TradingAccountInput,
} from '../types/account';

export async function fetchAccounts(): Promise<TradingAccount[]> {
  log.d('[accountService] fetchAccounts');
  const { data, error } = await supabase.from('trading_accounts').select('*').order('created_at');
  if (error) throw error;
  return data as TradingAccount[];
}

export async function saveAccount(input: TradingAccountInput, id?: string): Promise<void> {
  log.d(`[accountService] saveAccount id=${id ?? 'new'}`);
  const query = id
    ? supabase.from('trading_accounts').update(input).eq('id', id)
    : supabase.from('trading_accounts').insert(input);
  const { error } = await query;
  if (error) throw error;
}

export async function deleteAccount(id: string): Promise<void> {
  log.d(`[accountService] deleteAccount id=${id}`);
  const { error } = await supabase.from('trading_accounts').delete().eq('id', id);
  if (error) throw error;
}

export async function fetchTransactions(): Promise<AccountTransaction[]> {
  log.d('[accountService] fetchTransactions');
  const { data, error } = await supabase
    .from('account_transactions')
    .select('*')
    .order('occurred_at', { ascending: false });
  if (error) throw error;
  return data as AccountTransaction[];
}

export async function createTransaction(input: AccountTransactionInput): Promise<void> {
  log.d(`[accountService] createTransaction type=${input.type} amount=${input.amount}`);
  const { error } = await supabase.from('account_transactions').insert(input);
  if (error) throw error;
}

export async function deleteTransaction(id: string): Promise<void> {
  const { error } = await supabase.from('account_transactions').delete().eq('id', id);
  if (error) throw error;
}

export async function deleteAccountTransactions(accountId: string): Promise<void> {
  log.i(`[accountService] deleteAccountTransactions accountId=${accountId}`);
  const { error } = await supabase.from('account_transactions').delete().eq('account_id', accountId);
  if (error) throw error;
}

export async function updateInitialBalance(id: string, initialBalance: number): Promise<void> {
  log.i(`[accountService] updateInitialBalance id=${id} amount=${initialBalance}`);
  const { error } = await supabase.from('trading_accounts').update({ initial_balance: initialBalance }).eq('id', id);
  if (error) throw error;
}

export async function createTransactions(inputs: AccountTransactionInput[]): Promise<void> {
  if (!inputs.length) return;
  log.i(`[accountService] createTransactions count=${inputs.length}`);
  const { error } = await supabase.from('account_transactions').insert(inputs);
  if (error) throw error;
}
