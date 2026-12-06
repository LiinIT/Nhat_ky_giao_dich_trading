import { useCallback, useState, type FormEvent } from 'react';
import { AppLogo } from '../../components/AppLogo';
import { motion } from 'framer-motion';
import { TurnstileWidget } from '../../components/TurnstileWidget';
import { ThemeSwitcher } from '../../components/ThemeSwitcher';
import { signInWithPassword, signUp } from '../../services/authService';
import { log } from '../../lib/logger';

type Mode = 'signin' | 'signup';
const MIN_PASSWORD_LENGTH = 8;
const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined;
const IS_SIGNUP_ALLOWED = import.meta.env.VITE_ALLOW_SIGNUP !== 'false';
const SUBMIT_LABELS: Record<Mode, string> = { signin: 'Đăng nhập', signup: 'Đăng ký' };

export function LoginPage() {
  const [mode, setMode] = useState<Mode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaKey, setCaptchaKey] = useState(0);
  const handleCaptchaToken = useCallback((token: string | null) => setCaptchaToken(token), []);
  const [message, setMessage] = useState<{ tone: 'error' | 'info'; text: string } | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (TURNSTILE_SITE_KEY && !captchaToken) {
      setMessage({ tone: 'error', text: 'Vui lòng xác minh captcha' });
      return;
    }
    setIsSubmitting(true);
    setMessage(null);
    const token = captchaToken ?? undefined;
    try {
      if (mode === 'signin') {
        await signInWithPassword(email, password, token);
      } else {
        await signUp(email, password, displayName, token);
        setMessage({ tone: 'info', text: 'Đăng ký thành công. Kiểm tra email để xác nhận tài khoản.' });
      }
    } catch (error) {
      log.w('[LoginPage] auth failed', error);
      setMessage({ tone: 'error', text: error instanceof Error ? error.message : 'Đăng nhập thất bại' });
    } finally {
      setIsSubmitting(false);
      setCaptchaToken(null);
      setCaptchaKey((key) => key + 1);
    }
  };

  return (
    <div className="relative flex min-h-full items-center justify-center p-4">
      <div className="absolute right-4 top-4">
        <ThemeSwitcher />
      </div>
      <motion.form
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 28 }}
        onSubmit={handleSubmit}
        className="w-full max-w-sm space-y-4 glass rounded-[28px] p-7 ring-1 ring-white/[0.05]">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-semibold"><AppLogo size={32} /> Nhật ký giao dịch</h1>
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

        {TURNSTILE_SITE_KEY && <TurnstileWidget key={captchaKey} siteKey={TURNSTILE_SITE_KEY} onToken={handleCaptchaToken} />}

        <button type="submit" className="btn-primary w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Đang xử lý...' : SUBMIT_LABELS[mode]}
        </button>
        {IS_SIGNUP_ALLOWED && <button
          type="button"
          className="w-full text-center text-sm text-accent hover:underline"
          onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
        >
          {mode === 'signin' ? 'Chưa có tài khoản? Đăng ký' : 'Đã có tài khoản? Đăng nhập'}
        </button>}
      </motion.form>
    </div>
  );
}
