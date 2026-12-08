import { GitFork } from 'lucide-react';
import type { NewsScenario } from '../../../types/course';
import { i18n } from '../../../i18n';

const CELL = 'px-2.5 py-1.5';

export function NewsScenarioTable({ scenarios }: { scenarios: NewsScenario[] }) {
  return (
    <section>
      <h4 className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-accent">
        <GitFork className="h-3.5 w-3.5" />
        {i18n.t('guide.scenarioTitle')}
      </h4>
      <div className="overflow-x-auto rounded-xl ring-1 ring-border/50">
        <table className="w-full min-w-[34rem] text-left text-xs">
          <thead className="bg-surface-2/80 text-muted">
            <tr>
              <th className={`${CELL} font-medium`}>{i18n.t('guide.scenarioEvent')}</th>
              <th className={`${CELL} whitespace-nowrap font-medium text-profit`}>{i18n.t('guide.scenarioHigher')}</th>
              <th className={`${CELL} whitespace-nowrap font-medium text-loss`}>{i18n.t('guide.scenarioLower')}</th>
              <th className={`${CELL} whitespace-nowrap font-medium`}>{i18n.t('guide.scenarioInLine')}</th>
            </tr>
          </thead>
          <tbody>
            {scenarios.map((scenario) => (
              <tr key={scenario.event} className="border-t border-border/40 align-top">
                <td className={`${CELL} font-medium`}>{scenario.event}</td>
                <td className={CELL}>{scenario.higher}</td>
                <td className={CELL}>{scenario.lower}</td>
                <td className={`${CELL} text-muted`}>{scenario.inLine}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-1 text-[11px] text-muted">{i18n.t('guide.scenarioInverseNote')}</p>
    </section>
  );
}
