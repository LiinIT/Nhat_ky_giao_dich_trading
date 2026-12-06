import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import type { Deviation, Move, ReleaseScenarios as Scenarios, ScenarioImpact } from '../../../utils/releaseImpact';
import { i18n } from '../../../i18n';

const MOVE_STYLES: Record<Move, { Icon: typeof ArrowUpRight; className: string; label: string }> = {
  up: { Icon: ArrowUpRight, className: 'bg-profit/20 text-profit', label: i18n.t('news.up') },
  down: { Icon: ArrowDownRight, className: 'bg-loss/20 text-loss', label: i18n.t('news.down') },
  flat: { Icon: Minus, className: 'bg-surface-3 text-muted', label: i18n.t('news.littleImpact') },
};

function MoveChip({ asset, move }: { asset: string; move: Move }) {
  const { Icon, className, label } = MOVE_STYLES[move];
  return (
    <span className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ${className}`} title={`${asset} ${label}`}>
      {asset}
      <Icon className="h-3 w-3" />
    </span>
  );
}

interface ScenarioRowProps {
  label: string;
  impact: ScenarioImpact;
  isHighlighted: boolean;
  highlightLabel: string;
}

function ScenarioRow({ label, impact, isHighlighted, highlightLabel }: ScenarioRowProps) {
  return (
    <div className={`rounded-xl px-2.5 py-2 ${isHighlighted ? 'bg-surface ring-2 ring-accent' : 'bg-surface/70'}`}>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-semibold">{label}</span>
        {isHighlighted && <span className="rounded-full bg-accent px-1.5 py-0.5 text-[9px] font-bold text-on-accent">{highlightLabel}</span>}
        <span className="ml-auto flex gap-1">
          <MoveChip asset="XAUUSD" move={impact.gold} />
          <MoveChip asset="NQ" move={impact.nasdaq} />
        </span>
      </div>
      <p className="mt-0.5 text-[10px] leading-snug text-muted">{impact.note}</p>
    </div>
  );
}

interface ReleaseScenariosProps {
  scenarios: Scenarios;
  deviation: { deviation: Deviation; basis: 'actual' | 'crowd' } | null;
}

export function ReleaseScenarios({ scenarios, deviation }: ReleaseScenariosProps) {
  const highlightLabel = deviation?.basis === 'actual' ? i18n.t('news.happened') : i18n.t('news.crowdLeans');
  return (
    <div className="mb-3 space-y-1.5">
      <p className="text-[11px] font-semibold text-muted">
        {i18n.t('news.xauusdNqScenarios')} {scenarios.isDirect ? '' : i18n.t('news.newsIndirect', { currency: scenarios.currency })}
      </p>
      <ScenarioRow label={i18n.t('news.higherThanForecast')} impact={scenarios.higher} isHighlighted={deviation?.deviation === 'higher'} highlightLabel={highlightLabel} />
      <ScenarioRow label={i18n.t('news.lowerThanForecast')} impact={scenarios.lower} isHighlighted={deviation?.deviation === 'lower'} highlightLabel={highlightLabel} />
      {deviation?.deviation === 'inline' && (
        <p className="text-[10px] text-muted">{deviation.basis === 'actual' ? i18n.t('news.figureLineForecastUsually') : i18n.t('news.crowdBetsForecastLow')}</p>
      )}
    </div>
  );
}
