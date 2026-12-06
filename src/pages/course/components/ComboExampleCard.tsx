import { ExternalLink } from 'lucide-react';
import { CHART_SOURCE_HANDLES } from '../../../constants/course/comboExamples';
import type { ComboExample } from '../../../types/course';

const DIRECTION_STYLES: Record<ComboExample['direction'], string> = {
  Mua: 'bg-profit/15 text-profit',
  Bán: 'bg-loss/15 text-loss',
  'Hai chiều': 'bg-warn/15 text-warn',
};

function lessonImageUrl(image: string): string {
  return `${import.meta.env.BASE_URL}lessons/${image}`;
}

export function ComboExampleCard({ example }: { example: ComboExample }) {
  const imageUrl = lessonImageUrl(example.image);

  return (
    <article className="overflow-hidden rounded-2xl bg-surface-2/60 ring-1 ring-border/50">
      <a href={imageUrl} target="_blank" rel="noreferrer" className="group relative block bg-black/20" title="Mở hình gốc">
        <img src={imageUrl} alt={`Chart ${example.title} — nguồn ${example.source}`} loading="lazy" className="aspect-[4/5] w-full object-cover object-top" />
        <span className="absolute right-2 top-2 rounded-full bg-black/60 p-1.5 text-white opacity-0 transition-opacity group-hover:opacity-100">
          <ExternalLink className="h-3.5 w-3.5" />
        </span>
      </a>
      <div className="space-y-2 p-3">
        <div className="flex flex-wrap items-center gap-2">
          <h5 className="text-sm font-semibold">{example.title}</h5>
          <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${DIRECTION_STYLES[example.direction]}`}>{example.direction}</span>
        </div>
        <ol className="list-decimal space-y-1 pl-4 text-sm leading-relaxed">
          {example.reasons.map((reason) => (
            <li key={reason}>{reason}</li>
          ))}
        </ol>
        {example.plan && <p className="rounded-xl bg-accent/10 px-2.5 py-1.5 text-xs tabular-nums text-accent">{example.plan}</p>}
        <p className="text-[11px] text-muted">Chart: {CHART_SOURCE_HANDLES[example.source]}</p>
      </div>
    </article>
  );
}
