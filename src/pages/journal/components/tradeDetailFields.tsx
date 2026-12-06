import type { ReactNode } from 'react';
import type { Trade } from '../../../types/trade';
import { CheckMark, ExitTypeBadge, TrendCell } from '../../../components/Badges';
import { formatHolding, holdingMinutes } from '../../../utils/exitAnalysis';
import { formatDateTime, formatNumber, formatPrice, formatSigned } from '../../../utils/format';
import { i18n } from '../../../i18n';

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
    { label: i18n.t('journal.account'), content: accountName, isEmpty: isBlank(accountName) },
    { label: 'TF', content: trade.timeframe, isEmpty: isBlank(trade.timeframe) },
    { label: 'Entry', content: formatPrice(trade.entry), isEmpty: isBlank(trade.entry) },
    { label: 'SL / TP', content: `${formatPrice(trade.stop_loss)} / ${formatPrice(trade.take_profit)}`, isEmpty: isBlank(trade.stop_loss) && isBlank(trade.take_profit) },
    { label: i18n.t('journal.exit'), content: <ExitTypeBadge exitType={trade.exit_type} />, isEmpty: !trade.exit_type },
    { label: i18n.t('journal.exitPrice'), content: formatPrice(trade.exit_price), isEmpty: isBlank(trade.exit_price) },
    { label: i18n.t('journal.closeTime'), content: formatDateTime(trade.closed_at), isEmpty: isBlank(trade.closed_at) },
    { label: i18n.t('journal.holdingTime'), content: formatHolding(holding), isEmpty: holding === null },
    { label: i18n.t('journal.lowerTimeframeTrend'), content: <TrendCell timeframe={trade.trend_small_tf} trend={trade.trend_small} />, isEmpty: isBlank(trade.trend_small) },
    { label: i18n.t('journal.higherTimeframeTrend'), content: <TrendCell timeframe={trade.trend_large_tf} trend={trade.trend_large} />, isEmpty: isBlank(trade.trend_large) },
    { label: i18n.t('journal.volatilityPattern'), content: trade.volatility_pattern, isEmpty: isBlank(trade.volatility_pattern) },
    { label: i18n.t('journal.psychology'), content: trade.psychology, isEmpty: isBlank(trade.psychology) },
    { label: i18n.t('journal.standardSetup3'), content: <CheckMark value />, isEmpty: !trade.is_standard_setup },
    { label: 'Risk/Reward', content: `1:${formatNumber(trade.risk_reward)}`, isEmpty: isBlank(trade.risk_reward) },
    {
      label: i18n.t('journal.rRAchieved'),
      content: trade.rr_achieved === null ? <span className="text-warn">{i18n.t('journal.notComputable')}</span> : formatSigned(trade.rr_achieved, 'R'),
      isEmpty: false,
    },
    { label: '2R', content: <CheckMark value />, isEmpty: !trade.hit_2r },
    { label: '3R', content: <CheckMark value />, isEmpty: !trade.hit_3r },
    { label: i18n.t('journal.slEntry15r2'), content: <CheckMark value />, isEmpty: !trade.moved_entry_at_1_5r },
    { label: 'MAE / MFE', content: `${formatR(trade.mae_r)} / ${formatR(trade.mfe_r)}`, isEmpty: isBlank(trade.mae_r) && isBlank(trade.mfe_r) },
    { label: i18n.t('journal.rulesFollowed3'), content: `${trade.rules_followed.length}/${trade.rules_total}`, isEmpty: !trade.rules_total },
    { label: i18n.t('journal.newsTrade'), content: <CheckMark value />, isEmpty: !trade.is_news_trade },
    { label: i18n.t('journal.entryFactors2', { count: trade.entry_factors.length }), content: entryFactorList(trade.entry_factors), isEmpty: trade.entry_factors.length === 0, isWide: true },
  ];
  return candidates.filter((field) => !field.isEmpty).map(({ label, content, isWide }) => ({ label, content, isWide }));
}
