import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Images } from 'lucide-react';
import { CHART_SOURCE_HANDLES } from '../../../constants/course/comboExamples';
import { log } from '../../../lib/logger';
import type { ComboExample } from '../../../types/course';
import { ComboExampleCard } from './ComboExampleCard';
import { ComboExampleLightbox } from './ComboExampleLightbox';

export function ComboExamples({ examples }: { examples: ComboExample[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const sources = [...new Set(examples.map((example) => CHART_SOURCE_HANDLES[example.source]))];

  const openExample = (index: number) => {
    log.d(`[ComboExamples] open image=${examples[index].image}`);
    setOpenIndex(index);
  };

  return (
    <details className="group mt-4 border-t border-border/50 pt-3">
      <summary className="flex cursor-pointer list-none items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-accent">
        <Images className="h-3.5 w-3.5" />
        Ví dụ thực tế ({examples.length} chart)
        <span className="ml-auto text-[11px] font-normal normal-case text-muted group-open:hidden">Bấm để xem</span>
      </summary>
      <p className="mt-2 text-[11px] text-muted">
        Nguồn chart: {sources.join(', ')}. Phân tích lý do vào lệnh do Nhật ký biên soạn để học, không phải tín hiệu giao dịch. Bấm vào hình để xem lớn.
      </p>
      <div className="mt-3 space-y-3">
        {examples.map((example, index) => (
          <ComboExampleCard key={example.image} example={example} onOpen={() => openExample(index)} />
        ))}
      </div>
      <AnimatePresence>
        {openIndex !== null && (
          <ComboExampleLightbox examples={examples} index={openIndex} onNavigate={setOpenIndex} onClose={() => setOpenIndex(null)} />
        )}
      </AnimatePresence>
    </details>
  );
}
