import { useEffect, useMemo } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import type { TradeInput } from '../../../types/trade';
import { buildImportPreviewFromRows } from './importTrades';

const MAX_VISIBLE_ERRORS = 8;

interface JournalImportPreviewProps {
  rows: string[][];
  accountId: string;
  onTradesChange: (trades: TradeInput[]) => void;
}

export function JournalImportPreview({ rows, accountId, onTradesChange }: JournalImportPreviewProps) {
  const preview = useMemo(() => buildImportPreviewFromRows(rows, accountId || null), [rows, accountId]);

  useEffect(() => onTradesChange(preview.trades), [preview, onTradesChange]);

  return (
    <div className="space-y-2 rounded-2xl bg-surface-2/60 p-3">
      <p>
        <span className="inline-flex items-center gap-1 text-profit"><CheckCircle2 className="h-4 w-4" /> {preview.trades.length} lệnh hợp lệ</span>
        {preview.errors.length > 0 && (
          <span className="ml-3 inline-flex items-center gap-1 text-loss"><XCircle className="h-4 w-4" /> {preview.errors.length} dòng lỗi</span>
        )}
      </p>
      <p className="text-xs text-muted">Cột nhận diện: {preview.mappedHeaders.join(', ') || 'không có — kiểm tra dòng tiêu đề'}</p>
      {preview.errors.slice(0, MAX_VISIBLE_ERRORS).map((error) => (
        <p key={error} className="text-xs text-loss">{error}</p>
      ))}
      {preview.errors.length > MAX_VISIBLE_ERRORS && (
        <p className="text-xs text-muted">… và {preview.errors.length - MAX_VISIBLE_ERRORS} lỗi khác</p>
      )}
    </div>
  );
}
