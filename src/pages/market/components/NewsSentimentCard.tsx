import { useMemo } from 'react';
import type { NewsItem } from '../../../types/news';
import { Card } from '../../../components/Card';
import { newsSentimentBySubject } from '../../../utils/marketPulse';
import { i18n } from '../../../i18n';

const MAX_ROWS = 8;

export function NewsSentimentCard({ news, now }: { news: NewsItem[]; now: number }) {
  const rows = useMemo(() => newsSentimentBySubject(news, now).slice(0, MAX_ROWS), [news, now]);

  return (
    <Card title={i18n.t('news.n24hNewsThermometer')}>
      {rows.length === 0 ? (
        <p className="text-sm text-muted">{i18n.t('news.noNewsMentioningSpecific')}</p>
      ) : (
        <ul className="space-y-2.5">
          {rows.map((row) => {
            const neutral = row.total - row.up - row.down;
            return (
              <li key={row.label} className="text-xs">
                <div className="mb-1 flex justify-between">
                  <span className="font-medium">{row.label}</span>
                  <span className="text-muted">
                    <span className="text-profit">{i18n.t('news.up2', { up: row.up })}</span> · <span className="text-loss">{i18n.t('news.down2', { down: row.down })}</span> · {row.total} tin
                  </span>
                </div>
                <div className="flex h-2 overflow-hidden rounded-full bg-surface-3/60">
                  <span className="bg-profit" style={{ width: `${(row.up / row.total) * 100}%` }} />
                  <span className="bg-muted/40" style={{ width: `${(neutral / row.total) * 100}%` }} />
                  <span className="bg-loss" style={{ width: `${(row.down / row.total) * 100}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <p className="mt-3 text-[11px] text-muted">{i18n.t('news.countedFromHeadlinesUp')}</p>
    </Card>
  );
}
