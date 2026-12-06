import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createTransaction,
  deleteAccount,
  deleteTransaction,
  fetchAccounts,
  fetchTransactions,
  saveAccount,
} from '../services/accountService';
import { log } from '../lib/logger';
import type { AccountTransactionInput, TradingAccountInput } from '../types/account';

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
    mutationFn: ({ id, input }: { id?: string; input: TradingAccountInput }) => saveAccount(input, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ACCOUNTS_KEY }),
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
