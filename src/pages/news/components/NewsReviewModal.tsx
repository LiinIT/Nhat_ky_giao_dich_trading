import { useForm } from 'react-hook-form';
import type { Bias, NewsItem, NewsReview } from '../../../types/news';
import { Modal } from '../../../components/Modal';
import { FormField } from '../../../components/form/FormField';
import { useSaveNewsReview } from '../../../hooks/useNews';
import { useOptionLists } from '../../../hooks/useProfile';
import { BIASES } from '../../../constants/options';
import { biasLabel } from '../../../i18n/labels';
import { i18n } from '../../../i18n';

interface NewsReviewModalProps {
  item: NewsItem;
  review: NewsReview | null;
  onClose: () => void;
}

interface FormValues {
  asset: string;
  bias: Bias;
  note: string;
}

export function NewsReviewModal({ item, review, onClose }: NewsReviewModalProps) {
  const options = useOptionLists();
  const saveReview = useSaveNewsReview();
  const { register, handleSubmit } = useForm<FormValues>({
    defaultValues: { asset: review?.asset ?? '', bias: review?.bias ?? item.auto_bias ?? 'neutral', note: review?.note ?? '' },
  });

  const onSubmit = handleSubmit((values) => {
    saveReview.mutate(
      { news_id: item.id, asset: values.asset.trim().toUpperCase() || null, bias: values.bias, note: values.note.trim() || null },
      { onSuccess: onClose },
    );
  });

  return (
    <Modal
      title={i18n.t('news.reviewNews')}
      onClose={onClose}
      footer={
        <>
          <button className="btn-ghost" onClick={onClose}>{i18n.t('news.cancel')}</button>
          <button className="btn-primary" onClick={onSubmit} disabled={saveReview.isPending}>{i18n.t('news.save')}</button>
        </>
      }
    >
      <p className="mb-4 text-sm font-medium">{item.title}</p>
      <form onSubmit={onSubmit} className="space-y-3">
        <FormField label={i18n.t('news.affectedAssets')} htmlFor="review-asset">
          <input id="review-asset" className="input uppercase" list="review-assets" {...register('asset')} />
          <datalist id="review-assets">
            {options.assets.map((asset) => <option key={asset} value={asset} />)}
          </datalist>
        </FormField>
        <FormField label={i18n.t('news.outlook')}>
          <div className="flex gap-4 text-sm">
            {BIASES.map((bias) => (
              <label key={bias} className="flex items-center gap-2">
                <input type="radio" value={bias} {...register('bias')} /> {biasLabel(bias)}
              </label>
            ))}
          </div>
        </FormField>
        <FormField label={i18n.t('news.note')} htmlFor="review-note">
          <textarea id="review-note" rows={3} className="input" {...register('note')} />
        </FormField>
        {saveReview.error && <p className="text-sm text-loss">{saveReview.error.message}</p>}
      </form>
    </Modal>
  );
}
