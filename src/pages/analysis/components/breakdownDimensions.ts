import type { Trade } from '../../../types/trade';
import { SIDE_LABELS } from '../../../constants/options';
import { exitTypeLabel } from '../../../i18n/labels';
import { complianceKey, hourOf, sessionOf } from '../../../utils/stats';
import { methodologyOf } from '../../../constants/entryFactorGroups';

const WEEKDAYS = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
const NOT_SET = '(Chưa nhập)';

function trendKey(timeframe: string | null, trend: string | null): string {
  if (!trend) return NOT_SET;
  return timeframe ? `${timeframe} · ${trend}` : trend;
}

export interface BreakdownDimension {
  id: string;
  label: string;
  keyOf: (trade: Trade) => string[];
}

export const BREAKDOWN_DIMENSIONS: BreakdownDimension[] = [
  { id: 'asset', label: 'Tài sản', keyOf: (t) => [t.asset] },
  { id: 'setup', label: 'Setup chuẩn', keyOf: (t) => [t.is_standard_setup ? 'Đúng setup' : 'Không đúng setup'] },
  { id: 'psychology', label: 'Tâm lý', keyOf: (t) => [t.psychology ?? NOT_SET] },
  { id: 'pattern', label: 'Mô hình biến động', keyOf: (t) => [t.volatility_pattern ?? NOT_SET] },
  {
    id: 'methodology',
    label: 'Phương pháp',
    keyOf: (t) => (t.entry_factors.length ? [...new Set(t.entry_factors.map(methodologyOf))] : [NOT_SET]),
  },
  { id: 'factor', label: 'Yếu tố vào lệnh', keyOf: (t) => (t.entry_factors.length ? t.entry_factors : [NOT_SET]) },
  { id: 'timeframe', label: 'Khung TF', keyOf: (t) => [t.timeframe ?? NOT_SET] },
  { id: 'trend_small', label: 'Xu hướng khung nhỏ', keyOf: (t) => [trendKey(t.trend_small_tf, t.trend_small)] },
  { id: 'trend_large', label: 'Xu hướng khung lớn', keyOf: (t) => [trendKey(t.trend_large_tf, t.trend_large)] },
  { id: 'side', label: 'BUY/SELL', keyOf: (t) => [SIDE_LABELS[t.side]] },
  { id: 'exit', label: 'Kiểu thoát lệnh', keyOf: (t) => [t.exit_type ? exitTypeLabel(t.exit_type) : NOT_SET] },
  { id: 'compliance', label: 'Tuân thủ quy tắc', keyOf: (t) => [complianceKey(t)] },
  { id: 'session', label: 'Phiên', keyOf: (t) => [sessionOf(t.traded_at)] },
  { id: 'hour', label: 'Giờ trong ngày', keyOf: (t) => [hourOf(t.traded_at)] },
  { id: 'news', label: 'Theo tin', keyOf: (t) => [t.is_news_trade ? 'Trade theo tin' : 'Không theo tin'] },
  { id: 'weekday', label: 'Thứ trong tuần', keyOf: (t) => [WEEKDAYS[new Date(t.traded_at).getDay()]] },
];
