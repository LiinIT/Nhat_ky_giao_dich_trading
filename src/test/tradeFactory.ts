import type { Trade } from '../types/trade';

let sequence = 0;

export function makeTrade(overrides: Partial<Trade> = {}): Trade {
  sequence += 1;
  return {
    id: `trade-${sequence}`,
    user_id: 'user-1',
    account_id: null,
    asset: 'XAUUSD',
    traded_at: `2026-01-${String((sequence % 28) + 1).padStart(2, '0')}T10:00:00.000Z`,
    trend_small_tf: null,
    trend_small: null,
    timeframe: 'M15',
    result: 'win',
    side: 'buy',
    entry: null,
    stop_loss: null,
    take_profit: null,
    trend_large_tf: null,
    trend_large: null,
    volatility_pattern: null,
    psychology: null,
    is_standard_setup: false,
    entry_factors: [],
    probability: null,
    hit_2r: false,
    hit_3r: false,
    moved_entry_at_1_5r: false,
    risk_reward: null,
    rr_achieved: 1,
    mae_r: null,
    mfe_r: null,
    rules_followed: [],
    rules_total: 0,
    is_news_trade: false,
    pnl: null,
    note: null,
    screenshot_path: null,
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}
