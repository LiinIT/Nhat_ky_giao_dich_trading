import { useEffect, useState } from 'react';
import { Loader2, Lock, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { useIsAiOperator, useLatestAnalysisRequest, useRequestAnalysis } from '../../../hooks/useMarketAnalysis';
import { useAiUnlock } from '../../../hooks/aiUnlock';
import { i18n } from '../../../i18n';

const STALE_REQUEST_MS = 20 * 60_000;
const TICK_MS = 1_000;

function useElapsedSeconds(since: string | null): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!since) return;
    const timer = window.setInterval(() => setNow(Date.now()), TICK_MS);
    return () => window.clearInterval(timer);
  }, [since]);
  return since ? Math.max(0, Math.floor((now - new Date(since).getTime()) / 1000)) : 0;
}

export function AnalyzeButton() {
  const { data: isOperator = false } = useIsAiOperator();
  const { isUnlocked, lock } = useAiUnlock();
  const { data: latest } = useLatestAnalysisRequest();
  const requestAnalysis = useRequestAnalysis();

  const isActive =
    (latest?.status === 'pending' || latest?.status === 'running') &&
    Date.now() - new Date(latest.created_at).getTime() < STALE_REQUEST_MS;
  const elapsed = useElapsedSeconds(isActive && latest ? latest.created_at : null);
  const minutes = Math.floor(elapsed / 60);
  const seconds = String(elapsed % 60).padStart(2, '0');
  const statusLabel = latest?.status === 'running' ? i18n.t('news.claudeAnalysing') : i18n.t('news.starting');

  if (!isOperator || !isUnlocked) return null;

  return (
    <div className="flex flex-col gap-1">
      <motion.button
        whileTap={{ scale: 0.96 }}
        className="btn-primary relative w-full overflow-hidden"
        disabled={isActive || requestAnalysis.isPending}
        onClick={() => requestAnalysis.mutate()}
      >
        {isActive && (
          <motion.span
            className="absolute inset-0 bg-white/20"
            initial={{ x: '-100%' }}
            animate={{ x: '100%' }}
            transition={{ repeat: Infinity, duration: 1.4, ease: 'easeInOut' }}
          />
        )}
        <span className="relative flex items-center gap-2">
          {isActive ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          {isActive ? `${statusLabel}… ${minutes}:${seconds}` : i18n.t('news.analyse')}
        </span>
      </motion.button>
      <button className="flex items-center gap-1 text-[11px] text-muted hover:text-text" onClick={lock}><Lock className="h-3 w-3" /> {i18n.t('news.lockAiSection')}</button>
      {isActive && <p className="text-[11px] text-muted">{i18n.t('news.usuallyTakes25')}</p>}
      {latest?.status === 'failed' && !isActive && <p className="text-xs text-loss">{latest.error}</p>}
      {requestAnalysis.error && <p className="text-xs text-loss">{requestAnalysis.error.message}</p>}
    </div>
  );
}
