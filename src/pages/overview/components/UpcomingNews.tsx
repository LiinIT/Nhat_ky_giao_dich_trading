import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useNews } from '../../../hooks/useNews';
import { upcomingHighImpactEvents } from '../../../utils/newsTiming';
import { formatDateTime } from '../../../utils/format';
import { Card } from '../../../components/Card';

const HORIZON_MS = 24 * 60 * 60_000;
const MAX_ITEMS = 5;
const MINUTE_MS = 60_000;

function countdown(iso: string | null, now: number): string {
  if (!iso) return '';
  const minutes = Math.round((new Date(iso).getTime() - now) / MINUTE_MS);
  if (minutes < 60) return `${minutes} phút nữa`;
  return `${Math.floor(minutes / 60)}h${String(minutes % 60).padStart(2, '0')} nữa`;
}

export function UpcomingNews() {
  const { data: news = [], dataUpdatedAt } = useNews();
  const events = useMemo(
    () => upcomingHighImpactEvents(news, new Date(dataUpdatedAt || Date.now()), HORIZON_MS).slice(0, MAX_ITEMS),
    [news, dataUpdatedAt],
  );
  const now = dataUpdatedAt || Date.now();

  return (
    <Card title="Tin quan trọng 24h tới" actions={<Link to="/news" className="text-xs text-accent hover:underline">Tất cả →</Link>}>
      {events.length ? (
        <ul className="space-y-2">
          {events.map((event) => (
            <li key={event.id} className="flex items-center gap-3 rounded-2xl bg-surface-2/60 px-3 py-2 text-sm">
              <span className="h-2 w-2 shrink-0 rounded-full bg-loss" />
              <span className="w-10 font-semibold">{event.currency}</span>
              <span className="min-w-0 flex-1 truncate">{event.title}</span>
              <span className="shrink-0 text-right text-xs text-muted">
                <span className="block text-warn">{countdown(event.published_at, now)}</span>
                {formatDateTime(event.published_at)}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted">Không có tin High impact trong 24h tới.</p>
      )}
    </Card>
  );
}
