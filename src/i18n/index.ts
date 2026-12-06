import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { DEFAULT_LANGUAGE, intlLocaleOf, readStoredLanguage } from './languages';
import { resources } from './resources';

i18n.use(initReactI18next).init({
  resources,
  lng: readStoredLanguage(),
  fallbackLng: DEFAULT_LANGUAGE,
  defaultNS: 'common',
  interpolation: { escapeValue: false },
});

export function currentIntlLocale(): string {
  return intlLocaleOf(i18n.language);
}

export { i18n };
