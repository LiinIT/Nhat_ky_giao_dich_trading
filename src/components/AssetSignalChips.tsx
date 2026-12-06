import { useTranslation } from 'react-i18next';
import type { AssetSignals, TradeAction } from '../utils/eventSignal';

const ACTION_STYLES: Record<TradeAction, { label: string; className: string }> = {
  buy: { label: 'BUY', className: 'bg-profit text-white' },
  sell: { label: 'SELL', className: 'bg-loss text-white' },
  neutral: { label: '—', className: 'bg-surface-3 text-muted' },
};

function ActionChip({ asset, action }: { asset: string; action: TradeAction }) {
  const { label, className } = ACTION_STYLES[action];
  return (
    <span className="inline-flex shrink-0 items-center overflow-hidden rounded-md text-[10px] font-bold leading-none ring-1 ring-border/60">
      <span className="bg-surface px-1.5 py-1 text-text">{asset}</span>
      <span className={`px-1.5 py-1 ${className}`}>{label}</span>
    </span>
  );
}

interface AssetSignalChipsProps {
  assets: AssetSignals | null;
  basisLabel?: string;
}

export function AssetSignalChips({ assets, basisLabel }: AssetSignalChipsProps) {
  const { t } = useTranslation();
  if (!assets) return <span className="text-muted">—</span>;
  const tooltip = [assets.note, basisLabel && t('ticker.basisTitle', { basis: basisLabel }), t('ticker.assetTooltipNote')].filter(Boolean).join(' · ');
  return (
    <span className="inline-flex shrink-0 items-center gap-1" title={tooltip}>
      <ActionChip asset="XAU" action={assets.gold} />
      <ActionChip asset="NQ" action={assets.nasdaq} />
    </span>
  );
}
