import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Brain, ChevronDown, Clock, LogOut, ShieldAlert, Sparkles, Target, Trophy, Wrench, type LucideIcon } from 'lucide-react';
import type { Trade } from '../../../types/trade';
import { Card } from '../../../components/Card';
import { diagnoseTrades, MIN_SAMPLE, type Diagnostic, type DiagnosticCategory, type DiagnosticSeverity } from '../../../utils/tradeDiagnostics';
import { i18n } from '../../../i18n';

const CATEGORIES: Record<DiagnosticCategory, { label: string; Icon: LucideIcon }> = {
  psychology: { label: i18n.t('analysis.psychology'), Icon: Brain },
  discipline: { label: i18n.t('analysis.discipline'), Icon: Target },
  technical: { label: i18n.t('analysis.technical'), Icon: Wrench },
  risk: { label: i18n.t('analysis.riskManagement'), Icon: ShieldAlert },
  exit: { label: i18n.t('analysis.exits'), Icon: LogOut },
  timing: { label: i18n.t('analysis.timing'), Icon: Clock },
  strength: { label: i18n.t('analysis.strengths'), Icon: Trophy },
};

const SEVERITY_STYLES: Record<DiagnosticSeverity, { label: string; badge: string; border: string }> = {
  high: { label: i18n.t('analysis.critical'), badge: 'bg-loss/15 text-loss', border: 'border-l-loss' },
  medium: { label: i18n.t('analysis.needsAttention'), badge: 'bg-warn/15 text-warn', border: 'border-l-warn' },
  low: { label: i18n.t('analysis.minor'), badge: 'bg-surface-3 text-muted', border: 'border-l-muted' },
  positive: { label: i18n.t('analysis.good'), badge: 'bg-profit/15 text-profit', border: 'border-l-profit' },
};

function DiagnosticItem({ diagnostic, isOpen, onToggle }: { diagnostic: Diagnostic; isOpen: boolean; onToggle: () => void }) {
  const { Icon, label } = CATEGORIES[diagnostic.category];
  const severity = SEVERITY_STYLES[diagnostic.severity];
  return (
    <li className={`rounded-2xl border-l-4 bg-surface-2/50 ${severity.border}`}>
      <button type="button" onClick={onToggle} className="flex w-full items-start gap-3 px-3 py-2.5 text-left">
        <Icon className="mt-0.5 h-4 w-4 shrink-0 text-muted" />
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-2 text-sm font-medium">
            {diagnostic.title}
            <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${severity.badge}`}>{severity.label}</span>
            <span className="text-[10px] text-muted">{label}</span>
          </p>
          <p className="mt-0.5 text-xs text-muted">{diagnostic.evidence}</p>
        </div>
        <ChevronDown className={`mt-0.5 h-4 w-4 shrink-0 text-muted transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="grid gap-2 px-3 pb-3 pl-10 text-sm sm:grid-cols-2">
              <div className="rounded-xl bg-surface/70 p-2.5">
                <p className="mb-0.5 text-[11px] font-semibold text-warn">{i18n.t('analysis.reason')}</p>
                <p className="leading-snug text-text/85">{diagnostic.reason}</p>
              </div>
              <div className="rounded-xl bg-surface/70 p-2.5">
                <p className="mb-0.5 text-[11px] font-semibold text-profit">{i18n.t('analysis.howFix')}</p>
                <p className="leading-snug text-text/85">{diagnostic.fix}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

export function DiagnosticsCard({ trades }: { trades: Trade[] }) {
  const diagnostics = useMemo(() => diagnoseTrades(trades), [trades]);
  const [category, setCategory] = useState<DiagnosticCategory | 'all'>('all');
  const [openId, setOpenId] = useState<string | null>(null);
  const visible = category === 'all' ? diagnostics : diagnostics.filter((item) => item.category === category);
  const problems = diagnostics.filter((item) => item.severity !== 'positive').length;
  const presentCategories = (Object.keys(CATEGORIES) as DiagnosticCategory[]).filter((key) => diagnostics.some((item) => item.category === key));

  return (
    <Card
      title={i18n.t('analysis.tradeDiagnostics')}
      actions={
        <span className="inline-flex items-center gap-1 text-xs text-muted">
          <Sparkles className="h-3.5 w-3.5 text-accent" /> {i18n.t('analysis.issuesAutomaticNoAi', { problems })}
        </span>
      }
    >
      {diagnostics.length === 0 ? (
        <p className="text-sm text-muted">{i18n.t('analysis.moreDataNeededTrades', { minSample: MIN_SAMPLE })}</p>
      ) : (
        <>
          <div className="mb-3 flex flex-wrap gap-1">
            {(['all', ...presentCategories] as const).map((key) => {
              const isActive = category === key;
              const count = key === 'all' ? diagnostics.length : diagnostics.filter((item) => item.category === key).length;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setCategory(key)}
                  className={`relative rounded-full px-3 py-1 text-xs transition-colors ${isActive ? 'text-on-accent' : 'text-muted hover:text-text'}`}
                >
                  {isActive && (
                    <motion.span layoutId="diagnostic-filter" className="absolute inset-0 rounded-full bg-accent" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />
                  )}
                  <span className="relative">{key === 'all' ? i18n.t('analysis.all') : CATEGORIES[key].label} · {count}</span>
                </button>
              );
            })}
          </div>
          <ul className="space-y-2">
            {visible.map((diagnostic) => (
              <DiagnosticItem
                key={diagnostic.id}
                diagnostic={diagnostic}
                isOpen={openId === diagnostic.id}
                onToggle={() => setOpenId(openId === diagnostic.id ? null : diagnostic.id)}
              />
            ))}
          </ul>
          <p className="mt-3 text-[11px] text-muted">{i18n.t('analysis.clickItemSeeReason')}</p>
        </>
      )}
    </Card>
  );
}
