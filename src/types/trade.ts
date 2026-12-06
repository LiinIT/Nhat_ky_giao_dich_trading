export type TradeSide = 'buy' | 'sell';
export type TradeResult = 'win' | 'loss' | 'breakeven' | 'open';

export interface Trade {
  id: string;
  user_id: string;
  account_id: string | null;
  asset: string;
  traded_at: string;
  trend_m15: string | null;
  timeframe: string | null;
  result: TradeResult;
  side: TradeSide;
  entry: number | null;
  stop_loss: number | null;
  take_profit: number | null;
  trend: string | null;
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
  pnl: number | null;
  note: string | null;
  screenshot_path: string | null;
  created_at: string;
  updated_at: string;
}

export type TradeInput = Omit<Trade, 'id' | 'user_id' | 'created_at' | 'updated_at'>;
