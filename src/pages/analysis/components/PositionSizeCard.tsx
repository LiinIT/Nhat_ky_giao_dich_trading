import { useState } from 'react';
import { Card } from '../../../components/Card';
import { Combobox } from '../../../components/form/Combobox';
import { FormField } from '../../../components/form/FormField';
import { INSTRUMENT_PRESETS, calculatePositionSize } from '../../../utils/positionSize';
import { parseDecimal } from '../../../utils/number';
import { formatNumber } from '../../../utils/format';
import { i18n } from '../../../i18n';

const DEFAULT_RISK_PERCENT = '1';

export function PositionSizeCard() {
  const [presetId, setPresetId] = useState(INSTRUMENT_PRESETS[0].id);
  const [balance, setBalance] = useState('');
  const [riskPercent, setRiskPercent] = useState(DEFAULT_RISK_PERCENT);
  const [entry, setEntry] = useState('');
  const [stopLoss, setStopLoss] = useState('');
  const [rate, setRate] = useState('1');
  const preset = INSTRUMENT_PRESETS.find((item) => item.id === presetId) ?? INSTRUMENT_PRESETS[0];

  const result = calculatePositionSize({
    balance: parseDecimal(balance) ?? 0,
    riskPercent: parseDecimal(riskPercent) ?? 0,
    entry: parseDecimal(entry) ?? 0,
    stopLoss: parseDecimal(stopLoss) ?? 0,
    unitsPerLot: preset.unitsPerLot,
    quoteToAccountRate: parseDecimal(rate) ?? 0,
  });

  const fields = [
    { label: i18n.t('analysis.accountCapital'), value: balance, set: setBalance },
    { label: i18n.t('analysis.risk'), value: riskPercent, set: setRiskPercent },
    { label: 'Entry', value: entry, set: setEntry },
    { label: 'Stop loss', value: stopLoss, set: setStopLoss },
  ];

  return (
    <Card title={i18n.t('analysis.positionSizeCalculator')}>
      <div className="grid grid-cols-2 gap-3">
        <FormField label={i18n.t('analysis.assetType')} className="col-span-2">
          <Combobox
            value={presetId}
            onChange={(id) => id && setPresetId(id)}
            options={INSTRUMENT_PRESETS.map((item) => ({ value: item.id, label: item.label }))}
            allowClear={false}
          />
        </FormField>
        {fields.map((field) => (
          <FormField key={field.label} label={field.label}>
            <input className="input" inputMode="decimal" value={field.value} onChange={(e) => field.set(e.target.value)} />
          </FormField>
        ))}
        <FormField label={i18n.t('analysis.conversionRateAccountCurrency')} className="col-span-2">
          <input className="input" inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value)} />
        </FormField>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2 text-center">
        <div className="rounded-2xl bg-surface-2/60 p-3">
          <p className="text-[11px] text-muted">{i18n.t('analysis.riskAmount')}</p>
          <p className="font-semibold">{result ? formatNumber(result.riskAmount) : '—'}</p>
        </div>
        <div className="rounded-2xl bg-surface-2/60 p-3">
          <p className="text-[11px] text-muted">{i18n.t('analysis.slDistance')}</p>
          <p className="font-semibold">{result ? formatNumber(result.stopDistance) : '—'}</p>
        </div>
        <div className="rounded-2xl bg-accent/15 p-3">
          <p className="text-[11px] text-accent">{i18n.t('analysis.size')}</p>
          <p className="font-semibold text-accent">{result ? `${formatNumber(result.lots)} ${preset.lotLabel}` : '—'}</p>
        </div>
      </div>
    </Card>
  );
}
