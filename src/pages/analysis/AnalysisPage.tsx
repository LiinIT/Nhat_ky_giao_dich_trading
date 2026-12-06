import { useMemo } from 'react';
import { useFilteredTrades } from '../../hooks/useTrades';
import { breakdownBy, buildEquityCurve, computeStats, monthlyR } from '../../utils/stats';
import { Card } from '../../components/Card';
import { BreakdownTable } from '../../components/BreakdownTable';
import { OverviewStats } from './components/OverviewStats';
import { EquityCurveChart } from './components/EquityCurveChart';
import { MonthlyRChart } from './components/MonthlyRChart';
import { ResultPieChart } from './components/ResultPieChart';
import { PageHeader } from '../../components/PageHeader';
import { ErrorState, LoadingState } from '../../components/StateViews';
import { BreakdownCard } from './components/BreakdownCard';
import { InsightList } from './components/InsightList';
import { RulesCard } from './components/RulesCard';
import { ReviewsCard } from './components/ReviewsCard';
import { RDistributionCard } from './components/RDistributionCard';
import { ExcursionCard } from './components/ExcursionCard';
import { PositionSizeCard } from './components/PositionSizeCard';

const TOP_ASSETS = 8;

export function AnalysisPage() {
  const { trades, isLoading, error, refetch } = useFilteredTrades();
  const stats = useMemo(() => computeStats(trades), [trades]);
  const equityCurve = useMemo(() => buildEquityCurve(trades), [trades]);
  const months = useMemo(() => monthlyR(trades), [trades]);
  const assetRows = useMemo(() => breakdownBy(trades, (trade) => [trade.asset]), [trades]);

  if (isLoading) return <LoadingState />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;

  return (
    <>
      <PageHeader title="Phân tích & Kiểm kê" subtitle="Tìm điểm mạnh, điểm yếu và rà soát kỷ luật giao dịch" />
      <section className="mb-4 space-y-4">
        <OverviewStats stats={stats} />
        <div className="grid gap-4 xl:grid-cols-3">
          <Card title="Equity curve (R tích luỹ)" className="xl:col-span-2">
            <EquityCurveChart points={equityCurve} />
          </Card>
          <Card title="Phân bố kết quả">
            <ResultPieChart stats={stats} />
          </Card>
        </div>
        <div className="grid gap-4 xl:grid-cols-2">
          <Card title="R theo tháng">
            <MonthlyRChart months={months} />
          </Card>
          <Card title="Hiệu suất theo tài sản">
            <BreakdownTable rows={assetRows} keyLabel="Tài sản" limit={TOP_ASSETS} />
          </Card>
        </div>
      </section>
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
