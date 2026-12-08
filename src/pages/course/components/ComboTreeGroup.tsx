import { useState } from 'react';
import { ChevronRight, Lock } from 'lucide-react';
import type { Combo } from '../../../types/course';
import { comboAnchorId } from '../../../utils/courseAnchors';
import { displayValue } from '../../../i18n/valueLabels';

interface ComboTreeGroupProps {
  level: Combo['level'];
  combos: Combo[];
  isLocked: (combo: Combo) => boolean;
  activeAnchorId: string | null;
  onSelect: (comboId: string) => void;
}

export function ComboTreeGroup({ level, combos, isLocked, activeAnchorId, onSelect }: ComboTreeGroupProps) {
  const [isOpen, setIsOpen] = useState(true);
  if (combos.length === 0) return null;

  return (
    <div className="mb-1">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
        className="flex w-full items-center gap-1 rounded-lg px-1 py-1 text-left text-xs font-semibold text-muted hover:text-text"
      >
        <ChevronRight className={`h-3.5 w-3.5 transition-transform ${isOpen ? 'rotate-90' : ''}`} />
        {displayValue(level)} <span className="font-normal">({combos.length})</span>
      </button>
      {isOpen && (
        <ul className="ml-2.5 border-l border-border/60 pl-1.5">
          {combos.map((combo) => {
            const isActive = comboAnchorId(combo.id) === activeAnchorId;
            return (
              <li key={combo.id}>
                <button
                  type="button"
                  aria-current={isActive ? 'location' : undefined}
                  onClick={() => onSelect(combo.id)}
                  className={`w-full rounded-lg px-2 py-1 text-left text-[13px] leading-snug transition-colors ${isActive ? 'bg-accent/15 font-medium text-accent' : 'text-text/80 hover:bg-surface-2 hover:text-text'}`}
                >
                  <span className={`inline-flex items-center gap-1 ${isLocked(combo) ? 'text-muted' : ''}`}>
                    {isLocked(combo) && <Lock className="h-3 w-3 shrink-0" />}
                    {combo.name}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
