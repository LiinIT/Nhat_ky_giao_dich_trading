import type { Trade } from '../../../types/trade';
import { SIDE_LABELS } from '../../../constants/options';

const WEEKDAYS = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
const NOT_SET = '(Chưa nhập)';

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
  { id: 'factor', label: 'Yếu tố vào lệnh', keyOf: (t) => (t.entry_factors.length ? t.entry_factors : [NOT_SET]) },
  { id: 'timeframe', label: 'Khung TF', keyOf: (t) => [t.timeframe ?? NOT_SET] },
  { id: 'trend', label: 'Xu hướng M15', keyOf: (t) => [t.trend_m15 ?? NOT_SET] },
  { id: 'side', label: 'BUY/SELL', keyOf: (t) => [SIDE_LABELS[t.side]] },
  { id: 'weekday', label: 'Thứ trong tuần', keyOf: (t) => [WEEKDAYS[new Date(t.traded_at).getDay()]] },
];
