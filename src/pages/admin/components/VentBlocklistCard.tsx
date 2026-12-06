import { X } from 'lucide-react';
import { Card } from '../../../components/Card';
import { ErrorState, LoadingState } from '../../../components/StateViews';
import { BLOCKED_TERM_CATEGORIES, BLOCKED_TERM_CATEGORY_LABELS } from '../../../constants/vent';
import { useBlockedTerms, useDeleteBlockedTerm } from '../../../hooks/useVent';
import { BlockedTermForm } from './BlockedTermForm';
import { i18n } from '../../../i18n';

export function VentBlocklistCard() {
  const { data: terms = [], isLoading, error, refetch } = useBlockedTerms();
  const deleteTerm = useDeleteBlockedTerm();

  return (
    <Card title={i18n.t('social.ventCornerBlacklist', { count: terms.length })}>
      <p className="mb-3 text-xs text-muted">
        {i18n.t('social.postsContainingKeywordsBelow')}
        {i18n.t('social.caseInsensitive')}
      </p>
      <BlockedTermForm />
      {isLoading && <LoadingState />}
      {error && <ErrorState error={error} onRetry={() => refetch()} />}
      <div className="mt-4 space-y-3">
        {BLOCKED_TERM_CATEGORIES.map((category) => {
          const items = terms.filter((term) => term.category === category);
          if (!items.length) return null;
          return (
            <section key={category}>
              <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
                {BLOCKED_TERM_CATEGORY_LABELS[category]} · {items.length}
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {items.map((item) => (
                  <span key={item.id} className="inline-flex items-center gap-1 rounded-full bg-surface-2 py-0.5 pl-2.5 pr-1 text-xs ring-1 ring-border/50">
                    {item.term}
                    {item.match_accents && <span className="text-[10px] text-tertiary">{i18n.t('social.accents')}</span>}
                    <button
                      type="button"
                      className="rounded-full p-0.5 text-muted hover:bg-loss/15 hover:text-loss"
                      disabled={deleteTerm.isPending}
                      onClick={() => deleteTerm.mutate(item.id)}
                      aria-label={i18n.t('social.unblock', { term: item.term })}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </Card>
  );
}
