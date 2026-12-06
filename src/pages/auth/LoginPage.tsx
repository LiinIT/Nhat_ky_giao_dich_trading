import { useCallback, useState, type FormEvent } from 'react';
import { AppLogo } from '../../components/AppLogo';
import { motion } from 'framer-motion';
import { TurnstileWidget } from '../../components/TurnstileWidget';
import { ThemeSwitcher } from '../../components/ThemeSwitcher';
import { LoginBackground } from './components/LoginBackground';
import { isEmailNotConfirmedError, signInWithPassword, signUp } from '../../services/authService';
import { AnimatePresence } from 'framer-motion';
import { CheckEmailModal } from './components/CheckEmailModal';
import { reportFailedLogin } from '../../services/securityService';
import { useAccessStatus } from '../../hooks/useSecurity';
import { BanNoticeModal } from '../../components/BanNoticeModal';
import { log } from '../../lib/logger';
import { i18n } from '../../i18n';

type Mode = 'signin' | 'signup';
const MIN_PASSWORD_LENGTH = 8;
const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined;
const IS_SIGNUP_ALLOWED = import.meta.env.VITE_ALLOW_SIGNUP !== 'false';
const SUBMIT_LABELS: Record<Mode, string> = { signin: i18n.t('social.sign'), signup: i18n.t('social.signUp') };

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
  const { data: access, refetch: refetchAccess } = useAccessStatus();
  const [isBanNoticeDismissed, setIsBanNoticeDismissed] = useState(false);
  const [checkEmail, setCheckEmail] = useState<{ email: string; reason: 'signup' | 'unconfirmed' } | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (TURNSTILE_SITE_KEY && !captchaToken) {
      setMessage({ tone: 'error', text: i18n.t('social.pleaseCompleteCaptcha') });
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
        setCheckEmail({ email, reason: 'signup' });
        setPassword('');
      }
    } catch (error) {
      log.w('[LoginPage] auth failed', error);
      if (mode === 'signin' && !isEmailNotConfirmedError(error)) {
        reportFailedLogin(email).then(() => refetchAccess());
      }
      if (isEmailNotConfirmedError(error)) {
        setCheckEmail({ email, reason: 'unconfirmed' });
        setMessage({ tone: 'error', text: i18n.t('social.accountHasNotConfirmed') });
        return;
      }
      setMessage({ tone: 'error', text: error instanceof Error ? error.message : i18n.t('social.signFailed') });
    } finally {
      setIsSubmitting(false);
      setCaptchaToken(null);
      setCaptchaKey((key) => key + 1);
    }
  };

  return (
    <div className="relative flex min-h-full items-center justify-center overflow-hidden p-4">
      <LoginBackground />
      <div className="absolute right-4 top-4 z-10">
        <ThemeSwitcher />
      </div>
      <motion.form
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 28 }}
        onSubmit={handleSubmit}
        className="glass relative z-10 w-full max-w-sm space-y-4 rounded-[28px] p-7 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.6)] ring-1 ring-white/[0.08]">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-semibold"><AppLogo size={32} /> {i18n.t('social.tradingJournal')}</h1>
          <p className="mt-1 text-sm text-muted">{mode === 'signin' ? i18n.t('social.signContinue') : i18n.t('social.createNewAccount')}</p>
        </div>

        {mode === 'signup' && (
          <div>
            <label className="label" htmlFor="displayName">{i18n.t('social.displayName')}</label>
            <input id="displayName" className="input" value={displayName} onChange={(e) => setDisplayName(e.target.value)} required />
          </div>
        )}
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div>
          <label className="label" htmlFor="password">{i18n.t('social.password')}</label>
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
          {isSubmitting ? i18n.t('social.processing') : SUBMIT_LABELS[mode]}
        </button>
        {IS_SIGNUP_ALLOWED && <button
          type="button"
          className="w-full text-center text-sm text-accent hover:underline"
          onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
        >
          {mode === 'signin' ? i18n.t('social.noAccountYetSign') : i18n.t('social.alreadyHaveAccountSign')}
        </button>}
      </motion.form>
      <AnimatePresence>
        {access?.banned && !isBanNoticeDismissed && <BanNoticeModal status={access} onClose={() => setIsBanNoticeDismissed(true)} />}
      </AnimatePresence>
      <AnimatePresence>
        {checkEmail && (
          <CheckEmailModal
            email={checkEmail.email}
            reason={checkEmail.reason}
            onDone={() => {
              setCheckEmail(null);
              setMode('signin');
              setMessage(null);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
