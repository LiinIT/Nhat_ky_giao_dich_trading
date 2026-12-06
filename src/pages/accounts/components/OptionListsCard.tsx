import { useState } from 'react';
import type { OptionLists } from '../../../types/profile';
import { useOptionLists, useProfile, useUpdateProfile } from '../../../hooks/useProfile';
import { OPTION_LIST_LABELS } from '../../../constants/options';
import { Card } from '../../../components/Card';

const LIST_KEYS = Object.keys(OPTION_LIST_LABELS) as (keyof OptionLists)[];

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
    <Card title="Danh mục tuỳ chọn">
      <p className="mb-3 text-xs text-muted">Các lựa chọn hiển thị trong form ghi lệnh.</p>
      <select className="input mb-3" value={activeKey} onChange={(e) => setActiveKey(e.target.value as keyof OptionLists)}>
        {LIST_KEYS.map((key) => <option key={key} value={key}>{OPTION_LIST_LABELS[key]}</option>)}
      </select>
      <div className="mb-3 flex flex-wrap gap-2">
        {options[activeKey].map((item) => (
          <span key={item} className="flex items-center gap-1 rounded-full border border-border px-3 py-1 text-xs">
            {item}
            <button
              className="text-muted hover:text-loss"
              onClick={() => save(options[activeKey].filter((value) => value !== item))}
              aria-label={`Xoá ${item}`}
            >
              ×
            </button>
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          className="input"
          placeholder="Thêm lựa chọn..."
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
        />
        <button className="btn-ghost" onClick={handleAdd} disabled={updateProfile.isPending}>Thêm</button>
      </div>
    </Card>
  );
}
