import { useMemo, useState } from 'react';
import type { NewsListProps } from './newsListProps';
import { NewsImpact } from '../../../components/NewsImpact';
import { useAiUnlock } from '../../../hooks/aiUnlock';
import { ReviewCell } from './ReviewCell';
import { Combobox } from '../../../components/form/Combobox';
import { formatDateTime } from '../../../utils/format';
import { i18n } from '../../../i18n';

export function ArticleList({ items, reviewsByNewsId, onReview }: NewsListProps) {
  const [source, setSource] = useState('');
  const { isUnlocked } = useAiUnlock();
  const sources = useMemo(() => [...new Set(items.map((item) => item.source))].sort(), [items]);
  const articles = source ? items.filter((item) => item.source === source) : items;

  return (
    <>
      <div className="mb-3 w-56">
        <Combobox value={source} onChange={setSource} options={sources} placeholder={i18n.t('news.allSources')} />
      </div>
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
            <div className="flex shrink-0 items-start gap-3 pr-2 sm:w-72 sm:justify-end">
              <NewsImpact item={article} isAiUnlocked={isUnlocked} />
              <ReviewCell item={article} review={reviewsByNewsId.get(article.id)} onReview={onReview} />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
