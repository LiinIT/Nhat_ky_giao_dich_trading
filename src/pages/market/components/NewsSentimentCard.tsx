import { useMemo } from 'react';
import type { NewsItem } from '../../../types/news';
import { Card } from '../../../components/Card';
import { newsSentimentBySubject } from '../../../utils/marketPulse';

const MAX_ROWS = 8;

export function NewsSentimentCard({ news, now }: { news: NewsItem[]; now: number }) {
  const rows = useMemo(() => newsSentimentBySubject(news, now).slice(0, MAX_ROWS), [news, now]);

  return (
    <Card title="Nhiệt kế tin tức 24h">
      {rows.length === 0 ? (
        <p className="text-sm text-muted">Chưa có tin nhắc tới tài sản cụ thể trong 24h qua.</p>
      ) : (
        <ul className="space-y-2.5">
          {rows.map((row) => {
            const neutral = row.total - row.up - row.down;
            return (
              <li key={row.label} className="text-xs">
                <div className="mb-1 flex justify-between">
                  <span className="font-medium">{row.label}</span>
                  <span className="text-muted">
                    <span className="text-profit">{row.up} tăng</span> · <span className="text-loss">{row.down} giảm</span> · {row.total} tin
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
      <p className="mt-3 text-[11px] text-muted">Đếm theo tiêu đề tin (từ khoá tăng/giảm + đối tượng). Không dùng AI.</p>
    </Card>
  );
}
