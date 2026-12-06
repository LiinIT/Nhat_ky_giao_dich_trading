import { AlertTriangle, CopyX, Download, Plus, Upload } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FOCUS_SEARCH_EVENT } from '../../hooks/useKeyboardShortcuts';
import { AnimatePresence } from 'framer-motion';
import type { Trade } from '../../types/trade';
import { useFilteredTrades } from '../../hooks/useTrades';
import { useColumnVisibility } from '../../hooks/useColumnVisibility';
import { computeStats } from '../../utils/stats';
import { PageHeader } from '../../components/PageHeader';
import { Card } from '../../components/Card';
import { EmptyState, ErrorState, LoadingState } from '../../components/StateViews';
import { DEFAULT_COLUMN_IDS, TRADE_COLUMNS } from './components/tradeColumns';
import { TradeTable } from './components/TradeTable';
import { TradeFilters, EMPTY_FILTERS, type TradeFilterValues } from './components/TradeFilters';
import { filterTrades } from './components/filterTrades';
import { ColumnPicker } from './components/ColumnPicker';
import { DrawdownStrip } from './components/DrawdownStrip';
import { Pagination } from './components/Pagination';
import { TradeFormModal, type TradeFormMode } from './components/TradeFormModal';
import { TradeDetailModal } from './components/TradeDetailModal';
import { exportTradesCsv } from './components/exportTradesCsv';
import { RiskAlert } from '../../components/RiskAlert';
import { ImportTradesModal } from './components/ImportTradesModal';
import { DedupeModal } from './components/DedupeModal';
import { i18n } from '../../i18n';

const PAGE_SIZE = 10;
const COLUMN_STORAGE_KEY = 'journal-columns-v2';

type ModalState =
  | { kind: 'none' }
  | { kind: 'import' }
  | { kind: 'dedupe' }
  | { kind: 'detail'; trade: Trade }
  | { kind: 'form'; mode: TradeFormMode };

export function JournalPage() {
  const { trades, isLoading, error, refetch } = useFilteredTrades();
  const [filters, setFilters] = useState<TradeFilterValues>(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState<ModalState>({ kind: 'none' });
  const columns = useColumnVisibility(COLUMN_STORAGE_KEY, DEFAULT_COLUMN_IDS);
  const [searchParams, setSearchParams] = useSearchParams();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const tableTopRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tradeId = searchParams.get('trade');
    if (!tradeId || !trades.length) return;
    const trade = trades.find((item) => item.id === tradeId);
    if (trade) setModal({ kind: 'detail', trade });
    setSearchParams({}, { replace: true });
  }, [searchParams, setSearchParams, trades]);

  useEffect(() => {
    if (searchParams.get('new') !== '1') return;
    setModal({ kind: 'form', mode: { kind: 'create' } });
    setSearchParams({}, { replace: true });
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    const focusSearch = () => searchInputRef.current?.focus();
    window.addEventListener(FOCUS_SEARCH_EVENT, focusSearch);
    return () => window.removeEventListener(FOCUS_SEARCH_EVENT, focusSearch);
  }, []);

  const stats = useMemo(() => computeStats(trades), [trades]);
  const needsReviewCount = useMemo(() => trades.filter((trade) => trade.needs_review).length, [trades]);
  const numberedRows = useMemo(() => {
    const ordinalById = new Map(trades.map((trade, i) => [trade.id, trades.length - i]));
    return filterTrades(trades, filters).map((trade) => ({ trade, index: ordinalById.get(trade.id) ?? 0 }));
  }, [trades, filters]);

  const pageCount = Math.max(1, Math.ceil(numberedRows.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const pageRows = numberedRows.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const visibleColumns = TRADE_COLUMNS.filter((column) => columns.visibleIds.includes(column.id));

  const changePage = (next: number) => {
    setPage(next);
    tableTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleFiltersChange = (next: TradeFilterValues) => {
    setFilters(next);
    setPage(1);
  };

  const closeModal = () => setModal({ kind: 'none' });

  return (
    <>
      <PageHeader
        title={i18n.t('journal.tradeJournal')}
        subtitle={i18n.t('journal.clickRowSeeTrade')}
        actions={
          <>
            <button className="btn-ghost" onClick={() => setModal({ kind: 'dedupe' })} disabled={!trades.length}>
              <CopyX className="h-4 w-4" /> {i18n.t('journal.removeDuplicates')}
            </button>
            <button className="btn-ghost" onClick={() => setModal({ kind: 'import' })}><Upload className="h-4 w-4" /> {i18n.t('journal.importCsv')}</button>
            <button className="btn-ghost" onClick={() => exportTradesCsv(numberedRows.map((row) => row.trade))} disabled={!numberedRows.length}>
              <Download className="h-4 w-4" /> {i18n.t('journal.exportCsv')}
            </button>
            <button className="btn-primary" onClick={() => setModal({ kind: 'form', mode: { kind: 'create' } })}><Plus className="h-4 w-4" /> {i18n.t('journal.logTrade')}</button>
          </>
        }
      />

      <RiskAlert />
      {isLoading && <LoadingState />}
      {error && <ErrorState error={error} onRetry={refetch} />}
      {!isLoading && !error && (
        <>
          <DrawdownStrip stats={stats} />
          {needsReviewCount > 0 && !filters.needsReviewOnly && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-warn/10 px-4 py-2.5 text-sm text-warn">
              <span className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" /> {i18n.t('journal.tradesImportedFromMt5', { needsReviewCount })}
              </span>
              <button className="btn-ghost px-3 py-1 text-xs" onClick={() => handleFiltersChange({ ...filters, needsReviewOnly: true })}>
                {i18n.t('journal.showTheseTrades')}
              </button>
            </div>
          )}
          <Card>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <TradeFilters value={filters} onChange={handleFiltersChange} searchInputRef={searchInputRef} />
              <ColumnPicker columns={TRADE_COLUMNS} visibleIds={columns.visibleIds} onToggle={columns.toggle} onReset={columns.reset} />
            </div>
            {pageRows.length ? (
              <>
                <div ref={tableTopRef} className="scroll-mt-24" />
                <TradeTable rows={pageRows} columns={visibleColumns} onSelect={(trade) => setModal({ kind: 'detail', trade })} />
                <Pagination page={currentPage} pageSize={PAGE_SIZE} total={numberedRows.length} onChange={changePage} />
              </>
            ) : (
              <EmptyState message={trades.length ? i18n.t('journal.noTradesMatchFilters') : i18n.t('journal.noTradesYet')} />
            )}
          </Card>
        </>
      )}

      <AnimatePresence mode="wait">
        {modal.kind === 'detail' && (
          <TradeDetailModal
            key={`detail-${modal.trade.id}`}
            trade={modal.trade}
            onClose={closeModal}
            onEdit={() => setModal({ kind: 'form', mode: { kind: 'edit', trade: modal.trade } })}
            onDuplicate={() => setModal({ kind: 'form', mode: { kind: 'duplicate', trade: modal.trade } })}
          />
        )}
        {modal.kind === 'import' && <ImportTradesModal key="import" onClose={closeModal} />}
        {modal.kind === 'dedupe' && <DedupeModal key="dedupe" trades={trades} onClose={closeModal} />}
        {modal.kind === 'form' && <TradeFormModal key={`form-${modal.mode.kind}`} mode={modal.mode} onClose={closeModal} />}
      </AnimatePresence>
    </>
  );
}
