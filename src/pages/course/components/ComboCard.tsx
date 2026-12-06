import { Ban, Crosshair, Flag, ListOrdered, ShieldAlert } from 'lucide-react';
import type { Combo } from '../../../types/course';
import { Card } from '../../../components/Card';
import { comboAnchorId } from '../../../utils/courseAnchors';
import { CandleDiagram } from './CandleDiagram';
import { ComboDistinctions } from './ComboDistinctions';
import { ComboExamples } from './ComboExamples';
import { ConceptSection } from './ConceptSection';
import { TradePlanRow } from './TradePlanRow';

const LEVEL_STYLES: Record<Combo['level'], string> = {
  'Trung bình': 'bg-warn/15 text-warn',
  'Nâng cao': 'bg-loss/15 text-loss',
};

export function ComboCard({ combo }: { combo: Combo }) {
  return (
    <div id={comboAnchorId(combo.id)} className="scroll-mt-4">
      <Card>
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <h3 className="font-semibold">{combo.name}</h3>
          <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${LEVEL_STYLES[combo.level]}`}>{combo.level}</span>
        </div>
        <p className="mb-3 text-sm text-muted">{combo.summary}</p>
        <div className="mb-3 flex flex-wrap gap-1.5">
          {combo.ingredients.map((item) => (
            <span key={item} className="rounded-full bg-accent/10 px-2 py-0.5 text-[11px] font-medium text-accent ring-1 ring-accent/25">{item}</span>
          ))}
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-3">
            {combo.diagram && <CandleDiagram diagram={combo.diagram} />}
            <ol className="space-y-1.5">
              <li className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-accent">
                <ListOrdered className="h-3.5 w-3.5" /> Các bước
              </li>
              {combo.steps.map((step, index) => (
                <li key={step} className="flex gap-2 text-sm">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent text-[11px] font-bold text-on-accent">{index + 1}</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="space-y-3">
            <div className="space-y-1.5 rounded-2xl bg-surface-2/60 p-3">
              <TradePlanRow Icon={Crosshair} label="Vào lệnh" value={combo.entry} tone="text-accent" />
              <TradePlanRow Icon={ShieldAlert} label="Cắt lỗ" value={combo.stopLoss} tone="text-loss" />
              <TradePlanRow Icon={Flag} label="Chốt lời" value={combo.target} tone="text-profit" />
            </div>
            <div className="rounded-2xl bg-accent/10 p-3 ring-1 ring-accent/25">
              <ConceptSection title="Ví dụ" Icon={ListOrdered} text={combo.example} />
            </div>
            <ConceptSection title="Không vào khi" Icon={Ban} items={combo.avoid} tone="text-loss" />
          </div>
        </div>
        <ComboDistinctions comboId={combo.id} />
        {combo.examples && combo.examples.length > 0 && <ComboExamples examples={combo.examples} />}
      </Card>
    </div>
  );
}
