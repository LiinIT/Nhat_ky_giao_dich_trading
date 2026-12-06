import type { ReactNode } from 'react';
import type { Trade } from '../../../types/trade';
import { CheckMark, ExitTypeBadge, ResultBadge, SideBadge, TrendCell } from '../../../components/Badges';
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
  {
    id: 'asset',
    label: 'Tài sản',
    defaultVisible: true,
    render: (t) => (
      <span className="inline-flex items-center gap-1.5 font-medium">
        {t.needs_review && <span className="h-1.5 w-1.5 rounded-full bg-warn" title="Cần bổ sung thông tin" />}
        {t.asset}
      </span>
    ),
  },
  { id: 'traded_at', label: 'Ngày', defaultVisible: true, render: (t) => formatDate(t.traded_at) },
  { id: 'trend_small', label: 'Xu hướng khung nhỏ', defaultVisible: true, render: (t) => <TrendCell timeframe={t.trend_small_tf} trend={t.trend_small} /> },
  { id: 'timeframe', label: 'TF', defaultVisible: true, render: (t) => textOrDash(t.timeframe) },
  { id: 'result', label: 'Kết quả', defaultVisible: true, render: (t) => <ResultBadge result={t.result} /> },
  { id: 'exit_type', label: 'Thoát lệnh', defaultVisible: true, render: (t) => <ExitTypeBadge exitType={t.exit_type} /> },
  { id: 'side', label: 'BUY/SELL', defaultVisible: true, align: 'center', render: (t) => <SideBadge side={t.side} /> },
  { id: 'entry', label: 'Entry', defaultVisible: true, align: 'right', render: (t) => formatPrice(t.entry) },
  { id: 'trend_large', label: 'Xu hướng khung lớn', defaultVisible: false, render: (t) => <TrendCell timeframe={t.trend_large_tf} trend={t.trend_large} /> },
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
  { id: 'mae_r', label: 'MAE', defaultVisible: false, align: 'right', render: (t) => (t.mae_r === null ? '—' : `${formatNumber(t.mae_r)}R`) },
  { id: 'mfe_r', label: 'MFE', defaultVisible: false, align: 'right', render: (t) => (t.mfe_r === null ? '—' : `${formatNumber(t.mfe_r)}R`) },
  { id: 'rules', label: 'Quy tắc', defaultVisible: false, align: 'center', render: (t) => (t.rules_total ? `${t.rules_followed.length}/${t.rules_total}` : '—') },
  { id: 'is_news_trade', label: 'Theo tin', defaultVisible: false, align: 'center', render: (t) => <CheckMark value={t.is_news_trade} /> },
  { id: 'note', label: 'Ghi chú', defaultVisible: false, render: (t) => <span className="block max-w-[200px] truncate text-muted">{t.note || '—'}</span> },
];
