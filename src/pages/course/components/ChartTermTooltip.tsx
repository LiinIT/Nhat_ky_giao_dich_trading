import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import type { ChartTermTooltipState } from '../../../hooks/useChartTermTooltip';

const GAP = 6;
const PANEL_WIDTH = 260;
const PANEL_MAX_HEIGHT = 220;
const VIEWPORT_MARGIN = 12;

function panelPosition(anchor: DOMRect) {
  const left = Math.min(Math.max(anchor.left + anchor.width / 2 - PANEL_WIDTH / 2, VIEWPORT_MARGIN), window.innerWidth - PANEL_WIDTH - VIEWPORT_MARGIN);
  const fitsBelow = anchor.bottom + GAP + PANEL_MAX_HEIGHT < window.innerHeight;
  return fitsBelow ? { left, top: anchor.bottom + GAP } : { left, bottom: window.innerHeight - anchor.top + GAP };
}

export function ChartTermTooltip({ tooltip }: { tooltip: ChartTermTooltipState | null }) {
  if (typeof document === 'undefined') return null;
  return createPortal(
    <AnimatePresence>
      {tooltip && (
        <motion.div
          key={tooltip.label}
          role="tooltip"
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.08 } }}
          transition={{ duration: 0.12 }}
          style={{ ...panelPosition(tooltip.anchor), width: PANEL_WIDTH }}
          className="glass pointer-events-none fixed z-[70] space-y-2 rounded-xl border border-border p-2.5 text-xs shadow-2xl"
        >
          {tooltip.terms.map((term) => (
            <div key={term.term}>
              <p className="font-semibold text-accent">
                {term.term} <span className="font-normal text-muted">· {term.full}</span>
              </p>
              <p className="mt-0.5 leading-snug text-text/90">{term.meaning}</p>
            </div>
          ))}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
