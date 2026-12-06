import { displayValue } from '../i18n/valueLabels';
import { useTranslation } from 'react-i18next';
import { Crosshair } from 'lucide-react';
import type { Trade } from '../types/trade';
import { methodologyOf } from '../constants/entryFactorGroups';
import { TrendCell } from './Badges';

type ReasonTrade = Pick<Trade, 'entry_factors' | 'volatility_pattern' | 'trend_small_tf' | 'trend_small' | 'trend_large_tf' | 'trend_large' | 'is_standard_setup'>;

export function groupFactorsByMethod(factors: string[]): [string, string[]][] {
  const groups = new Map<string, string[]>();
  for (const factor of factors) {
    const method = methodologyOf(factor);
    groups.set(method, [...(groups.get(method) ?? []), factor]);
  }
  return [...groups.entries()];
}

export function EntryReasons({ trade, compact = false }: { trade: ReasonTrade; compact?: boolean }) {
  const { t } = useTranslation();
  const groups = groupFactorsByMethod(trade.entry_factors);
  const hasContext = trade.volatility_pattern || trade.trend_large || trade.trend_small;
  if (!groups.length && !hasContext) return <span className="text-xs text-muted">{t('entryReasons.empty')}</span>;

  return (
    <div className={compact ? 'space-y-1' : 'space-y-2 rounded-2xl bg-tertiary/5 p-3 ring-1 ring-tertiary/25'}>
      {!compact && (
        <p className="flex items-center gap-1.5 text-xs font-semibold text-tertiary">
          <Crosshair className="h-3.5 w-3.5" /> {t('entryReasons.title')}
          {trade.is_standard_setup && <span className="rounded-full bg-profit/15 px-2 py-0.5 text-[10px] text-profit">{t('entryReasons.standardSetup')}</span>}
        </p>
      )}
      {groups.map(([method, factors]) => (
        <div key={method} className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="rounded-md bg-surface-3 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted">{displayValue(method)}</span>
          {factors.map((factor) => (
            <span key={factor} className="rounded-full bg-tertiary/15 px-2 py-0.5 text-tertiary">{displayValue(factor)}</span>
          ))}
        </div>
      ))}
      {hasContext && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
          {trade.volatility_pattern && (
            <span>{t('entryReasons.pattern')} <span className="text-text">{displayValue(trade.volatility_pattern)}</span></span>
          )}
          {trade.trend_large && (
            <span className="inline-flex items-center gap-1">{t('entryReasons.largeTf')} <TrendCell timeframe={trade.trend_large_tf} trend={trade.trend_large} /></span>
          )}
          {trade.trend_small && (
            <span className="inline-flex items-center gap-1">{t('entryReasons.smallTf')} <TrendCell timeframe={trade.trend_small_tf} trend={trade.trend_small} /></span>
          )}
        </div>
      )}
    </div>
  );
}
