import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import type { Bias, NewsItem } from '../types/news';

interface ImpactChipProps {
  label: string;
  bias: Exclude<Bias, 'neutral'>;
}

function ImpactChip({ label, bias }: ImpactChipProps) {
  const isUp = bias === 'bullish';
  const Icon = isUp ? ArrowUpRight : ArrowDownRight;
  return (
    <span
      className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${
        isUp ? 'bg-profit/15 text-profit' : 'bg-loss/15 text-loss'
      }`}
      title={`${label} ${isUp ? 'tăng' : 'giảm'}`}
    >
      {label}
      <Icon className="h-3 w-3" />
    </span>
  );
}

interface NewsImpactProps {
  item: NewsItem;
  isAiUnlocked: boolean;
  compact?: boolean;
}

export function NewsImpact({ item, isAiUnlocked, compact = false }: NewsImpactProps) {
  const aiBias = isAiUnlocked ? item.ai_bias : null;
  const aiAssets = item.ai_assets ?? [];

  if (aiBias && aiBias !== 'neutral' && aiAssets.length) {
    return (
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-1">
          <span className="rounded-full bg-tertiary/15 px-1.5 py-0.5 text-[10px] font-semibold text-tertiary">AI</span>
          {aiAssets.map((asset) => (
            <ImpactChip key={asset} label={asset} bias={aiBias} />
          ))}
        </div>
        {item.ai_summary && (
          <p className={`text-[11px] leading-snug text-muted ${compact ? 'line-clamp-1' : 'line-clamp-2'}`}>{item.ai_summary}</p>
        )}
      </div>
    );
  }

  const subjects = item.data.subjects ?? [];
  if (!subjects.length) return null;
  const bias = item.auto_bias;
  const hasDirection = bias === 'bullish' || bias === 'bearish';
  return (
    <div className="flex flex-wrap items-center gap-1">
      {subjects.map((subject) =>
        hasDirection ? (
          <ImpactChip key={subject.asset} label={subject.label} bias={bias} />
        ) : (
          <span
            key={subject.asset}
            className="inline-flex items-center rounded-full bg-surface-3 px-2 py-0.5 text-[11px] font-medium text-muted"
            title={`Tin liên quan ${subject.label} — tiêu đề chưa cho biết tăng hay giảm`}
          >
            {subject.label}
          </span>
        ),
      )}
      <span className="text-[10px] text-muted">{hasDirection ? 'theo tiêu đề' : 'liên quan'}</span>
    </div>
  );
}
