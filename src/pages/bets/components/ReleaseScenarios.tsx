import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import type { Deviation, Move, ReleaseScenarios as Scenarios, ScenarioImpact } from '../../../utils/releaseImpact';

const MOVE_STYLES: Record<Move, { Icon: typeof ArrowUpRight; className: string; label: string }> = {
  up: { Icon: ArrowUpRight, className: 'bg-profit/20 text-profit', label: 'tăng' },
  down: { Icon: ArrowDownRight, className: 'bg-loss/20 text-loss', label: 'giảm' },
  flat: { Icon: Minus, className: 'bg-surface-3 text-muted', label: 'ít ảnh hưởng' },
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
  const highlightLabel = deviation?.basis === 'actual' ? 'Đã xảy ra' : 'Đám đông nghiêng';
  return (
    <div className="mb-3 space-y-1.5">
      <p className="text-[11px] font-semibold text-muted">
        Kịch bản XAUUSD &amp; NQ {scenarios.isDirect ? '' : `(tin ${scenarios.currency} — gián tiếp)`}
      </p>
      <ScenarioRow label="Cao hơn kỳ vọng" impact={scenarios.higher} isHighlighted={deviation?.deviation === 'higher'} highlightLabel={highlightLabel} />
      <ScenarioRow label="Thấp hơn kỳ vọng" impact={scenarios.lower} isHighlighted={deviation?.deviation === 'lower'} highlightLabel={highlightLabel} />
      {deviation?.deviation === 'inline' && (
        <p className="text-[10px] text-muted">{deviation.basis === 'actual' ? 'Số liệu ra đúng kỳ vọng — thường ít biến động.' : 'Đám đông cược đúng kỳ vọng — rủi ro bất ngờ thấp.'}</p>
      )}
    </div>
  );
}
