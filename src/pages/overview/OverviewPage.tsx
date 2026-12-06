import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useFilteredTrades } from '../../hooks/useTrades';
import { breakdownBy, buildEquityCurve, computeStats, monthlyR } from '../../utils/stats';
import { PageHeader } from '../../components/PageHeader';
import { Card } from '../../components/Card';
import { BreakdownTable } from '../../components/BreakdownTable';
import { EmptyState, ErrorState, LoadingState } from '../../components/StateViews';
import { OverviewStats } from './components/OverviewStats';
import { EquityCurveChart } from './components/EquityCurveChart';
import { MonthlyRChart } from './components/MonthlyRChart';
import { ResultPieChart } from './components/ResultPieChart';
import { RecentTrades } from './components/RecentTrades';
import { PnlCalendar } from './components/PnlCalendar';
import { UpcomingNews } from './components/UpcomingNews';
import { RiskAlert } from '../../components/RiskAlert';
import { AnalyzeButton } from '../../components/AnalyzeButton';
import { MarketAnalysisCard } from './components/MarketAnalysisCard';
import { AiLockOverlay } from '../../components/AiLockOverlay';

const TOP_ASSETS = 6;
const RECENT_TRADES = 8;

export function OverviewPage() {
  const { trades, isLoading, error, refetch } = useFilteredTrades();

  const stats = useMemo(() => computeStats(trades), [trades]);
  const equityCurve = useMemo(() => buildEquityCurve(trades), [trades]);
  const months = useMemo(() => monthlyR(trades), [trades]);
  const assetRows = useMemo(() => breakdownBy(trades, (trade) => [trade.asset]), [trades]);

  if (isLoading) return <LoadingState />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;

  return (
    <>
      <PageHeader title="Tổng quan" subtitle="Hiệu suất giao dịch tính theo R (bội số rủi ro)" actions={<AnalyzeButton />} />
      <RiskAlert />
      <div className="mb-4">
        <AiLockOverlay>
          <MarketAnalysisCard />
        </AiLockOverlay>
      </div>
      {trades.length === 0 ? (
        <Card>
          <EmptyState
            message="Chưa có lệnh nào. Hãy ghi lệnh đầu tiên để xem thống kê."
            action={<Link to="/journal" className="btn-primary">Ghi lệnh</Link>}
          />
        </Card>
      ) : (
        <div className="space-y-4">
          <OverviewStats stats={stats} />
          <div className="grid gap-4 xl:grid-cols-3">
            <Card title="Equity curve (R tích luỹ)" className="xl:col-span-2">
              <EquityCurveChart points={equityCurve} />
            </Card>
            <Card title="Phân bố kết quả">
              <ResultPieChart stats={stats} />
            </Card>
          </div>
          <div className="grid gap-4 xl:grid-cols-3">
            <Card title="Lịch PnL">
              <PnlCalendar trades={trades} />
            </Card>
            <Card title="R theo tháng">
              <MonthlyRChart months={months} />
            </Card>
            <UpcomingNews />
          </div>
          <Card title="Hiệu suất theo tài sản">
            <BreakdownTable rows={assetRows} keyLabel="Tài sản" limit={TOP_ASSETS} />
          </Card>
          <Card title="Lệnh gần đây" actions={<Link to="/journal" className="text-xs text-accent hover:underline">Xem tất cả →</Link>}>
            <RecentTrades trades={trades.slice(0, RECENT_TRADES)} />
          </Card>
        </div>
      )}
    </>
  );
}
