import type { ReactNode } from 'react';
import type { Trade } from '../../../types/trade';
import { CheckMark, ResultBadge, SideBadge } from '../../../components/Badges';
import { formatDate, formatNumber, formatPercent, formatPrice, formatSigned, valueTone } from '../../../utils/format';

export interface TradeColumn {
  id: string;
  label: string;
  defaultVisible: boolean;
  align?: 'right' | 'center';
  render: (trade: Trade) => ReactNode;
}

const textOrDash = (value: string | null) => value || <span className="text-muted">—</span>;

export const TRADE_COLUMNS: TradeColumn[] = [
  { id: 'asset', label: 'Tài sản', defaultVisible: true, render: (t) => <span className="font-medium">{t.asset}</span> },
  { id: 'traded_at', label: 'Ngày', defaultVisible: true, render: (t) => formatDate(t.traded_at) },
  { id: 'trend_m15', label: 'Xu hướng M15', defaultVisible: true, render: (t) => textOrDash(t.trend_m15) },
  { id: 'timeframe', label: 'TF', defaultVisible: true, render: (t) => textOrDash(t.timeframe) },
  { id: 'result', label: 'Kết quả', defaultVisible: true, render: (t) => <ResultBadge result={t.result} /> },
  { id: 'side', label: 'BUY/SELL', defaultVisible: true, align: 'center', render: (t) => <SideBadge side={t.side} /> },
  { id: 'entry', label: 'Entry', defaultVisible: true, align: 'right', render: (t) => formatPrice(t.entry) },
  { id: 'trend', label: 'Xu hướng', defaultVisible: false, render: (t) => textOrDash(t.trend) },
  { id: 'volatility_pattern', label: 'Mô hình biến động', defaultVisible: false, render: (t) => textOrDash(t.volatility_pattern) },
  { id: 'psychology', label: 'Tâm lý', defaultVisible: true, render: (t) => textOrDash(t.psychology) },
  { id: 'is_standard_setup', label: 'Setup chuẩn', defaultVisible: true, align: 'center', render: (t) => <CheckMark value={t.is_standard_setup} /> },
  {
    id: 'entry_factors',
    label: 'Yếu tố vào lệnh',
    defaultVisible: false,
    render: (t) => <span className="block max-w-[180px] truncate">{t.entry_factors.join(', ') || '—'}</span>,
  },
  { id: 'probability', label: 'Xác suất', defaultVisible: false, align: 'right', render: (t) => formatPercent(t.probability) },
  { id: 'hit_2r', label: '2R', defaultVisible: false, align: 'center', render: (t) => <CheckMark value={t.hit_2r} /> },
  { id: 'hit_3r', label: '3R', defaultVisible: false, align: 'center', render: (t) => <CheckMark value={t.hit_3r} /> },
  { id: 'moved_entry_at_1_5r', label: '1,5R kéo entry', defaultVisible: false, align: 'center', render: (t) => <CheckMark value={t.moved_entry_at_1_5r} /> },
  { id: 'risk_reward', label: 'Risk/Reward', defaultVisible: false, align: 'right', render: (t) => (t.risk_reward === null ? '—' : `1:${formatNumber(t.risk_reward)}`) },
  {
    id: 'rr_achieved',
    label: 'R:R',
    defaultVisible: true,
    align: 'right',
    render: (t) => <span className={`font-medium ${valueTone(t.rr_achieved)}`}>{formatSigned(t.rr_achieved, 'R')}</span>,
  },
  { id: 'note', label: 'Ghi chú', defaultVisible: false, render: (t) => <span className="block max-w-[200px] truncate text-muted">{t.note || '—'}</span> },
];
