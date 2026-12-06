import { useForm } from 'react-hook-form';
import { Modal } from '../../../components/Modal';
import { FormField } from '../../../components/form/FormField';
import { useCreateReview } from '../../../hooks/useJournal';

interface ReviewFormValues {
  period_start: string;
  period_end: string;
  discipline_score: string;
  went_well: string;
  to_improve: string;
}

const DAYS_IN_WEEK = 7;

function isoDate(date: Date): string {
  return date.toLocaleDateString('en-CA');
}

export function ReviewFormModal({ onClose }: { onClose: () => void }) {
  const createReview = useCreateReview();
  const today = new Date();
  const weekAgo = new Date(today.getTime() - (DAYS_IN_WEEK - 1) * 86_400_000);
  const { register, handleSubmit, formState: { errors } } = useForm<ReviewFormValues>({
    defaultValues: { period_start: isoDate(weekAgo), period_end: isoDate(today), discipline_score: '', went_well: '', to_improve: '' },
  });

  const onSubmit = handleSubmit((values) => {
    createReview.mutate(
      {
        period_start: values.period_start,
        period_end: values.period_end,
        discipline_score: values.discipline_score ? Number(values.discipline_score) : null,
        went_well: values.went_well.trim() || null,
        to_improve: values.to_improve.trim() || null,
      },
      { onSuccess: onClose },
    );
  });

  return (
    <Modal
      title="Kiểm kê giai đoạn"
      onClose={onClose}
      footer={
        <>
          <button className="btn-ghost" onClick={onClose}>Huỷ</button>
          <button className="btn-primary" onClick={onSubmit} disabled={createReview.isPending}>Lưu</button>
        </>
      }
    >
      <form onSubmit={onSubmit} className="grid grid-cols-2 gap-3">
        <FormField label="Từ ngày" htmlFor="period_start">
          <input id="period_start" type="date" className="input" {...register('period_start', { required: true })} />
        </FormField>
        <FormField label="Đến ngày" htmlFor="period_end">
          <input id="period_end" type="date" className="input" {...register('period_end', { required: true })} />
        </FormField>
        <FormField label="Điểm kỷ luật (1–10)" htmlFor="discipline_score" error={errors.discipline_score && '1–10'} className="col-span-2">
          <input id="discipline_score" type="number" min={1} max={10} className="input" {...register('discipline_score', { min: 1, max: 10 })} />
        </FormField>
        <FormField label="Điều làm tốt" htmlFor="went_well" className="col-span-2">
          <textarea id="went_well" rows={3} className="input" {...register('went_well')} />
        </FormField>
        <FormField label="Cần cải thiện" htmlFor="to_improve" className="col-span-2">
          <textarea id="to_improve" rows={3} className="input" {...register('to_improve')} />
        </FormField>
        {createReview.error && <p className="col-span-2 text-sm text-loss">{createReview.error.message}</p>}
      </form>
    </Modal>
  );
}
