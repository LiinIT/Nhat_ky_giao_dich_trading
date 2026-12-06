import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { generateCandles, movingAverage } from './candleSeries';
import { useIsLightweightDevice } from '../../../hooks/useIsLightweightDevice';

const CANDLE_COUNT = 120;
const CANDLE_STEP = 14;
const CANDLE_WIDTH = 7;
const CHART_HEIGHT = 100;
const MA_PERIOD = 10;
const SCROLL_SECONDS = 90;
const SEED = 20_261_206;

const BLOBS = [
  { color: 'var(--color-accent)', size: '42rem', top: '-12%', left: '-10%', duration: 26 },
  { color: 'var(--color-tertiary)', size: '36rem', top: '55%', left: '65%', duration: 32 },
  { color: 'var(--color-profit)', size: '30rem', top: '70%', left: '-5%', duration: 38 },
];

function CandleChart() {
  const candles = useMemo(() => generateCandles(CANDLE_COUNT, SEED), []);
  const average = useMemo(() => movingAverage(candles, MA_PERIOD), [candles]);
  const width = CANDLE_COUNT * CANDLE_STEP;
  const y = (value: number) => CHART_HEIGHT - value;
  const maPath = average.map((value, index) => `${index === 0 ? 'M' : 'L'}${index * CANDLE_STEP + CANDLE_WIDTH / 2},${y(value)}`).join(' ');

  return (
    <svg viewBox={`0 0 ${width} ${CHART_HEIGHT}`} preserveAspectRatio="none" className="h-full" style={{ width: `${width}px` }}>
      {candles.map((candle, index) => {
        const isUp = candle.close >= candle.open;
        const color = isUp ? 'var(--color-profit)' : 'var(--color-loss)';
        const x = index * CANDLE_STEP;
        const bodyTop = y(Math.max(candle.open, candle.close));
        const bodyHeight = Math.max(Math.abs(candle.close - candle.open), 0.6);
        return (
          <g key={index} opacity={0.9}>
            <line x1={x + CANDLE_WIDTH / 2} x2={x + CANDLE_WIDTH / 2} y1={y(candle.high)} y2={y(candle.low)} stroke={color} strokeWidth={0.5} vectorEffect="non-scaling-stroke" />
            <rect x={x} y={bodyTop} width={CANDLE_WIDTH} height={bodyHeight} rx={1} fill={color} />
          </g>
        );
      })}
      <path d={maPath} fill="none" stroke="var(--color-accent)" strokeWidth={2} vectorEffect="non-scaling-stroke" opacity={0.9} />
    </svg>
  );
}

export function LoginBackground() {
  const isLightweight = useIsLightweightDevice();
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {BLOBS.map((blob) => (
        <motion.div
          key={blob.color}
          className="absolute rounded-full"
          style={{
            width: blob.size,
            height: blob.size,
            top: blob.top,
            left: blob.left,
            background: `radial-gradient(circle, color-mix(in srgb, ${blob.color} 32%, transparent), transparent 70%)`,
          }}
          animate={isLightweight ? undefined : { x: [0, 60, -40, 0], y: [0, -40, 30, 0], scale: [1, 1.08, 0.95, 1] }}
          transition={{ duration: blob.duration, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}

      <div
        className="absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            'linear-gradient(color-mix(in srgb, var(--color-border) 60%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in srgb, var(--color-border) 60%, transparent) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
          maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 75%)',
          WebkitMaskImage: 'radial-gradient(ellipse at center, black 30%, transparent 75%)',
        }}
      />

      <div
        className="absolute inset-x-0 top-[22%] h-[56%] opacity-25"
        style={{
          maskImage: 'linear-gradient(90deg, transparent, black 15%, black 85%, transparent)',
          WebkitMaskImage: 'linear-gradient(90deg, transparent, black 15%, black 85%, transparent)',
        }}
      >
        {isLightweight ? (
          <div className="flex h-full justify-center overflow-hidden">
            <CandleChart />
          </div>
        ) : (
          <motion.div
            className="flex h-full will-change-transform"
            animate={{ x: ['0%', '-50%'] }}
            transition={{ duration: SCROLL_SECONDS, repeat: Infinity, ease: 'linear' }}
          >
            <CandleChart />
            <CandleChart />
          </motion.div>
        )}
      </div>

      <div
        className="absolute inset-0"
        style={{ background: 'radial-gradient(ellipse at center, transparent 35%, color-mix(in srgb, var(--color-bg) 85%, transparent) 100%)' }}
      />
    </div>
  );
}
