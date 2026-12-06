import { useFilteredTrades } from '../../hooks/useTrades';
import { PageHeader } from '../../components/PageHeader';
import { ErrorState, LoadingState } from '../../components/StateViews';
import { BreakdownCard } from './components/BreakdownCard';
import { InsightList } from './components/InsightList';
import { RulesCard } from './components/RulesCard';
import { ReviewsCard } from './components/ReviewsCard';
import { RDistributionCard } from './components/RDistributionCard';
import { ExcursionCard } from './components/ExcursionCard';
import { PositionSizeCard } from './components/PositionSizeCard';

export function AnalysisPage() {
  const { trades, isLoading, error, refetch } = useFilteredTrades();

  if (isLoading) return <LoadingState />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;

  return (
    <>
      <PageHeader title="Phân tích & Kiểm kê" subtitle="Tìm điểm mạnh, điểm yếu và rà soát kỷ luật giao dịch" />
      <div className="grid gap-4 xl:grid-cols-3">
        <div className="space-y-4 xl:col-span-2">
          <BreakdownCard trades={trades} />
          <div className="grid gap-4 md:grid-cols-2">
            <RDistributionCard trades={trades} />
            <ExcursionCard trades={trades} />
          </div>
          <ReviewsCard trades={trades} />
        </div>
        <div className="space-y-4">
          <InsightList trades={trades} />
          <RulesCard />
          <PositionSizeCard />
        </div>
      </div>
    </>
  );
}
