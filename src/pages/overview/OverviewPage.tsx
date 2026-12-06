import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Plus } from 'lucide-react';
import { TradeFormModal } from '../journal/components/TradeFormModal';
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
  const [isFormOpen, setIsFormOpen] = useState(false);
  const { trades, isLoading, error, refetch } = useFilteredTrades();

  return (
    <>
      <PageHeader title="Tổng quan" />
      <RiskAlert />
      <MarketSessionsClock />

      <section className="mb-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h2 className="text-base font-semibold">Giao dịch của tôi</h2>
            <button type="button" className="btn-primary px-3 py-1.5 text-xs" onClick={() => setIsFormOpen(true)}>
              <Plus className="h-3.5 w-3.5" /> Ghi lệnh
            </button>
          </div>
          <AccountTabs />
        </div>
        {isLoading && <LoadingState />}
        {error && <ErrorState error={error} onRetry={refetch} />}
        {!isLoading && !error && trades.length === 0 && (
          <Card>
            <EmptyState
              message="Chưa có lệnh nào trong tài khoản này."
              action={
                <button type="button" className="btn-primary" onClick={() => setIsFormOpen(true)}>
                  <Plus className="h-4 w-4" /> Ghi lệnh đầu tiên
                </button>
              }
            />
          </Card>
        )}
        {!isLoading && !error && trades.length > 0 && (
          <div className="grid gap-4 lg:grid-cols-2">
            <MonthlySummary trades={trades} className="h-full" />
            <div className="flex flex-col gap-4">
              <RecentTrades trades={trades.slice(0, RECENT_TRADES)} className="flex-1" />
              <DisciplineScoreCard trades={trades} className="flex-1" />
            </div>
          </div>
        )}
      </section>

      <HotNewsPanel />
      <AnimatePresence>
        {isFormOpen && <TradeFormModal key="overview-new-trade" mode={{ kind: 'create' }} onClose={() => setIsFormOpen(false)} />}
      </AnimatePresence>
    </>
  );
}
