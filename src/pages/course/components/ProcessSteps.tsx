import { useState } from 'react';
import { Route } from 'lucide-react';
import { Card } from '../../../components/Card';
import { TRADING_PROCESS, TRADING_PROCESS_EXAMPLE } from '../../../constants/course';
import { CandleDiagram } from './CandleDiagram';
import { ProcessStepList } from './ProcessStepList';
import { ProcessStepDetail } from './ProcessStepDetail';
import { i18n } from '../../../i18n';

export function ProcessSteps() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const selectedStep = TRADING_PROCESS[selectedIndex];

  return (
    <Card title={i18n.t('guide.n8StepProcessEvery')}>
      <p className="mb-3 flex items-center gap-1.5 text-sm text-muted">
        <Route className="h-4 w-4 text-accent" /> {i18n.t('guide.followOrderBeforeEvery')}
      </p>
      <div className="grid gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <nav className="md:sticky md:top-4 md:self-start">
          <ProcessStepList steps={TRADING_PROCESS} selectedIndex={selectedIndex} onSelect={setSelectedIndex} />
        </nav>
        <div className="space-y-4 rounded-2xl bg-surface-2/50 p-3 ring-1 ring-border/40">
          <ProcessStepDetail step={selectedStep} index={selectedIndex} count={TRADING_PROCESS.length} onSelect={setSelectedIndex} />
          <section className="border-t border-border/40 pt-3">
            <h4 className="text-sm font-semibold">{i18n.t('guide.processOverview')}</h4>
            <p className="mb-2 text-xs text-muted">{i18n.t('guide.processOverviewHint')}</p>
            <CandleDiagram diagram={TRADING_PROCESS_EXAMPLE} />
          </section>
        </div>
      </div>
    </Card>
  );
}
