import type { Trade } from './trade';

export type PersonRelation = 'none' | 'friend' | 'outgoing' | 'incoming' | 'blocked';

export interface PersonResult {
  user_id: string;
  username: string | null;
  display_name: string | null;
  relation: PersonRelation;
}

export interface FriendshipRow {
  friendship_id: string;
  other_id: string;
  username: string | null;
  display_name: string | null;
  status: 'pending' | 'accepted' | 'blocked';
  direction: 'incoming' | 'outgoing';
  share_with_friends: boolean;
  created_at: string;
}

export type SharedTrade = Pick<
  Trade,
  | 'id' | 'user_id' | 'asset' | 'traded_at' | 'closed_at' | 'side' | 'timeframe' | 'result' | 'entry' | 'stop_loss' | 'take_profit'
  | 'exit_price' | 'exit_type' | 'trend_small_tf' | 'trend_small' | 'trend_large_tf' | 'trend_large' | 'volatility_pattern'
  | 'psychology' | 'is_standard_setup' | 'entry_factors' | 'hit_2r' | 'hit_3r' | 'moved_entry_at_1_5r' | 'risk_reward'
  | 'rr_achieved' | 'rules_followed' | 'rules_total' | 'is_news_trade' | 'needs_review' | 'screenshot_path' | 'note'
>;
