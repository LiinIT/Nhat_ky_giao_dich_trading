import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Brain, ChevronDown, Clock, LogOut, ShieldAlert, Sparkles, Target, Trophy, Wrench, type LucideIcon } from 'lucide-react';
import type { Trade } from '../../../types/trade';
import { Card } from '../../../components/Card';
import { diagnoseTrades, MIN_SAMPLE, type Diagnostic, type DiagnosticCategory, type DiagnosticSeverity } from '../../../utils/tradeDiagnostics';

const CATEGORIES: Record<DiagnosticCategory, { label: string; Icon: LucideIcon }> = {
  psychology: { label: 'Tâm lý', Icon: Brain },
  discipline: { label: 'Kỷ luật', Icon: Target },
  technical: { label: 'Kỹ thuật', Icon: Wrench },
  risk: { label: 'Quản lý rủi ro', Icon: ShieldAlert },
  exit: { label: 'Thoát lệnh', Icon: LogOut },
  timing: { label: 'Thời điểm', Icon: Clock },
  strength: { label: 'Điểm mạnh', Icon: Trophy },
};

const SEVERITY_STYLES: Record<DiagnosticSeverity, { label: string; badge: string; border: string }> = {
  high: { label: 'Nghiêm trọng', badge: 'bg-loss/15 text-loss', border: 'border-l-loss' },
  medium: { label: 'Cần chú ý', badge: 'bg-warn/15 text-warn', border: 'border-l-warn' },
  low: { label: 'Nhẹ', badge: 'bg-surface-3 text-muted', border: 'border-l-muted' },
  positive: { label: 'Tốt', badge: 'bg-profit/15 text-profit', border: 'border-l-profit' },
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
                <p className="mb-0.5 text-[11px] font-semibold text-warn">Lý do</p>
                <p className="leading-snug text-text/85">{diagnostic.reason}</p>
              </div>
              <div className="rounded-xl bg-surface/70 p-2.5">
                <p className="mb-0.5 text-[11px] font-semibold text-profit">Cách khắc phục</p>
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
      title="Chẩn đoán giao dịch"
      actions={
        <span className="inline-flex items-center gap-1 text-xs text-muted">
          <Sparkles className="h-3.5 w-3.5 text-accent" /> {problems} vấn đề · tự động, không cần AI
        </span>
      }
    >
      {diagnostics.length === 0 ? (
        <p className="text-sm text-muted">Cần thêm dữ liệu (≥ {MIN_SAMPLE} lệnh mỗi nhóm, có ghi tâm lý / setup / xu hướng) để chẩn đoán.</p>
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
                  <span className="relative">{key === 'all' ? 'Tất cả' : CATEGORIES[key].label} · {count}</span>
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
          <p className="mt-3 text-[11px] text-muted">Bấm vào từng mục để xem lý do và cách khắc phục. So sánh dựa trên R trung bình mỗi lệnh.</p>
        </>
      )}
    </Card>
  );
}
