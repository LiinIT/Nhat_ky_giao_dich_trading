import { Maximize2 } from 'lucide-react';
import type { ComboExample } from '../../../types/course';
import { lessonImageUrl } from '../../../utils/lessonImage';
import { ComboExampleInfo } from './ComboExampleInfo';
import { i18n } from '../../../i18n';

export function ComboExampleCard({ example, onOpen }: { example: ComboExample; onOpen: () => void }) {
  return (
    <article className="grid overflow-hidden rounded-2xl bg-surface-2/60 ring-1 ring-border/50 md:grid-cols-2">
      <button type="button" onClick={onOpen} className="group relative block self-start bg-black/20" aria-label={i18n.t('guide.viewChartLarger', { title: example.title })}>
        <img src={lessonImageUrl(example.image)} alt={i18n.t('guide.chartSource', { title: example.title, source: example.source })} loading="lazy" className="h-auto w-full" />
        <span className="absolute right-2 top-2 flex items-center gap-1 rounded-full bg-black/60 px-2 py-1 text-[11px] text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
          <Maximize2 className="h-3.5 w-3.5" /> {i18n.t('guide.viewLarger')}
        </span>
      </button>
      <div className="p-4 md:sticky md:top-4 md:self-start">
        <ComboExampleInfo example={example} />
      </div>
    </article>
  );
}
