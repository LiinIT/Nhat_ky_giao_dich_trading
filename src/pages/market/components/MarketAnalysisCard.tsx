import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CalendarClock, Sparkles } from 'lucide-react';
import type { MarketSentiment } from '../../../types/analysis';
import { useMarketAnalyses } from '../../../hooks/useMarketAnalysis';
import { Card } from '../../../components/Card';
import { BiasBadge } from '../../../components/Badges';
import { AnalyzeButton } from './AnalyzeButton';
import { Combobox } from '../../../components/form/Combobox';
import { EmptyState, ErrorState, LoadingState } from '../../../components/StateViews';
import { formatDateTime } from '../../../utils/format';
import { i18n } from '../../../i18n';

const SENTIMENT_STYLES: Record<MarketSentiment, { label: string; className: string }> = {
  risk_on: { label: 'Risk-on', className: 'bg-profit/15 text-profit' },
  risk_off: { label: 'Risk-off', className: 'bg-loss/15 text-loss' },
  mixed: { label: i18n.t('news.neutral'), className: 'bg-warn/15 text-warn' },
};

export function MarketAnalysisCard() {
  const { data: analyses = [], isLoading, error, refetch } = useMarketAnalyses();
  const [selectedId, setSelectedId] = useState('');
  const analysis = analyses.find((item) => item.id === selectedId) ?? analyses[0];

  return (
    <Card
      title={i18n.t('news.marketAnalysis')}
      actions={<Sparkles className="h-4 w-4 text-accent" />}
    >
      <div className="mb-4 grid gap-2 sm:grid-cols-[minmax(0,240px)_minmax(0,260px)] sm:items-start">
        <AnalyzeButton />
        {analyses.length > 1 && (
          <Combobox
            value={analysis?.id ?? ''}
            onChange={(id) => id && setSelectedId(id)}
            options={analyses.map((item) => ({ value: item.id, label: i18n.t('news.version', { createdAt: formatDateTime(item.created_at) }) }))}
            allowClear={false}
          />
        )}
      </div>

      {isLoading && <LoadingState />}
      {error && <ErrorState error={error} onRetry={refetch} />}
      {!isLoading && !error && !analysis && <EmptyState message={i18n.t('news.noAnalysisYetClick')} />}

      <AnimatePresence mode="wait">
        {analysis && (
          <motion.div key={analysis.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${SENTIMENT_STYLES[analysis.sentiment].className}`}>
                {SENTIMENT_STYLES[analysis.sentiment].label}
              </span>
              <span className="text-[11px] text-muted">
                {formatDateTime(analysis.created_at)} · {analysis.trigger === 'manual' ? i18n.t('news.manual') : i18n.t('news.automatic')} · {analysis.news_reviewed} tin
              </span>
            </div>
            <p className="text-lg font-medium leading-snug">{analysis.headline}</p>
            <div className="grid gap-5 lg:grid-cols-[3fr_2fr]">
            <div className="space-y-4">
            <div className="whitespace-pre-line text-sm leading-7 text-text/85">{analysis.overview}</div>

            </div>
            <div className="space-y-4">
            {analysis.assets.length > 0 && (
              <ul className="space-y-2">
                {analysis.assets.map((asset) => (
                  <li key={asset.symbol} className="rounded-2xl bg-surface-2/60 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold">{asset.symbol}</span>
                      <BiasBadge bias={asset.bias} />
                    </div>
                    <p className="mt-1 text-xs text-muted">{asset.reason}</p>
                    {asset.key_levels && asset.key_levels !== '—' && <p className="mt-1 text-[11px] text-text/80">{i18n.t('news.levels', { keyLevels: asset.key_levels })}</p>}
                  </li>
                ))}
              </ul>
            )}

            {analysis.risks.length > 0 && (
              <div className="rounded-2xl bg-loss/10 p-3">
                <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-loss"><AlertTriangle className="h-3.5 w-3.5" /> {i18n.t('news.risks')}</p>
                <ul className="list-disc space-y-1 pl-4 text-sm">{analysis.risks.map((risk) => <li key={risk}>{risk}</li>)}</ul>
              </div>
            )}
            {analysis.upcoming.length > 0 && (
              <div className="rounded-2xl bg-accent/10 p-3">
                <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-accent"><CalendarClock className="h-3.5 w-3.5" /> {i18n.t('news.upcoming')}</p>
                <ul className="list-disc space-y-1 pl-4 text-sm">{analysis.upcoming.map((item) => <li key={item}>{item}</li>)}</ul>
              </div>
            )}
            </div>
            </div>
            <p className="text-[11px] text-muted">{i18n.t('news.aiGeneratedReferenceInformation')}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}
