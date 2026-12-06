import { useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createTrade, createTrades, deleteTrade, deleteTrades, fetchTrades, updateTrade, upsertImportedTrades } from '../services/tradeService';
import { deleteScreenshot } from '../services/storageService';
import { useAccountFilter } from './accountFilter';
import { ALL_ACCOUNTS } from '../constants/options';
import { log } from '../lib/logger';
import type { Trade, TradeInput } from '../types/trade';

const TRADES_KEY = ['trades'];

export function useAllTrades() {
  return useQuery({ queryKey: TRADES_KEY, queryFn: fetchTrades });
}

export function useFilteredTrades() {
  const query = useAllTrades();
  const { selectedAccountId } = useAccountFilter();
  const trades = useMemo(() => {
    const all = query.data ?? [];
    if (selectedAccountId === ALL_ACCOUNTS) return all;
    return all.filter((trade) => trade.account_id === selectedAccountId);
  }, [query.data, selectedAccountId]);
  return { ...query, trades };
}

export function useSaveTrade() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id?: string; input: TradeInput }) =>
      id ? updateTrade(id, input) : createTrade(input),
    onSuccess: (trade) => {
      log.i(`[useSaveTrade] saved trade id=${trade.id}`);
      queryClient.invalidateQueries({ queryKey: TRADES_KEY });
    },
    onError: (error) => log.e('[useSaveTrade] failed', error),
  });
}

export function useDeleteTrade() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (trade: Trade) => {
      await deleteTrade(trade.id);
      if (trade.screenshot_path) {
        await deleteScreenshot(trade.screenshot_path).catch((error) =>
          log.w('[useDeleteTrade] screenshot cleanup failed', error),
        );
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: TRADES_KEY }),
    onError: (error) => log.e('[useDeleteTrade] failed', error),
  });
}

export function useImportTrades() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ inputs, skipDuplicates }: { inputs: TradeInput[]; skipDuplicates: boolean }) =>
      skipDuplicates ? upsertImportedTrades(inputs).then(() => inputs.length) : createTrades(inputs),
    onSuccess: (count) => {
      log.i(`[useImportTrades] imported ${count} trades`);
      queryClient.invalidateQueries({ queryKey: TRADES_KEY });
    },
    onError: (error) => log.e('[useImportTrades] failed', error),
  });
}

export function useDeleteTrades() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (trades: Trade[]) => {
      await deleteTrades(trades.map((trade) => trade.id));
      const screenshots = trades.flatMap((trade) => (trade.screenshot_path ? [trade.screenshot_path] : []));
      await Promise.all(
        screenshots.map((path) => deleteScreenshot(path).catch((error) => log.w('[useDeleteTrades] screenshot cleanup failed', error))),
      );
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: TRADES_KEY }),
    onError: (error) => log.e('[useDeleteTrades] failed', error),
  });
}
