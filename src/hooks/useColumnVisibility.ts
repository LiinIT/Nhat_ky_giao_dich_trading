import { useState } from 'react';

function readStored(storageKey: string): string[] | null {
  try {
    const raw = localStorage.getItem(storageKey);
    return raw ? (JSON.parse(raw) as string[]) : null;
  } catch {
    return null;
  }
}

export function useColumnVisibility(storageKey: string, defaultIds: string[]) {
  const [visibleIds, setVisibleIds] = useState<string[]>(() => readStored(storageKey) ?? defaultIds);

  const update = (next: string[]) => {
    setVisibleIds(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // storage unavailable — keep in-memory only
    }
  };

  const toggle = (id: string) =>
    update(visibleIds.includes(id) ? visibleIds.filter((item) => item !== id) : [...visibleIds, id]);

  return { visibleIds, toggle, reset: () => update(defaultIds) };
}
