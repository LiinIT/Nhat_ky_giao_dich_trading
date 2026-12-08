import type { Diagram } from '../../../types/course';
import { CandleDiagram } from './CandleDiagram';
import { i18n } from '../../../i18n';

interface QuizTypeSlideProps {
  prompt: string;
  hint: { firstLetter: string; length: number };
  diagram?: Diagram;
  value: string;
  isChecked: boolean;
  onChange: (value: string) => void;
  onSubmit: () => void;
}

export function QuizTypeSlide({ prompt, hint, diagram, value, isChecked, onChange, onSubmit }: QuizTypeSlideProps) {
  return (
    <div>
      {diagram && (
        <div className="mb-3">
          <CandleDiagram diagram={diagram} />
        </div>
      )}
      <p className="mb-3 text-sm font-medium leading-relaxed">{prompt}</p>
      <input
        autoFocus
        value={value}
        disabled={isChecked}
        autoCapitalize="none"
        autoCorrect="off"
        autoComplete="off"
        spellCheck={false}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => event.key === 'Enter' && !event.nativeEvent.isComposing && onSubmit()}
        placeholder={i18n.t('guide.quizTypePlaceholder')}
        className="w-full rounded-xl bg-surface-2/60 px-3 py-2.5 text-sm ring-1 ring-border/50 outline-none focus:ring-accent disabled:opacity-70"
      />
      <p className="mt-1.5 text-xs text-muted">{i18n.t('guide.quizHint', { letter: hint.firstLetter, count: hint.length })}</p>
      <p className="mt-0.5 text-[11px] text-muted">{i18n.t('guide.quizTypeLenient')}</p>
    </div>
  );
}
