import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Siren } from 'lucide-react';
import { useNews } from '../hooks/useNews';
import { useNow } from '../hooks/useNow';
import { useAiUnlock } from '../hooks/aiUnlock';
import { headlineEvents } from '../utils/newsRanking';
import { TickerRow } from './TickerRow';

const HORIZON_MS = 7 * 24 * 60 * 60_000;
const MAX_EVENTS = 6;
const ROTATE_MS = 4_500;
const TICK_MS = 1_000;
const SLIDE_TRANSITION = { duration: 0.55, ease: [0.22, 1, 0.36, 1] } as const;

export function HeaderNewsTicker({ className = '' }: { className?: string }) {
  const { data: news = [] } = useNews();
  const { isUnlocked: isAiUnlocked } = useAiUnlock();
  const navigate = useNavigate();
  const now = useNow(TICK_MS);
  const minuteBucket = Math.floor(now / 60_000);
  const events = useMemo(() => headlineEvents(news, minuteBucket * 60_000, HORIZON_MS, MAX_EVENTS), [news, minuteBucket]);
  const [index, setIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (events.length < 2 || isPaused) return;
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % events.length), ROTATE_MS);
    return () => window.clearInterval(timer);
  }, [events.length, isPaused]);

  if (!events.length) return null;
  const position = index % events.length;
  const event = events[position];

  return (
    <button
      type="button"
      onClick={() => navigate('/news')}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className={`min-w-0 flex-1 items-center gap-2 overflow-hidden rounded-full bg-loss/15 px-2.5 py-1.5 text-left text-loss ring-1 ring-loss/40 transition-colors hover:bg-loss/25 ${className}`}
    >
      <span className="relative flex h-2 w-2 shrink-0">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-loss opacity-60" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-loss" />
      </span>
      <Siren className="hidden h-3.5 w-3.5 shrink-0 sm:block" />
      <span className="@container relative h-6 min-w-0 flex-1 overflow-hidden">
        <AnimatePresence initial={false}>
          <motion.span
            key={event.id}
            className="absolute inset-0"
            initial={{ y: '100%' }}
            animate={{ y: '0%' }}
            exit={{ y: '-100%' }}
            transition={SLIDE_TRANSITION}
          >
            <TickerRow event={event} now={now} isAiUnlocked={isAiUnlocked} />
          </motion.span>
        </AnimatePresence>
      </span>
      {events.length > 1 && <span className="hidden shrink-0 text-[10px] tabular-nums opacity-70 2xl:inline">{position + 1}/{events.length}</span>}
    </button>
  );
}
