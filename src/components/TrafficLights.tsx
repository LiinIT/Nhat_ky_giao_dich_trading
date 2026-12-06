import { useTranslation } from 'react-i18next';
import { Maximize2, Minus, X } from 'lucide-react';

interface TrafficLightsProps {
  onClose: () => void;
  onMinimize: () => void;
  onToggleMaximize: () => void;
}

const LIGHTS = [
  { key: 'close', color: 'bg-[#ff5f57]', Icon: X },
  { key: 'minimize', color: 'bg-[#febc2e]', Icon: Minus },
  { key: 'maximize', color: 'bg-[#28c840]', Icon: Maximize2 },
] as const;

export function TrafficLights({ onClose, onMinimize, onToggleMaximize }: TrafficLightsProps) {
  const { t } = useTranslation();
  const handlers = { close: onClose, minimize: onMinimize, maximize: onToggleMaximize };

  return (
    <div className="group relative z-10 flex items-center gap-2">
      {LIGHTS.map((light) => (
        <button
          key={light.key}
          type="button"
          aria-label={t(`window.${light.key}`)}
          onClick={handlers[light.key]}
          className={`flex h-3 w-3 items-center justify-center rounded-full ${light.color} text-[9px] font-bold leading-none text-black/60 transition-transform hover:scale-110`}
        >
          <light.Icon className="h-2 w-2 opacity-0 transition-opacity group-hover:opacity-100" strokeWidth={3} />
        </button>
      ))}
    </div>
  );
}
