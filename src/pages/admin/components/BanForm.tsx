import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { Ban as BanIcon } from 'lucide-react';
import { Card } from '../../../components/Card';
import { Combobox } from '../../../components/form/Combobox';
import { FormField } from '../../../components/form/FormField';
import { useBan, useUserSearch } from '../../../hooks/useSecurity';

type Target = 'user' | 'ip';
const TARGETS: { value: Target; label: string }[] = [
  { value: 'user', label: 'Tài khoản (email)' },
  { value: 'ip', label: 'Địa chỉ IP' },
];
const DURATIONS = [
  { value: '1', label: '1 giờ' },
  { value: '24', label: '24 giờ' },
  { value: '168', label: '7 ngày' },
  { value: '720', label: '30 ngày' },
  { value: 'forever', label: 'Vĩnh viễn' },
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
          setNotice(`Đã ban ${target === 'user' ? email : ip}.`);
          setReason('');
          setEmail('');
          setIp('');
        },
      },
    );
  };

  return (
    <Card title="Ban mới">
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
          <FormField label="Email tài khoản">
            <Combobox
              value={email}
              onChange={setEmail}
              allowCreate
              placeholder="Chọn hoặc gõ email"
              options={users.filter((user) => !user.is_admin).map((user) => ({ value: user.email, label: user.banned_until ? `${user.email} (đang bị ban)` : user.email }))}
            />
          </FormField>
        ) : (
          <FormField label="IP">
            <input className="input" placeholder="vd 113.161.12.34" value={ip} onChange={(e) => setIp(e.target.value)} />
          </FormField>
        )}
        <FormField label="Thời hạn">
          <Combobox value={duration} onChange={(value) => value && setDuration(value)} options={DURATIONS} allowClear={false} />
        </FormField>
        <FormField label="Lý do (bắt buộc)">
          <textarea className="input" rows={2} placeholder="vd Spam dữ liệu, dò mật khẩu..." value={reason} onChange={(e) => setReason(e.target.value)} />
        </FormField>
        {ban.error && <p className="text-xs text-loss">{ban.error.message}</p>}
        {notice && <p className="text-xs text-profit">{notice}</p>}
        <button className="btn-danger w-full" disabled={!canSubmit || ban.isPending}>
          <BanIcon className="h-4 w-4" /> Ban
        </button>
        <p className="text-[11px] text-muted">Ban tài khoản sẽ khoá cả đăng nhập. Không thể ban admin. Ban IP nên có thời hạn để tránh chặn nhầm người dùng chung mạng.</p>
      </form>
    </Card>
  );
}
