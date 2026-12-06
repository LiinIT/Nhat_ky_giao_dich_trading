import { SIDE_LABELS } from '../../../constants/options';
import { resultLabel } from '../../../i18n/labels';
import { VENT_TRADE_CHOICES } from '../../../constants/vent';
import type { Trade } from '../../../types/trade';
import { formatDate } from '../../../utils/format';
import { i18n } from '../../../i18n';

export interface TradeLink {
  tradeId: string | null;
  tradeDate: string | null;
}

interface TradeLinkPickerProps {
  trades: Trade[];
  value: TradeLink;
  onChange: (link: TradeLink) => void;
}

export function TradeLinkPicker({ trades, value, onChange }: TradeLinkPickerProps) {
  const recentTrades = [...trades].sort((a, b) => b.traded_at.localeCompare(a.traded_at)).slice(0, VENT_TRADE_CHOICES);

  return (
    <div className="grid gap-2 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <select
        className="input"
        aria-label={i18n.t('social.linkTrade')}
        value={value.tradeId ?? ''}
        onChange={(event) => onChange({ tradeId: event.target.value || null, tradeDate: null })}
      >
        <option value="">{i18n.t('social.noLinkedTrade')}</option>
        {recentTrades.map((trade) => (
          <option key={trade.id} value={trade.id}>
            {formatDate(trade.traded_at)} · {trade.asset} {SIDE_LABELS[trade.side]} · {resultLabel(trade.result)}
          </option>
        ))}
      </select>
      <input
        type="date"
        className="input"
        aria-label={i18n.t('social.linkTradingDay')}
        title={i18n.t('social.linkTradingDay')}
        disabled={Boolean(value.tradeId)}
        value={value.tradeDate ?? ''}
        onChange={(event) => onChange({ tradeId: null, tradeDate: event.target.value || null })}
      />
    </div>
  );
}
