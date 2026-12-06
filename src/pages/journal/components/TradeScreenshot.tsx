import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Maximize2 } from 'lucide-react';
import { useScreenshotUrl } from '../../../hooks/useScreenshotUrl';
import { ErrorState } from '../../../components/StateViews';
import { log } from '../../../lib/logger';
import { TradeScreenshotLightbox } from './TradeScreenshotLightbox';
import { i18n } from '../../../i18n';

export function TradeScreenshot({ path }: { path: string }) {
  const { data: url, isLoading, error } = useScreenshotUrl(path);
  const [isOpen, setIsOpen] = useState(false);

  if (isLoading) return <div className="aspect-video w-full animate-pulse rounded-2xl bg-surface-2" aria-label={i18n.t('journal.loadingImage')} />;
  if (error || !url) return <ErrorState error={error} />;

  const open = () => {
    log.d(`[TradeScreenshot] open lightbox path=${path}`);
    setIsOpen(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={open}
        className="group relative block w-full overflow-hidden rounded-2xl bg-black/30 ring-1 ring-border/60 transition hover:ring-accent/60"
        aria-label={i18n.t('journal.enlargeChartImage')}
      >
        <img src={url} alt={i18n.t('journal.chartImage')} className="mx-auto max-h-[60vh] w-full object-contain" />
        <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-1 text-[11px] text-white opacity-0 transition-opacity group-hover:opacity-100">
          <Maximize2 className="h-3 w-3" /> {i18n.t('journal.enlarge')}
        </span>
      </button>
      <AnimatePresence>{isOpen && <TradeScreenshotLightbox url={url} onClose={() => setIsOpen(false)} />}</AnimatePresence>
    </>
  );
}
