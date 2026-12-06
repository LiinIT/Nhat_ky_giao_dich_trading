import { useState } from 'react';
import type { DisplayUnit } from '../utils/displayUnit';

const STORAGE_KEY = 'analysis-unit';

function readStored(): DisplayUnit {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === 'money' || stored === 'percent' ? stored : 'R';
  } catch {
    return 'R';
  }
}

export function useDisplayUnit() {
  const [unit, setUnitState] = useState<DisplayUnit>(readStored);
  const setUnit = (next: DisplayUnit) => {
    setUnitState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // storage unavailable — choice lasts for this session only
    }
  };
  return { unit, setUnit };
}
