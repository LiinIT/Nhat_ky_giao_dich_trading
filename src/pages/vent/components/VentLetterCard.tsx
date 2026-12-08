import { useState } from 'react';
import { BookHeart, ChevronDown } from 'lucide-react';
import { VENT_LETTER } from '../../../constants/ventLetter';
import { i18n } from '../../../i18n';

const COLLAPSED_PARAGRAPHS = 2;

export function VentLetterCard() {
  const [isExpanded, setIsExpanded] = useState(false);
  const paragraphs = i18n.language === 'en' ? VENT_LETTER.en : VENT_LETTER.vi;
  const shown = isExpanded ? paragraphs : paragraphs.slice(0, COLLAPSED_PARAGRAPHS);

  return (
    <figure className="mt-3 space-y-2 rounded-2xl bg-surface-2/60 p-3 text-xs leading-relaxed ring-1 ring-border/50">
      <p className="flex items-center gap-1.5 font-semibold text-text">
        <BookHeart className="h-4 w-4 text-tertiary" /> {i18n.t('social.letterTitle')}
      </p>
      <blockquote className="space-y-2 italic text-text/85">
        {shown.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </blockquote>
      <div className="flex items-center justify-between gap-2">
        <figcaption className="text-[11px] text-muted">— {i18n.t('social.letterSource', { source: VENT_LETTER.source })}</figcaption>
        <button type="button" onClick={() => setIsExpanded((value) => !value)} className="flex items-center gap-0.5 text-[11px] font-medium text-accent hover:underline">
          {isExpanded ? i18n.t('social.letterCollapse') : i18n.t('social.letterExpand')}
          <ChevronDown className={`h-3.5 w-3.5 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
        </button>
      </div>
    </figure>
  );
}
