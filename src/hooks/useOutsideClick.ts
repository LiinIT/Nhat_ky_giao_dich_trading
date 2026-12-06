import { useEffect, type RefObject } from 'react';

export function useOutsideClick(refs: RefObject<HTMLElement>[], onOutside: () => void, isEnabled: boolean) {
  useEffect(() => {
    if (!isEnabled) return;
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (refs.some((ref) => ref.current?.contains(target))) return;
      onOutside();
    };
    document.addEventListener('pointerdown', handlePointerDown, true);
    return () => document.removeEventListener('pointerdown', handlePointerDown, true);
  }, [refs, onOutside, isEnabled]);
}

export function blurActiveElement() {
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
}
