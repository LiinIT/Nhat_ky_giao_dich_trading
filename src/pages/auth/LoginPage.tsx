import { useState, type FormEvent } from 'react';
import { signInWithPassword, signUp } from '../../services/authService';
import { log } from '../../lib/logger';

type Mode = 'signin' | 'signup';
const MIN_PASSWORD_LENGTH = 8;
const SUBMIT_LABELS: Record<Mode, string> = { signin: 'Đăng nhập', signup: 'Đăng ký' };

export function LoginPage() {
  const [mode, setMode] = useState<Mode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ tone: 'error' | 'info'; text: string } | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);
    setMessage(null);
    try {
      if (mode === 'signin') {
        await signInWithPassword(email, password);
      } else {
        await signUp(email, password, displayName);
        setMessage({ tone: 'info', text: 'Đăng ký thành công. Kiểm tra email để xác nhận tài khoản.' });
      }
    } catch (error) {
      log.w('[LoginPage] auth failed', error);
      setMessage({ tone: 'error', text: error instanceof Error ? error.message : 'Đăng nhập thất bại' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-full items-center justify-center p-4">
      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4 rounded-xl border border-border bg-surface p-6">
        <div>
          <h1 className="text-xl font-semibold">📈 Nhật ký giao dịch</h1>
          <p className="mt-1 text-sm text-muted">{mode === 'signin' ? 'Đăng nhập để tiếp tục' : 'Tạo tài khoản mới'}</p>
        </div>

        {mode === 'signup' && (
          <div>
            <label className="label" htmlFor="displayName">Tên hiển thị</label>
            <input id="displayName" className="input" value={displayName} onChange={(e) => setDisplayName(e.target.value)} required />
          </div>
        )}
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div>
          <label className="label" htmlFor="password">Mật khẩu</label>
          <input
            id="password"
            type="password"
            className="input"
            minLength={MIN_PASSWORD_LENGTH}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        {message && (
          <p className={`text-sm ${message.tone === 'error' ? 'text-loss' : 'text-profit'}`}>{message.text}</p>
        )}

        <button type="submit" className="btn-primary w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Đang xử lý...' : SUBMIT_LABELS[mode]}
        </button>
        <button
          type="button"
          className="w-full text-center text-sm text-accent hover:underline"
          onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
        >
          {mode === 'signin' ? 'Chưa có tài khoản? Đăng ký' : 'Đã có tài khoản? Đăng nhập'}
        </button>
      </form>
    </div>
  );
}
