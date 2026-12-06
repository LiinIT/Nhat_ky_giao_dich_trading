import { useTranslation } from 'react-i18next';
import { Leaf, Moon, MoonStar, Sun, type LucideIcon } from 'lucide-react';
import { useTheme, type ThemeName } from '../hooks/theme';
import { HeaderSelect, type HeaderSelectOption } from './HeaderSelect';
import { ThemeSwatch } from './ThemeSwatch';

const THEME_ICONS: { value: ThemeName; Icon: LucideIcon }[] = [
  { value: 'light', Icon: Sun },
  { value: 'dark', Icon: Moon },
  { value: 'green', Icon: Leaf },
  { value: 'black', Icon: MoonStar },
];

export function ThemeSwitcher() {
  const { t } = useTranslation();
  const { theme, setTheme } = useTheme();
  const options: HeaderSelectOption<ThemeName>[] = THEME_ICONS.map(({ value, Icon }) => ({
    value,
    label: t(`theme.${value}`),
    icon: <Icon className="h-4 w-4 shrink-0 text-accent" />,
    preview: <ThemeSwatch theme={value} />,
  }));

  return <HeaderSelect options={options} value={theme} onChange={setTheme} triggerLabel={t('theme.label', { name: t(`theme.${theme}`) })} listLabel={t('theme.choose')} />;
}
