import { useEffect, useState, type FormEvent } from 'react';
import { AtSign, Eye, Users } from 'lucide-react';
import { useProfile, useUpdateProfile } from '../../../hooks/useProfile';
import { Card } from '../../../components/Card';
import { USERNAME_PATTERN } from '../../../utils/sharedTrades';
import { i18n } from '../../../i18n';

const DUPLICATE_CODE = '23505';

export function PrivacyCard() {
  const { data: profile } = useProfile();
  const updateProfile = useUpdateProfile();
  const [username, setUsername] = useState('');
  const [message, setMessage] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);

  useEffect(() => setUsername(profile?.username ?? ''), [profile?.username]);

  const normalized = username.trim().toLowerCase().replace(/^@/, '');
  const isValid = normalized === '' || USERNAME_PATTERN.test(normalized);

  const handleSave = (event: FormEvent) => {
    event.preventDefault();
    if (!isValid) return;
    setMessage(null);
    updateProfile.mutate(
      { username: normalized || null },
      {
        onSuccess: () => setMessage({ tone: 'ok', text: i18n.t('accounts.savedUsername') }),
        onError: (error) =>
          setMessage({
            tone: 'error',
            text: (error as { code?: string }).code === DUPLICATE_CODE ? i18n.t('accounts.usernameAlreadyTaken') : error.message,
          }),
      },
    );
  };

  const toggle = (field: 'is_discoverable' | 'share_with_friends', value: boolean) => updateProfile.mutate({ [field]: value });

  return (
    <Card title={i18n.t('accounts.friendsPrivacy')}>
      <form onSubmit={handleSave} className="mb-3">
        <label className="label">{i18n.t('accounts.username')}</label>
        <div className="flex gap-2">
          <div className="flex flex-1 items-center gap-1 rounded-xl bg-surface-2 px-3">
            <AtSign className="h-4 w-4 text-muted" />
            <input
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="vd liin_trader"
              className="w-full bg-transparent py-2.5 text-sm outline-none placeholder:text-muted"
            />
          </div>
          <button className="btn-ghost" disabled={!isValid || updateProfile.isPending}>{i18n.t('accounts.save')}</button>
        </div>
        <p className={`mt-1 text-[11px] ${isValid ? 'text-muted' : 'text-loss'}`}>{i18n.t('accounts.n320CharactersLowercase')}</p>
        {message && <p className={`mt-1 text-xs ${message.tone === 'ok' ? 'text-profit' : 'text-loss'}`}>{message.text}</p>}
      </form>
      <div className="space-y-2 text-sm">
        <label className="flex items-start gap-2">
          <input type="checkbox" className="checkbox mt-0.5" checked={profile?.is_discoverable ?? true} onChange={(e) => toggle('is_discoverable', e.target.checked)} />
          <span>
            <span className="inline-flex items-center gap-1 font-medium"><Eye className="h-3.5 w-3.5" /> {i18n.t('accounts.letOthersFindMe')}</span>
            <span className="block text-[11px] text-muted">{i18n.t('accounts.usernameDisplayNameEmail')}</span>
          </span>
        </label>
        <label className="flex items-start gap-2">
          <input type="checkbox" className="checkbox mt-0.5" checked={profile?.share_with_friends ?? true} onChange={(e) => toggle('share_with_friends', e.target.checked)} />
          <span>
            <span className="inline-flex items-center gap-1 font-medium"><Users className="h-3.5 w-3.5" /> {i18n.t('accounts.shareStatsTradesFriends')}</span>
            <span className="block text-[11px] text-muted">{i18n.t('accounts.friendsCanSeeTrades')}</span>
          </span>
        </label>
      </div>
    </Card>
  );
}
