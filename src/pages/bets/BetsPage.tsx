import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import type { NewsItem } from '../../types/news';
import { useNews } from '../../hooks/useNews';
import { useNow } from '../../hooks/useNow';
import { PageHeader } from '../../components/PageHeader';
import { RefreshNewsButton } from '../../components/RefreshNewsButton';
import { Card } from '../../components/Card';
import { EmptyState, ErrorState, LoadingState } from '../../components/StateViews';
import { ReleaseMarketCard } from './components/ReleaseMarketCard';
import { LongTermMarketCard } from './components/LongTermMarketCard';
import { currentIntlLocale } from '../../i18n';

const TICK_MS = 30_000;
const RELEASE_CATEGORY = 'release';

type View = 'release' | 'longterm';
const VIEWS: { value: View; label: string }[] = [
  { value: 'release', label: 'Theo lịch ra tin' },
  { value: 'longterm', label: 'Dài hạn' },
];

function groupByDay(markets: NewsItem[]): { key: string; label: string; markets: NewsItem[] }[] {
  const groups = new Map<string, { key: string; label: string; markets: NewsItem[] }>();
  for (const market of markets) {
    const date = new Date(market.published_at ?? 0);
    const key = date.toDateString();
    const group = groups.get(key) ?? {
      key,
      label: date.toLocaleDateString(currentIntlLocale(), { weekday: 'long', day: '2-digit', month: '2-digit' }),
      markets: [],
    };
    group.markets.push(market);
    groups.set(key, group);
  }
  return [...groups.values()];
}

export function BetsPage() {
  const { data: news = [], isLoading, error, refetch } = useNews();
  const [view, setView] = useState<View>('release');
  const now = useNow(TICK_MS);

  const eventsByMarketUrl = useMemo(() => {
    const map = new Map<string, NewsItem>();
    for (const item of news) if (item.kind === 'event' && item.data.polymarket) map.set(item.data.polymarket.url, item);
    return map;
  }, [news]);

  const releaseDays = useMemo(
    () =>
      groupByDay(
        news
          .filter((item) => item.kind === 'market' && item.summary === RELEASE_CATEGORY)
          .sort((a, b) => (a.published_at ?? '').localeCompare(b.published_at ?? '')),
      ),
    [news],
  );
  const longTerm = useMemo(
    () =>
      news
        .filter((item) => item.kind === 'market' && item.summary !== RELEASE_CATEGORY)
        .sort((a, b) => (b.data.volume ?? 0) - (a.data.volume ?? 0)),
    [news],
  );
  const linkedCount = eventsByMarketUrl.size;

  return (
    <>
      <PageHeader
        title="Cá cược theo tin"
        subtitle={`Xác suất từ Polymarket (tiền thật đặt cược) cho các lần ra tin kinh tế · ${linkedCount} kèo đã khớp với lịch`}
        actions={<RefreshNewsButton compact />}
      />
      <Card>
        <div className="mb-5 inline-flex gap-1 rounded-full bg-surface-2 p-1">
          {VIEWS.map((item) => (
            <button
              key={item.value}
              onClick={() => setView(item.value)}
              className={`relative rounded-full px-4 py-1.5 text-sm transition-colors ${view === item.value ? 'text-on-accent' : 'text-muted hover:text-text'}`}
            >
              {view === item.value && (
                <motion.span layoutId="bets-view" className="absolute inset-0 rounded-full bg-accent" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />
              )}
              <span className="relative">{item.label}</span>
            </button>
          ))}
        </div>

        {isLoading && <LoadingState />}
        {error && <ErrorState error={error} onRetry={refetch} />}

        {!isLoading && !error && view === 'release' && (
          releaseDays.length ? (
            <div className="space-y-6">
              {releaseDays.map((day) => (
                <section key={day.key}>
                  <h3 className="mb-3 text-sm font-semibold capitalize">
                    {day.label} <span className="font-normal text-muted">· {day.markets.length} kèo</span>
                  </h3>
                  <div className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
                    {day.markets.map((market) => (
                      <ReleaseMarketCard key={market.id} market={market} event={market.url ? eventsByMarketUrl.get(market.url) : undefined} now={now} />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          ) : (
            <EmptyState message="Chưa có kèo theo tin trong 2 tuần tới. Dữ liệu cập nhật mỗi 5 phút." />
          )
        )}

        {!isLoading && !error && view === 'longterm' && (
          longTerm.length ? (
            <div className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
              {longTerm.map((market) => <LongTermMarketCard key={market.id} market={market} />)}
            </div>
          ) : (
            <EmptyState message="Chưa có dữ liệu." />
          )
        )}
      </Card>
      <p className="mt-3 text-xs text-muted">
        Xác suất phản ánh kỳ vọng của người đặt cược, không phải lời khuyên đầu tư. Kèo volume thấp có thể lệch thực tế.
      </p>
    </>
  );
}
