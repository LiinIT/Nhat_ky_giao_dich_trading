import { Lightbulb } from 'lucide-react';

export function WritingPromptHint({ prompt, onNext }: { prompt: string; onNext: () => void }) {
  return (
    <div className="flex items-center justify-between gap-2 text-xs text-muted">
      <span className="flex items-center gap-1.5">
        <Lightbulb className="h-3.5 w-3.5 shrink-0 text-warn" /> Gợi ý: {prompt}
      </span>
      <button type="button" className="shrink-0 text-accent hover:underline" onClick={onNext}>
        Gợi ý khác
      </button>
    </div>
  );
}
