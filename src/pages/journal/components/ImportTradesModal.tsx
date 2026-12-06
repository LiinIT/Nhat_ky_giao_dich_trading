import { useMemo, useState } from 'react';
import { CopyX, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import type { TradeInput } from '../../../types/trade';
import { Modal } from '../../../components/Modal';
import { Combobox } from '../../../components/form/Combobox';
import { FormField } from '../../../components/form/FormField';
import { useAccounts } from '../../../hooks/useAccounts';
import { useAllTrades, useImportTrades } from '../../../hooks/useTrades';
import { splitNewTrades } from '../../../utils/tradeDedupe';
import { CsvImportPanel } from './CsvImportPanel';
import { Mt5ImportPanel } from './Mt5ImportPanel';

type Source = 'mt5' | 'csv';
const SOURCES: { value: Source; label: string }[] = [
  { value: 'mt5', label: 'Báo cáo MT5' },
  { value: 'csv', label: 'File CSV' },
];

export function ImportTradesModal({ onClose }: { onClose: () => void }) {
  const { data: accounts = [] } = useAccounts();
  const importTrades = useImportTrades();
  const { data: existingTrades = [] } = useAllTrades();
  const [source, setSource] = useState<Source>('mt5');
  const [accountId, setAccountId] = useState('');
  const [pendingTrades, setPendingTrades] = useState<TradeInput[]>([]);
  const isMt5 = source === 'mt5';
  const split = useMemo(() => splitNewTrades(pendingTrades, existingTrades), [pendingTrades, existingTrades]);
  const skipped = split.duplicateOfExisting + split.duplicateInFile;
  const skippedDetail = [
    split.duplicateOfExisting > 0 && `${split.duplicateOfExisting} đã có trong tài khoản`,
    split.duplicateInFile > 0 && `${split.duplicateInFile} lặp trong file`,
  ]
    .filter(Boolean)
    .join(', ');
  const canImport = split.fresh.length > 0 && (!isMt5 || Boolean(accountId));

  const handleImport = () => {
    if (canImport) importTrades.mutate({ inputs: split.fresh, skipDuplicates: isMt5 }, { onSuccess: onClose });
  };

  return (
    <Modal
      title="Nhập lệnh"
      onClose={onClose}
      footer={
        <>
          {importTrades.error && <p className="mr-auto self-center text-sm text-loss">{importTrades.error.message}</p>}
          <button className="btn-ghost" onClick={onClose}>Huỷ</button>
          <button className="btn-primary" onClick={handleImport} disabled={!canImport || importTrades.isPending}>
            {importTrades.isPending ? 'Đang nhập...' : `Nhập ${split.fresh.length} lệnh mới`}
          </button>
        </>
      }
    >
      <div className="space-y-4 text-sm">
        <div className="inline-flex gap-1 rounded-full bg-surface-2 p-1">
          {SOURCES.map((item) => (
            <button
              key={item.value}
              onClick={() => {
                setSource(item.value);
                setPendingTrades([]);
              }}
              className={`relative rounded-full px-4 py-1.5 text-sm transition-colors ${source === item.value ? 'text-on-accent' : 'text-muted hover:text-text'}`}
            >
              {source === item.value && (
                <motion.span layoutId="import-source" className="absolute inset-0 rounded-full bg-accent" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />
              )}
              <span className="relative">{item.label}</span>
            </button>
          ))}
        </div>
        <FormField label={isMt5 ? 'Tài khoản MT5 *' : 'Gán vào tài khoản'}>
          <Combobox
            value={accountId}
            onChange={setAccountId}
            options={accounts.map((account) => ({ value: account.id, label: account.name }))}
            placeholder={isMt5 ? '— Chọn tài khoản —' : '— Không gán —'}
          />
        </FormField>
        {isMt5 && !accounts.length && <p className="text-xs text-warn">Tạo tài khoản ở trang Tài khoản trước (vd “FTMO 100K”, “Exness Pro”).</p>}
        {isMt5 ? (
          <Mt5ImportPanel accountId={accountId} onTradesChange={setPendingTrades} />
        ) : (
          <CsvImportPanel accountId={accountId} onTradesChange={setPendingTrades} />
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
      </div>
    </Modal>
  );
}
