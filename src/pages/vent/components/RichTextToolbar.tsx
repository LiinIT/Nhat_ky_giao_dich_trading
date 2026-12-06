import { Bold, Italic, Smile } from 'lucide-react';
import { TEXT_COLORS } from '../../../constants/vent';
import type { RichTag } from '../../../types/vent';
import { ToolbarButton } from './ToolbarButton';
import { i18n } from '../../../i18n';

interface RichTextToolbarProps {
  isEmojiOpen: boolean;
  onFormat: (tag: RichTag) => void;
  onToggleEmoji: () => void;
}

export function RichTextToolbar({ isEmojiOpen, onFormat, onToggleEmoji }: RichTextToolbarProps) {
  return (
    <div className="flex flex-wrap items-center gap-1 rounded-xl bg-surface-2/70 px-1.5 py-1">
      <ToolbarButton Icon={Bold} label={i18n.t('social.bold')} onClick={() => onFormat('b')} />
      <ToolbarButton Icon={Italic} label={i18n.t('social.italic')} onClick={() => onFormat('i')} />
      <span className="mx-1 h-5 w-px bg-border" />
      {TEXT_COLORS.map((color) => (
        <button
          key={color.tag}
          type="button"
          title={i18n.t('social.text', { toLowerCase: color.label.toLowerCase() })}
          aria-label={i18n.t('social.text', { toLowerCase: color.label.toLowerCase() })}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => onFormat(color.tag)}
          className="rounded-full p-1 hover:bg-surface-3"
        >
          <span className={`block h-4 w-4 rounded-full ring-1 ring-black/10 ${color.swatchClass}`} />
        </button>
      ))}
      <span className="mx-1 h-5 w-px bg-border" />
      <ToolbarButton Icon={Smile} label={i18n.t('social.insertEmotion')} isActive={isEmojiOpen} onClick={onToggleEmoji} />
    </div>
  );
}
