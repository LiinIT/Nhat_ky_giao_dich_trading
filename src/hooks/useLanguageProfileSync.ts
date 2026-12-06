import { useEffect } from 'react';
import { isLanguage, type Language } from '../i18n/languages';
import { log } from '../lib/logger';
import { useLanguage } from './language';
import { useProfile, useUpdateProfile } from './useProfile';

// Module-level so the App remount triggered by a language change does not re-apply the (stale) profile value.
let hasAppliedProfileLanguage = false;

export function useLanguageProfileSync() {
  const { language, setLanguage } = useLanguage();
  const { data: profile, isSuccess } = useProfile();
  const remoteLanguage = profile?.settings.language;

  useEffect(() => {
    if (!isSuccess || hasAppliedProfileLanguage) return;
    hasAppliedProfileLanguage = true;
    if (isLanguage(remoteLanguage) && remoteLanguage !== language) {
      log.i(`[languageSync] apply profile language ${remoteLanguage}`);
      setLanguage(remoteLanguage);
    }
  }, [isSuccess, remoteLanguage, language, setLanguage]);
}

export function useChooseLanguage() {
  const { language, setLanguage } = useLanguage();
  const { data: profile } = useProfile();
  const { mutate: saveProfile } = useUpdateProfile();

  return (next: Language) => {
    if (next === language) return;
    setLanguage(next);
    log.d(`[languageSync] save language ${next} to profile`);
    saveProfile({ settings: { ...profile?.settings, language: next } });
  };
}
