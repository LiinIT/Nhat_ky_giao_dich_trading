import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { TrafficLights } from './TrafficLights';

interface ModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  wide?: boolean;
}

function widthClassOf(isMaximized: boolean, wide: boolean): string {
  if (isMaximized) return 'max-w-[min(1400px,96vw)]';
  return wide ? 'max-w-4xl' : 'max-w-lg';
}

const WINDOW_SPRING = { type: 'spring', stiffness: 420, damping: 32, mass: 0.8 } as const;

export function Modal({ title, onClose, children, footer, wide = false }: ModalProps) {
  const [isMaximized, setIsMaximized] = useState(false);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented) onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const widthClass = widthClassOf(isMaximized, wide);

  return createPortal(
    <motion.div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 sm:items-center"
      initial={{ backgroundColor: 'rgba(8,6,12,0)', backdropFilter: 'blur(0px)' }}
      animate={{ backgroundColor: 'rgba(8,6,12,0.55)', backdropFilter: 'blur(6px)' }}
      exit={{ backgroundColor: 'rgba(8,6,12,0)', backdropFilter: 'blur(0px)', transition: { duration: 0.18 } }}
      transition={{ duration: 0.22 }}
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        layout
        initial={{ opacity: 0, scale: 0.9, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 8, transition: { duration: 0.16, ease: [0.4, 0, 1, 1] } }}
        transition={WINDOW_SPRING}
        className={`glass w-full ${widthClass} overflow-hidden rounded-[22px] border border-white/[0.06] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.7)]`}
      >
        <header className="relative flex items-center border-b border-white/[0.05] px-4 py-3">
          <TrafficLights onClose={onClose} onMinimize={onClose} onToggleMaximize={() => setIsMaximized(!isMaximized)} />
          <h3 className="pointer-events-none absolute inset-x-0 truncate px-24 text-center text-sm font-medium text-text/90">{title}</h3>
        </header>
        <div className={`${isMaximized ? 'max-h-[82vh]' : 'max-h-[72vh]'} overflow-y-auto px-5 py-5`}>{children}</div>
        {footer && <footer className="flex flex-wrap justify-end gap-2 border-t border-white/[0.05] px-5 py-3">{footer}</footer>}
      </motion.div>
    </motion.div>,
    document.body,
  );
}
