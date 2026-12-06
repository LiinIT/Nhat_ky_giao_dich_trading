import { useEffect, useMemo, useState, type ChangeEvent } from 'react';
import { AlertTriangle, CheckCircle2, FileCode2 } from 'lucide-react';
import type { TradeInput } from '../../../types/trade';
import { Combobox } from '../../../components/form/Combobox';
import { FormField } from '../../../components/form/FormField';
import { buildMt5Preview, decodeReportBuffer, SERVER_TIME_ZONES } from '../../../utils/mt5Report';
import { formatSigned, valueTone } from '../../../utils/format';
import { log } from '../../../lib/logger';

const ZONE_STORAGE_KEY = 'mt5-server-zone';

function readStoredZone(): string {
  try {
    return localStorage.getItem(ZONE_STORAGE_KEY) ?? SERVER_TIME_ZONES[0].value;
  } catch {
    return SERVER_TIME_ZONES[0].value;
  }
}

interface Mt5ImportPanelProps {
  accountId: string;
  onTradesChange: (trades: TradeInput[]) => void;
}

export function Mt5ImportPanel({ accountId, onTradesChange }: Mt5ImportPanelProps) {
  const [html, setHtml] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');
  const [fileError, setFileError] = useState<string | null>(null);
  const [serverTimeZone, setServerTimeZone] = useState(readStoredZone);
  const [stripSymbolSuffix, setStripSymbolSuffix] = useState(true);

  const preview = useMemo(
    () => (html && accountId ? buildMt5Preview(html, { accountId, serverTimeZone, stripSymbolSuffix }) : null),
    [html, accountId, serverTimeZone, stripSymbolSuffix],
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

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    if (/\.xlsx?$/i.test(file.name)) {
      setFileError('Chưa hỗ trợ file Excel. Trong MT5 chọn Report → HTML.');
      setHtml(null);
      return;
    }
    setFileError(null);
    setHtml(decodeReportBuffer(await file.arrayBuffer()));
    log.i(`[Mt5ImportPanel] loaded ${file.name}`);
  };

  return (
    <div className="space-y-4">
      <ol className="list-decimal space-y-1 pl-5 text-xs text-muted">
        <li>Trong MT5 mở <b>Toolbox (Ctrl+T) → History</b>, chuột phải → chọn <b>Positions</b> và khoảng thời gian.</li>
        <li>Chuột phải lần nữa → <b>Report → HTML</b>, lưu file.</li>
        <li>Chọn đúng tài khoản và giờ server của broker, rồi tải file lên. Lệnh đã nhập trước đó sẽ tự bỏ qua (theo số ticket).</li>
      </ol>
      <div className="grid gap-3 sm:grid-cols-2">
        <FormField label="Giờ server của broker">
          <Combobox value={serverTimeZone} onChange={handleZone} options={SERVER_TIME_ZONES} allowClear={false} />
        </FormField>
        <label className="flex items-center gap-2 self-end pb-2.5 text-sm">
          <input type="checkbox" className="checkbox" checked={stripSymbolSuffix} onChange={(e) => setStripSymbolSuffix(e.target.checked)} />
          Bỏ hậu tố symbol (XAUUSDm → XAUUSD)
        </label>
      </div>
      <label className="flex cursor-pointer flex-col items-center gap-2 rounded-3xl border-2 border-dashed border-border px-4 py-8 text-center transition-colors hover:border-accent/60 hover:bg-accent/5">
        <FileCode2 className="h-8 w-8 text-accent" />
        <span>{fileName || 'Chọn file báo cáo .html'}</span>
        <input type="file" accept=".html,.htm,text/html" className="hidden" onChange={handleFile} />
      </label>
      {fileError && <p className="text-xs text-loss">{fileError}</p>}
      {html && !accountId && <p className="text-xs text-warn">Chọn tài khoản trước để xem trước dữ liệu.</p>}
      {preview && (
        <div className="space-y-2 rounded-2xl bg-surface-2/60 p-3">
          {preview.trades.length === 0 ? (
            <p className="text-loss">Không tìm thấy lệnh nào. Kiểm tra lại file đã chọn chế độ Positions chưa.</p>
          ) : (
            <>
              <p className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1 text-profit"><CheckCircle2 className="h-4 w-4" /> {preview.trades.length} lệnh</span>
                <span className={valueTone(preview.totalPnl)}>PnL ròng {formatSigned(preview.totalPnl)}</span>
              </p>
              {preview.withoutR > 0 && (
                <p className="flex items-start gap-1.5 text-xs text-warn">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  {preview.withoutR} lệnh không tính được R (không có SL hoặc SL đã dời về hoà vốn). Bạn cần nhập R:R sau khi nhập.
                </p>
              )}
              <p className="text-xs text-muted">
                Mọi lệnh sẽ được đánh dấu <b>Cần bổ sung</b> để bạn điền xu hướng, mô hình, tâm lý, setup... PnL đã gồm hoa hồng và phí qua đêm.
              </p>
            </>
          )}
        </div>
      )}
    </div>
  );
}
