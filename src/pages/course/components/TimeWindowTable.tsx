import { Clock } from 'lucide-react';
import type { TimeWindow } from '../../../types/course';
import { i18n } from '../../../i18n';

export function TimeWindowTable({ windows }: { windows: TimeWindow[] }) {
  return (
    <section>
      <h4 className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-warn">
        <Clock className="h-3.5 w-3.5" />
        {i18n.t('guide.volatileHours')}
      </h4>
      <div className="overflow-x-auto rounded-xl ring-1 ring-border/50">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface-2/80 text-xs text-muted">
            <tr>
              <th className="px-2.5 py-1.5 font-medium">{i18n.t('guide.timeWindowEvent')}</th>
              <th className="whitespace-nowrap px-2.5 py-1.5 font-medium">{i18n.t('guide.timeWindowSummer')}</th>
              <th className="whitespace-nowrap px-2.5 py-1.5 font-medium">{i18n.t('guide.timeWindowWinter')}</th>
            </tr>
          </thead>
          <tbody>
            {windows.map((window) => (
              <tr key={window.label} className="border-t border-border/40 align-top">
                <td className="px-2.5 py-1.5">
                  <span className="font-medium">{window.label}</span>
                  <span className="block text-xs text-muted">{window.note}</span>
                </td>
                <td className="whitespace-nowrap px-2.5 py-1.5 font-semibold tabular-nums">{window.summer}</td>
                <td className="whitespace-nowrap px-2.5 py-1.5 font-semibold tabular-nums">{window.winter}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-1 text-[11px] text-muted">{i18n.t('guide.timeWindowSeasonNote')}</p>
    </section>
  );
}
