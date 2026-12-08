import type { Candle } from '../../../types/course';
import { formatPrice, formatR } from '../../../utils/diagramScale';
import { i18n } from '../../../i18n';

const CHAR_WIDTH = 0.62;
const PADDING_X = 5;
const GAP = 6;

interface CandlePriceTooltipProps {
  candle: Candle;
  x: number;
  top: number;
  fontSize: number;
  viewWidth: number;
  unit: 'price' | 'R';
}

export function CandlePriceTooltip({ candle, x, top, fontSize, viewWidth, unit }: CandlePriceTooltipProps) {
  const text = unit === 'R' ? formatR(candle.close) : i18n.t('guide.candlePrice', { price: formatPrice(candle.close) });
  const width = text.length * fontSize * CHAR_WIDTH + PADDING_X * 2;
  const height = fontSize + 6;
  const left = Math.min(Math.max(x - width / 2, 2), viewWidth - width - 2);
  const y = Math.max(top - GAP - height, 2);
  return (
    <g pointerEvents="none">
      <rect x={left} y={y} width={width} height={height} rx={4} className="fill-surface stroke-border" strokeWidth={0.8} />
      <text x={left + width / 2} y={y + height / 2} textAnchor="middle" dominantBaseline="central" fontSize={fontSize} className="fill-text font-semibold tabular-nums">
        {text}
      </text>
    </g>
  );
}
