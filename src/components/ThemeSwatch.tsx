import type { ThemeName } from '../hooks/theme';

const SWATCH_TONES = ['bg-accent', 'bg-profit', 'bg-loss', 'bg-warn'];

export function ThemeSwatch({ theme }: { theme: ThemeName }) {
  return (
    <span data-theme={theme} className="inline-flex shrink-0 items-center gap-0.5 rounded-lg bg-bg px-1.5 py-1 ring-1 ring-border">
      {SWATCH_TONES.map((tone) => (
        <span key={tone} className={`h-2.5 w-2.5 rounded-full ${tone}`} />
      ))}
    </span>
  );
}
