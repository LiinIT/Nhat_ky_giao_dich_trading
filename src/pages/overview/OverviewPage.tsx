import { ArrowRight } from 'lucide-react';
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
import { HotNewsPanel } from './components/HotNewsPanel';
import { MarketSessionsClock } from './components/MarketSessionsClock';
import { AiLockOverlay } from '../../components/AiLockOverlay';
import { MarketAnalysisCard } from '../../components/MarketAnalysisCard';
import { RiskAlert } from '../../components/RiskAlert';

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
      <PageHeader title="Tổng quan" subtitle="Hiệu suất giao dịch tính theo R (bội số rủi ro)" />
      <RiskAlert />
      <section className="mb-4 grid items-start gap-4 lg:grid-cols-[7fr_3fr]">
        <HotNewsPanel />
        <AiLockOverlay>
          <MarketAnalysisCard />
        </AiLockOverlay>
      </section>
      <MarketSessionsClock />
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
          <div className="grid gap-4 xl:grid-cols-2">
            <Card title="Lịch PnL">
              <PnlCalendar trades={trades} />
            </Card>
            <Card title="R theo tháng">
              <MonthlyRChart months={months} />
            </Card>
          </div>
          <Card title="Hiệu suất theo tài sản">
            <BreakdownTable rows={assetRows} keyLabel="Tài sản" limit={TOP_ASSETS} />
          </Card>
          <Card title="Lệnh gần đây" actions={<Link to="/journal" className="inline-flex items-center gap-1 text-xs text-accent hover:underline">Xem tất cả <ArrowRight className="h-3 w-3" /></Link>}>
            <RecentTrades trades={trades.slice(0, RECENT_TRADES)} />
          </Card>
        </div>
      )}
    </>
  );
}
