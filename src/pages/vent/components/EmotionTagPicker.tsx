import { EMOTION_TAGS, VENT_MAX_EMOTIONS } from '../../../constants/vent';
import { displayValue } from '../../../i18n/valueLabels';

export function EmotionTagPicker({ value, onChange }: { value: string[]; onChange: (tags: string[]) => void }) {
  const isFull = value.length >= VENT_MAX_EMOTIONS;
  const toggle = (tag: string) => onChange(value.includes(tag) ? value.filter((item) => item !== tag) : [...value, tag]);

  return (
    <div className="flex flex-wrap gap-1.5">
      {EMOTION_TAGS.map((tag) => {
        const isActive = value.includes(tag);
        return (
          <button
            key={tag}
            type="button"
            aria-pressed={isActive}
            disabled={!isActive && isFull}
            onClick={() => toggle(tag)}
            className={`rounded-full px-2.5 py-0.5 text-xs ring-1 transition-colors disabled:opacity-40 ${isActive ? 'bg-tertiary/20 text-text ring-tertiary' : 'text-muted ring-border/50 hover:text-text'}`}
          >
            {displayValue(tag)}
          </button>
        );
      })}
    </div>
  );
}
