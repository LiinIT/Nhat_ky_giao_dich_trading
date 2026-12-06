import { APP_ICON_BACKGROUND_ACCENT_RATIO, APP_ICON_NODES } from '../utils/appIcon';

const BACKGROUND = `color-mix(in srgb, var(--color-accent) ${APP_ICON_BACKGROUND_ACCENT_RATIO * 100}%, var(--color-surface))`;

export function AppLogo({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden className="shrink-0">
      <rect width="64" height="64" rx="16" style={{ fill: BACKGROUND }} />
      <g
        transform="translate(14 14) scale(1.5)"
        fill="none"
        stroke="var(--color-accent)"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {APP_ICON_NODES.map(([tag, attrs], index) =>
          tag === 'path' ? <path key={index} {...attrs} /> : <rect key={index} {...attrs} />,
        )}
      </g>
    </svg>
  );
}
