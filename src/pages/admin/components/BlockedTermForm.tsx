import { useState, type FormEvent } from 'react';
import { Plus } from 'lucide-react';
import { BLOCKED_TERM_CATEGORIES, BLOCKED_TERM_CATEGORY_LABELS } from '../../../constants/vent';
import { useAddBlockedTerm } from '../../../hooks/useVent';
import type { BlockedTermCategory } from '../../../types/vent';
import { i18n } from '../../../i18n';

export function BlockedTermForm() {
  const addTerm = useAddBlockedTerm();
  const [term, setTerm] = useState('');
  const [category, setCategory] = useState<BlockedTermCategory>('solicit');
  const [matchAccents, setMatchAccents] = useState(false);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = term.trim();
    if (trimmed.length < 2) return;
    addTerm.mutate({ term: trimmed, category, match_accents: matchAccents }, { onSuccess: () => setTerm('') });
  };

  return (
    <form onSubmit={submit} className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <input className="input min-w-0 flex-1" placeholder={i18n.t('social.wordPhraseEG')} maxLength={60} value={term} onChange={(event) => setTerm(event.target.value)} />
        <select className="input w-auto" value={category} onChange={(event) => setCategory(event.target.value as BlockedTermCategory)}>
          {BLOCKED_TERM_CATEGORIES.map((item) => (
            <option key={item} value={item}>
              {BLOCKED_TERM_CATEGORY_LABELS[item]}
            </option>
          ))}
        </select>
        <button type="submit" className="btn-primary inline-flex items-center gap-1" disabled={term.trim().length < 2 || addTerm.isPending}>
          <Plus className="h-4 w-4" /> {i18n.t('social.add')}
        </button>
      </div>
      <label className="flex items-center gap-2 text-xs text-muted">
        <input type="checkbox" checked={matchAccents} onChange={(event) => setMatchAccents(event.target.checked)} />
        {i18n.t('social.matchAccentsExactlyVietnamese')}
      </label>
      {addTerm.error && <p className="text-xs text-loss">{addTerm.error.message}</p>}
    </form>
  );
}
