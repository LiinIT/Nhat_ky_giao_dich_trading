import { useEffect, useState } from 'react';

const ACTIVE_BAND = '-25% 0px -65% 0px';

export function useActiveSection(elementIds: string[]): string | null {
  const [activeId, setActiveId] = useState<string | null>(elementIds[0] ?? null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible) setActiveId(visible.target.id);
      },
      { rootMargin: ACTIVE_BAND },
    );
    elementIds.forEach((id) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, [elementIds]);

  return activeId;
}
