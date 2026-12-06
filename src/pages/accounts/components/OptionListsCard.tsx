import { useState } from 'react';
import { X } from 'lucide-react';
import type { OptionLists } from '../../../types/profile';
import { useOptionLists, useProfile, useUpdateProfile } from '../../../hooks/useProfile';
import { OPTION_LIST_KEYS } from '../../../constants/options';
import { optionListLabel } from '../../../i18n/labels';
import { Card } from '../../../components/Card';
import { Combobox } from '../../../components/form/Combobox';
import { i18n } from '../../../i18n';

const LIST_KEYS = OPTION_LIST_KEYS;

export function OptionListsCard() {
  const options = useOptionLists();
  const { data: profile } = useProfile();
  const updateProfile = useUpdateProfile();
  const [activeKey, setActiveKey] = useState<keyof OptionLists>('assets');
  const [draft, setDraft] = useState('');

  const save = (nextList: string[]) => {
    const settings = profile?.settings ?? {};
    updateProfile.mutate({ settings: { ...settings, options: { ...settings.options, [activeKey]: nextList } } });
  };

  const handleAdd = () => {
    const value = draft.trim();
    if (!value || options[activeKey].includes(value)) return;
    save([...options[activeKey], value]);
    setDraft('');
  };

  return (
    <Card title={i18n.t('accounts.optionLists')}>
      <p className="mb-3 text-xs text-muted">{i18n.t('accounts.choicesShownTradeForm')}</p>
      <div className="mb-3">
        <Combobox
          value={activeKey}
          onChange={(next) => next && setActiveKey(next as keyof OptionLists)}
          options={LIST_KEYS.map((key) => ({ value: key, label: optionListLabel(key) }))}
          allowClear={false}
        />
      </div>
      <div className="mb-3 flex flex-wrap gap-2">
        {options[activeKey].map((item) => (
          <span key={item} className="flex items-center gap-1 rounded-full border border-border px-3 py-1 text-xs">
            {item}
            <button
              className="text-muted hover:text-loss"
              onClick={() => save(options[activeKey].filter((value) => value !== item))}
              aria-label={i18n.t('accounts.remove', { item })}
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          className="input"
          placeholder={i18n.t('accounts.addOption')}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
        />
        <button className="btn-ghost" onClick={handleAdd} disabled={updateProfile.isPending}>{i18n.t('accounts.add')}</button>
      </div>
    </Card>
  );
}
