import { EMOJI_GROUPS } from '../../../constants/vent';

export function EmojiPanel({ onPick }: { onPick: (emoji: string) => void }) {
  return (
    <div className="space-y-2 rounded-2xl bg-surface-2 p-2 ring-1 ring-border/50">
      {EMOJI_GROUPS.map((group) => (
        <div key={group.label}>
          <p className="mb-1 px-1 text-[10px] font-semibold uppercase tracking-wide text-muted">{group.label}</p>
          <div className="flex flex-wrap">
            {group.emojis.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => onPick(emoji)}
                className="rounded-lg p-1 text-xl leading-none transition-transform hover:scale-125 hover:bg-surface-3"
                aria-label={`Chèn ${emoji}`}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
