import { useEffect } from 'react';
import { isLanguage, type Language } from '../i18n/languages';
import { log } from '../lib/logger';
import { reloadInLanguage, useLanguage } from './language';
import { useProfile, useUpdateProfile } from './useProfile';

export function useLanguageProfileSync() {
  const language = useLanguage();
  const { data: profile, isSuccess } = useProfile();
  const remoteLanguage = profile?.settings.language;

  useEffect(() => {
    if (isSuccess && isLanguage(remoteLanguage) && remoteLanguage !== language) {
      log.i(`[languageSync] profile language ${remoteLanguage} differs from ${language}`);
      reloadInLanguage(remoteLanguage);
    }
  }, [isSuccess, remoteLanguage, language]);
}

export function useChooseLanguage() {
  const language = useLanguage();
  const { data: profile } = useProfile();
  const { mutate: saveProfile, isPending } = useUpdateProfile();

  const chooseLanguage = (next: Language) => {
    if (next === language || isPending) return;
    log.d(`[languageSync] save language ${next} to profile`);
    saveProfile({ settings: { ...profile?.settings, language: next } }, { onSettled: () => reloadInLanguage(next) });
  };

  return chooseLanguage;
}
