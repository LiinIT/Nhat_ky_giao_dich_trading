import { useEffect, useRef } from 'react';
import { DEFAULT_THEME, THEMES, useTheme, type ThemeName } from './theme';
import { useProfile, useUpdateProfile } from './useProfile';
import { log } from '../lib/logger';

export function useThemeProfileSync() {
  const { theme, setTheme } = useTheme();
  const { data: profile, isSuccess } = useProfile();
  const { mutate: saveProfile } = useUpdateProfile();
  const isInitializedRef = useRef(false);
  const savedThemeRef = useRef<ThemeName | undefined>(undefined);
  const pendingThemeRef = useRef<ThemeName | null>(null);
  const settings = profile?.settings;

  useEffect(() => {
    if (!isSuccess || isInitializedRef.current) return;
    isInitializedRef.current = true;
    const remoteTheme = settings?.theme;
    const nextTheme = remoteTheme && THEMES.includes(remoteTheme) ? remoteTheme : DEFAULT_THEME;
    savedThemeRef.current = remoteTheme;
    if (nextTheme !== theme) {
      log.i(`[themeSync] apply ${remoteTheme ? 'profile' : 'default'} theme ${nextTheme}`);
      pendingThemeRef.current = nextTheme;
      setTheme(nextTheme);
    }
  }, [isSuccess, settings, theme, setTheme]);

  useEffect(() => {
    if (!isInitializedRef.current) return;
    if (pendingThemeRef.current) {
      if (pendingThemeRef.current !== theme) return;
      pendingThemeRef.current = null;
    }
    if (savedThemeRef.current === theme) return;
    savedThemeRef.current = theme;
    log.d(`[themeSync] save theme ${theme} to profile`);
    saveProfile({ settings: { ...settings, theme } });
  }, [theme, settings, saveProfile]);
}
