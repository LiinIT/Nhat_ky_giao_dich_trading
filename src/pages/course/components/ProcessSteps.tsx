import { Route } from 'lucide-react';
import { Card } from '../../../components/Card';
import { TRADING_PROCESS, TRADING_PROCESS_EXAMPLE } from '../../../constants/course';
import { CandleDiagram } from './CandleDiagram';
import { ProcessStepCard } from './ProcessStepCard';
import { i18n } from '../../../i18n';

export function ProcessSteps() {
  return (
    <Card title={i18n.t('guide.n8StepProcessEvery')}>
      <p className="mb-3 flex items-center gap-1.5 text-sm text-muted">
        <Route className="h-4 w-4 text-accent" /> {i18n.t('guide.followOrderBeforeEvery')}
      </p>
      <section className="mb-4 rounded-2xl bg-surface-2/50 p-3 ring-1 ring-border/40">
        <h3 className="text-sm font-semibold">{i18n.t('guide.processOverview')}</h3>
        <p className="mb-2 text-xs text-muted">{i18n.t('guide.processOverviewHint')}</p>
        <CandleDiagram diagram={TRADING_PROCESS_EXAMPLE} />
      </section>
      <ol className="space-y-2">
        {TRADING_PROCESS.map((step, index) => (
          <ProcessStepCard key={step.title} step={step} index={index} />
        ))}
      </ol>
    </Card>
  );
}
