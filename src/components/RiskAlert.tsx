import { useTranslation } from 'react-i18next';
import { useMemo } from 'react';
import { ShieldAlert } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useFilteredTrades } from '../hooks/useTrades';
import { useRiskLimits } from '../hooks/useProfile';
import { evaluateRisk } from '../utils/riskLimits';

export function RiskAlert() {
  const { t } = useTranslation();
  const { trades } = useFilteredTrades();
  const limits = useRiskLimits();
  const status = useMemo(() => evaluateRisk(trades, limits), [trades, limits]);

  return (
    <AnimatePresence>
      {status.violations.length > 0 && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="overflow-hidden"
        >
          <div className="mb-4 rounded-3xl bg-loss/12 px-5 py-3 ring-1 ring-loss/30">
            <p className="flex items-center gap-2 text-sm font-semibold text-loss"><ShieldAlert className="h-4 w-4" /> {t('risk.title')}</p>
            <ul className="mt-1 list-disc pl-5 text-sm text-loss/90">
              {status.violations.map((violation) => <li key={violation}>{violation}</li>)}
            </ul>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
