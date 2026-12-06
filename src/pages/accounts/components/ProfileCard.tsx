import { useState, type FormEvent } from 'react';
import { useProfile, useUpdateProfile } from '../../../hooks/useProfile';
import { useCurrentUser } from '../../../hooks/authContext';
import { updatePassword } from '../../../services/authService';
import { Card } from '../../../components/Card';
import { log } from '../../../lib/logger';

const MIN_PASSWORD_LENGTH = 8;

export function ProfileCard() {
  const user = useCurrentUser();
  const { data: profile } = useProfile();
  const updateProfile = useUpdateProfile();
  const [displayName, setDisplayName] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState<string | null>(null);

  const nameValue = displayName ?? profile?.display_name ?? '';

  const handleSaveName = (event: FormEvent) => {
    event.preventDefault();
    updateProfile.mutate({ display_name: nameValue.trim() }, { onSuccess: () => setMessage('Đã lưu tên hiển thị') });
  };

  const handleChangePassword = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await updatePassword(password);
      setPassword('');
      setMessage('Đã đổi mật khẩu');
    } catch (error) {
      log.e('[ProfileCard] updatePassword failed', error);
      setMessage(error instanceof Error ? error.message : 'Đổi mật khẩu thất bại');
    }
  };

  return (
    <Card title="Hồ sơ">
      <p className="mb-3 text-sm text-muted">{user.email}</p>
      <form onSubmit={handleSaveName} className="mb-3 flex gap-2">
        <input className="input" placeholder="Tên hiển thị" value={nameValue} onChange={(e) => setDisplayName(e.target.value)} />
        <button className="btn-ghost" disabled={updateProfile.isPending}>Lưu</button>
      </form>
      <form onSubmit={handleChangePassword} className="flex gap-2">
        <input
          type="password"
          className="input"
          placeholder="Mật khẩu mới"
          minLength={MIN_PASSWORD_LENGTH}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button className="btn-ghost">Đổi</button>
      </form>
      {message && <p className="mt-2 text-xs text-accent">{message}</p>}
    </Card>
  );
}
