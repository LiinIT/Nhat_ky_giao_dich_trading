import { CHART_SOURCE_HANDLES } from '../../../constants/course/comboExamples';
import { displayValue } from '../../../i18n/valueLabels';
import type { ComboExample } from '../../../types/course';

const DIRECTION_STYLES: Record<ComboExample['direction'], string> = {
  Mua: 'bg-profit/15 text-profit',
  Bán: 'bg-loss/15 text-loss',
  'Hai chiều': 'bg-warn/15 text-warn',
};

export function ComboExampleInfo({ example }: { example: ComboExample }) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <h5 className="font-semibold">{example.title}</h5>
        <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${DIRECTION_STYLES[example.direction]}`}>{displayValue(example.direction)}</span>
      </div>
      <ol className="list-decimal space-y-1.5 pl-4 text-sm leading-relaxed">
        {example.reasons.map((reason) => (
          <li key={reason}>{reason}</li>
        ))}
      </ol>
      {example.plan && <p className="rounded-xl bg-accent/10 px-2.5 py-1.5 text-xs tabular-nums text-accent">{example.plan}</p>}
      <p className="text-[11px] text-muted">Chart: {CHART_SOURCE_HANDLES[example.source]}</p>
    </div>
  );
}
