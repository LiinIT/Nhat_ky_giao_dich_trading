import type { Annotation, Candle, Tone } from '../../../types/course';
import { volumeAverage } from '../../../utils/candleBuilder';
import { i18n } from '../../../i18n';

const HEADER_ROW = 9;
const LABEL_SPACE = 24;
const BAR_OPACITY = 0.45;
const MA_PERIOD = 10;
const LABEL_HALO = { paintOrder: 'stroke', stroke: 'var(--color-surface-2)', strokeWidth: 3, strokeLinejoin: 'round' } as const;
const TONE_FILL: Record<Tone, string> = { bull: 'fill-profit', bear: 'fill-loss', accent: 'fill-accent', muted: 'fill-muted' };

type VolumeMark = Extract<Annotation, { kind: 'volumeMark' }>;

interface VolumePaneProps {
  candles: Candle[];
  annotations: Annotation[];
  top: number;
  height: number;
  x: (index: number) => number;
  bodyWidth: number;
  labelSize: string;
  textAnchor: (index: number) => 'start' | 'middle' | 'end';
  bindTerm: (label: string) => object;
}

export function VolumePane({ candles, annotations, top, height, x, bodyWidth, labelSize, textAnchor, bindTerm }: VolumePaneProps) {
  const volumes = candles.map((candle) => candle.volume ?? 0);
  const maxVolume = Math.max(...volumes) || 1;
  const bottom = top + height;
  const barY = (volume: number) => bottom - (volume / maxVolume) * (height - LABEL_SPACE);
  const marks = annotations.filter((annotation): annotation is VolumeMark => annotation.kind === 'volumeMark');
  const markedIndexes = new Set(marks.map((mark) => mark.at));
  const average = volumeAverage(volumes, MA_PERIOD);
  const averagePath = average.map((value, index) => `${index ? 'L' : 'M'}${x(index).toFixed(1)},${barY(value).toFixed(1)}`).join(' ');

  return (
    <g>
      <line x1={0} x2="100%" y1={top - 2} y2={top - 2} className="stroke-border" strokeWidth={1} />
      <text x={4} y={top + HEADER_ROW} className={`fill-muted ${labelSize} font-semibold`}>
        {i18n.t('guide.volumePane')}
      </text>
      {candles.map((candle, index) => {
        const volume = volumes[index];
        const barTop = barY(volume);
        const tone = candle.close >= candle.open ? 'fill-profit' : 'fill-loss';
        return (
          <rect
            key={`volume-${index}`}
            x={x(index) - bodyWidth / 2}
            y={barTop}
            width={bodyWidth}
            height={Math.max(1, bottom - barTop)}
            className={tone}
            opacity={markedIndexes.has(index) ? 1 : BAR_OPACITY}
          />
        );
      })}
      <path d={averagePath} fill="none" className="stroke-accent" strokeWidth={1} strokeDasharray="3 2" opacity={0.8} />
      {marks.map((mark, index) => (
        <text
          key={`volume-mark-${index}`}
          x={x(mark.at)}
          y={Math.max(top + HEADER_ROW + 11, barY(volumes[mark.at]) - 3)}
          textAnchor={textAnchor(mark.at)}
          style={LABEL_HALO}
          className={`${TONE_FILL[mark.tone]} ${labelSize} font-bold`}
          {...bindTerm(mark.label)}
        >
          {mark.label}
        </text>
      ))}
    </g>
  );
}
