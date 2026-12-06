import { AlertTriangle, BookOpenCheck, Eye, Lightbulb, NotebookPen, Puzzle, Sprout, Target } from 'lucide-react';
import type { Concept } from '../../../types/course';
import { CandleDiagram } from './CandleDiagram';
import { ConceptSection } from './ConceptSection';

export function ConceptBody({ concept }: { concept: Concept }) {
  return (
    <div className="grid gap-4 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div className="space-y-3">
        {concept.diagram && <CandleDiagram diagram={concept.diagram} />}
        <div className="rounded-2xl bg-accent/10 p-3 ring-1 ring-accent/25">
          <ConceptSection title="Ví dụ" Icon={BookOpenCheck} text={concept.example} />
        </div>
        {concept.journalFactor && (
          <p className="flex items-center gap-1.5 text-xs text-muted">
            <NotebookPen className="h-3.5 w-3.5" />
            Trong Nhật ký: chọn yếu tố <span className="rounded-md bg-surface-3 px-1.5 py-0.5 font-medium text-text">{concept.journalFactor}</span>
          </p>
        )}
      </div>
      <div className="space-y-3">
        <ConceptSection title="Cách nhận diện" Icon={Eye} items={concept.identify} />
        <ConceptSection title="Thành phần" Icon={Puzzle} items={concept.parts} />
        <ConceptSection title="Cách sử dụng" Icon={Target} items={concept.use} tone="text-profit" />
        <ConceptSection title="Tại sao hiệu quả" Icon={Lightbulb} text={concept.why} tone="text-warn" />
        <ConceptSection title="Vì sao hình thành" Icon={Sprout} text={concept.origin} tone="text-tertiary" />
        <ConceptSection title="Lỗi hay gặp" Icon={AlertTriangle} items={concept.mistakes} tone="text-loss" />
      </div>
    </div>
  );
}
