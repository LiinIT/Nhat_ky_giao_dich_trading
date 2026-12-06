import { MOODS } from '../../../constants/vent';
import type { Mood } from '../../../types/vent';
import { i18n } from '../../../i18n';

export function MoodPicker({ value, onChange }: { value: Mood | null; onChange: (mood: Mood) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={i18n.t('social.mood')}>
      {MOODS.map((mood) => {
        const isActive = value === mood.value;
        return (
          <button
            key={mood.value}
            type="button"
            role="radio"
            aria-checked={isActive}
            onClick={() => onChange(mood.value)}
            title={mood.label}
            className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-sm ring-1 transition-colors ${isActive ? 'bg-accent/15 ring-accent' : 'ring-border/50 hover:ring-accent/40'}`}
          >
            <span className="text-lg leading-none">{mood.emoji}</span>
            <span className={`text-xs ${isActive ? 'text-accent' : 'text-muted'}`}>{mood.label}</span>
          </button>
        );
      })}
    </div>
  );
}
