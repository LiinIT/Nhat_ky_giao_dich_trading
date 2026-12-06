import { supabase } from '../lib/supabase';
import { log } from '../lib/logger';
import type { TradingReview, TradingReviewInput, TradingRule } from '../types/journal';

export async function fetchRules(): Promise<TradingRule[]> {
  log.d('[journalService] fetchRules');
  const { data, error } = await supabase.from('trading_rules').select('*').order('sort_order');
  if (error) throw error;
  return data as TradingRule[];
}

export async function createRule(content: string, sortOrder: number): Promise<void> {
  const { error } = await supabase.from('trading_rules').insert({ content, sort_order: sortOrder });
  if (error) throw error;
}

export async function deleteRule(id: string): Promise<void> {
  const { error } = await supabase.from('trading_rules').delete().eq('id', id);
  if (error) throw error;
}

export async function fetchReviews(): Promise<TradingReview[]> {
  log.d('[journalService] fetchReviews');
  const { data, error } = await supabase
    .from('trading_reviews')
    .select('*')
    .order('period_end', { ascending: false });
  if (error) throw error;
  return data as TradingReview[];
}

export async function createReview(input: TradingReviewInput): Promise<void> {
  log.d(`[journalService] createReview ${input.period_start}→${input.period_end}`);
  const { error } = await supabase.from('trading_reviews').insert(input);
  if (error) throw error;
}

export async function deleteReview(id: string): Promise<void> {
  const { error } = await supabase.from('trading_reviews').delete().eq('id', id);
  if (error) throw error;
}
