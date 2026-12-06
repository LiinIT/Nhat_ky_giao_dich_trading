import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { TradeColumn } from './tradeColumns';

interface ColumnPickerProps {
  columns: TradeColumn[];
  visibleIds: string[];
  onToggle: (id: string) => void;
  onReset: () => void;
}

export function ColumnPicker({ columns, visibleIds, onToggle, onReset }: ColumnPickerProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button className="btn-ghost" onClick={() => setIsOpen(!isOpen)}>
        Cột hiển thị ({visibleIds.length})
      </button>
      <AnimatePresence>
      {isOpen && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.12 } }}
            transition={{ type: 'spring', stiffness: 500, damping: 34 }}
            style={{ transformOrigin: 'top right' }}
            className="glass absolute right-0 z-20 mt-2 w-60 rounded-2xl border border-border p-3 shadow-2xl"
          >
            <div className="max-h-80 space-y-1 overflow-y-auto">
              {columns.map((column) => (
                <label key={column.id} className="flex cursor-pointer items-center gap-2 rounded px-1 py-1 text-sm hover:bg-surface">
                  <input type="checkbox" className="checkbox" checked={visibleIds.includes(column.id)} onChange={() => onToggle(column.id)} />
                  {column.label}
                </label>
              ))}
            </div>
            <button className="mt-2 w-full text-xs text-accent hover:underline" onClick={onReset}>
              Khôi phục mặc định
            </button>
          </motion.div>
        </>
      )}
      </AnimatePresence>
    </div>
  );
}
