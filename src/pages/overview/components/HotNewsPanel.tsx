import { useTranslation } from 'react-i18next';
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Clock, ExternalLink, Flame } from 'lucide-react';
import { useNews } from '../../../hooks/useNews';
import { useNow } from '../../../hooks/useNow';
import { useAiUnlock } from '../../../hooks/aiUnlock';
import { Card } from '../../../components/Card';
import { NewsImpact } from '../../../components/NewsImpact';
import { RefreshNewsButton } from '../../../components/RefreshNewsButton';
import { ErrorState, LoadingState } from '../../../components/StateViews';
import { countdownUrgency, formatCountdown, formatTimeAgo, hotArticles, upcomingEvents } from '../../../utils/newsRanking';
import { formatDateTime } from '../../../utils/format';

const TICK_MS = 30_000;
const EVENT_HORIZON_MS = 48 * 60 * 60_000;
const MAX_EVENTS = 6;
const MAX_ARTICLES = 8;

const URGENCY_STYLES = {
  urgent: 'bg-loss/15 text-loss',
  soon: 'bg-warn/15 text-warn',
  later: 'bg-surface-3 text-muted',
} as const;

const IMPACT_DOT: Record<string, string> = { High: 'bg-loss', Medium: 'bg-warn' };

export function HotNewsPanel() {
  const { t } = useTranslation();
  const { data: news = [], isLoading, error, refetch } = useNews();
  const { isUnlocked } = useAiUnlock();
  const now = useNow(TICK_MS);
  const events = useMemo(() => upcomingEvents(news, now, EVENT_HORIZON_MS, MAX_EVENTS), [news, now]);
  const articles = useMemo(() => hotArticles(news, now, MAX_ARTICLES, isUnlocked), [news, now, isUnlocked]);

  return (
    <Card
      title={t('overview.hotNewsTitle')}
      actions={
        <div className="flex items-start gap-3">
          <RefreshNewsButton compact />
          <Link to="/news" className="mt-1.5 inline-flex items-center gap-1 text-xs text-accent hover:underline">
            {t('overview.all')} <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      }
    >
      {isLoading && <LoadingState />}
      {error && <ErrorState error={error} onRetry={refetch} />}
      {!isLoading && !error && (
        <div className="grid gap-5 md:grid-cols-2">
          <section>
            <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
              <Clock className="h-3.5 w-3.5" /> {t('overview.upcoming')}
            </h3>
            {events.length ? (
              <ul className="space-y-2">
                {events.map((event, index) => {
                  const urgency = countdownUrgency(event.published_at, now);
                  return (
                    <motion.li
                      key={event.id}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.04 }}
                      className="flex items-center gap-3 rounded-2xl bg-surface-2/60 px-3 py-2"
                    >
                      <span className={`flex w-16 shrink-0 flex-col items-center rounded-xl px-1 py-1 text-center ${URGENCY_STYLES[urgency]}`}>
                        <span className="text-[13px] font-semibold leading-tight">{formatCountdown(event.published_at, now)}</span>
                        <span className="text-[9px] opacity-80">{t('overview.countdownSuffix')}</span>
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="flex items-center gap-1.5 text-sm">
                          <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${IMPACT_DOT[event.impact ?? ''] ?? 'bg-muted'}`} />
                          <span className="font-semibold">{event.currency}</span>
                          <span className="truncate">{event.title}</span>
                        </p>
                        <p className="text-[11px] text-muted">
                          {formatDateTime(event.published_at)}
                          {event.data.forecast && ` · ${t('overview.forecastShort', { value: event.data.forecast })}`}
                          {event.data.previous && ` · ${t('overview.previousShort', { value: event.data.previous })}`}
                        </p>
                      </div>
                    </motion.li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-sm text-muted">{t('overview.noUpcoming')}</p>
            )}
          </section>

          <section>
            <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
              <Flame className="h-3.5 w-3.5 text-tertiary" /> {t('overview.hot24h')}
            </h3>
            {articles.length ? (
              <ol className="space-y-1">
                {articles.map((article, index) => {
                  return (
                    <motion.li
                      key={article.id}
                      initial={{ opacity: 0, x: 8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.04 }}
                    >
                      <a
                        href={article.url ?? '#'}
                        target="_blank"
                        rel="noreferrer"
                        className="group flex gap-3 rounded-2xl px-2 py-2 transition-colors hover:bg-surface-2/60"
                      >
                        <span className="w-5 shrink-0 text-right text-sm font-bold text-accent/70">{index + 1}</span>
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-2 text-sm leading-snug group-hover:text-accent">{article.title}</p>
                          <p className="mt-0.5 text-[11px] text-muted">
                            {article.source} · {formatTimeAgo(article.published_at, now)}
                          </p>
                          <div className="mt-1">
                            <NewsImpact item={article} isAiUnlocked={isUnlocked} compact />
                          </div>
                        </div>
                        <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted opacity-0 transition-opacity group-hover:opacity-100" />
                      </a>
                    </motion.li>
                  );
                })}
              </ol>
            ) : (
              <p className="text-sm text-muted">{t('overview.noHotNews')}</p>
            )}
          </section>
        </div>
      )}
    </Card>
  );
}
