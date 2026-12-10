import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createTransaction,
  createTransactions,
  updateInitialBalance,
  deleteAccount,
  deleteAccountTransactions,
  deleteTransaction,
  fetchAccounts,
  fetchTransactions,
  saveAccount,
} from '../services/accountService';
import { deleteAccountTrades } from '../services/tradeService';
import { deleteScreenshots } from '../services/storageService';
import { log } from '../lib/logger';
import { syncTradesRSafely, TRADES_KEY } from './useTrades';
import type { AccountTransactionInput, TradingAccountInput } from '../types/account';
import type { AccountFundingPlan } from '../utils/mt5Report';
import { fundingChanges } from '../utils/accountFunding';
import { i18n } from '../i18n';

const ACCOUNTS_KEY = ['accounts'];
const TRANSACTIONS_KEY = ['account-transactions'];

export function useAccounts() {
  return useQuery({ queryKey: ACCOUNTS_KEY, queryFn: fetchAccounts });
}

export function useTransactions() {
  return useQuery({ queryKey: TRANSACTIONS_KEY, queryFn: fetchTransactions });
}

export function useSaveAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, input }: { id?: string; input: TradingAccountInput }) => {
      await saveAccount(input, id);
      await syncTradesRSafely();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ACCOUNTS_KEY });
      queryClient.invalidateQueries({ queryKey: TRADES_KEY });
    },
    onError: (error) => log.e('[useSaveAccount] failed', error),
  });
}

export function useDeleteAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteAccount,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ACCOUNTS_KEY });
      queryClient.invalidateQueries({ queryKey: TRANSACTIONS_KEY });
      queryClient.invalidateQueries({ queryKey: ['trades'] });
    },
    onError: (error) => log.e('[useDeleteAccount] failed', error),
  });
}

export function useResetAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (accountId: string) => {
      const screenshotPaths = await deleteAccountTrades(accountId);
      await deleteScreenshots(screenshotPaths).catch((error) => log.w('[useResetAccount] screenshot cleanup failed', error));
      await deleteAccountTransactions(accountId);
      await updateInitialBalance(accountId, 0);
      log.i(`[useResetAccount] reset accountId=${accountId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ACCOUNTS_KEY });
      queryClient.invalidateQueries({ queryKey: TRANSACTIONS_KEY });
      queryClient.invalidateQueries({ queryKey: TRADES_KEY });
    },
    onError: (error) => log.e('[useResetAccount] failed', error),
  });
}

export function useCreateTransaction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: AccountTransactionInput) => createTransaction(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: TRANSACTIONS_KEY }),
    onError: (error) => log.e('[useCreateTransaction] failed', error),
  });
}

export function useDeleteTransaction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteTransaction,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: TRANSACTIONS_KEY }),
    onError: (error) => log.e('[useDeleteTransaction] failed', error),
  });
}

export function useApplyAccountFunding() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ accountId, plan, overwriteInitial }: { accountId: string; plan: AccountFundingPlan; overwriteInitial: boolean }) => {
      const [accounts, transactions] = await Promise.all([fetchAccounts(), fetchTransactions()]);
      const account = accounts.find((item) => item.id === accountId);
      if (!account) throw new Error(i18n.t('errors.accountNotFound'));
      const changes = fundingChanges(account, transactions, plan, overwriteInitial);
      if (changes.initialBalance !== null) await updateInitialBalance(accountId, changes.initialBalance);
      await createTransactions(changes.newTransfers);
      return changes;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ACCOUNTS_KEY });
      queryClient.invalidateQueries({ queryKey: TRANSACTIONS_KEY });
    },
    onError: (error) => log.e('[useApplyAccountFunding] failed', error),
  });
}
