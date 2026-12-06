import { useMemo, useState } from 'react';
import type { NewsListProps } from './newsListProps';
import { BiasBadge } from '../../../components/Badges';
import { ReviewCell } from './ReviewCell';
import { formatDateTime } from '../../../utils/format';

export function ArticleList({ items, reviewsByNewsId, onReview }: NewsListProps) {
  const [source, setSource] = useState('');
  const sources = useMemo(() => [...new Set(items.map((item) => item.source))].sort(), [items]);
  const articles = source ? items.filter((item) => item.source === source) : items;

  return (
    <>
      <select className="input mb-3 w-auto" value={source} onChange={(e) => setSource(e.target.value)}>
        <option value="">Tất cả nguồn</option>
        {sources.map((name) => <option key={name} value={name}>{name}</option>)}
      </select>
      <ul className="divide-y divide-border/60">
        {articles.map((article) => (
          <li key={article.id} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-start sm:gap-4">
            <div className="min-w-0 flex-1">
              <a href={article.url ?? '#'} target="_blank" rel="noreferrer" className="text-sm font-medium hover:text-accent">
                {article.title}
              </a>
              {article.summary && <p className="mt-1 line-clamp-2 text-xs text-muted">{article.summary}</p>}
              <p className="mt-1 text-xs text-muted">{article.source} · {formatDateTime(article.published_at)}</p>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              {article.auto_bias && article.auto_bias !== 'neutral' && <BiasBadge bias={article.auto_bias} />}
              <ReviewCell item={article} review={reviewsByNewsId.get(article.id)} onReview={onReview} />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
