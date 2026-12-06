import { useTranslation } from 'react-i18next';
import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import type { Trade } from '../../../types/trade';
import { Modal } from '../../../components/Modal';
import { ExitTypeBadge, ResultBadge, SideBadge } from '../../../components/Badges';
import { TradeOutcome } from '../../../components/TradeOutcome';
import { computeStats, localDateKey } from '../../../utils/stats';
import { formatPercent, formatPrice, formatSigned, formatSignedMoney, valueTone } from '../../../utils/format';
import { currentIntlLocale } from '../../../i18n';

interface DayTradesModalProps {
  dateKey: string;
  trades: Trade[];
  currency: string;
  onClose: () => void;
}

export function DayTradesModal({ dateKey, trades, currency, onClose }: DayTradesModalProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dayTrades = useMemo(
    () => trades.filter((trade) => localDateKey(trade.traded_at) === dateKey).sort((a, b) => a.traded_at.localeCompare(b.traded_at)),
    [trades, dateKey],
  );
  const stats = useMemo(() => computeStats(dayTrades), [dayTrades]);
  const [year, month, day] = dateKey.split('-').map(Number);
  const title = new Date(year, month - 1, day).toLocaleDateString(currentIntlLocale(), { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' });

  const openTrade = (trade: Trade) => {
    onClose();
    navigate(`/journal?trade=${trade.id}`);
  };

  return (
    <Modal title={t('overview.dayTitle', { date: title })} onClose={onClose}>
      <div className="mb-4 grid grid-cols-2 gap-2 text-center text-xs sm:grid-cols-4">
        {[
          [t('metrics.trades'), String(stats.totalTrades), 'text-text'],
          [t('metrics.winRate'), formatPercent(stats.winRate), 'text-text'],
          [t('metrics.totalR'), formatSigned(stats.totalR, 'R'), valueTone(stats.totalR)],
          [t('metrics.pnl'), formatSignedMoney(stats.totalPnl, currency), valueTone(stats.totalPnl)],
        ].map(([label, value, tone]) => (
          <div key={label} className="min-w-0 rounded-xl bg-surface-2/60 p-2">
            <p className="text-[10px] text-muted">{label}</p>
            <p className={`truncate font-semibold tabular-nums ${tone}`} title={value}>{value}</p>
          </div>
        ))}
      </div>
      <ul className="space-y-2">
        {dayTrades.map((trade) => (
          <li key={trade.id}>
            <button
              type="button"
              onClick={() => openTrade(trade)}
              className="group flex w-full items-center gap-3 rounded-2xl bg-surface-2/50 px-3 py-2.5 text-left text-sm transition-colors hover:bg-surface-2"
            >
              <span className="w-12 shrink-0 text-xs text-muted tabular-nums">
                {new Date(trade.traded_at).toLocaleTimeString(currentIntlLocale(), { hour: '2-digit', minute: '2-digit' })}
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold">{trade.asset}</span>
                  <SideBadge side={trade.side} />
                  {trade.timeframe && <span className="text-xs text-muted">{trade.timeframe}</span>}
                  <ExitTypeBadge exitType={trade.exit_type} />
                </p>
                <p className="mt-0.5 truncate text-[11px] text-muted">
                  Entry {formatPrice(trade.entry)}
                  {trade.exit_price !== null && ` → ${formatPrice(trade.exit_price)}`}
                  {trade.psychology && ` · ${trade.psychology}`}
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                <TradeOutcome trade={trade} className="text-sm font-semibold" />
                <ResultBadge result={trade.result} />
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5" />
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[11px] text-muted">{t('overview.dayHint')}</p>
    </Modal>
  );
}
