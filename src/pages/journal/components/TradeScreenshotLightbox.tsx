import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { ExternalLink, X, ZoomIn, ZoomOut } from 'lucide-react';
import { i18n } from '../../../i18n';

interface TradeScreenshotLightboxProps {
  url: string;
  onClose: () => void;
}

export function TradeScreenshotLightbox({ url, onClose }: TradeScreenshotLightboxProps) {
  const [isZoomed, setIsZoomed] = useState(false);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      onClose();
    };
    window.addEventListener('keydown', handleKey, true);
    return () => window.removeEventListener('keydown', handleKey, true);
  }, [onClose]);

  return createPortal(
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={i18n.t('journal.enlargedChartImage')}
      className="fixed inset-0 z-[60] flex flex-col bg-black/90"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
    >
      <div className="flex items-center justify-end gap-2 p-3 text-xs text-white">
        <button type="button" className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 hover:bg-white/20" onClick={() => setIsZoomed(!isZoomed)}>
          {isZoomed ? <ZoomOut className="h-3.5 w-3.5" /> : <ZoomIn className="h-3.5 w-3.5" />}
          {isZoomed ? i18n.t('journal.fitScreen') : i18n.t('journal.originalSize')}
        </button>
        <a href={url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 hover:bg-white/20">
          <ExternalLink className="h-3.5 w-3.5" /> {i18n.t('journal.openNewTab')}
        </a>
        <button type="button" className="rounded-full bg-white/10 p-1.5 hover:bg-white/20" onClick={onClose} aria-label={i18n.t('journal.close')}>
          <X className="h-4 w-4" />
        </button>
      </div>
      <div
        className={`min-h-0 flex-1 overflow-auto px-3 pb-3 ${isZoomed ? '' : 'flex items-center justify-center'}`}
        onMouseDown={(event) => event.target === event.currentTarget && onClose()}
      >
        <img
          src={url}
          alt={i18n.t('journal.chartImage')}
          onClick={() => setIsZoomed(!isZoomed)}
          className={isZoomed ? 'max-w-none cursor-zoom-out' : 'max-h-full max-w-full cursor-zoom-in object-contain'}
        />
      </div>
    </motion.div>,
    document.body,
  );
}
