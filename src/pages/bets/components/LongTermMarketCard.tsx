import { ExternalLink } from 'lucide-react';
import type { NewsItem } from '../../../types/news';
import { formatDate, formatNumber } from '../../../utils/format';
import { OutcomeBars } from './OutcomeBars';
import { i18n } from '../../../i18n';

const MAX_OUTCOMES = 5;

export function LongTermMarketCard({ market }: { market: NewsItem }) {
  return (
    <article className="flex flex-col rounded-2xl border border-border/70 p-4">
      <a href={market.url ?? '#'} target="_blank" rel="noreferrer" className="group mb-3 inline-flex items-center gap-1.5 text-sm font-medium hover:text-accent">
        {market.title}
        <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-0 transition-opacity group-hover:opacity-100" />
      </a>
      <OutcomeBars outcomes={market.data.outcomes ?? []} limit={MAX_OUTCOMES} />
      <footer className="mt-auto flex justify-between pt-3 text-[11px] text-muted">
        <span>Vol ${formatNumber(market.data.volume ?? 0)}</span>
        <span>{i18n.t('news.ends', { publishedAt: formatDate(market.published_at) })}</span>
      </footer>
    </article>
  );
}
