import { GraduationCap, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { NewsItem, NewsReview } from '../../../types/news';
import { BiasBadge } from '../../../components/Badges';
import { parseIndicatorValue } from '../../../utils/eventPriority';
import { eventSignal } from '../../../utils/eventSignal';
import { courseLessonPath, newsLessonId } from '../../../utils/newsLessons';
import { AssetSignalChips } from '../../../components/AssetSignalChips';
import { EventCountdown } from './EventCountdown';
import { PriorityChip } from './PriorityChip';
import { ReviewCell } from './ReviewCell';
import { PolymarketHint } from './PolymarketHint';
import { i18n } from '../../../i18n';

const IMPACT_DOT: Record<string, string> = { High: 'bg-loss', Medium: 'bg-warn', Low: 'bg-profit' };
const INVERSE_INDICATORS = ['unemployment', 'jobless', 'claims'];

interface EconomicEventRowProps {
  event: NewsItem;
  now: number;
  isAiUnlocked: boolean;
  review: NewsReview | undefined;
  onReview: (item: NewsItem) => void;
}

function actualTone(event: NewsItem): string {
  const actual = parseIndicatorValue(event.data.actual);
  const baseline = parseIndicatorValue(event.data.forecast) ?? parseIndicatorValue(event.data.previous);
  if (actual === null || baseline === null || actual === baseline) return 'text-text';
  const isInverse = INVERSE_INDICATORS.some((word) => event.title.toLowerCase().includes(word));
  return actual > baseline !== isInverse ? 'text-profit' : 'text-loss';
}

function AiForecastCell({ event, isAiUnlocked }: { event: NewsItem; isAiUnlocked: boolean }) {
  if (!isAiUnlocked) return <Lock className="h-3.5 w-3.5 text-muted" aria-label={i18n.t('news.locked')} />;
  if (!event.ai_bias) return <span className="text-muted">—</span>;
  return (
    <div className="max-w-[220px]" title={event.ai_summary ?? undefined}>
      <BiasBadge bias={event.ai_bias} />
      {event.ai_summary && <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-muted">{event.ai_summary}</p>}
    </div>
  );
}

export function EconomicEventRow({ event, now, isAiUnlocked, review, onReview }: EconomicEventRowProps) {
  const isPast = new Date(event.published_at ?? 0).getTime() <= now;
  const { priority, assets } = eventSignal(event, isAiUnlocked);
  const lessonId = newsLessonId(event.title);

  return (
    <tr className={`border-b border-border/40 transition-colors hover:bg-surface-2/50 ${isPast && !event.data.actual ? 'opacity-70' : ''}`}>
      <td className="py-2.5 pr-3 align-top">
        <EventCountdown event={event} now={now} />
      </td>
      <td className="py-2.5 pr-3 align-top">
        <span className="flex items-center gap-2 font-semibold">
          <span className={`h-2 w-2 rounded-full ${IMPACT_DOT[event.impact ?? ''] ?? 'bg-muted'}`} title={event.impact ?? ''} />
          {event.currency}
        </span>
      </td>
      <td className="min-w-[180px] py-2.5 pr-3 align-top">
        {event.title}
        {lessonId && (
          <Link
            to={courseLessonPath(lessonId)}
            className="ml-1.5 inline-flex align-middle text-muted hover:text-accent"
            title={i18n.t('news.learnAboutRelease')}
            aria-label={i18n.t('news.learnAboutRelease')}
          >
            <GraduationCap className="h-3.5 w-3.5" />
          </Link>
        )}
      </td>
      <td className="py-2.5 pr-3 text-right align-top text-muted tabular-nums">{event.data.previous || '—'}</td>
      <td className="py-2.5 pr-3 text-right align-top tabular-nums">
        <div className="flex flex-col items-end">
          <span>{event.data.forecast || '—'}</span>
          {event.data.polymarket && <PolymarketHint market={event.data.polymarket} />}
        </div>
      </td>
      <td className={`py-2.5 pr-3 text-right align-top font-semibold tabular-nums ${actualTone(event)}`}>{event.data.actual || '—'}</td>
      <td className="py-2.5 pr-3 align-top">
        <AiForecastCell event={event} isAiUnlocked={isAiUnlocked} />
      </td>
      <td className="py-2.5 pr-3 align-top">
        <PriorityChip priority={priority} />
      </td>
      <td className="py-2.5 pr-3 align-top">
        <AssetSignalChips assets={assets} />
      </td>
      <td className="whitespace-nowrap py-2.5 pl-2 pr-5 align-top">
        <ReviewCell item={event} review={review} onReview={onReview} />
      </td>
    </tr>
  );
}
