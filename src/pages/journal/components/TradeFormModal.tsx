import { useState } from 'react';
import { useForm } from 'react-hook-form';
import type { Trade } from '../../../types/trade';
import { Modal } from '../../../components/Modal';
import { useSaveTrade } from '../../../hooks/useTrades';
import { useAccounts } from '../../../hooks/useAccounts';
import { useOptionLists } from '../../../hooks/useProfile';
import { useRules } from '../../../hooks/useJournal';
import { useNews } from '../../../hooks/useNews';
import { useAccountFilter } from '../../../hooks/accountFilter';
import { useCurrentUser } from '../../../hooks/authContext';
import { deleteScreenshot, uploadScreenshot } from '../../../services/storageService';
import { ALL_ACCOUNTS, MAX_SCREENSHOT_BYTES } from '../../../constants/options';
import { log } from '../../../lib/logger';
import { toDuplicateFormValues, toFormValues, toTradeInput, type TradeFormValues } from './tradeFormValues';
import { TradeInfoSection } from './TradeInfoSection';
import { TradeAnalysisSection } from './TradeAnalysisSection';
import { TradeResultSection } from './TradeResultSection';
import { TradeDisciplineSection } from './TradeDisciplineSection';
import { TradeNoteSection } from './TradeNoteSection';
import { i18n } from '../../../i18n';

export type TradeFormMode = { kind: 'create' } | { kind: 'edit'; trade: Trade } | { kind: 'duplicate'; trade: Trade };

interface TradeFormModalProps {
  mode: TradeFormMode;
  onClose: () => void;
}

const TITLES = { create: i18n.t('journal.logNewTrade'), edit: i18n.t('journal.editTrade'), duplicate: i18n.t('journal.duplicateTrade') } as const;

function initialValues(mode: TradeFormMode, defaultAccountId: string): TradeFormValues {
  if (mode.kind === 'edit') return toFormValues(mode.trade, defaultAccountId);
  if (mode.kind === 'duplicate') return toDuplicateFormValues(mode.trade);
  return toFormValues(null, defaultAccountId);
}

export function TradeFormModal({ mode, onClose }: TradeFormModalProps) {
  const user = useCurrentUser();
  const options = useOptionLists();
  const { data: accounts = [] } = useAccounts();
  const { data: rules = [] } = useRules();
  const { data: news = [] } = useNews();
  const { selectedAccountId } = useAccountFilter();
  const saveTrade = useSaveTrade();
  const editingTrade = mode.kind === 'edit' ? mode.trade : null;
  const defaultAccountId = selectedAccountId === ALL_ACCOUNTS ? '' : selectedAccountId;
  const form = useForm<TradeFormValues>({ defaultValues: initialValues(mode, defaultAccountId) });
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = (nextFile: File | null) => {
    const isTooLarge = nextFile !== null && nextFile.size > MAX_SCREENSHOT_BYTES;
    setFileError(isTooLarge ? i18n.t('journal.imageTooLarge') : null);
    setFile(isTooLarge ? null : nextFile);
  };

  const onSubmit = form.handleSubmit(async (values) => {
    setSubmitError(null);
    const previousPath = editingTrade?.screenshot_path ?? null;
    let screenshotPath = previousPath;
    try {
      if (file) {
        setIsUploading(true);
        screenshotPath = await uploadScreenshot(user.id, file);
      }
      const input = { ...toTradeInput(values, screenshotPath, rules.length), external_ticket: editingTrade?.external_ticket ?? null };
      await saveTrade.mutateAsync({ id: editingTrade?.id, input });
      if (file && previousPath) {
        deleteScreenshot(previousPath).catch((error) => log.w('[TradeFormModal] old screenshot cleanup failed', error));
      }
      onClose();
    } catch (error) {
      log.e('[TradeFormModal] submit failed', error);
      setSubmitError(error instanceof Error ? error.message : i18n.t('journal.saveFailed'));
    } finally {
      setIsUploading(false);
    }
  });

  const isSaving = isUploading || saveTrade.isPending;
  const title = mode.kind === 'create' ? TITLES.create : `${TITLES[mode.kind]} ${mode.trade.asset}`;

  return (
    <Modal
      wide
      title={title}
      onClose={onClose}
      footer={
        <>
          {submitError && <p className="mr-auto self-center text-sm text-loss">{submitError}</p>}
          <button className="btn-ghost" onClick={onClose} disabled={isSaving}>{i18n.t('journal.cancel')}</button>
          <button className="btn-primary" onClick={onSubmit} disabled={isSaving}>
            {isSaving ? i18n.t('journal.saving') : i18n.t('journal.saveTrade')}
          </button>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-6">
        <TradeInfoSection form={form} options={options} accounts={accounts} />
        <TradeAnalysisSection form={form} options={options} />
        <TradeResultSection form={form} options={options} importedTrade={editingTrade?.external_ticket ? editingTrade : null} />
        <TradeDisciplineSection form={form} rules={rules} news={news} />
        <TradeNoteSection
          form={form}
          options={options}
          hasExistingScreenshot={Boolean(editingTrade?.screenshot_path)}
          onFileChange={handleFileChange}
          fileError={fileError}
        />
      </form>
    </Modal>
  );
}
