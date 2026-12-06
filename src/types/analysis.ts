import type { Bias } from './news';

export type MarketSentiment = 'risk_on' | 'risk_off' | 'mixed';
export type AnalysisRequestStatus = 'pending' | 'running' | 'done' | 'failed';

export interface AnalysisAsset {
  symbol: string;
  bias: Bias;
  reason: string;
  key_levels: string;
}

export interface MarketAnalysis {
  id: string;
  trigger: 'manual' | 'schedule';
  headline: string;
  overview: string;
  sentiment: MarketSentiment;
  assets: AnalysisAsset[];
  risks: string[];
  upcoming: string[];
  news_reviewed: number;
  created_at: string;
}

export interface AnalysisRequest {
  id: string;
  user_id: string;
  status: AnalysisRequestStatus;
  analysis_id: string | null;
  error: string | null;
  created_at: string;
  updated_at: string;
}
