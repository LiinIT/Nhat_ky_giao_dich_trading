import { supabase } from '../lib/supabase';
import { log } from '../lib/logger';
import type { AnalysisRequest, MarketAnalysis } from '../types/analysis';

const ANALYSIS_HISTORY_LIMIT = 10;

export async function fetchMarketAnalyses(): Promise<MarketAnalysis[]> {
  log.d('[analysisService] fetchMarketAnalyses');
  const { data, error } = await supabase
    .from('market_analyses')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(ANALYSIS_HISTORY_LIMIT);
  if (error) throw error;
  return data as MarketAnalysis[];
}

export async function fetchLatestRequest(): Promise<AnalysisRequest | null> {
  const { data, error } = await supabase
    .from('analysis_requests')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data as AnalysisRequest | null;
}

export async function fetchIsAiOperator(userId: string): Promise<boolean> {
  const { data, error } = await supabase.from('ai_operators').select('user_id').eq('user_id', userId).maybeSingle();
  if (error) throw error;
  return data !== null;
}

export async function createAnalysisRequest(): Promise<void> {
  log.i('[analysisService] createAnalysisRequest');
  const { error } = await supabase.from('analysis_requests').insert({});
  if (error) throw error;
}
