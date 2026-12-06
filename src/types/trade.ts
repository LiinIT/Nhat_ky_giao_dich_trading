export type TradeSide = 'buy' | 'sell';
export type TradeResult = 'win' | 'loss' | 'breakeven' | 'open';
export type ExitType = 'tp' | 'sl' | 'breakeven' | 'trailing_stop' | 'early_profit' | 'early_cut';

export interface Trade {
  id: string;
  user_id: string;
  account_id: string | null;
  asset: string;
  traded_at: string;
  trend_small_tf: string | null;
  trend_small: string | null;
  timeframe: string | null;
  result: TradeResult;
  side: TradeSide;
  entry: number | null;
  stop_loss: number | null;
  take_profit: number | null;
  trend_large_tf: string | null;
  trend_large: string | null;
  volatility_pattern: string | null;
  psychology: string | null;
  is_standard_setup: boolean;
  entry_factors: string[];
  probability: number | null;
  hit_2r: boolean;
  hit_3r: boolean;
  moved_entry_at_1_5r: boolean;
  risk_reward: number | null;
  rr_achieved: number | null;
  mae_r: number | null;
  mfe_r: number | null;
  rules_followed: string[];
  rules_total: number;
  is_news_trade: boolean;
  needs_review: boolean;
  external_ticket: string | null;
  exit_price: number | null;
  closed_at: string | null;
  exit_type: ExitType | null;
  pnl: number | null;
  note: string | null;
  screenshot_path: string | null;
  created_at: string;
  updated_at: string;
}

export type TradeInput = Omit<Trade, 'id' | 'user_id' | 'created_at' | 'updated_at'>;
