import { useEffect, useState, type FormEvent } from 'react';
import { Check } from 'lucide-react';
import type { RiskLimits } from '../../../types/profile';
import { useProfile, useRiskLimits, useUpdateProfile } from '../../../hooks/useProfile';
import { useSyncTradesR } from '../../../hooks/useTrades';
import { Card } from '../../../components/Card';
import { FormField } from '../../../components/form/FormField';
import { parseDecimal } from '../../../utils/number';
import { i18n } from '../../../i18n';

type Draft = Record<keyof RiskLimits, string>;

const FIELDS: { key: keyof RiskLimits; label: string; placeholder: string }[] = [
  { key: 'amountPerR', label: i18n.t('accounts.amountPerR'), placeholder: '100' },
  { key: 'dailyLossLimitR', label: i18n.t('accounts.maxDailyLossR'), placeholder: 'vd 3' },
  { key: 'maxTradesPerDay', label: i18n.t('accounts.maxTradesPerDay'), placeholder: 'vd 5' },
  { key: 'maxConsecutiveLosses', label: i18n.t('accounts.stopAfterNConsecutive'), placeholder: 'vd 3' },
];

const toText = (value: number | null | undefined) => (value ? String(value) : '');

export function RiskLimitsCard() {
  const limits = useRiskLimits();
  const { data: profile } = useProfile();
  const updateProfile = useUpdateProfile();
  const syncTradesR = useSyncTradesR();
  const [draft, setDraft] = useState<Draft>({ amountPerR: '', dailyLossLimitR: '', maxTradesPerDay: '', maxConsecutiveLosses: '' });
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    setDraft({
      amountPerR: toText(limits.amountPerR),
      dailyLossLimitR: toText(limits.dailyLossLimitR),
      maxTradesPerDay: toText(limits.maxTradesPerDay),
      maxConsecutiveLosses: toText(limits.maxConsecutiveLosses),
    });
  }, [limits.amountPerR, limits.dailyLossLimitR, limits.maxTradesPerDay, limits.maxConsecutiveLosses]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const toLimit = (text: string) => {
      const value = parseDecimal(text);
      return value && value > 0 ? Math.abs(value) : null;
    };
    const riskLimits: RiskLimits = {
      amountPerR: toLimit(draft.amountPerR),
      dailyLossLimitR: toLimit(draft.dailyLossLimitR),
      maxTradesPerDay: toLimit(draft.maxTradesPerDay),
      maxConsecutiveLosses: toLimit(draft.maxConsecutiveLosses),
    };
    updateProfile.mutate(
      { settings: { ...profile?.settings, riskLimits } },
      {
        onSuccess: () => {
          setIsSaved(true);
          syncTradesR.mutate();
        },
      },
    );
  };

  return (
    <Card title={i18n.t('accounts.riskManagement')}>
      <p className="mb-3 text-xs text-muted">{i18n.t('accounts.exceedingLimitShowsWarning')}</p>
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
          <button className="btn-primary" disabled={updateProfile.isPending}>{i18n.t('accounts.saveLimits')}</button>
          {isSaved && <span className="inline-flex items-center gap-1 text-xs text-profit"><Check className="h-3.5 w-3.5" /> {i18n.t('accounts.saved')}</span>}
          {isSaved && syncTradesR.isSuccess && <span className="text-xs text-muted">{i18n.t('accounts.syncedTradesR', { count: syncTradesR.data })}</span>}
          {syncTradesR.error && <span className="text-xs text-loss">{i18n.t('accounts.syncTradesRFailed', { message: syncTradesR.error.message })}</span>}
        </div>
      </form>
    </Card>
  );
}
