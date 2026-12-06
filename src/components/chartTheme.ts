import { useMemo } from 'react';
import { useTheme } from '../hooks/theme';

export interface ChartColors {
  grid: string;
  axis: string;
  line: string;
  profit: string;
  loss: string;
  neutral: string;
  open: string;
  text: string;
  tooltipBackground: string;
  tooltipBorder: string;
}

function cssVar(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

export function useChartTheme() {
  const { theme } = useTheme();
  return useMemo(() => {
    const colors: ChartColors = {
      grid: cssVar('--color-surface-3'),
      axis: cssVar('--color-muted'),
      line: cssVar('--color-accent'),
      profit: cssVar('--color-profit'),
      loss: cssVar('--color-loss'),
      neutral: cssVar('--color-muted'),
      open: cssVar('--color-tertiary'),
      text: cssVar('--color-text'),
      tooltipBackground: cssVar('--color-surface-2'),
      tooltipBorder: cssVar('--color-border'),
    };
    const tooltip = {
      contentStyle: {
        background: colors.tooltipBackground,
        border: `1px solid ${colors.tooltipBorder}`,
        borderRadius: 14,
        fontSize: 12,
      },
      labelStyle: { color: colors.text },
      itemStyle: { color: colors.text },
    };
    return { colors, tooltip, theme };
  }, [theme]);
}
