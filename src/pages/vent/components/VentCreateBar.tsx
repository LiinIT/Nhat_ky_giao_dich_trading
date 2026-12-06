import { PenLine } from 'lucide-react';
import { stripRichText } from '../../../utils/richText';
import { i18n } from '../../../i18n';

export function VentCreateBar({ draftContent, onOpen }: { draftContent: string; onOpen: () => void }) {
  const draftPreview = stripRichText(draftContent).trim();

  return (
    <div className="flex items-center gap-3 rounded-2xl bg-surface/80 p-3 ring-1 ring-border/50">
      <span className="text-2xl leading-none">💭</span>
      <button type="button" onClick={onOpen} className="min-w-0 flex-1 truncate rounded-full bg-surface-2 px-4 py-2 text-left text-sm text-muted hover:text-text">
        {draftPreview ? i18n.t('social.draft', { draftPreview }) : i18n.t('social.howWasDay')}
      </button>
      <button type="button" onClick={onOpen} className="btn-primary inline-flex shrink-0 items-center gap-1.5">
        <PenLine className="h-4 w-4" /> {i18n.t('social.createPost')}
      </button>
    </div>
  );
}
