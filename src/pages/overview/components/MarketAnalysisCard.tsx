import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { MarketSentiment } from '../../../types/analysis';
import { useMarketAnalyses } from '../../../hooks/useMarketAnalysis';
import { Card } from '../../../components/Card';
import { BiasBadge } from '../../../components/Badges';
import { Combobox } from '../../../components/form/Combobox';
import { EmptyState, ErrorState, LoadingState } from '../../../components/StateViews';
import { formatDateTime } from '../../../utils/format';

const SENTIMENT_STYLES: Record<MarketSentiment, { label: string; className: string }> = {
  risk_on: { label: 'Risk-on', className: 'bg-profit/15 text-profit' },
  risk_off: { label: 'Risk-off', className: 'bg-loss/15 text-loss' },
  mixed: { label: 'Trung tính / lẫn lộn', className: 'bg-warn/15 text-warn' },
};

export function MarketAnalysisCard() {
  const { data: analyses = [], isLoading, error, refetch } = useMarketAnalyses();
  const [selectedId, setSelectedId] = useState('');
  const analysis = analyses.find((item) => item.id === selectedId) ?? analyses[0];

  return (
    <Card
      title="Phân tích thị trường (Claude)"
      actions={
        analyses.length > 1 && (
          <div className="w-52">
            <Combobox
              value={analysis?.id ?? ''}
              onChange={(id) => id && setSelectedId(id)}
              options={analyses.map((item) => ({ value: item.id, label: formatDateTime(item.created_at) }))}
              allowClear={false}
            />
          </div>
        )
      }
    >
      {isLoading && <LoadingState />}
      {error && <ErrorState error={error} onRetry={refetch} />}
      {!isLoading && !error && !analysis && <EmptyState message="Chưa có bản phân tích. Bấm “✨ Phân tích” để chạy lần đầu." />}
      <AnimatePresence mode="wait">
        {analysis && (
          <motion.div key={analysis.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${SENTIMENT_STYLES[analysis.sentiment].className}`}>
                {SENTIMENT_STYLES[analysis.sentiment].label}
              </span>
              <span className="text-xs text-muted">
                {formatDateTime(analysis.created_at)} · {analysis.trigger === 'manual' ? 'bấm tay' : 'tự động'} · đánh giá {analysis.news_reviewed} tin
              </span>
            </div>
            <p className="text-base font-medium">{analysis.headline}</p>
            <div className="space-y-2 whitespace-pre-line text-sm leading-6 text-text/90">{analysis.overview}</div>

            {analysis.assets.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="text-left text-xs text-muted">
                    <tr className="border-b border-border">
                      <th className="py-2 pr-3 font-medium">Tài sản</th>
                      <th className="py-2 pr-3 font-medium">Xu hướng</th>
                      <th className="py-2 pr-3 font-medium">Lý do</th>
                      <th className="py-2 font-medium">Vùng giá</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analysis.assets.map((asset) => (
                      <tr key={asset.symbol} className="border-b border-border/50 last:border-0">
                        <td className="py-2 pr-3 font-medium">{asset.symbol}</td>
                        <td className="py-2 pr-3"><BiasBadge bias={asset.bias} /></td>
                        <td className="py-2 pr-3 text-muted">{asset.reason}</td>
                        <td className="py-2 text-xs">{asset.key_levels}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="grid gap-3 md:grid-cols-2">
              <div className="rounded-2xl bg-loss/8 p-3">
                <p className="mb-1 text-xs font-semibold text-loss">Rủi ro</p>
                <ul className="list-disc space-y-1 pl-4 text-sm">{analysis.risks.map((risk) => <li key={risk}>{risk}</li>)}</ul>
              </div>
              <div className="rounded-2xl bg-accent/8 p-3">
                <p className="mb-1 text-xs font-semibold text-accent">Sắp tới</p>
                <ul className="list-disc space-y-1 pl-4 text-sm">{analysis.upcoming.map((item) => <li key={item}>{item}</li>)}</ul>
              </div>
            </div>
            <p className="text-[11px] text-muted">Thông tin tham khảo do AI tạo, có thể sai. Không phải lời khuyên đầu tư.</p>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}
