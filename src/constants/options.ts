import type { OptionLists } from '../types/profile';
import type { TradeResult, TradeSide } from '../types/trade';
import type { Bias } from '../types/news';

export const DEFAULT_OPTIONS: OptionLists = {
  assets: ['XAUUSD', 'EURUSD', 'GBPUSD', 'USDJPY', 'BTCUSDT', 'ETHUSDT', 'US30', 'NAS100', 'VN30F1M'],
  timeframes: ['M1', 'M5', 'M15', 'M30', 'H1', 'H4', 'D1'],
  trends: ['Tăng', 'Giảm', 'Sideway'],
  volatilityPatterns: ['Breakout', 'Pullback', 'Reversal', 'Range', 'Fake breakout'],
  psychology: ['Bình tĩnh', 'Tự tin', 'FOMO', 'Sợ hãi', 'Tham lam', 'Revenge trade'],
  entryFactors: ['Hỗ trợ/Kháng cự', 'Order block', 'FVG', 'Nến đảo chiều', 'Trendline', 'Fibonacci', 'Tin tức'],
};

export const OPTION_LIST_LABELS: Record<keyof OptionLists, string> = {
  assets: 'Tài sản',
  timeframes: 'Khung thời gian',
  trends: 'Xu hướng',
  volatilityPatterns: 'Mô hình biến động',
  psychology: 'Tâm lý',
  entryFactors: 'Yếu tố vào lệnh',
};

export const RESULT_LABELS: Record<TradeResult, string> = {
  win: 'Thắng',
  loss: 'Thua',
  breakeven: 'Hoà',
  open: 'Đang mở',
};

export const SIDE_LABELS: Record<TradeSide, string> = { buy: 'BUY', sell: 'SELL' };

export const BIAS_LABELS: Record<Bias, string> = {
  bullish: 'Tăng',
  bearish: 'Giảm',
  neutral: 'Trung lập',
};

export const MARKET_TYPES = ['forex', 'crypto', 'stock_vn', 'derivative_vn', 'stock_us', 'commodity'] as const;

export const MARKET_TYPE_LABELS: Record<(typeof MARKET_TYPES)[number], string> = {
  forex: 'Forex',
  crypto: 'Crypto',
  stock_vn: 'Chứng khoán VN',
  derivative_vn: 'Phái sinh VN',
  stock_us: 'Chứng khoán Mỹ',
  commodity: 'Hàng hoá',
};

export const ALL_ACCOUNTS = 'all';
export const SCREENSHOT_BUCKET = 'trade-screenshots';
export const MAX_SCREENSHOT_BYTES = 5 * 1024 * 1024;
