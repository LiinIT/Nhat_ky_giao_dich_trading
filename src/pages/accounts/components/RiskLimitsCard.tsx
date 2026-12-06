import { useEffect, useState, type FormEvent } from 'react';
import { Check } from 'lucide-react';
import type { RiskLimits } from '../../../types/profile';
import { useProfile, useRiskLimits, useUpdateProfile } from '../../../hooks/useProfile';
import { Card } from '../../../components/Card';
import { FormField } from '../../../components/form/FormField';
import { parseDecimal } from '../../../utils/number';

type Draft = Record<keyof RiskLimits, string>;

const FIELDS: { key: keyof RiskLimits; label: string; placeholder: string }[] = [
  { key: 'dailyLossLimitR', label: 'Lỗ tối đa mỗi ngày (R)', placeholder: 'vd 3' },
  { key: 'maxTradesPerDay', label: 'Số lệnh tối đa mỗi ngày', placeholder: 'vd 5' },
  { key: 'maxConsecutiveLosses', label: 'Dừng sau N lệnh thua liên tiếp', placeholder: 'vd 3' },
];

const toText = (value: number | null | undefined) => (value ? String(value) : '');

export function RiskLimitsCard() {
  const limits = useRiskLimits();
  const { data: profile } = useProfile();
  const updateProfile = useUpdateProfile();
  const [draft, setDraft] = useState<Draft>({ dailyLossLimitR: '', maxTradesPerDay: '', maxConsecutiveLosses: '' });
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    setDraft({
      dailyLossLimitR: toText(limits.dailyLossLimitR),
      maxTradesPerDay: toText(limits.maxTradesPerDay),
      maxConsecutiveLosses: toText(limits.maxConsecutiveLosses),
    });
  }, [limits.dailyLossLimitR, limits.maxTradesPerDay, limits.maxConsecutiveLosses]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const toLimit = (text: string) => {
      const value = parseDecimal(text);
      return value && value > 0 ? Math.abs(value) : null;
    };
    const riskLimits: RiskLimits = {
      dailyLossLimitR: toLimit(draft.dailyLossLimitR),
      maxTradesPerDay: toLimit(draft.maxTradesPerDay),
      maxConsecutiveLosses: toLimit(draft.maxConsecutiveLosses),
    };
    updateProfile.mutate(
      { settings: { ...profile?.settings, riskLimits } },
      { onSuccess: () => setIsSaved(true) },
    );
  };

  return (
    <Card title="Quản lý rủi ro">
      <p className="mb-3 text-xs text-muted">Vượt giới hạn sẽ hiện cảnh báo ở Tổng quan và Nhật ký lệnh. Để trống = không giới hạn.</p>
      <form onSubmit={handleSubmit} className="space-y-3">
        {FIELDS.map((field) => (
          <FormField key={field.key} label={field.label}>
            <input
              className="input"
              inputMode="decimal"
              placeholder={field.placeholder}
              value={draft[field.key]}
              onChange={(e) => {
                setIsSaved(false);
                setDraft({ ...draft, [field.key]: e.target.value });
              }}
            />
          </FormField>
        ))}
        <div className="flex items-center gap-3">
          <button className="btn-primary" disabled={updateProfile.isPending}>Lưu giới hạn</button>
          {isSaved && <span className="inline-flex items-center gap-1 text-xs text-profit"><Check className="h-3.5 w-3.5" /> Đã lưu</span>}
        </div>
      </form>
    </Card>
  );
}
