import { useState } from 'react';
import { useForm } from 'react-hook-form';
import type { Trade } from '../../../types/trade';
import { Modal } from '../../../components/Modal';
import { useSaveTrade } from '../../../hooks/useTrades';
import { useAccounts } from '../../../hooks/useAccounts';
import { useOptionLists } from '../../../hooks/useProfile';
import { useAccountFilter } from '../../../hooks/accountFilter';
import { useCurrentUser } from '../../../hooks/authContext';
import { deleteScreenshot, uploadScreenshot } from '../../../services/storageService';
import { ALL_ACCOUNTS, MAX_SCREENSHOT_BYTES } from '../../../constants/options';
import { log } from '../../../lib/logger';
import { toFormValues, toTradeInput, type TradeFormValues } from './tradeFormValues';
import { TradeInfoSection } from './TradeInfoSection';
import { TradeAnalysisSection } from './TradeAnalysisSection';
import { TradeResultSection } from './TradeResultSection';
import { TradeNoteSection } from './TradeNoteSection';

interface TradeFormModalProps {
  trade: Trade | null;
  onClose: () => void;
}

export function TradeFormModal({ trade, onClose }: TradeFormModalProps) {
  const user = useCurrentUser();
  const options = useOptionLists();
  const { data: accounts = [] } = useAccounts();
  const { selectedAccountId } = useAccountFilter();
  const saveTrade = useSaveTrade();
  const defaultAccountId = selectedAccountId === ALL_ACCOUNTS ? '' : selectedAccountId;
  const form = useForm<TradeFormValues>({ defaultValues: toFormValues(trade, defaultAccountId) });
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = (nextFile: File | null) => {
    const isTooLarge = nextFile !== null && nextFile.size > MAX_SCREENSHOT_BYTES;
    setFileError(isTooLarge ? 'Ảnh quá lớn' : null);
    setFile(isTooLarge ? null : nextFile);
  };

  const onSubmit = form.handleSubmit(async (values) => {
    setSubmitError(null);
    const previousPath = trade?.screenshot_path ?? null;
    let screenshotPath = previousPath;
    try {
      if (file) {
        setIsUploading(true);
        screenshotPath = await uploadScreenshot(user.id, file);
      }
      await saveTrade.mutateAsync({ id: trade?.id, input: toTradeInput(values, screenshotPath) });
      if (file && previousPath) {
        deleteScreenshot(previousPath).catch((error) => log.w('[TradeFormModal] old screenshot cleanup failed', error));
      }
      onClose();
    } catch (error) {
      log.e('[TradeFormModal] submit failed', error);
      setSubmitError(error instanceof Error ? error.message : 'Lưu thất bại');
    } finally {
      setIsUploading(false);
    }
  });

  const isSaving = isUploading || saveTrade.isPending;

  return (
    <Modal
      wide
      title={trade ? `Sửa lệnh ${trade.asset}` : 'Ghi lệnh mới'}
      onClose={onClose}
      footer={
        <>
          {submitError && <p className="mr-auto self-center text-sm text-loss">{submitError}</p>}
          <button className="btn-ghost" onClick={onClose} disabled={isSaving}>Huỷ</button>
          <button className="btn-primary" onClick={onSubmit} disabled={isSaving}>
            {isSaving ? 'Đang lưu...' : 'Lưu lệnh'}
          </button>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-6">
        <TradeInfoSection form={form} options={options} accounts={accounts} />
        <TradeAnalysisSection form={form} options={options} />
        <TradeResultSection form={form} />
        <TradeNoteSection
          form={form}
          options={options}
          hasExistingScreenshot={Boolean(trade?.screenshot_path)}
          onFileChange={handleFileChange}
          fileError={fileError}
        />
      </form>
    </Modal>
  );
}
