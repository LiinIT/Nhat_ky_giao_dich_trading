import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Plus } from 'lucide-react';
import { TradeDetailModal } from '../journal/components/TradeDetailModal';
import { TradeFormModal, type TradeFormMode } from '../journal/components/TradeFormModal';
import type { Trade } from '../../types/trade';
import { log } from '../../lib/logger';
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
import { DisciplineQuoteCard } from './components/DisciplineQuoteCard';

const RECENT_TRADES = 5;

type ModalState = { kind: 'none' } | { kind: 'detail'; trade: Trade } | { kind: 'form'; mode: TradeFormMode };

export function OverviewPage() {
  const { t } = useTranslation();
  const [modal, setModal] = useState<ModalState>({ kind: 'none' });
  const { trades, isLoading, error, refetch } = useFilteredTrades();
  const closeModal = () => setModal({ kind: 'none' });
  const openCreateForm = () => setModal({ kind: 'form', mode: { kind: 'create' } });
  const openDetail = (trade: Trade) => {
    log.d(`[OverviewPage] open trade detail id=${trade.id}`);
    setModal({ kind: 'detail', trade });
  };

  return (
    <>
      <PageHeader title={t('overview.title')} />
      <DisciplineQuoteCard />
      <RiskAlert />
      <MarketSessionsClock />

      <section className="mb-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h2 className="text-base font-semibold">{t('overview.myTrades')}</h2>
            <button type="button" className="btn-primary px-3 py-1.5 text-xs" onClick={openCreateForm}>
              <Plus className="h-3.5 w-3.5" /> {t('overview.logTrade')}
            </button>
          </div>
          <AccountTabs />
        </div>
        {isLoading && <LoadingState />}
        {error && <ErrorState error={error} onRetry={refetch} />}
        {!isLoading && !error && trades.length === 0 && (
          <Card>
            <EmptyState
              message={t('overview.noTrades')}
              action={
                <button type="button" className="btn-primary" onClick={openCreateForm}>
                  <Plus className="h-4 w-4" /> {t('overview.logFirstTrade')}
                </button>
              }
            />
          </Card>
        )}
        {!isLoading && !error && trades.length > 0 && (
          <div className="grid gap-4 lg:grid-cols-2">
            <MonthlySummary trades={trades} className="h-full" />
            <div className="flex flex-col gap-4">
              <RecentTrades trades={trades.slice(0, RECENT_TRADES)} onSelect={openDetail} className="flex-1" />
              <DisciplineScoreCard trades={trades} className="flex-1" />
            </div>
          </div>
        )}
      </section>

      <HotNewsPanel />
      <AnimatePresence>
        {modal.kind === 'detail' && (
          <TradeDetailModal
            key={`overview-detail-${modal.trade.id}`}
            trade={modal.trade}
            onClose={closeModal}
            onEdit={() => setModal({ kind: 'form', mode: { kind: 'edit', trade: modal.trade } })}
            onDuplicate={() => setModal({ kind: 'form', mode: { kind: 'duplicate', trade: modal.trade } })}
          />
        )}
        {modal.kind === 'form' && <TradeFormModal key={`overview-form-${modal.mode.kind}`} mode={modal.mode} onClose={closeModal} />}
      </AnimatePresence>
    </>
  );
}
