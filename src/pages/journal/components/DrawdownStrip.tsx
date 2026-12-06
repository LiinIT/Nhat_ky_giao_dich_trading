import type { TradeStats } from '../../../utils/stats';
import { formatPercent, formatSigned, valueTone } from '../../../utils/format';
import { i18n } from '../../../i18n';

export function DrawdownStrip({ stats }: { stats: TradeStats }) {
  const items = [
    { label: i18n.t('journal.totalR'), value: formatSigned(stats.totalR, 'R'), tone: valueTone(stats.totalR) },
    { label: 'Win rate', value: formatPercent(stats.winRate), tone: 'text-text' },
    { label: i18n.t('journal.currentDd'), value: formatSigned(stats.currentDrawdownR, 'R'), tone: stats.currentDrawdownR < 0 ? 'text-loss' : 'text-muted' },
    { label: 'Max DD', value: formatSigned(stats.maxDrawdownR, 'R'), tone: 'text-loss' },
    { label: i18n.t('journal.longestLosingStreak'), value: String(stats.longestLossStreak), tone: 'text-warn' },
  ];

  return (
    <div className="mb-4 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-5">
      {items.map((item) => (
        <div key={item.label} className="bg-surface px-4 py-2">
          <p className="text-xs text-muted">{item.label}</p>
          <p className={`font-semibold ${item.tone}`}>{item.value}</p>
        </div>
      ))}
    </div>
  );
}
