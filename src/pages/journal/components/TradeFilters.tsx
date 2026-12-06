import type { TradeResult, TradeSide } from '../../../types/trade';
import { RESULT_LABELS } from '../../../constants/options';

export interface TradeFilterValues {
  search: string;
  result: TradeResult | '';
  side: TradeSide | '';
  fromDate: string;
  toDate: string;
}

export const EMPTY_FILTERS: TradeFilterValues = { search: '', result: '', side: '', fromDate: '', toDate: '' };

interface TradeFiltersProps {
  value: TradeFilterValues;
  onChange: (value: TradeFilterValues) => void;
}

export function TradeFilters({ value, onChange }: TradeFiltersProps) {
  const set = <K extends keyof TradeFilterValues>(key: K, next: TradeFilterValues[K]) => onChange({ ...value, [key]: next });

  return (
    <div className="flex flex-wrap items-center gap-2">
      <input
        className="input w-44"
        placeholder="Tìm tài sản, ghi chú..."
        value={value.search}
        onChange={(e) => set('search', e.target.value)}
      />
      <select className="input w-32" value={value.result} onChange={(e) => set('result', e.target.value as TradeResult | '')}>
        <option value="">Mọi kết quả</option>
        {Object.entries(RESULT_LABELS).map(([key, label]) => (
          <option key={key} value={key}>{label}</option>
        ))}
      </select>
      <select className="input w-28" value={value.side} onChange={(e) => set('side', e.target.value as TradeSide | '')}>
        <option value="">BUY + SELL</option>
        <option value="buy">BUY</option>
        <option value="sell">SELL</option>
      </select>
      <input type="date" className="input w-40" value={value.fromDate} onChange={(e) => set('fromDate', e.target.value)} aria-label="Từ ngày" />
      <input type="date" className="input w-40" value={value.toDate} onChange={(e) => set('toDate', e.target.value)} aria-label="Đến ngày" />
      <button className="text-xs text-muted hover:text-text" onClick={() => onChange(EMPTY_FILTERS)}>
        Xoá lọc
      </button>
    </div>
  );
}
