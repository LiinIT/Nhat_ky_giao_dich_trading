import { useRef, useState } from 'react';
import { VENT_MAX_LENGTH } from '../../../constants/vent';
import type { RichTag } from '../../../types/vent';
import { insertText, stripRichText, wrapSelection, type TextEdit } from '../../../utils/richText';
import { EmojiPanel } from './EmojiPanel';
import { RichText } from './RichText';
import { RichTextToolbar } from './RichTextToolbar';
import { i18n } from '../../../i18n';

interface RichTextEditorProps {
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
}

export function RichTextEditor({ value, placeholder, onChange }: RichTextEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [isEmojiOpen, setIsEmojiOpen] = useState(false);
  const hasFormatting = stripRichText(value) !== value;

  const applyEdit = (edit: (start: number, end: number) => TextEdit) => {
    const textarea = textareaRef.current;
    const start = textarea?.selectionStart ?? value.length;
    const end = textarea?.selectionEnd ?? value.length;
    const next = edit(start, end);
    if (next.value.length > VENT_MAX_LENGTH) return;
    onChange(next.value);
    requestAnimationFrame(() => {
      textareaRef.current?.focus();
      textareaRef.current?.setSelectionRange(next.selectionStart, next.selectionEnd);
    });
  };

  const format = (tag: RichTag) => {
    applyEdit((start, end) => wrapSelection(value, start, end, tag));
  };

  const insertEmoji = (emoji: string) => {
    applyEdit((start, end) => insertText(value, start, end, emoji));
  };

  return (
    <div className="space-y-1.5">
      <RichTextToolbar
        isEmojiOpen={isEmojiOpen}
        onFormat={format}
        onToggleEmoji={() => setIsEmojiOpen((open) => !open)}
      />
      {isEmojiOpen && <EmojiPanel onPick={insertEmoji} />}
      <textarea
        ref={textareaRef}
        rows={6}
        className="input"
        maxLength={VENT_MAX_LENGTH}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={i18n.t('social.ventContent')}
      />
      {hasFormatting && (
        <div className="rounded-2xl bg-surface-2/60 p-3 ring-1 ring-border/50">
          <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-muted">{i18n.t('social.preview')}</p>
          <RichText content={value} />
        </div>
      )}
      <p className="flex justify-between gap-2 text-[11px] text-muted">
        <span>{i18n.t('social.selectTextThenClick')}</span>
        <span className="tabular-nums">
          {value.length}/{VENT_MAX_LENGTH}
        </span>
      </p>
    </div>
  );
}
