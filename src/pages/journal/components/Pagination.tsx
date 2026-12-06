import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  page: number;
  pageCount: number;
  total: number;
  onChange: (page: number) => void;
}

export function Pagination({ page, pageCount, total, onChange }: PaginationProps) {
  if (pageCount <= 1) return <p className="mt-3 text-xs text-muted">{total} lệnh</p>;

  return (
    <div className="mt-3 flex items-center justify-between text-xs text-muted">
      <span>{total} lệnh</span>
      <div className="flex items-center gap-2">
        <button className="btn-ghost px-2 py-1" disabled={page === 1} onClick={() => onChange(page - 1)}><ChevronLeft className="h-4 w-4" /></button>
        <span>Trang {page}/{pageCount}</span>
        <button className="btn-ghost px-2 py-1" disabled={page === pageCount} onClick={() => onChange(page + 1)}><ChevronRight className="h-4 w-4" /></button>
      </div>
    </div>
  );
}
