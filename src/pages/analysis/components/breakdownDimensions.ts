import type { Trade } from '../../../types/trade';
import { SIDE_LABELS } from '../../../constants/options';
import { exitTypeLabel } from '../../../i18n/labels';
import { complianceKey, hourOf, sessionOf } from '../../../utils/stats';
import { methodologyOf } from '../../../constants/entryFactorGroups';
import { i18n } from '../../../i18n';

const WEEKDAYS = [i18n.t('analysis.sunday'), i18n.t('analysis.monday'), i18n.t('analysis.tuesday'), i18n.t('analysis.wednesday'), i18n.t('analysis.thursday'), i18n.t('analysis.friday'), i18n.t('analysis.saturday')];
const NOT_SET = i18n.t('analysis.notSet');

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
  { id: 'asset', label: i18n.t('analysis.asset'), keyOf: (t) => [t.asset] },
  { id: 'setup', label: i18n.t('analysis.standardSetup2'), keyOf: (t) => [t.is_standard_setup ? i18n.t('analysis.standardSetup3') : i18n.t('analysis.nonStandardSetup')] },
  { id: 'psychology', label: i18n.t('analysis.psychology'), keyOf: (t) => [t.psychology ?? NOT_SET] },
  { id: 'pattern', label: i18n.t('analysis.volatilityPattern'), keyOf: (t) => [t.volatility_pattern ?? NOT_SET] },
  {
    id: 'methodology',
    label: i18n.t('analysis.methodology'),
    keyOf: (t) => (t.entry_factors.length ? [...new Set(t.entry_factors.map(methodologyOf))] : [NOT_SET]),
  },
  { id: 'factor', label: i18n.t('analysis.entryFactors'), keyOf: (t) => (t.entry_factors.length ? t.entry_factors : [NOT_SET]) },
  { id: 'timeframe', label: 'Khung TF', keyOf: (t) => [t.timeframe ?? NOT_SET] },
  { id: 'trend_small', label: i18n.t('analysis.lowerTfTrend'), keyOf: (t) => [trendKey(t.trend_small_tf, t.trend_small)] },
  { id: 'trend_large', label: i18n.t('analysis.higherTfTrend'), keyOf: (t) => [trendKey(t.trend_large_tf, t.trend_large)] },
  { id: 'side', label: 'BUY/SELL', keyOf: (t) => [SIDE_LABELS[t.side]] },
  { id: 'exit', label: i18n.t('analysis.exitType'), keyOf: (t) => [t.exit_type ? exitTypeLabel(t.exit_type) : NOT_SET] },
  { id: 'compliance', label: i18n.t('analysis.ruleCompliance'), keyOf: (t) => [complianceKey(t)] },
  { id: 'session', label: i18n.t('analysis.session'), keyOf: (t) => [sessionOf(t.traded_at)] },
  { id: 'hour', label: i18n.t('analysis.hourDay'), keyOf: (t) => [hourOf(t.traded_at)] },
  { id: 'news', label: i18n.t('analysis.byNews'), keyOf: (t) => [t.is_news_trade ? i18n.t('analysis.newsDriven') : i18n.t('analysis.notNewsDriven')] },
  { id: 'weekday', label: i18n.t('analysis.dayWeek'), keyOf: (t) => [WEEKDAYS[new Date(t.traded_at).getDay()]] },
];
