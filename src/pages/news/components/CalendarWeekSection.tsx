import type { NewsItem, NewsReview } from '../../../types/news';
import type { CalendarWeek } from '../../../utils/eventPriority';
import { EconomicEventRow } from './EconomicEventRow';
import { currentIntlLocale } from '../../../i18n';

const DAY_MS = 86_400_000;
const COLUMNS = ['Thời gian', 'Tiền tệ', 'Sự kiện', 'Kỳ trước', 'Kỳ vọng', 'Thực tế', 'Dự báo (AI)', 'Mạnh / Yếu', 'XAUUSD / NQ100', ''];
const RIGHT_ALIGNED = new Set(['Kỳ trước', 'Kỳ vọng', 'Thực tế']);

interface CalendarWeekSectionProps {
  week: CalendarWeek;
  now: number;
  isAiUnlocked: boolean;
  reviewsByNewsId: Map<string, NewsReview>;
  onReview: (item: NewsItem) => void;
}

const dayLabel = (date: Date) => date.toLocaleDateString(currentIntlLocale(), { weekday: 'long', day: '2-digit', month: '2-digit' });
const shortDate = (date: Date) => date.toLocaleDateString(currentIntlLocale(), { day: '2-digit', month: '2-digit' });

export function CalendarWeekSection({ week, now, isAiUnlocked, reviewsByNewsId, onReview }: CalendarWeekSectionProps) {
  const weekEnd = new Date(week.start.getTime() + 6 * DAY_MS);
  const eventCount = week.days.reduce((sum, day) => sum + day.events.length, 0);
  const todayKey = new Date(now).toDateString();

  return (
    <section className="mb-6 last:mb-0">
      <header className="mb-2 flex items-baseline gap-3">
        <h3 className="text-base font-semibold">{week.label}</h3>
        <span className="text-xs text-muted">
          {shortDate(week.start)} – {shortDate(weekEnd)} · {eventCount} sự kiện
        </span>
      </header>
      {eventCount === 0 ? (
        <p className="rounded-2xl bg-surface-2/50 px-4 py-6 text-center text-sm text-muted">
          Chưa có lịch. ForexFactory thường công bố lịch tuần sau vào cuối tuần.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border/60">
          <table className="w-full text-sm">
            <thead className="bg-surface-2/70 text-left text-xs text-muted">
              <tr>
                {COLUMNS.map((column, index) => (
                  <th key={index} className={`whitespace-nowrap px-3 py-2 font-medium first:pl-4 ${RIGHT_ALIGNED.has(column) ? 'text-right' : ''}`}>
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            {week.days.map((day) => (
              <tbody key={day.key} className="[&_td:first-child]:pl-4">
                <tr className={day.key === todayKey ? 'bg-accent/10' : 'bg-surface/60'}>
                  <td colSpan={COLUMNS.length} className="px-4 py-1.5 text-xs font-semibold capitalize">
                    {dayLabel(day.date)}
                    {day.key === todayKey && <span className="ml-2 rounded-full bg-accent px-2 py-0.5 text-[10px] text-on-accent">Hôm nay</span>}
                  </td>
                </tr>
                {day.events.map((event) => (
                  <EconomicEventRow
                    key={event.id}
                    event={event}
                    now={now}
                    isAiUnlocked={isAiUnlocked}
                    review={reviewsByNewsId.get(event.id)}
                    onReview={onReview}
                  />
                ))}
              </tbody>
            ))}
          </table>
        </div>
      )}
    </section>
  );
}
