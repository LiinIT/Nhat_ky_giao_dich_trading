import type { RefObject } from 'react';
import type { TradeResult, TradeSide } from '../../../types/trade';
import { TRADE_RESULTS } from '../../../constants/options';
import { resultLabel } from '../../../i18n/labels';
import { Combobox } from '../../../components/form/Combobox';
import { i18n } from '../../../i18n';

const resultOptions = () => TRADE_RESULTS.map((value) => ({ value, label: resultLabel(value) }));
const SIDE_OPTIONS = [
  { value: 'buy', label: 'BUY' },
  { value: 'sell', label: 'SELL' },
];

export interface TradeFilterValues {
  search: string;
  result: TradeResult | '';
  side: TradeSide | '';
  fromDate: string;
  toDate: string;
  needsReviewOnly: boolean;
}

export const EMPTY_FILTERS: TradeFilterValues = { search: '', result: '', side: '', fromDate: '', toDate: '', needsReviewOnly: false };

interface TradeFiltersProps {
  value: TradeFilterValues;
  onChange: (value: TradeFilterValues) => void;
  searchInputRef?: RefObject<HTMLInputElement>;
}

export function TradeFilters({ value, onChange, searchInputRef }: TradeFiltersProps) {
  const set = <K extends keyof TradeFilterValues>(key: K, next: TradeFilterValues[K]) => onChange({ ...value, [key]: next });

  return (
    <div className="flex flex-wrap items-center gap-2">
      <input
        ref={searchInputRef}
        className="input w-44"
        placeholder={i18n.t('journal.searchAssetNote')}
        value={value.search}
        onChange={(e) => set('search', e.target.value)}
      />
      <div className="w-36">
        <Combobox value={value.result} onChange={(next) => set('result', next as TradeResult | '')} options={resultOptions()} placeholder={i18n.t('journal.allResults')} />
      </div>
      <div className="w-32">
        <Combobox value={value.side} onChange={(next) => set('side', next as TradeSide | '')} options={SIDE_OPTIONS} placeholder="BUY + SELL" />
      </div>
      <input type="date" className="input w-40" value={value.fromDate} onChange={(e) => set('fromDate', e.target.value)} aria-label={i18n.t('journal.fromDate')} />
      <input type="date" className="input w-40" value={value.toDate} onChange={(e) => set('toDate', e.target.value)} aria-label={i18n.t('journal.date')} />
      <label className="flex items-center gap-1.5 text-xs text-muted">
        <input type="checkbox" className="checkbox" checked={value.needsReviewOnly} onChange={(e) => set('needsReviewOnly', e.target.checked)} />
        {i18n.t('journal.needsReview')}
      </label>
      <button className="text-xs text-muted hover:text-text" onClick={() => onChange(EMPTY_FILTERS)}>
        {i18n.t('journal.clearFilters')}
      </button>
    </div>
  );
}
