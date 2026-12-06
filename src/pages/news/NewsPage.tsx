import { useMemo, useState } from 'react';
import type { NewsItem, NewsKind, NewsReview } from '../../types/news';
import { useNews, useNewsReviews } from '../../hooks/useNews';
import { PageHeader } from '../../components/PageHeader';
import { Card } from '../../components/Card';
import { EmptyState, ErrorState, LoadingState } from '../../components/StateViews';
import { formatDateTime } from '../../utils/format';
import { EconomicCalendar } from './components/EconomicCalendar';
import { PredictionMarketList } from './components/PredictionMarketList';
import { ArticleList } from './components/ArticleList';
import { NewsReviewModal } from './components/NewsReviewModal';

const TABS: { kind: NewsKind; label: string }[] = [
  { kind: 'event', label: 'Lịch kinh tế' },
  { kind: 'market', label: 'Polymarket' },
  { kind: 'article', label: 'Tin bài' },
];

export function NewsPage() {
  const { data: news = [], isLoading, error, refetch } = useNews();
  const { data: reviews = [] } = useNewsReviews();
  const [activeKind, setActiveKind] = useState<NewsKind>('event');
  const [reviewingItem, setReviewingItem] = useState<NewsItem | null>(null);

  const reviewsByNewsId = useMemo(() => new Map<string, NewsReview>(reviews.map((r) => [r.news_id, r])), [reviews]);
  const itemsOfKind = useMemo(() => news.filter((item) => item.kind === activeKind), [news, activeKind]);
  const lastFetchedAt = news.reduce<string | null>(
    (latest, item) => (!latest || item.fetched_at > latest ? item.fetched_at : latest),
    null,
  );

  const listProps = { items: itemsOfKind, reviewsByNewsId, onReview: setReviewingItem };

  return (
    <>
      <PageHeader
        title="Tin tức & Đánh giá"
        subtitle={`Tự động cập nhật mỗi 30 phút · Lần cuối: ${formatDateTime(lastFetchedAt)}`}
      />
      <Card>
        <div className="mb-4 flex gap-1 border-b border-border">
          {TABS.map((tab) => (
            <button
              key={tab.kind}
              onClick={() => setActiveKind(tab.kind)}
              className={`-mb-px border-b-2 px-4 py-2 text-sm transition ${
                tab.kind === activeKind ? 'border-accent text-accent' : 'border-transparent text-muted hover:text-text'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        {isLoading && <LoadingState />}
        {error && <ErrorState error={error} onRetry={refetch} />}
        {!isLoading && !error && !itemsOfKind.length && (
          <EmptyState message="Chưa có dữ liệu. Kiểm tra GitHub Action 'Fetch news' đã chạy chưa." />
        )}
        {!isLoading && !error && itemsOfKind.length > 0 && (
          <>
            {activeKind === 'event' && <EconomicCalendar {...listProps} />}
            {activeKind === 'market' && <PredictionMarketList {...listProps} />}
            {activeKind === 'article' && <ArticleList {...listProps} />}
          </>
        )}
      </Card>
      <p className="mt-3 text-xs text-muted">
        "Gợi ý tự động" là đánh giá thô dựa trên quy tắc đơn giản (forecast vs previous, từ khoá), chỉ mang tính tham khảo. Không phải lời khuyên đầu tư.
      </p>
      {reviewingItem && (
        <NewsReviewModal item={reviewingItem} review={reviewsByNewsId.get(reviewingItem.id) ?? null} onClose={() => setReviewingItem(null)} />
      )}
    </>
  );
}
