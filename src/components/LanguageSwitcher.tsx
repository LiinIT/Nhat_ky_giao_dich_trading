import { useTranslation } from 'react-i18next';
import { useLanguage } from '../hooks/language';
import { useChooseLanguage } from '../hooks/useLanguageProfileSync';
import { LANGUAGES, type Language } from '../i18n/languages';
import { HeaderSelect, type HeaderSelectOption } from './HeaderSelect';

const FLAGS: Record<Language, string> = { vi: '🇻🇳', en: '🇬🇧' };

export function LanguageSwitcher() {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const chooseLanguage = useChooseLanguage();
  const options: HeaderSelectOption<Language>[] = LANGUAGES.map((value) => ({
    value,
    label: t(`language.${value}`),
    icon: <span className="text-base leading-none">{FLAGS[value]}</span>,
  }));

  return (
    <HeaderSelect
      options={options}
      value={language}
      onChange={chooseLanguage}
      triggerLabel={t('language.label', { name: t(`language.${language}`) })}
      listLabel={t('language.choose')}
    />
  );
}
