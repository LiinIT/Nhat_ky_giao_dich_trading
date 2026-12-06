import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { NewsItem, NewsKind, NewsReview } from '../../types/news';
import { useNews, useNewsReviews } from '../../hooks/useNews';
import { AiLockOverlay } from '../../components/AiLockOverlay';
import { MarketAnalysisCard } from '../../components/MarketAnalysisCard';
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
      <div className="grid items-start gap-4 xl:grid-cols-3">
      <Card className="xl:col-span-2">
        <div className="mb-4 inline-flex gap-1 rounded-full bg-surface-2 p-1">
          {TABS.map((tab) => (
            <button
              key={tab.kind}
              onClick={() => setActiveKind(tab.kind)}
              className={`relative rounded-full px-4 py-1.5 text-sm transition-colors ${tab.kind === activeKind ? 'text-on-accent' : 'text-muted hover:text-text'}`}
            >
              {tab.kind === activeKind && (
                <motion.span layoutId="news-tab" className="absolute inset-0 rounded-full bg-accent" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />
              )}
              <span className="relative">{tab.label}</span>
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
      <aside className="xl:sticky xl:top-24">
        <AiLockOverlay>
          <MarketAnalysisCard />
        </AiLockOverlay>
      </aside>
      </div>
      <p className="mt-3 text-xs text-muted">
        Nhãn <b>AI</b> do Claude (qua gói Pro, chạy trong GitHub Actions) đánh giá; nhãn còn lại là quy tắc đơn giản (forecast vs previous, từ khoá). Tất cả chỉ mang tính tham khảo, không phải lời khuyên đầu tư.
      </p>
      <AnimatePresence>
        {reviewingItem && (
          <NewsReviewModal item={reviewingItem} review={reviewsByNewsId.get(reviewingItem.id) ?? null} onClose={() => setReviewingItem(null)} />
        )}
      </AnimatePresence>
    </>
  );
}
