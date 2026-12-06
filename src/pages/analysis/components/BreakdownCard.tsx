import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import type { Trade } from '../../../types/trade';
import { breakdownBy } from '../../../utils/stats';
import { Card } from '../../../components/Card';
import { BreakdownTable } from '../../../components/BreakdownTable';
import { BREAKDOWN_DIMENSIONS } from './breakdownDimensions';
import type { DisplayUnit } from '../../../utils/displayUnit';
import { i18n } from '../../../i18n';

export function BreakdownCard({ trades, unit, currency, capital }: { trades: Trade[]; unit: DisplayUnit; currency: string; capital: number }) {
  const [dimensionId, setDimensionId] = useState(BREAKDOWN_DIMENSIONS[0].id);
  const dimension = BREAKDOWN_DIMENSIONS.find((item) => item.id === dimensionId) ?? BREAKDOWN_DIMENSIONS[0];
  const rows = useMemo(() => breakdownBy(trades, dimension.keyOf), [trades, dimension]);

  return (
    <Card title={i18n.t('analysis.statsGroup')}>
      <div className="mb-3 flex flex-wrap gap-1">
        {BREAKDOWN_DIMENSIONS.map((item) => (
          <button
            key={item.id}
            onClick={() => setDimensionId(item.id)}
            className={`relative rounded-full px-3 py-1 text-xs transition-colors ${
              item.id === dimensionId ? 'text-accent' : 'text-muted hover:bg-surface-2 hover:text-text'
            }`}
          >
            {item.id === dimensionId && (
              <motion.span layoutId="breakdown-tab" className="absolute inset-0 rounded-full bg-accent/15" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />
            )}
            <span className="relative">{item.label}</span>
          </button>
        ))}
      </div>
      <BreakdownTable rows={rows} keyLabel={dimension.label} unit={unit} currency={currency} capital={capital} />
    </Card>
  );
}
