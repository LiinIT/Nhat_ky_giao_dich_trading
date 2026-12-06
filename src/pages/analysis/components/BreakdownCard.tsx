import { useMemo, useState } from 'react';
import type { Trade } from '../../../types/trade';
import { breakdownBy } from '../../../utils/stats';
import { Card } from '../../../components/Card';
import { BreakdownTable } from '../../../components/BreakdownTable';
import { BREAKDOWN_DIMENSIONS } from './breakdownDimensions';

export function BreakdownCard({ trades }: { trades: Trade[] }) {
  const [dimensionId, setDimensionId] = useState(BREAKDOWN_DIMENSIONS[0].id);
  const dimension = BREAKDOWN_DIMENSIONS.find((item) => item.id === dimensionId) ?? BREAKDOWN_DIMENSIONS[0];
  const rows = useMemo(() => breakdownBy(trades, dimension.keyOf), [trades, dimension]);

  return (
    <Card title="Thống kê theo nhóm">
      <div className="mb-3 flex flex-wrap gap-1">
        {BREAKDOWN_DIMENSIONS.map((item) => (
          <button
            key={item.id}
            onClick={() => setDimensionId(item.id)}
            className={`rounded-md px-3 py-1 text-xs transition ${
              item.id === dimensionId ? 'bg-accent/15 text-accent' : 'text-muted hover:bg-surface-2 hover:text-text'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
      <BreakdownTable rows={rows} keyLabel={dimension.label} />
    </Card>
  );
}
