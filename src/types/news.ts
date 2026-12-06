export type NewsKind = 'article' | 'event' | 'market';
export type Bias = 'bullish' | 'bearish' | 'neutral';

export interface MarketOutcome {
  label: string;
  probability: number;
}

export interface NewsSubject {
  asset: string;
  label: string;
}

export interface LinkedPolymarket {
  title: string;
  url: string;
  volume: number;
  outcomes: MarketOutcome[];
}

export interface NewsItem {
  id: string;
  source: string;
  kind: NewsKind;
  title: string;
  url: string | null;
  summary: string | null;
  published_at: string | null;
  currency: string | null;
  impact: string | null;
  auto_bias: Bias | null;
  fetched_at: string;
  ai_bias: Bias | null;
  ai_summary: string | null;
  ai_assets: string[] | null;
  data: {
    forecast?: string;
    previous?: string;
    actual?: string;
    polymarket?: LinkedPolymarket;
    subjects?: NewsSubject[];
    outcomes?: MarketOutcome[];
    volume?: number;
  };
}

export interface NewsReview {
  id: string;
  news_id: string;
  asset: string | null;
  bias: Bias;
  note: string | null;
}

export type NewsReviewInput = Omit<NewsReview, 'id'>;


export type NewsRefreshStatus = 'pending' | 'running' | 'done' | 'failed';

export interface NewsRefreshRequest {
  id: string;
  status: NewsRefreshStatus;
  error: string | null;
  created_at: string;
  updated_at: string;
}
