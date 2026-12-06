import { EMOTION_TAGS } from '../../../constants/vent';
import { i18n } from '../../../i18n';
import { displayValue } from '../../../i18n/valueLabels';

export function EmotionFilter({ value, onChange }: { value: string | null; onChange: (emotion: string | null) => void }) {
  const chip = (label: string, emotion: string | null) => {
    const isActive = value === emotion;
    return (
      <button
        key={label}
        type="button"
        aria-pressed={isActive}
        onClick={() => onChange(emotion)}
        className={`shrink-0 rounded-full px-3 py-1 text-xs transition-colors ${isActive ? 'bg-accent text-on-accent' : 'bg-surface-2 text-muted hover:text-text'}`}
      >
        {label}
      </button>
    );
  };

  return (
    <div className="flex gap-1.5 overflow-x-auto pb-1">
      {chip(i18n.t('social.all'), null)}
      {EMOTION_TAGS.map((tag) => chip(displayValue(tag), tag))}
    </div>
  );
}
