import { useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';

const GAP = 8;
const PANEL_WIDTH = 280;
const VIEWPORT_MARGIN = 12;

interface HoverPopoverProps {
  trigger: ReactNode;
  children: ReactNode;
}

export function HoverPopover({ trigger, children }: HoverPopoverProps) {
  const anchorRef = useRef<HTMLSpanElement>(null);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);

  const open = () => {
    const rect = anchorRef.current?.getBoundingClientRect();
    if (!rect) return;
    const left = Math.min(Math.max(rect.left, VIEWPORT_MARGIN), window.innerWidth - PANEL_WIDTH - VIEWPORT_MARGIN);
    setPosition({ top: rect.bottom + GAP, left });
  };

  return (
    <>
      <span
        ref={anchorRef}
        tabIndex={0}
        onMouseEnter={open}
        onMouseLeave={() => setPosition(null)}
        onFocus={open}
        onBlur={() => setPosition(null)}
        className="inline-block cursor-help outline-none"
      >
        {trigger}
      </span>
      {createPortal(
        <AnimatePresence>
          {position && (
            <motion.div
              initial={{ opacity: 0, y: -4, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.1 } }}
              transition={{ type: 'spring', stiffness: 500, damping: 34 }}
              style={{ top: position.top, left: position.left, width: PANEL_WIDTH }}
              className="glass pointer-events-none fixed z-[70] rounded-2xl border border-border p-3 text-xs shadow-2xl"
            >
              {children}
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  );
}
