import type { NewsItem } from '../../../types/news';
import { BiasBadge } from '../../../components/Badges';
import { useAiUnlock } from '../../../hooks/aiUnlock';

export function BiasSuggestion({ item }: { item: NewsItem }) {
  const { isUnlocked } = useAiUnlock();
  if (isUnlocked && item.ai_bias) {
    return (
      <div className="max-w-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="rounded-full bg-tertiary/15 px-1.5 py-0.5 text-[10px] font-semibold text-tertiary" >AI</span>
          <BiasBadge bias={item.ai_bias} />
          {(item.ai_assets ?? []).map((asset) => (
            <span key={asset} className="text-[11px] text-muted">{asset}</span>
          ))}
        </div>
        {item.ai_summary && <p className="mt-1 text-xs leading-snug text-muted">{item.ai_summary}</p>}
      </div>
    );
  }
  if (item.auto_bias && item.auto_bias !== 'neutral') return <BiasBadge bias={item.auto_bias} />;
  return <span className="text-muted">—</span>;
}
