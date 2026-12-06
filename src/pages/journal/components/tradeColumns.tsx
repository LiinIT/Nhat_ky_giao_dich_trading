import type { ReactNode } from 'react';
import type { Trade } from '../../../types/trade';
import { TradeOutcome } from '../../../components/TradeOutcome';
import { CheckMark, ExitTypeBadge, ResultBadge, SideBadge, TrendCell } from '../../../components/Badges';
import { formatDate, formatNumber, formatPrice } from '../../../utils/format';
import { i18n } from '../../../i18n';

export interface TradeColumn {
  id: string;
  label: string;
  defaultVisible: boolean;
  align?: 'right' | 'center';
  render: (trade: Trade) => ReactNode;
}

const textOrDash = (value: string | null) => value || <span className="text-muted">—</span>;

const COLUMN_DEFINITIONS: Omit<TradeColumn, 'defaultVisible'>[] = [
  {
    id: 'asset',
    label: i18n.t('journal.asset2'),
    render: (t) => (
      <span className="inline-flex items-center gap-1.5 font-medium">
        {t.needs_review && <span className="h-1.5 w-1.5 rounded-full bg-warn" title={i18n.t('journal.needsMoreDetails')} />}
        {t.asset}
      </span>
    ),
  },
  { id: 'traded_at', label: i18n.t('journal.date2'), render: (t) => formatDate(t.traded_at) },
  { id: 'trend_small', label: i18n.t('journal.lowerTfTrend'), render: (t) => <TrendCell timeframe={t.trend_small_tf} trend={t.trend_small} /> },
  { id: 'timeframe', label: 'TF', render: (t) => textOrDash(t.timeframe) },
  { id: 'result', label: i18n.t('journal.result'), render: (t) => <ResultBadge result={t.result} /> },
  { id: 'exit_type', label: i18n.t('journal.exit'), render: (t) => <ExitTypeBadge exitType={t.exit_type} /> },
  { id: 'side', label: 'BUY/SELL', align: 'center', render: (t) => <SideBadge side={t.side} /> },
  { id: 'entry', label: 'Entry', align: 'right', render: (t) => formatPrice(t.entry) },
  { id: 'trend_large', label: i18n.t('journal.higherTfTrend'), render: (t) => <TrendCell timeframe={t.trend_large_tf} trend={t.trend_large} /> },
  { id: 'volatility_pattern', label: i18n.t('journal.volatilityPattern'), render: (t) => textOrDash(t.volatility_pattern) },
  { id: 'psychology', label: i18n.t('journal.psychology'), render: (t) => textOrDash(t.psychology) },
  { id: 'is_standard_setup', label: i18n.t('journal.standardSetup2'), align: 'center', render: (t) => <CheckMark value={t.is_standard_setup} /> },
  {
    id: 'entry_factors',
    label: i18n.t('journal.entryFactors'),
    render: (t) => <span className="block max-w-[180px] truncate">{t.entry_factors.join(', ') || '—'}</span>,
  },
  { id: 'hit_2r', label: '2R', align: 'center', render: (t) => <CheckMark value={t.hit_2r} /> },
  { id: 'hit_3r', label: '3R', align: 'center', render: (t) => <CheckMark value={t.hit_3r} /> },
  { id: 'moved_entry_at_1_5r', label: i18n.t('journal.n15rEntry'), align: 'center', render: (t) => <CheckMark value={t.moved_entry_at_1_5r} /> },
  { id: 'risk_reward', label: 'Risk/Reward', align: 'right', render: (t) => (t.risk_reward === null ? '—' : `1:${formatNumber(t.risk_reward)}`) },
  {
    id: 'rr_achieved',
    label: 'R:R',
    align: 'right',
    render: (t) => <TradeOutcome trade={t} />,
  },
  { id: 'mae_r', label: 'MAE', align: 'right', render: (t) => (t.mae_r === null ? '—' : `${formatNumber(t.mae_r)}R`) },
  { id: 'mfe_r', label: 'MFE', align: 'right', render: (t) => (t.mfe_r === null ? '—' : `${formatNumber(t.mfe_r)}R`) },
  { id: 'rules', label: i18n.t('journal.rules'), align: 'center', render: (t) => (t.rules_total ? `${t.rules_followed.length}/${t.rules_total}` : '—') },
  { id: 'is_news_trade', label: i18n.t('journal.newsTrade'), align: 'center', render: (t) => <CheckMark value={t.is_news_trade} /> },
  { id: 'note', label: i18n.t('journal.note'), render: (t) => <span className="block max-w-[200px] truncate text-muted">{t.note || '—'}</span> },
];

export const DEFAULT_COLUMN_IDS = ['asset', 'traded_at', 'timeframe', 'result', 'side', 'entry', 'trend_large', 'entry_factors', 'rr_achieved'];

const orderOf = (id: string) => {
  const index = DEFAULT_COLUMN_IDS.indexOf(id);
  return index === -1 ? DEFAULT_COLUMN_IDS.length : index;
};

export const TRADE_COLUMNS: TradeColumn[] = COLUMN_DEFINITIONS.map((column) => ({
  ...column,
  defaultVisible: DEFAULT_COLUMN_IDS.includes(column.id),
})).sort((a, b) => orderOf(a.id) - orderOf(b.id));
