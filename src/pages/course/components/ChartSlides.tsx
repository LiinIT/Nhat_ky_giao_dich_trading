import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ChartSlide } from '../../../types/course';
import { CandleDiagram } from './CandleDiagram';
import { i18n } from '../../../i18n';

export function ChartSlides({ slides, wide = true }: { slides: ChartSlide[]; wide?: boolean }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const slide = slides[Math.min(activeIndex, slides.length - 1)];
  const hasMany = slides.length > 1;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        {hasMany ? (
          <div className="flex flex-wrap gap-1" role="tablist" aria-label={i18n.t('guide.timeframes')}>
            {slides.map((item, index) => (
              <button
                key={item.title}
                type="button"
                role="tab"
                aria-selected={index === activeIndex}
                onClick={() => setActiveIndex(index)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${index === activeIndex ? 'bg-accent text-on-accent' : 'bg-surface-2 text-muted hover:text-text'}`}
              >
                {item.title}
              </button>
            ))}
          </div>
        ) : (
          <p className="text-xs font-semibold text-accent">{slide.title}</p>
        )}
        {hasMany && (
          <div className="ml-auto flex items-center gap-1">
            <button type="button" className="btn-ghost p-1.5" disabled={activeIndex === 0} onClick={() => setActiveIndex(activeIndex - 1)} aria-label={i18n.t('guide.previousSlide')}>
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-[11px] tabular-nums text-muted">
              {activeIndex + 1}/{slides.length}
            </span>
            <button type="button" className="btn-ghost p-1.5" disabled={activeIndex === slides.length - 1} onClick={() => setActiveIndex(activeIndex + 1)} aria-label={i18n.t('guide.nextSlide')}>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
      <CandleDiagram diagram={slide} wide={wide} />
    </div>
  );
}
