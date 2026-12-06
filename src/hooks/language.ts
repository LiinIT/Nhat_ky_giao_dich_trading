import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { log } from '../lib/logger';
import { DEFAULT_LANGUAGE, LANGUAGE_STORAGE_KEY, isLanguage, type Language } from '../i18n/languages';

export function storeLanguage(next: Language) {
  try {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
  } catch {
    // storage unavailable — the reload falls back to the default language
  }
}

// A full reload re-evaluates module-level labels (option lists, column definitions) in the new language.
export function reloadInLanguage(next: Language) {
  log.i(`[language] switch to ${next}, reloading`);
  storeLanguage(next);
  window.location.reload();
}

export function useLanguage(): Language {
  const { i18n } = useTranslation();
  const language: Language = isLanguage(i18n.language) ? i18n.language : DEFAULT_LANGUAGE;

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return language;
}
