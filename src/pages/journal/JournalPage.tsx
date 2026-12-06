import { useMemo, useState } from 'react';
import type { Trade } from '../../types/trade';
import { useFilteredTrades } from '../../hooks/useTrades';
import { useColumnVisibility } from '../../hooks/useColumnVisibility';
import { computeStats } from '../../utils/stats';
import { PageHeader } from '../../components/PageHeader';
import { Card } from '../../components/Card';
import { EmptyState, ErrorState, LoadingState } from '../../components/StateViews';
import { TRADE_COLUMNS } from './components/tradeColumns';
import { TradeTable } from './components/TradeTable';
import { TradeFilters, EMPTY_FILTERS, type TradeFilterValues } from './components/TradeFilters';
import { filterTrades } from './components/filterTrades';
import { ColumnPicker } from './components/ColumnPicker';
import { DrawdownStrip } from './components/DrawdownStrip';
import { Pagination } from './components/Pagination';
import { TradeFormModal } from './components/TradeFormModal';
import { TradeDetailModal } from './components/TradeDetailModal';
import { exportTradesCsv } from './components/exportTradesCsv';

const PAGE_SIZE = 50;
const COLUMN_STORAGE_KEY = 'journal-columns';
const DEFAULT_COLUMN_IDS = TRADE_COLUMNS.filter((column) => column.defaultVisible).map((column) => column.id);

type ModalState = { kind: 'none' } | { kind: 'detail'; trade: Trade } | { kind: 'form'; trade: Trade | null };

export function JournalPage() {
  const { trades, isLoading, error, refetch } = useFilteredTrades();
  const [filters, setFilters] = useState<TradeFilterValues>(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState<ModalState>({ kind: 'none' });
  const columns = useColumnVisibility(COLUMN_STORAGE_KEY, DEFAULT_COLUMN_IDS);

  const stats = useMemo(() => computeStats(trades), [trades]);
  const numberedRows = useMemo(() => {
    const ordinalById = new Map(trades.map((trade, i) => [trade.id, trades.length - i]));
    return filterTrades(trades, filters).map((trade) => ({ trade, index: ordinalById.get(trade.id) ?? 0 }));
  }, [trades, filters]);

  const pageCount = Math.max(1, Math.ceil(numberedRows.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const pageRows = numberedRows.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const visibleColumns = TRADE_COLUMNS.filter((column) => columns.visibleIds.includes(column.id));

  const handleFiltersChange = (next: TradeFilterValues) => {
    setFilters(next);
    setPage(1);
  };

  const closeModal = () => setModal({ kind: 'none' });

  return (
    <>
      <PageHeader
        title="Nhật ký lệnh"
        subtitle="Click vào một dòng để xem chi tiết lệnh"
        actions={
          <>
            <button className="btn-ghost" onClick={() => exportTradesCsv(numberedRows.map((row) => row.trade))} disabled={!numberedRows.length}>
              Xuất CSV
            </button>
            <button className="btn-primary" onClick={() => setModal({ kind: 'form', trade: null })}>+ Ghi lệnh</button>
          </>
        }
      />

      {isLoading && <LoadingState />}
      {error && <ErrorState error={error} onRetry={refetch} />}
      {!isLoading && !error && (
        <>
          <DrawdownStrip stats={stats} />
          <Card>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <TradeFilters value={filters} onChange={handleFiltersChange} />
              <ColumnPicker columns={TRADE_COLUMNS} visibleIds={columns.visibleIds} onToggle={columns.toggle} onReset={columns.reset} />
            </div>
            {pageRows.length ? (
              <>
                <TradeTable rows={pageRows} columns={visibleColumns} onSelect={(trade) => setModal({ kind: 'detail', trade })} />
                <Pagination page={currentPage} pageCount={pageCount} total={numberedRows.length} onChange={setPage} />
              </>
            ) : (
              <EmptyState message={trades.length ? 'Không có lệnh khớp bộ lọc' : 'Chưa có lệnh nào'} />
            )}
          </Card>
        </>
      )}

      {modal.kind === 'detail' && (
        <TradeDetailModal trade={modal.trade} onClose={closeModal} onEdit={() => setModal({ kind: 'form', trade: modal.trade })} />
      )}
      {modal.kind === 'form' && <TradeFormModal trade={modal.trade} onClose={closeModal} />}
    </>
  );
}
