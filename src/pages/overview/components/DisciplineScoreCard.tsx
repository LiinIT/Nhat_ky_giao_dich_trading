import { useTranslation } from 'react-i18next';
import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { Trade } from '../../../types/trade';
import { useRiskLimits } from '../../../hooks/useProfile';
import { Card } from '../../../components/Card';
import { DISCIPLINE_SAMPLE, disciplineLevel, disciplineScore } from '../../../utils/discipline';

const RADIUS = 42;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const TONE_COLORS = { profit: 'var(--color-profit)', warn: 'var(--color-warn)', loss: 'var(--color-loss)' } as const;
const TONE_TEXT = { profit: 'text-profit', warn: 'text-warn', loss: 'text-loss' } as const;

function barTone(value: number): string {
  if (value >= 80) return 'bg-profit';
  return value >= 60 ? 'bg-warn' : 'bg-loss';
}

export function DisciplineScoreCard({ trades, className = '' }: { trades: Trade[]; className?: string }) {
  const { t } = useTranslation();
  const limits = useRiskLimits();
  const result = useMemo(() => disciplineScore(trades, limits), [trades, limits]);
  const level = result ? disciplineLevel(result.score) : null;

  return (
    <Card
      className={className}
      title={t('overview.disciplineTitle')}
      actions={
        <Link to="/analysis" className="inline-flex items-center gap-1 text-xs text-accent hover:underline">
          {t('overview.diagnose')} <ArrowRight className="h-3 w-3" />
        </Link>
      }
    >
      {!result || !level ? (
        <p className="text-sm text-muted">{t('overview.disciplineEmpty')}</p>
      ) : (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="relative mx-auto h-28 w-28 shrink-0">
            <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
              <circle cx="50" cy="50" r={RADIUS} fill="none" stroke="var(--color-surface-3)" strokeWidth="9" />
              <motion.circle
                cx="50"
                cy="50"
                r={RADIUS}
                fill="none"
                stroke={TONE_COLORS[level.tone]}
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={CIRCUMFERENCE}
                initial={{ strokeDashoffset: CIRCUMFERENCE }}
                animate={{ strokeDashoffset: CIRCUMFERENCE * (1 - result.score / 100) }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`text-3xl font-bold tabular-nums ${TONE_TEXT[level.tone]}`}>{result.score}</span>
              <span className="text-[10px] text-muted">/ 100</span>
            </div>
          </div>
          <div className="min-w-0 flex-1 space-y-1.5">
            <p className={`text-sm font-semibold ${TONE_TEXT[level.tone]}`}>{level.label}</p>
            {result.components.map((component) => (
              <div key={component.key} title={component.detail}>
                <div className="flex justify-between text-[11px]">
                  <span className="truncate text-muted">{component.label}</span>
                  <span className="tabular-nums">{Math.round(component.value)}%</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-surface-3">
                  <motion.div
                    className={`h-full rounded-full ${barTone(component.value)}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${component.value}%` }}
                    transition={{ duration: 0.6 }}
                  />
                </div>
              </div>
            ))}
            <p className="pt-1 text-[10px] text-muted">{t('overview.disciplineSample', { sample: result.sample, max: DISCIPLINE_SAMPLE })}</p>
          </div>
        </div>
      )}
    </Card>
  );
}
