import { ChevronLeft, ChevronRight } from 'lucide-react';
import { log } from '../../../lib/logger';
import { pageItems } from '../../../utils/pagination';
import { i18n } from '../../../i18n';

interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  onChange: (page: number) => void;
}

export function Pagination({ page, pageSize, total, onChange }: PaginationProps) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const firstRow = (page - 1) * pageSize + 1;
  const lastRow = Math.min(page * pageSize, total);
  if (pageCount <= 1) return <p className="mt-3 text-xs text-muted">{i18n.t('journal.trades', { total })}</p>;

  const goTo = (next: number) => {
    log.d(`[Pagination] page ${page} → ${next}`);
    onChange(next);
  };

  return (
    <nav aria-label={i18n.t('journal.pagination')} className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
      <span>
        {i18n.t('journal.trades2', { firstRow, lastRow, total })}
      </span>
      <div className="flex items-center gap-1">
        <button className="btn-ghost px-2 py-1" disabled={page === 1} onClick={() => goTo(page - 1)} aria-label={i18n.t('journal.previousPage')}>
          <ChevronLeft className="h-4 w-4" />
        </button>
        {pageItems(page, pageCount).map((item, position) =>
          item === 'gap' ? (
            <span key={`gap-${position}`} className="px-1">…</span>
          ) : (
            <button
              key={item}
              aria-current={item === page ? 'page' : undefined}
              onClick={() => goTo(item)}
              className={`min-w-7 rounded-lg px-2 py-1 tabular-nums transition-colors ${item === page ? 'bg-accent font-semibold text-on-accent' : 'hover:bg-surface-2 hover:text-text'}`}
            >
              {item}
            </button>
          ),
        )}
        <button className="btn-ghost px-2 py-1" disabled={page === pageCount} onClick={() => goTo(page + 1)} aria-label="Trang sau">
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </nav>
  );
}
