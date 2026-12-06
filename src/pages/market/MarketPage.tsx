import { Sparkles } from 'lucide-react';
import { useNews } from '../../hooks/useNews';
import { useNow } from '../../hooks/useNow';
import { PageHeader } from '../../components/PageHeader';
import { ErrorState, LoadingState } from '../../components/StateViews';
import { AiLockOverlay } from './components/AiLockOverlay';
import { MarketAnalysisCard } from './components/MarketAnalysisCard';
import { CurrencyStrengthCard } from './components/CurrencyStrengthCard';
import { NewsSentimentCard } from './components/NewsSentimentCard';
import { FeaturedOddsCard } from './components/FeaturedOddsCard';
import { i18n } from '../../i18n';

const TICK_MS = 60_000;

export function MarketPage() {
  const { data: news = [], isLoading, error, refetch } = useNews();
  const now = useNow(TICK_MS);

  return (
    <>
      <PageHeader title={i18n.t('news.marketAnalysis')} subtitle={i18n.t('news.automaticallyCompiledFromEconomic')} />
      {isLoading && <LoadingState />}
      {error && <ErrorState error={error} onRetry={refetch} />}
      {!isLoading && !error && (
        <section className="mb-6 grid items-start gap-4 lg:grid-cols-2 xl:grid-cols-3">
          <CurrencyStrengthCard news={news} now={now} />
          <NewsSentimentCard news={news} now={now} />
          <FeaturedOddsCard news={news} now={now} />
        </section>
      )}
      <h2 className="mb-3 flex items-center gap-2 text-base font-semibold">
        <Sparkles className="h-4 w-4 text-accent" /> {i18n.t('news.depthAiAnalysis')}
      </h2>
      <AiLockOverlay>
        <MarketAnalysisCard />
      </AiLockOverlay>
    </>
  );
}
