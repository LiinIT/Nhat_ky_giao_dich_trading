import { i18n } from '../../../i18n';

interface QuizTypeSlideProps {
  prompt: string;
  hint: { firstLetter: string; length: number };
  value: string;
  isChecked: boolean;
  onChange: (value: string) => void;
  onSubmit: () => void;
}

export function QuizTypeSlide({ prompt, hint, value, isChecked, onChange, onSubmit }: QuizTypeSlideProps) {
  return (
    <div>
      <p className="mb-3 text-sm font-medium leading-relaxed">{prompt}</p>
      <input
        autoFocus
        value={value}
        disabled={isChecked}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => event.key === 'Enter' && !event.nativeEvent.isComposing && onSubmit()}
        placeholder={i18n.t('guide.quizTypePlaceholder')}
        className="w-full rounded-xl bg-surface-2/60 px-3 py-2.5 text-sm ring-1 ring-border/50 outline-none focus:ring-accent disabled:opacity-70"
      />
      <p className="mt-1.5 text-xs text-muted">{i18n.t('guide.quizHint', { letter: hint.firstLetter, count: hint.length })}</p>
    </div>
  );
}
