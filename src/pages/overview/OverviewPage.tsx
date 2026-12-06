import { Link } from 'react-router-dom';
import { useFilteredTrades } from '../../hooks/useTrades';
import { PageHeader } from '../../components/PageHeader';
import { Card } from '../../components/Card';
import { EmptyState, ErrorState, LoadingState } from '../../components/StateViews';
import { RiskAlert } from '../../components/RiskAlert';
import { MarketSessionsClock } from './components/MarketSessionsClock';
import { AccountTabs } from './components/AccountTabs';
import { MonthlySummary } from './components/MonthlySummary';
import { RecentTrades } from './components/RecentTrades';
import { DisciplineScoreCard } from './components/DisciplineScoreCard';
import { HotNewsPanel } from './components/HotNewsPanel';

const RECENT_TRADES = 5;

export function OverviewPage() {
  const { trades, isLoading, error, refetch } = useFilteredTrades();

  return (
    <>
      <PageHeader title="Tổng quan" />
      <RiskAlert />
      <MarketSessionsClock />

      <section className="mb-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold">Giao dịch của tôi</h2>
          <AccountTabs />
        </div>
        {isLoading && <LoadingState />}
        {error && <ErrorState error={error} onRetry={refetch} />}
        {!isLoading && !error && trades.length === 0 && (
          <Card>
            <EmptyState
              message="Chưa có lệnh nào trong tài khoản này."
              action={<Link to="/journal?new=1" className="btn-primary">Ghi lệnh</Link>}
            />
          </Card>
        )}
        {!isLoading && !error && trades.length > 0 && (
          <div className="grid items-start gap-4 lg:grid-cols-[3fr_2fr]">
            <MonthlySummary trades={trades} />
            <div className="flex flex-col gap-4">
              <RecentTrades trades={trades.slice(0, RECENT_TRADES)} />
              <DisciplineScoreCard trades={trades} />
            </div>
          </div>
        )}
      </section>

      <HotNewsPanel />
    </>
  );
}
