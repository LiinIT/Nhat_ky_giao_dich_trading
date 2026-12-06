import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, ZoomIn, ZoomOut } from 'lucide-react';
import { Modal } from '../../../components/Modal';
import type { ComboExample } from '../../../types/course';
import { lessonImageUrl } from '../../../utils/lessonImage';
import { ComboExampleInfo } from './ComboExampleInfo';
import { i18n } from '../../../i18n';

interface ComboExampleLightboxProps {
  examples: ComboExample[];
  index: number;
  onNavigate: (index: number) => void;
  onClose: () => void;
}

export function ComboExampleLightbox({ examples, index, onNavigate, onClose }: ComboExampleLightboxProps) {
  const [isZoomed, setIsZoomed] = useState(false);
  const example = examples[index];
  const imageUrl = lessonImageUrl(example.image);
  const hasPrevious = index > 0;
  const hasNext = index < examples.length - 1;

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft' && index > 0) onNavigate(index - 1);
      if (event.key === 'ArrowRight' && index < examples.length - 1) onNavigate(index + 1);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [index, examples.length, onNavigate]);

  const navigate = (nextIndex: number) => {
    setIsZoomed(false);
    onNavigate(nextIndex);
  };

  return (
    <Modal title={`${example.title} · ${index + 1}/${examples.length}`} onClose={onClose} defaultMaximized>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className={`rounded-2xl bg-black/30 ${isZoomed ? 'max-h-[74vh] overflow-auto' : ''}`}>
          <img
            src={imageUrl}
            alt={i18n.t('guide.chartSource', { title: example.title, source: example.source })}
            onClick={() => setIsZoomed(!isZoomed)}
            className={isZoomed ? 'w-[180%] max-w-none cursor-zoom-out' : 'mx-auto max-h-[74vh] w-auto cursor-zoom-in'}
          />
        </div>
        <div className="space-y-4">
          <ComboExampleInfo example={example} />
          <div className="flex flex-wrap gap-2 text-xs">
            <button type="button" className="btn-ghost inline-flex items-center gap-1" onClick={() => setIsZoomed(!isZoomed)}>
              {isZoomed ? <ZoomOut className="h-3.5 w-3.5" /> : <ZoomIn className="h-3.5 w-3.5" />}
              {isZoomed ? i18n.t('guide.zoomOut') : i18n.t('guide.zoom')}
            </button>
            <a href={imageUrl} target="_blank" rel="noreferrer" className="btn-ghost inline-flex items-center gap-1">
              <ExternalLink className="h-3.5 w-3.5" /> {i18n.t('guide.originalImage')}
            </a>
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-border/50 pt-3">
            <button type="button" className="btn-ghost inline-flex items-center gap-1 text-xs" disabled={!hasPrevious} onClick={() => navigate(index - 1)}>
              <ChevronLeft className="h-4 w-4" /> {i18n.t('guide.previous')}
            </button>
            <span className="text-[11px] text-muted">{i18n.t('guide.navigate')}</span>
            <button type="button" className="btn-ghost inline-flex items-center gap-1 text-xs" disabled={!hasNext} onClick={() => navigate(index + 1)}>
              Sau <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
