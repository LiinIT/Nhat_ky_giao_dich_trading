import { useMemo, useState } from 'react';
import { CopyX, FileCheck2, Sparkles } from 'lucide-react';
import type { TradeInput } from '../../../types/trade';
import type { LoadedImportFile } from '../../../utils/importFile';
import { Modal } from '../../../components/Modal';
import { Combobox } from '../../../components/form/Combobox';
import { FormField } from '../../../components/form/FormField';
import { useAccounts, useApplyAccountFunding } from '../../../hooks/useAccounts';
import type { AccountFundingPlan } from '../../../utils/mt5Report';
import { useAllTrades, useImportTrades } from '../../../hooks/useTrades';
import { splitNewTrades } from '../../../utils/tradeDedupe';
import { log } from '../../../lib/logger';
import { ImportDropzone } from './ImportDropzone';
import { Mt5ImportPreview } from './Mt5ImportPreview';
import { JournalImportPreview } from './JournalImportPreview';

const FORMAT_LABELS = { mt5: 'Báo cáo lịch sử MT5', journal: 'Bảng nhật ký' } as const;

export function ImportTradesModal({ onClose }: { onClose: () => void }) {
  const { data: accounts = [] } = useAccounts();
  const { data: existingTrades = [] } = useAllTrades();
  const importTrades = useImportTrades();
  const applyFunding = useApplyAccountFunding();
  const [funding, setFunding] = useState<{ plan: AccountFundingPlan; overwriteInitial: boolean } | null>(null);
  const [accountId, setAccountId] = useState('');
  const [loaded, setLoaded] = useState<LoadedImportFile | null>(null);
  const [pendingTrades, setPendingTrades] = useState<TradeInput[]>([]);

  const isMt5 = loaded?.format === 'mt5';
  const split = useMemo(() => splitNewTrades(pendingTrades, existingTrades), [pendingTrades, existingTrades]);
  const skipped = split.duplicateOfExisting + split.duplicateInFile;
  const skippedDetail = [
    split.duplicateOfExisting > 0 && `${split.duplicateOfExisting} đã có trong tài khoản`,
    split.duplicateInFile > 0 && `${split.duplicateInFile} lặp trong file`,
  ]
    .filter(Boolean)
    .join(', ');
  const hasFunding = isMt5 && funding !== null;
  const canImport = (split.fresh.length > 0 || hasFunding) && (!isMt5 || Boolean(accountId));
  const isSaving = importTrades.isPending || applyFunding.isPending;

  const handleLoaded = (file: LoadedImportFile | null) => {
    setLoaded(file);
    setPendingTrades([]);
    setFunding(null);
  };

  const handleImport = async () => {
    if (!canImport) return;
    try {
      if (split.fresh.length) await importTrades.mutateAsync({ inputs: split.fresh, skipDuplicates: isMt5 });
      if (hasFunding && funding) await applyFunding.mutateAsync({ accountId, ...funding });
      onClose();
    } catch (error) {
      log.w('[ImportTradesModal] import failed', error);
    }
  };

  return (
    <Modal
      title="Nhập lệnh"
      onClose={onClose}
      footer={
        <>
          {(importTrades.error ?? applyFunding.error) && (
            <p className="mr-auto self-center text-sm text-loss">{(importTrades.error ?? applyFunding.error)?.message}</p>
          )}
          <button className="btn-ghost" onClick={onClose}>Huỷ</button>
          <button className="btn-primary" onClick={handleImport} disabled={!canImport || isSaving}>
            {isSaving ? 'Đang nhập...' : `Nhập ${split.fresh.length} lệnh mới${hasFunding ? ' + cập nhật vốn' : ''}`}
          </button>
        </>
      }
    >
      <div className="space-y-4 text-sm">
        <FormField label={isMt5 ? 'Tài khoản MT5 *' : 'Tài khoản'}>
          <Combobox
            value={accountId}
            onChange={setAccountId}
            options={accounts.map((account) => ({ value: account.id, label: account.name }))}
            placeholder={isMt5 ? '— Chọn tài khoản —' : '— Không gán —'}
          />
        </FormField>
        {!accounts.length && <p className="text-xs text-warn">Tạo tài khoản ở trang Tài khoản trước (vd “FTMO 100K”, “Exness Pro”).</p>}

        <ImportDropzone onLoaded={handleLoaded} />

        {loaded && (
          <>
            <p className="flex items-center gap-2 text-xs">
              <FileCheck2 className="h-4 w-4 text-accent" />
              Đã nhận diện: <b>{FORMAT_LABELS[loaded.format]}</b> · file {loaded.source} · {loaded.rows.length} dòng
            </p>
            {isMt5 ? (
              <Mt5ImportPreview rows={loaded.rows} accountId={accountId} onTradesChange={setPendingTrades} onFundingChange={setFunding} />
            ) : (
              <JournalImportPreview rows={loaded.rows} accountId={accountId} onTradesChange={setPendingTrades} />
            )}
          </>
        )}

        {pendingTrades.length > 0 && (
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-border/70 px-3 py-2 text-xs">
            <span className="inline-flex items-center gap-1 font-medium text-profit">
              <Sparkles className="h-3.5 w-3.5" /> {split.fresh.length} lệnh mới sẽ được nhập
            </span>
            {skipped > 0 && (
              <span className="inline-flex items-center gap-1 text-muted">
                <CopyX className="h-3.5 w-3.5" /> Bỏ qua {skipped} lệnh trùng ({skippedDetail})
              </span>
            )}
          </div>
        )}

        <details className="rounded-2xl bg-surface-2/40 px-3 py-2 text-xs text-muted">
          <summary className="cursor-pointer font-medium text-text">Cách lấy file</summary>
          <ul className="mt-2 list-disc space-y-1 pl-4">
            <li>MT5: Toolbox (Ctrl+T) → History → chuột phải → Positions → Report → <b>HTML</b> hoặc <b>Open XML (Excel)</b>.</li>
            <li>Nhật ký Excel/Google Sheets: giữ dòng tiêu đề (Tài sản, Ngày, BUY/SELL, Entry, Kết quả, R:R...) và lưu .xlsx hoặc .csv.</li>
            <li>File .xls cũ: mở bằng Excel và lưu lại thành .xlsx.</li>
          </ul>
        </details>
      </div>
    </Modal>
  );
}
