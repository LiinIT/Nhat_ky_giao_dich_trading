import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import type { TradeInput } from '../../../types/trade';
import { Combobox } from '../../../components/form/Combobox';
import { FormField } from '../../../components/form/FormField';
import { buildMt5Preview, SERVER_TIME_ZONES } from '../../../utils/mt5Report';
import { formatSigned, valueTone } from '../../../utils/format';

const ZONE_STORAGE_KEY = 'mt5-server-zone';

function readStoredZone(): string {
  try {
    return localStorage.getItem(ZONE_STORAGE_KEY) ?? SERVER_TIME_ZONES[0].value;
  } catch {
    return SERVER_TIME_ZONES[0].value;
  }
}

interface Mt5ImportPreviewProps {
  rows: string[][];
  accountId: string;
  onTradesChange: (trades: TradeInput[]) => void;
}

export function Mt5ImportPreview({ rows, accountId, onTradesChange }: Mt5ImportPreviewProps) {
  const [serverTimeZone, setServerTimeZone] = useState(readStoredZone);
  const [stripSymbolSuffix, setStripSymbolSuffix] = useState(true);
  const preview = useMemo(
    () => (accountId ? buildMt5Preview(rows, { accountId, serverTimeZone, stripSymbolSuffix }) : null),
    [rows, accountId, serverTimeZone, stripSymbolSuffix],
  );

  useEffect(() => onTradesChange(preview?.trades ?? []), [preview, onTradesChange]);

  const handleZone = (zone: string) => {
    if (!zone) return;
    setServerTimeZone(zone);
    try {
      localStorage.setItem(ZONE_STORAGE_KEY, zone);
    } catch {
      // storage unavailable — choice lasts for this session only
    }
  };

  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <FormField label="Giờ server của broker">
          <Combobox value={serverTimeZone} onChange={handleZone} options={SERVER_TIME_ZONES} allowClear={false} />
        </FormField>
        <label className="flex items-center gap-2 self-end pb-2.5 text-sm">
          <input type="checkbox" className="checkbox" checked={stripSymbolSuffix} onChange={(e) => setStripSymbolSuffix(e.target.checked)} />
          Bỏ hậu tố symbol (XAUUSDm → XAUUSD)
        </label>
      </div>
      {!accountId && <p className="text-xs text-warn">Chọn tài khoản MT5 ở trên để xem trước.</p>}
      {preview && (
        <div className="space-y-2 rounded-2xl bg-surface-2/60 p-3">
          <p className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1 text-profit"><CheckCircle2 className="h-4 w-4" /> {preview.trades.length} lệnh trong file</span>
            <span className={valueTone(preview.totalPnl)}>PnL ròng {formatSigned(preview.totalPnl)}</span>
          </p>
          {preview.withoutR > 0 && (
            <p className="flex items-start gap-1.5 text-xs text-warn">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {preview.withoutR} lệnh không tính được R (không có SL hoặc SL đã dời). Cần nhập R:R sau khi nhập.
            </p>
          )}
          <p className="text-xs text-muted">Lệnh được đánh dấu “Cần bổ sung”. PnL đã gồm hoa hồng và phí qua đêm; kiểu thoát lệnh được tự xác định.</p>
        </div>
      )}
    </div>
  );
}
