import { useMemo, useState } from 'react';
import type { Annotation, Diagram, Tone } from '../../../types/course';
import { useChartTermTooltip } from '../../../hooks/useChartTermTooltip';
import { priceRange } from '../../../utils/candleBuilder';
import { toGoldScale } from '../../../utils/diagramScale';
import { CandlePriceTooltip } from './CandlePriceTooltip';
import { ChartTermTooltip } from './ChartTermTooltip';
import { VolumePane } from './VolumePane';
import { i18n } from '../../../i18n';

interface DiagramLayout {
  viewWidth: number;
  height: number;
  paddingX: number;
  paddingY: number;
  maxStep: number;
  wickWidth: number;
  edgeSlots: number;
  volumeHeight: number;
  svgClass: string;
}

const COMPACT_LAYOUT: DiagramLayout = { viewWidth: 300, height: 170, paddingX: 10, paddingY: 18, maxStep: 24, wickWidth: 1.2, edgeSlots: 1, volumeHeight: 64, svgClass: 'mx-auto h-auto w-full max-w-xl' };
const WIDE_LAYOUT: DiagramLayout = { viewWidth: 900, height: 380, paddingX: 14, paddingY: 30, maxStep: 22, wickWidth: 1, edgeSlots: 4, volumeHeight: 110, svgClass: 'h-auto w-full min-w-[720px]' };
const BODY_RATIO = 0.62;
const CALLOUT_LENGTH = 12;
const LABEL_HALO = { paintOrder: 'stroke', stroke: 'var(--color-surface-2)', strokeWidth: 3, strokeLinejoin: 'round' } as const;

const TONE_FILL: Record<Tone, string> = { bull: 'fill-profit', bear: 'fill-loss', accent: 'fill-accent', muted: 'fill-muted' };
const TONE_STROKE: Record<Tone, string> = { bull: 'stroke-profit', bear: 'stroke-loss', accent: 'stroke-accent', muted: 'stroke-muted' };

function annotationPrices(annotations: Annotation[]): number[] {
  return annotations.flatMap((annotation) => {
    if (annotation.kind === 'zone') return [annotation.top, annotation.bottom];
    if (annotation.kind === 'segment') return [annotation.fromPrice, annotation.toPrice];
    if (annotation.kind === 'divider' || annotation.kind === 'volumeMark') return [];
    return [annotation.price];
  });
}

