import { useMemo } from 'react';
import type { Trade } from '../../../types/trade';
import { excursionSummary } from '../../../utils/stats';
import { Card } from '../../../components/Card';
import { formatNumber } from '../../../utils/format';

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
        <Metric label="MAE TB lệnh thắng" value={summary.avgMaeWinners} hint="SL có thể đặt chặt hơn mức này" />
        <Metric label="MFE TB lệnh thắng" value={summary.avgMfeWinners} hint={`R đạt TB: ${formatNumber(summary.avgRWinners)}R`} />
        <Metric label="Lợi nhuận bỏ lỡ TB" value={leftOnTable} hint="MFE − R đạt của lệnh thắng" />
        <Metric label="MFE TB lệnh thua" value={summary.avgMfeLosers} hint="Lệnh thua từng có lãi bao nhiêu" />
      </div>
      {summary.sampleSize < MIN_SAMPLE && (
        <p className="mt-3 text-xs text-muted">Mới có {summary.sampleSize} lệnh nhập MAE/MFE. Cần ≥ {MIN_SAMPLE} để số liệu có ý nghĩa.</p>
      )}
    </Card>
  );
}
