import { useState } from 'react';
import { EMOJI_GROUPS } from '../../../constants/vent';
import { i18n } from '../../../i18n';

export function EmojiPanel({ onPick }: { onPick: (emoji: string) => void }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const group = EMOJI_GROUPS[activeIndex];

  return (
    <div className="rounded-2xl bg-surface-2 p-2 ring-1 ring-border/50">
      <div className="mb-1.5 flex gap-1 overflow-x-auto border-b border-border/50 pb-1.5" role="tablist" aria-label={i18n.t('social.emojiSet')}>
        {EMOJI_GROUPS.map((item, index) => (
          <button
            key={item.label}
            type="button"
            role="tab"
            aria-selected={index === activeIndex}
            title={item.label}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => setActiveIndex(index)}
            className={`shrink-0 rounded-lg px-2 py-1 text-lg leading-none transition-colors ${index === activeIndex ? 'bg-accent/20' : 'opacity-60 hover:bg-surface-3 hover:opacity-100'}`}
          >
            {item.icon}
          </button>
        ))}
      </div>
      <p className="mb-1 px-1 text-[10px] font-semibold uppercase tracking-wide text-muted">{group.label}</p>
      <div className="flex flex-wrap" role="tabpanel">
        {group.emojis.map((emoji) => (
          <button
            key={emoji}
            type="button"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => onPick(emoji)}
            className="rounded-lg p-1 text-xl leading-none transition-transform hover:scale-125 hover:bg-surface-3"
            aria-label={i18n.t('social.insert', { emoji })}
          >
            {emoji}
          </button>
        ))}
      </div>
    </div>
  );
}
