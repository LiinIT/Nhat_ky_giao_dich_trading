import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { Ban as BanIcon } from 'lucide-react';
import { Card } from '../../../components/Card';
import { Combobox } from '../../../components/form/Combobox';
import { FormField } from '../../../components/form/FormField';
import { useBan, useUserSearch } from '../../../hooks/useSecurity';
import { i18n } from '../../../i18n';

type Target = 'user' | 'ip';
const TARGETS: { value: Target; label: string }[] = [
  { value: 'user', label: i18n.t('social.accountEmail') },
  { value: 'ip', label: i18n.t('social.ipAddress') },
];
const DURATIONS = [
  { value: '1', label: i18n.t('social.n1Hour') },
  { value: '24', label: i18n.t('social.n24Hours') },
  { value: '168', label: i18n.t('social.n7Days') },
  { value: '720', label: i18n.t('social.n30Days') },
  { value: 'forever', label: i18n.t('social.permanent') },
];
const MIN_REASON_LENGTH = 3;

export function BanForm() {
  const [target, setTarget] = useState<Target>('user');
  const [email, setEmail] = useState('');
  const [ip, setIp] = useState('');
  const [duration, setDuration] = useState('24');
  const [reason, setReason] = useState('');
  const [notice, setNotice] = useState<string | null>(null);
  const { data: users = [] } = useUserSearch('');
  const ban = useBan();

  const canSubmit = reason.trim().length >= MIN_REASON_LENGTH && (target === 'user' ? Boolean(email.trim()) : Boolean(ip.trim()));

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!canSubmit) return;
    setNotice(null);
    ban.mutate(
      { targetType: target, email, ip, reason, hours: duration === 'forever' ? null : Number(duration) },
      {
        onSuccess: () => {
          setNotice(i18n.t('social.banned', { ip: target === 'user' ? email : ip }));
          setReason('');
          setEmail('');
          setIp('');
        },
      },
    );
  };

  return (
    <Card title={i18n.t('social.newBan')}>
      <form onSubmit={handleSubmit} className="space-y-3 text-sm">
        <div className="inline-flex rounded-full bg-surface-2 p-1">
          {TARGETS.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setTarget(item.value)}
              className={`relative rounded-full px-3 py-1 text-xs transition-colors ${target === item.value ? 'text-on-accent' : 'text-muted hover:text-text'}`}
            >
              {target === item.value && (
                <motion.span layoutId="ban-target" className="absolute inset-0 rounded-full bg-accent" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />
              )}
              <span className="relative">{item.label}</span>
            </button>
          ))}
        </div>
        {target === 'user' ? (
          <FormField label={i18n.t('social.accountEmail2')}>
            <Combobox
              value={email}
              onChange={setEmail}
              allowCreate
              placeholder={i18n.t('social.chooseTypeEmail')}
              options={users.filter((user) => !user.is_admin).map((user) => ({ value: user.email, label: user.banned_until ? i18n.t('social.banned2', { email: user.email }) : user.email }))}
            />
          </FormField>
        ) : (
          <FormField label="IP">
            <input className="input" placeholder="vd 113.161.12.34" value={ip} onChange={(e) => setIp(e.target.value)} />
          </FormField>
        )}
        <FormField label={i18n.t('social.duration')}>
          <Combobox value={duration} onChange={(value) => value && setDuration(value)} options={DURATIONS} allowClear={false} />
        </FormField>
        <FormField label={i18n.t('social.reasonRequired')}>
          <textarea className="input" rows={2} placeholder={i18n.t('social.eGDataSpam')} value={reason} onChange={(e) => setReason(e.target.value)} />
        </FormField>
        {ban.error && <p className="text-xs text-loss">{ban.error.message}</p>}
        {notice && <p className="text-xs text-profit">{notice}</p>}
        <button className="btn-danger w-full" disabled={!canSubmit || ban.isPending}>
          <BanIcon className="h-4 w-4" /> Ban
        </button>
        <p className="text-[11px] text-muted">{i18n.t('social.banningAccountAlsoBlocks')}</p>
      </form>
    </Card>
  );
}
