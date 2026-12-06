import { useEffect, useState, type PointerEvent } from 'react';
import { GLOSSARY } from '../constants/course';
import { log } from '../lib/logger';
import type { GlossaryTerm } from '../types/course';
import { buildTermMatchers, findLabelTerms } from '../utils/chartTerms';

const TERM_MATCHERS = buildTermMatchers(GLOSSARY);
export const TERM_TARGET_ATTRIBUTE = 'data-chart-term';

export interface ChartTermTooltipState {
  label: string;
  terms: GlossaryTerm[];
  anchor: DOMRect;
}

export function useChartTermTooltip() {
  const [tooltip, setTooltip] = useState<ChartTermTooltipState | null>(null);

  useEffect(() => {
    if (!tooltip) return;
    const close = () => setTooltip(null);
    const closeOutside = (event: globalThis.PointerEvent) => {
      if (!(event.target as Element).closest?.(`[${TERM_TARGET_ATTRIBUTE}]`)) close();
    };
    window.addEventListener('scroll', close, true);
    document.addEventListener('pointerdown', closeOutside, true);
    return () => {
      window.removeEventListener('scroll', close, true);
      document.removeEventListener('pointerdown', closeOutside, true);
    };
  }, [tooltip]);

  const bindTerm = (label: string) => {
    const terms = label ? findLabelTerms(label, TERM_MATCHERS) : [];
    if (terms.length === 0) return {};
    const show = (target: Element) => {
      log.d(`[ChartTerm] show label="${label}" terms=${terms.map((term) => term.term).join(',')}`);
      setTooltip({ label, terms, anchor: target.getBoundingClientRect() });
    };
    return {
      [TERM_TARGET_ATTRIBUTE]: label,
      cursor: 'help',
      onPointerEnter: (event: PointerEvent<Element>) => event.pointerType === 'mouse' && show(event.currentTarget),
      onPointerLeave: (event: PointerEvent<Element>) => event.pointerType === 'mouse' && setTooltip(null),
      onClick: (event: { currentTarget: Element }) => show(event.currentTarget),
    };
  };

  return { tooltip, bindTerm };
}
