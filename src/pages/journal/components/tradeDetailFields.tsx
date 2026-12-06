import type { ReactNode } from 'react';
import type { Trade } from '../../../types/trade';
import { CheckMark, ExitTypeBadge, TrendCell } from '../../../components/Badges';
import { formatHolding, holdingMinutes } from '../../../utils/exitAnalysis';
import { formatDateTime, formatNumber, formatPrice, formatSigned } from '../../../utils/format';

export interface TradeDetailField {
  label: string;
  content: ReactNode;
  isWide?: boolean;
}

type Candidate = TradeDetailField & { isEmpty: boolean };

const isBlank = (value: string | number | null | undefined) => value === null || value === undefined || value === '';
const formatR = (value: number | null) => (value === null ? '—' : `${formatNumber(value)}R`);

function entryFactorList(factors: string[]): ReactNode {
  return (
    <ul className="list-disc space-y-0.5 pl-5 marker:text-tertiary sm:columns-2 sm:gap-6">
      {factors.map((factor) => (
        <li key={factor} className="break-inside-avoid">{factor}</li>
      ))}
    </ul>
  );
}

export function buildTradeDetailFields(trade: Trade, accountName: string | undefined): TradeDetailField[] {
  const holding = holdingMinutes(trade.traded_at, trade.closed_at);
  const candidates: Candidate[] = [
    { label: 'Tài khoản', content: accountName, isEmpty: isBlank(accountName) },
    { label: 'TF', content: trade.timeframe, isEmpty: isBlank(trade.timeframe) },
    { label: 'Entry', content: formatPrice(trade.entry), isEmpty: isBlank(trade.entry) },
    { label: 'SL / TP', content: `${formatPrice(trade.stop_loss)} / ${formatPrice(trade.take_profit)}`, isEmpty: isBlank(trade.stop_loss) && isBlank(trade.take_profit) },
    { label: 'Thoát lệnh', content: <ExitTypeBadge exitType={trade.exit_type} />, isEmpty: !trade.exit_type },
    { label: 'Giá thoát', content: formatPrice(trade.exit_price), isEmpty: isBlank(trade.exit_price) },
    { label: 'Thời gian đóng', content: formatDateTime(trade.closed_at), isEmpty: isBlank(trade.closed_at) },
    { label: 'Thời gian giữ lệnh', content: formatHolding(holding), isEmpty: holding === null },
    { label: 'Xu hướng khung nhỏ', content: <TrendCell timeframe={trade.trend_small_tf} trend={trade.trend_small} />, isEmpty: isBlank(trade.trend_small) },
    { label: 'Xu hướng khung lớn', content: <TrendCell timeframe={trade.trend_large_tf} trend={trade.trend_large} />, isEmpty: isBlank(trade.trend_large) },
    { label: 'Mô hình biến động', content: trade.volatility_pattern, isEmpty: isBlank(trade.volatility_pattern) },
    { label: 'Tâm lý', content: trade.psychology, isEmpty: isBlank(trade.psychology) },
    { label: 'Setup tiêu chuẩn', content: <CheckMark value />, isEmpty: !trade.is_standard_setup },
    { label: 'Risk/Reward', content: `1:${formatNumber(trade.risk_reward)}`, isEmpty: isBlank(trade.risk_reward) },
    {
      label: 'R:R đạt',
      content: trade.rr_achieved === null ? <span className="text-warn">Chưa tính được</span> : formatSigned(trade.rr_achieved, 'R'),
      isEmpty: false,
    },
    { label: '2R', content: <CheckMark value />, isEmpty: !trade.hit_2r },
    { label: '3R', content: <CheckMark value />, isEmpty: !trade.hit_3r },
    { label: '1,5R kéo entry', content: <CheckMark value />, isEmpty: !trade.moved_entry_at_1_5r },
    { label: 'MAE / MFE', content: `${formatR(trade.mae_r)} / ${formatR(trade.mfe_r)}`, isEmpty: isBlank(trade.mae_r) && isBlank(trade.mfe_r) },
    { label: 'Quy tắc tuân thủ', content: `${trade.rules_followed.length}/${trade.rules_total}`, isEmpty: !trade.rules_total },
    { label: 'Theo tin', content: <CheckMark value />, isEmpty: !trade.is_news_trade },
    { label: `Yếu tố vào lệnh (${trade.entry_factors.length})`, content: entryFactorList(trade.entry_factors), isEmpty: trade.entry_factors.length === 0, isWide: true },
  ];
  return candidates.filter((field) => !field.isEmpty).map(({ label, content, isWide }) => ({ label, content, isWide }));
}