export function CandleDiagram({ diagram, wide = false }: { diagram: Diagram; wide?: boolean }) {
  const { candles, annotations, caption, unit = 'price' } = useMemo(() => toGoldScale(diagram), [diagram]);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const { tooltip, bindTerm } = useChartTermTooltip();
  const hoveredCandle = hoveredIndex === null ? undefined : candles[hoveredIndex];
  const layout = wide ? WIDE_LAYOUT : COMPACT_LAYOUT;
  const width = layout.viewWidth;
  const height = layout.height;
  const hasVolume = candles.some((candle) => candle.volume !== undefined);
  const svgHeight = hasVolume ? height + layout.volumeHeight : height;
  const labelSize = wide ? 'text-[11px]' : 'text-[9px]';
  const step = Math.min(layout.maxStep, (width - layout.paddingX * 2) / candles.length);
  const bodyWidth = step * BODY_RATIO;
  const offsetX = (width - candles.length * step) / 2;
  const { min, max } = priceRange(candles, annotationPrices(annotations));
  const span = max - min || 1;
  const y = (price: number) => layout.paddingY + ((max - price) / span) * (height - layout.paddingY * 2);
  const x = (index: number) => offsetX + index * step + step / 2;
  const left = (index: number | undefined) => (index === undefined ? offsetX : x(index) - step / 2);
  const right = (index: number | undefined) => (index === undefined ? width - offsetX : x(index) + step / 2);
  const markAnchor = (index: number) => {
    if (index < layout.edgeSlots) return 'start';
    return index >= candles.length - layout.edgeSlots ? 'end' : 'middle';
  };

  return (
    <figure className="rounded-2xl bg-surface-2/60 p-2 ring-1 ring-border/50">
      <div className={wide ? 'overflow-x-auto' : undefined}>
      <svg viewBox={`0 0 ${width} ${svgHeight}`} className={layout.svgClass} role="img" aria-label={caption ?? i18n.t('guide.illustrationChart')}>
        {annotations.map((annotation, index) => {
          if (annotation.kind !== 'divider') return null;
          const dividerX = x(annotation.at) - step / 2;
          return (
            <g key={`divider-${index}`}>
              <line x1={dividerX} x2={dividerX} y1={4} y2={svgHeight - 4} className="stroke-muted" strokeWidth={1} strokeDasharray="2 4" opacity={0.6} />
              <text x={dividerX + 4} y={12} style={LABEL_HALO} className={`fill-muted ${labelSize} font-semibold`} {...bindTerm(annotation.label)}>
                {annotation.label}
              </text>
            </g>
          );
        })}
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
                {...bindTerm(annotation.label)}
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
              <line x1={x(index)} x2={x(index)} y1={y(candle.high)} y2={y(candle.low)} className={TONE_STROKE[tone]} strokeWidth={layout.wickWidth} />
              <rect x={x(index) - bodyWidth / 2} y={bodyTop} width={bodyWidth} height={bodyHeight} rx={wide ? 1 : 1.5} className={TONE_FILL[tone]} />
            </g>
          );
        })}
        {candles.map((_, index) => (
          <rect
            key={`hit-${index}`}
            x={x(index) - step / 2}
            y={0}
            width={step}
            height={height}
            fill="transparent"
            onPointerEnter={() => setHoveredIndex(index)}
            onPointerLeave={() => setHoveredIndex((current) => (current === index ? null : current))}
          />
        ))}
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
                <text
                  x={annotation.labelSide === 'start' ? left(annotation.from) + 2 : right(annotation.to) - 2}
                  y={lineY - 3}
                  textAnchor={annotation.labelSide === 'start' ? 'start' : 'end'}
                  style={LABEL_HALO} className={`${TONE_FILL[annotation.tone]} ${labelSize} font-semibold`} {...bindTerm(annotation.label)}>
                  {annotation.label}
                </text>
              </g>
            );
          }
          if (annotation.kind === 'zone') {
            return (
              <text key={`zone-label-${index}`} x={left(annotation.from) + 3} y={y(annotation.top) - 3} style={LABEL_HALO} className={`${TONE_FILL[annotation.tone]} ${labelSize} font-semibold`} {...bindTerm(annotation.label)}>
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
                <text x={x(annotation.to)} y={y(annotation.toPrice) + 11} textAnchor="end" style={LABEL_HALO} className={`${TONE_FILL[annotation.tone]} ${labelSize} font-semibold`} {...bindTerm(annotation.label)}>
                  {annotation.label}
                </text>
              </g>
            );
          }
          if (annotation.kind === 'callout') {
            const direction = annotation.side === 'left' ? -1 : 1;
            const lineStart = x(annotation.at) + direction * (bodyWidth / 2 + 2);
            const lineEnd = lineStart + direction * CALLOUT_LENGTH;
            const calloutY = y(annotation.price);
            return (
              <g key={`callout-${index}`}>
                <line x1={lineStart} x2={lineEnd} y1={calloutY} y2={calloutY} className={TONE_STROKE[annotation.tone]} strokeWidth={0.8} />
                <text
                  x={lineEnd + direction * 3}
                  y={calloutY + 3}
                  textAnchor={annotation.side === 'left' ? 'end' : 'start'}
                  style={LABEL_HALO}
                  className={`${TONE_FILL[annotation.tone]} ${labelSize} font-semibold`}
                  {...bindTerm(annotation.label)}
                >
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
                <text x={x(annotation.at)} y={markY + offset} textAnchor={markAnchor(annotation.at)} style={LABEL_HALO} className={`${TONE_FILL[annotation.tone]} ${labelSize} font-bold`} {...bindTerm(annotation.label)}>
                  {annotation.label}
                </text>
              </g>
            );
          }
          return null;
        })}
        {hoveredCandle && hoveredIndex !== null && (
          <CandlePriceTooltip candle={hoveredCandle} x={x(hoveredIndex)} top={y(hoveredCandle.high)} fontSize={wide ? 11 : 9} viewWidth={width} unit={unit} />
        )}
        {hasVolume && (
          <VolumePane
            candles={candles}
            annotations={annotations}
            top={height}
            height={layout.volumeHeight - 4}
            x={x}
            bodyWidth={bodyWidth}
            labelSize={labelSize}
            textAnchor={markAnchor}
            bindTerm={bindTerm}
          />
        )}
      </svg>
      </div>
      {caption && <figcaption className="mt-1 px-1 text-[11px] text-muted">{caption}</figcaption>}
      <ChartTermTooltip tooltip={tooltip} />
    </figure>
  );
}
