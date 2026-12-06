export interface TradingRule {
  id: string;
  content: string;
  sort_order: number;
}

export interface TradingReview {
  id: string;
  period_start: string;
  period_end: string;
  discipline_score: number | null;
  went_well: string | null;
  to_improve: string | null;
  created_at: string;
}

export type TradingReviewInput = Omit<TradingReview, 'id' | 'created_at'>;
