import type { LucideIcon } from 'lucide-react';

interface ToolbarButtonProps {
  Icon: LucideIcon;
  label: string;
  isActive?: boolean;
  onClick: () => void;
}

export function ToolbarButton({ Icon, label, isActive = false, onClick }: ToolbarButtonProps) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={isActive}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={`rounded-lg p-1.5 transition-colors ${isActive ? 'bg-accent/20 text-accent' : 'text-muted hover:bg-surface-3 hover:text-text'}`}
    >
      <Icon className="h-4 w-4" />
    </button>
  );
}
