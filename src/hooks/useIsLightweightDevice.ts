import { useEffect, useState } from 'react';

const QUERY = '(max-width: 1024px), (pointer: coarse), (prefers-reduced-motion: reduce)';

function matches(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(QUERY).matches;
}

export function useIsLightweightDevice(): boolean {
  const [isLightweight, setIsLightweight] = useState(matches);
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const media = window.matchMedia(QUERY);
    const update = () => setIsLightweight(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return isLightweight;
}
