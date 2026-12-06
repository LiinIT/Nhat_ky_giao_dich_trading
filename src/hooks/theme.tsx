import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { log } from '../lib/logger';
import { APP_ICON_BACKGROUND_ACCENT_RATIO, buildAppIconSvg, mixHex } from '../utils/appIcon';

export type ThemeName = 'dark' | 'light' | 'green' | 'black';

const STORAGE_KEY = 'theme';
export const THEMES: ThemeName[] = ['dark', 'light', 'green', 'black'];
export const DEFAULT_THEME: ThemeName = 'light';

interface ThemeState {
  theme: ThemeName;
  setTheme: (theme: ThemeName) => void;
}

const ThemeContext = createContext<ThemeState>({ theme: DEFAULT_THEME, setTheme: () => undefined });

function readStoredTheme(): ThemeName {
  try {
    const stored = localStorage.getItem(STORAGE_KEY) as ThemeName | null;
    return stored && THEMES.includes(stored) ? stored : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeName>(readStoredTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    const styles = getComputedStyle(document.documentElement);
    const readVar = (name: string) => styles.getPropertyValue(name).trim();
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', readVar('--color-bg'));
    const accent = readVar('--color-accent');
    const iconSvg = buildAppIconSvg(mixHex(accent, readVar('--color-surface'), APP_ICON_BACKGROUND_ACCENT_RATIO), accent);
    document.querySelector('link[rel="icon"]')?.setAttribute('href', `data:image/svg+xml,${encodeURIComponent(iconSvg)}`);
  }, [theme]);

  const setTheme = (next: ThemeName) => {
    log.d(`[theme] set ${next}`);
    setThemeState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // storage unavailable — theme lasts for this page load only
    }
  };

  return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeState {
  return useContext(ThemeContext);
}
