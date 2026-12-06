interface TrafficLightsProps {
  onClose: () => void;
  onMinimize: () => void;
  onToggleMaximize: () => void;
}

const LIGHTS = [
  { key: 'close', color: 'bg-[#ff5f57]', glyph: '×', label: 'Đóng' },
  { key: 'minimize', color: 'bg-[#febc2e]', glyph: '−', label: 'Thu nhỏ' },
  { key: 'maximize', color: 'bg-[#28c840]', glyph: '⤢', label: 'Phóng to' },
] as const;

export function TrafficLights({ onClose, onMinimize, onToggleMaximize }: TrafficLightsProps) {
  const handlers = { close: onClose, minimize: onMinimize, maximize: onToggleMaximize };

  return (
    <div className="group relative z-10 flex items-center gap-2">
      {LIGHTS.map((light) => (
        <button
          key={light.key}
          type="button"
          aria-label={light.label}
          onClick={handlers[light.key]}
          className={`flex h-3 w-3 items-center justify-center rounded-full ${light.color} text-[9px] font-bold leading-none text-black/60 transition-transform hover:scale-110`}
        >
          <span className="opacity-0 transition-opacity group-hover:opacity-100">{light.glyph}</span>
        </button>
      ))}
    </div>
  );
}
