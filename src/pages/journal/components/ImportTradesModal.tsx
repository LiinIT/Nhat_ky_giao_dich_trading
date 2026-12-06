import { useState, type ChangeEvent } from 'react';
import { CheckCircle2, FileSpreadsheet, XCircle } from 'lucide-react';
import { Modal } from '../../../components/Modal';
import { Combobox } from '../../../components/form/Combobox';
import { FormField } from '../../../components/form/FormField';
import { useAccounts } from '../../../hooks/useAccounts';
import { useImportTrades } from '../../../hooks/useTrades';
import { log } from '../../../lib/logger';
import { buildImportPreview, type ImportPreview } from './importTrades';

const MAX_VISIBLE_ERRORS = 8;

export function ImportTradesModal({ onClose }: { onClose: () => void }) {
  const { data: accounts = [] } = useAccounts();
  const importTrades = useImportTrades();
  const [accountId, setAccountId] = useState('');
  const [csvText, setCsvText] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');
  const preview: ImportPreview | null = csvText === null ? null : buildImportPreview(csvText, accountId || null);

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setCsvText(await file.text());
    log.d(`[ImportTradesModal] loaded ${file.name}`);
  };

  const handleImport = () => {
    if (preview?.trades.length) importTrades.mutate(preview.trades, { onSuccess: onClose });
  };

  return (
    <Modal
      title="Nhập lệnh từ CSV"
      onClose={onClose}
      footer={
        <>
          {importTrades.error && <p className="mr-auto self-center text-sm text-loss">{importTrades.error.message}</p>}
          <button className="btn-ghost" onClick={onClose}>Huỷ</button>
          <button className="btn-primary" onClick={handleImport} disabled={!preview?.trades.length || importTrades.isPending}>
            {importTrades.isPending ? 'Đang nhập...' : `Nhập ${preview?.trades.length ?? 0} lệnh`}
          </button>
        </>
      }
    >
      <div className="space-y-4 text-sm">
        <p className="text-muted">
          Excel/Google Sheets: <b>File → Tải xuống / Lưu thành CSV</b>. Tiêu đề cột nhận diện tự động theo tên tiếng Việt như file xuất CSV
          (Tài sản, Ngày, TF, Kết quả, BUY/SELL, Entry, Xu hướng M15, R:R, Ghi chú...). Ngày dạng <code>dd/mm/yyyy hh:mm</code> hoặc ISO.
        </p>
        <FormField label="Gán vào tài khoản">
          <Combobox
            value={accountId}
            onChange={setAccountId}
            options={accounts.map((account) => ({ value: account.id, label: account.name }))}
            placeholder="— Không gán —"
          />
        </FormField>
        <label className="flex cursor-pointer flex-col items-center gap-2 rounded-3xl border-2 border-dashed border-border px-4 py-8 text-center transition-colors hover:border-accent/60 hover:bg-accent/5">
          <FileSpreadsheet className="h-8 w-8 text-accent" />
          <span>{fileName || 'Chọn file .csv'}</span>
          <input type="file" accept=".csv,text/csv" className="hidden" onChange={handleFile} />
        </label>
        {preview && (
          <div className="space-y-2 rounded-2xl bg-surface-2/60 p-3">
            <p>
              <span className="inline-flex items-center gap-1 text-profit"><CheckCircle2 className="h-4 w-4" /> {preview.trades.length} lệnh hợp lệ</span>
              {preview.errors.length > 0 && <span className="ml-3 inline-flex items-center gap-1 text-loss"><XCircle className="h-4 w-4" /> {preview.errors.length} dòng lỗi</span>}
            </p>
            <p className="text-xs text-muted">Cột nhận diện: {preview.mappedHeaders.join(', ') || 'không có'}</p>
            {preview.errors.slice(0, MAX_VISIBLE_ERRORS).map((error) => (
              <p key={error} className="text-xs text-loss">{error}</p>
            ))}
            {preview.errors.length > MAX_VISIBLE_ERRORS && (
              <p className="text-xs text-muted">… và {preview.errors.length - MAX_VISIBLE_ERRORS} lỗi khác</p>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
