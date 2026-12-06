import { useMemo } from 'react';
import type { Trade } from '../../../types/trade';
import { excursionSummary } from '../../../utils/stats';
import { Card } from '../../../components/Card';
import { formatNumber } from '../../../utils/format';
import { i18n } from '../../../i18n';

const MIN_SAMPLE = 5;

function Metric({ label, value, hint }: { label: string; value: number | null; hint: string }) {
  return (
    <div className="rounded-2xl bg-surface-2/60 p-3">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 text-lg font-semibold">{value === null ? '—' : `${formatNumber(value)}R`}</p>
      <p className="text-[11px] text-muted">{hint}</p>
    </div>
  );
}

export function ExcursionCard({ trades }: { trades: Trade[] }) {
  const summary = useMemo(() => excursionSummary(trades), [trades]);
  const leftOnTable =
    summary.avgMfeWinners !== null && summary.avgRWinners !== null ? summary.avgMfeWinners - summary.avgRWinners : null;

  return (
    <Card title="MAE / MFE">
      <div className="grid grid-cols-2 gap-2">
        <Metric label={i18n.t('analysis.avgMaeWinners')} value={summary.avgMaeWinners} hint={i18n.t('analysis.slCouldTighterThan')} />
        <Metric label={i18n.t('analysis.avgMfeWinners')} value={summary.avgMfeWinners} hint={i18n.t('analysis.avgRAchievedR', { avgRWinners: formatNumber(summary.avgRWinners) })} />
        <Metric label={i18n.t('analysis.avgProfitLeftTable')} value={leftOnTable} hint={i18n.t('analysis.mfeRAchievedWinners')} />
        <Metric label={i18n.t('analysis.avgMfeLosers')} value={summary.avgMfeLosers} hint={i18n.t('analysis.howFarLosingTrades')} />
      </div>
      {summary.sampleSize < MIN_SAMPLE && (
        <p className="mt-3 text-xs text-muted">{i18n.t('analysis.onlyTradesHaveMae', { sampleSize: summary.sampleSize, minSample: MIN_SAMPLE })}</p>
      )}
    </Card>
  );
}
