import type { TradeResult, TradeSide } from './trade';

export type Mood = 1 | 2 | 3 | 4 | 5;

export interface VentPost {
  id: string;
  content: string;
  mood: Mood;
  emotions: string[];
  is_anonymous: boolean;
  author_name: string | null;
  is_mine: boolean;
  trade_asset: string | null;
  trade_side: TradeSide | null;
  trade_result: TradeResult | null;
  trade_rr: number | null;
  trade_date: string | null;
  created_at: string;
}

export interface VentPostInput {
  content: string;
  mood: Mood;
  emotions: string[];
  is_anonymous: boolean;
  trade_id: string | null;
  trade_date: string | null;
}

export type BlockedTermCategory = 'ib' | 'solicit' | 'spam' | 'toxic';

export interface VentBlockedTerm {
  id: string;
  term: string;
  category: BlockedTermCategory;
  match_accents: boolean;
  created_at: string;
}

export type VentBlockedTermInput = Pick<VentBlockedTerm, 'term' | 'category' | 'match_accents'>;

export type TextColorTag = 'red' | 'yellow' | 'green' | 'purple' | 'pink' | 'gray';
export type RichTag = 'b' | 'i' | TextColorTag;
export type RichNode = string | { tag: RichTag; children: RichNode[] };
