import { useState } from 'react';
import type { Mood } from '../types/vent';

export interface VentDraft {
  content: string;
  mood: Mood | null;
  emotions: string[];
  tradeId: string | null;
  tradeDate: string | null;
  isAnonymous: boolean;
}

const EMPTY_DRAFT: VentDraft = { content: '', mood: null, emotions: [], tradeId: null, tradeDate: null, isAnonymous: true };

export function useVentDraft() {
  const [draft, setDraft] = useState<VentDraft>(EMPTY_DRAFT);
  const updateDraft = (patch: Partial<VentDraft>) => setDraft((current) => ({ ...current, ...patch }));
  const resetDraft = () => setDraft((current) => ({ ...EMPTY_DRAFT, isAnonymous: current.isAnonymous }));
  return { draft, updateDraft, resetDraft };
}
