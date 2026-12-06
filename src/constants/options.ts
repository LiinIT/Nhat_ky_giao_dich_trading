import type { OptionLists } from '../types/profile';
import type { ExitType, TradeResult, TradeSide } from '../types/trade';
import type { Bias } from '../types/news';

export const DEFAULT_OPTIONS: OptionLists = {
  assets: ['XAUUSD', 'EURUSD', 'GBPUSD', 'USDJPY', 'BTCUSDT', 'ETHUSDT', 'US30', 'NAS100', 'VN30F1M'],
  timeframes: ['M1', 'M5', 'M15', 'M30', 'H1', 'H4', 'D1', 'W1'],
  trends: ['Tăng', 'Giảm', 'Sideway'],
  volatilityPatterns: [],
  psychology: ['Bình tĩnh', 'Tự tin', 'FOMO', 'Sợ hãi', 'Tham lam', 'Revenge trade'],
  entryFactors: [],
  riskRewards: ['1', '1.5', '2', '2.5', '3', '4', '5'],
  rrResults: ['-1', '-0.5', '0', '0.5', '1', '1.5', '2', '2.5', '3', '4', '5'],
};

export const OPTION_LIST_KEYS: (keyof OptionLists)[] = ['assets', 'timeframes', 'trends', 'volatilityPatterns', 'psychology', 'entryFactors', 'riskRewards', 'rrResults'];

export const TRADE_RESULTS: TradeResult[] = ['win', 'loss', 'breakeven', 'open'];

export const EXIT_TYPES: ExitType[] = ['tp', 'sl', 'breakeven', 'trailing_stop', 'early_profit', 'early_cut'];

export const SIDE_LABELS: Record<TradeSide, string> = { buy: 'BUY', sell: 'SELL' };

export const BIASES: Bias[] = ['bullish', 'bearish', 'neutral'];

export const MARKET_TYPES = ['forex', 'crypto', 'stock_vn', 'derivative_vn', 'stock_us', 'commodity'] as const;

export const ALL_ACCOUNTS = 'all';
export const SCREENSHOT_BUCKET = 'trade-screenshots';
export const MAX_SCREENSHOT_BYTES = 15 * 1024 * 1024;
