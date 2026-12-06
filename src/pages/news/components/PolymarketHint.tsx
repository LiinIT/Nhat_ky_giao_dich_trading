import type { LinkedPolymarket } from '../../../types/news';
import { HoverPopover } from '../../../components/HoverPopover';
import { formatNumber } from '../../../utils/format';
import { i18n } from '../../../i18n';

const LOW_VOLUME_USD = 20_000;

function topOutcome(market: LinkedPolymarket) {
  return market.outcomes.reduce((best, outcome) => (outcome.probability > best.probability ? outcome : best), market.outcomes[0]);
}

export function PolymarketHint({ market }: { market: LinkedPolymarket }) {
  if (!market.outcomes.length) return null;
  const top = topOutcome(market);
  const maxProbability = top.probability || 1;
  const isLowVolume = market.volume < LOW_VOLUME_USD;

  return (
    <HoverPopover
      trigger={
        <a
          href={market.url}
          target="_blank"
          rel="noreferrer"
          className="mt-0.5 inline-flex items-center gap-1 whitespace-nowrap rounded-md bg-accent/10 px-1.5 py-0.5 text-[11px] font-medium text-accent hover:bg-accent/20"
        >
          PM: {top.label} · {Math.round(top.probability * 100)}%
        </a>
      }
    >
      <p className="font-medium text-text">{market.title}</p>
      <p className={`mb-2 text-[11px] ${isLowVolume ? 'text-warn' : 'text-muted'}`}>
        Volume ${formatNumber(market.volume)}
        {isLowVolume && i18n.t('news.lowLiquidityUnreliableProbability')}
      </p>
      <ul className="space-y-1">
        {market.outcomes.map((outcome) => (
          <li key={outcome.label} className="grid grid-cols-[72px_1fr_36px] items-center gap-2">
            <span className={`truncate ${outcome === top ? 'font-semibold text-accent' : 'text-text/80'}`}>{outcome.label}</span>
            <span className="h-1.5 overflow-hidden rounded-full bg-surface-3">
              <span className="block h-full rounded-full bg-accent" style={{ width: `${(outcome.probability / maxProbability) * 100}%` }} />
            </span>
            <span className="text-right tabular-nums text-muted">{Math.round(outcome.probability * 100)}%</span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[10px] text-muted">{i18n.t('news.clickOpenMarketPolymarket')}</p>
    </HoverPopover>
  );
}
