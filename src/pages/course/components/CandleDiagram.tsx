import type { Annotation, Diagram, Tone } from '../../../types/course';
import { priceRange } from '../../../utils/candleBuilder';

const VIEW_WIDTH = 300;
const MAX_STEP = 24;
const BODY_RATIO = 0.58;
const PADDING_X = 10;
const PADDING_Y = 18;
const HEIGHT = 170;
const EDGE_SLOTS = 1;
const LABEL_HALO = { paintOrder: 'stroke', stroke: 'var(--color-surface-2)', strokeWidth: 3, strokeLinejoin: 'round' } as const;

const TONE_FILL: Record<Tone, string> = { bull: 'fill-profit', bear: 'fill-loss', accent: 'fill-accent', muted: 'fill-muted' };
const TONE_STROKE: Record<Tone, string> = { bull: 'stroke-profit', bear: 'stroke-loss', accent: 'stroke-accent', muted: 'stroke-muted' };

function annotationPrices(annotations: Annotation[]): number[] {
  return annotations.flatMap((annotation) => {
    if (annotation.kind === 'zone') return [annotation.top, annotation.bottom];
    if (annotation.kind === 'segment') return [annotation.fromPrice, annotation.toPrice];
    return [annotation.price];
  });
}

export function CandleDiagram({ diagram }: { diagram: Diagram }) {
  const { candles, annotations, caption } = diagram;
  const width = VIEW_WIDTH;
  const step = Math.min(MAX_STEP, (VIEW_WIDTH - PADDING_X * 2) / candles.length);
  const bodyWidth = step * BODY_RATIO;
  const offsetX = (VIEW_WIDTH - candles.length * step) / 2;
  const { min, max } = priceRange(candles, annotationPrices(annotations));
  const span = max - min || 1;
  const y = (price: number) => PADDING_Y + ((max - price) / span) * (HEIGHT - PADDING_Y * 2);
  const x = (index: number) => offsetX + index * step + step / 2;
  const left = (index: number | undefined) => (index === undefined ? offsetX : x(index) - step / 2);
  const right = (index: number | undefined) => (index === undefined ? width - offsetX : x(index) + step / 2);
  const markAnchor = (index: number) => {
    if (index < EDGE_SLOTS) return 'start';
    return index >= candles.length - EDGE_SLOTS ? 'end' : 'middle';
  };

  return (
    <figure className="rounded-2xl bg-surface-2/60 p-2 ring-1 ring-border/50">
      <svg viewBox={`0 0 ${width} ${HEIGHT}`} className="mx-auto h-auto w-full max-w-xl" role="img" aria-label={caption ?? 'Biểu đồ minh hoạ'}>
        {annotations.map((annotation, index) => {
          if (annotation.kind !== 'zone') return null;
          const top = y(annotation.top);
          return (
            <g key={`zone-${index}`}>
              <rect
                x={left(annotation.from)}
                y={top}
                width={right(annotation.to) - left(annotation.from)}
                height={Math.max(2, y(annotation.bottom) - top)}
                className={`${TONE_FILL[annotation.tone]} opacity-20`}
              />
            </g>
          );
        })}
        {candles.map((candle, index) => {
          const isBull = candle.close >= candle.open;
          const tone = isBull ? 'bull' : 'bear';
          const bodyTop = y(Math.max(candle.open, candle.close));
          const bodyHeight = Math.max(1.5, Math.abs(y(candle.open) - y(candle.close)));
          return (
            <g key={`candle-${index}`}>
              <line x1={x(index)} x2={x(index)} y1={y(candle.high)} y2={y(candle.low)} className={TONE_STROKE[tone]} strokeWidth={1.2} />
              <rect x={x(index) - bodyWidth / 2} y={bodyTop} width={bodyWidth} height={bodyHeight} rx={1.5} className={TONE_FILL[tone]} />
            </g>
          );
        })}
        {annotations.map((annotation, index) => {
          if (annotation.kind === 'line') {
            const lineY = y(annotation.price);
            return (
              <g key={`line-${index}`}>
                <line
                  x1={left(annotation.from)}
                  x2={right(annotation.to)}
                  y1={lineY}
                  y2={lineY}
                  className={TONE_STROKE[annotation.tone]}
                  strokeWidth={1}
                  strokeDasharray={annotation.dashed ? '4 3' : undefined}
                />
                <text x={right(annotation.to) - 2} y={lineY - 3} textAnchor="end" style={LABEL_HALO} className={`${TONE_FILL[annotation.tone]} text-[9px] font-semibold`}>
                  {annotation.label}
                </text>
              </g>
            );
          }
          if (annotation.kind === 'zone') {
            return (
              <text key={`zone-label-${index}`} x={left(annotation.from) + 3} y={y(annotation.top) - 3} style={LABEL_HALO} className={`${TONE_FILL[annotation.tone]} text-[9px] font-semibold`}>
                {annotation.label}
              </text>
            );
          }
          if (annotation.kind === 'segment') {
            return (
              <g key={`segment-${index}`}>
                <line
                  x1={x(annotation.from)}
                  x2={x(annotation.to)}
                  y1={y(annotation.fromPrice)}
                  y2={y(annotation.toPrice)}
                  className={TONE_STROKE[annotation.tone]}
                  strokeWidth={1.2}
                />
                <text x={x(annotation.to)} y={y(annotation.toPrice) + 11} textAnchor="end" style={LABEL_HALO} className={`${TONE_FILL[annotation.tone]} text-[9px] font-semibold`}>
                  {annotation.label}
                </text>
              </g>
            );
          }
          if (annotation.kind === 'mark') {
            const markY = y(annotation.price);
            const offset = annotation.below ? 12 : -8;
            return (
              <g key={`mark-${index}`}>
                <text x={x(annotation.at)} y={markY + offset} textAnchor={markAnchor(annotation.at)} style={LABEL_HALO} className={`${TONE_FILL[annotation.tone]} text-[9px] font-bold`}>
                  {annotation.label}
                </text>
              </g>
            );
          }
          return null;
        })}
      </svg>
      {caption && <figcaption className="mt-1 px-1 text-[11px] text-muted">{caption}</figcaption>}
    </figure>
  );
}
