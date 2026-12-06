import type { UseFormReturn } from 'react-hook-form';
import type { TradeFormValues } from './tradeFormValues';
import type { OptionLists } from '../../../types/profile';
import { FormField } from '../../../components/form/FormField';
import { ControlledCombobox } from '../../../components/form/ControlledCombobox';
import { useAddOption } from '../../../hooks/useProfile';
import { MAX_SCREENSHOT_BYTES } from '../../../constants/options';
import { i18n } from '../../../i18n';

interface SectionProps {
  form: UseFormReturn<TradeFormValues>;
  options: OptionLists;
  hasExistingScreenshot: boolean;
  onFileChange: (file: File | null) => void;
  fileError: string | null;
}

export function TradeNoteSection({ form, options, hasExistingScreenshot, onFileChange, fileError }: SectionProps) {
  const screenshotSuffix = hasExistingScreenshot ? i18n.t('journal.imageAttached') : '';
  const maxScreenshotMb = MAX_SCREENSHOT_BYTES / 1024 / 1024;
  const { register, control } = form;
  const addOption = useAddOption();

  return (
    <fieldset className="grid grid-cols-2 gap-3 md:grid-cols-4">
      <legend className="col-span-full mb-2 text-sm font-semibold text-accent">{i18n.t('journal.psychologyNotes')}</legend>
      <FormField label={i18n.t('journal.psychology')} htmlFor="psychology">
        <ControlledCombobox
          control={control}
          name="psychology"
          id="psychology"
          options={options.psychology}
          allowCreate
          onCreate={(value) => addOption('psychology', value)}
        />
      </FormField>
      <FormField
        label={i18n.t('journal.chartImageMaxMb', { maxScreenshotMb, screenshotSuffix })}
        htmlFor="screenshot"
        error={fileError ?? undefined}
        className="col-span-1 md:col-span-3"
      >
        <input
          id="screenshot"
          type="file"
          accept="image/*"
          className="input file:mr-3 file:rounded file:border-0 file:bg-surface file:px-2 file:py-1 file:text-text"
          onChange={(event) => onFileChange(event.target.files?.[0] ?? null)}
        />
      </FormField>
      <FormField label={i18n.t('journal.note')} htmlFor="note" className="col-span-full">
        <textarea id="note" rows={3} className="input" {...register('note')} />
      </FormField>
    </fieldset>
  );
}
