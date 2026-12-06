import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { log } from '../lib/logger';
import { DEFAULT_LANGUAGE, LANGUAGE_STORAGE_KEY, isLanguage, type Language } from '../i18n/languages';

export function useLanguage() {
  const { i18n } = useTranslation();
  const language: Language = isLanguage(i18n.language) ? i18n.language : DEFAULT_LANGUAGE;

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = (next: Language) => {
    if (next === language) return;
    log.i(`[language] set ${next}`);
    void i18n.changeLanguage(next);
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
    } catch {
      // storage unavailable — language lasts for this page load only
    }
  };

  return { language, setLanguage };
}
