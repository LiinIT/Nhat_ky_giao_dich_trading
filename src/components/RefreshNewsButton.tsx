import { useTranslation } from 'react-i18next';
import { CheckCircle2, Loader2, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';
import { isRefreshActive, useLatestNewsRefresh, useRequestNewsRefresh } from '../hooks/useNews';
import { useNow } from '../hooks/useNow';
import { currentIntlLocale } from '../i18n';

const TICK_MS = 1_000;
const RECENT_DONE_MS = 10 * 60_000;

const timeOf = (iso: string) => new Date(iso).toLocaleTimeString(currentIntlLocale(), { hour: '2-digit', minute: '2-digit' });

export function RefreshNewsButton({ compact = false }: { compact?: boolean }) {
  const { t } = useTranslation();
  const { data: latest } = useLatestNewsRefresh();
  const requestRefresh = useRequestNewsRefresh();
  const isActive = isRefreshActive(latest);
  const now = useNow(TICK_MS);
  const elapsed = latest && isActive ? Math.max(0, Math.floor((now - new Date(latest.created_at).getTime()) / 1000)) : 0;
  const isRecentDone = latest?.status === 'done' && now - new Date(latest.updated_at).getTime() < RECENT_DONE_MS;
  const statusLabel = latest?.status === 'running' ? t('newsRefresh.fetching') : t('newsRefresh.requesting');

  const message = requestRefresh.error?.message ?? (latest?.status === 'failed' && !isActive ? latest.error : null);

  return (
    <div className={`flex flex-col gap-1 ${compact ? 'items-end' : 'items-start'}`}>
      <motion.button
        type="button"
        whileTap={{ scale: 0.95 }}
        onClick={() => requestRefresh.mutate()}
        disabled={isActive || requestRefresh.isPending}
        className="btn-ghost px-3 py-1.5 text-xs"
        title={t('newsRefresh.hint')}
      >
        {isActive || requestRefresh.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
        {isActive ? `${statusLabel}… ${elapsed}s` : t('newsRefresh.update')}
      </motion.button>
      {isRecentDone && !isActive && latest && (
        <span className="inline-flex items-center gap-1 text-[10px] text-profit">
          <CheckCircle2 className="h-3 w-3" /> {t('newsRefresh.updatedAt', { time: timeOf(latest.updated_at) })}
        </span>
      )}
      {isActive && <span className="text-[10px] text-muted">{t('newsRefresh.duration')}</span>}
      {message && <span className="max-w-xs text-[10px] text-warn">{message}</span>}
    </div>
  );
}
