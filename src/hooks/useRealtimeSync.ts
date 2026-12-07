import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { log } from '../lib/logger';

const TABLE_QUERY_KEYS: Record<string, string[]> = {
  trades: ['trades'],
  trading_accounts: ['accounts'],
  account_transactions: ['account-transactions'],
  trading_rules: ['trading-rules'],
  trading_reviews: ['trading-reviews'],
  profiles: ['profile'],
  analysis_requests: ['analysis-request'],
  market_analyses: ['market-analyses'],
  news_items: ['news'],
  news_refresh_requests: ['news-refresh-request'],
  friendships: ['friendships'],
  course_progress: ['course-progress'],
};

export function useRealtimeSync(userId: string) {
  const queryClient = useQueryClient();

  useEffect(() => {
    const channel = supabase.channel(`sync-${userId}`);
    for (const [table, queryKey] of Object.entries(TABLE_QUERY_KEYS)) {
      channel.on('postgres_changes', { event: '*', schema: 'public', table }, () => {
        log.d(`[realtime] ${table} changed`);
        queryClient.invalidateQueries({ queryKey });
      });
    }
    channel.subscribe((status) => log.d(`[realtime] status=${status}`));
    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, queryClient]);
}
