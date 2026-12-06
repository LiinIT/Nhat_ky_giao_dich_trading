import { useEffect, useState } from 'react';
import { CheckCircle2, ExternalLink, MailCheck, RefreshCw } from 'lucide-react';
import { Modal } from '../../../components/Modal';
import { resendSignupEmail } from '../../../services/authService';
import { log } from '../../../lib/logger';
import { mailboxFor } from './mailboxLink';
import { i18n } from '../../../i18n';

const RESEND_COOLDOWN_SECONDS = 60;

interface CheckEmailModalProps {
  email: string;
  reason: 'signup' | 'unconfirmed';
  onDone: () => void;
}

export function CheckEmailModal({ email, reason, onDone }: CheckEmailModalProps) {
  const mailbox = mailboxFor(email);
  const [cooldown, setCooldown] = useState(reason === 'signup' ? RESEND_COOLDOWN_SECONDS : 0);
  const [status, setStatus] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown(cooldown - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  const handleResend = async () => {
    setIsSending(true);
    setStatus(null);
    try {
      await resendSignupEmail(email);
      setStatus({ tone: 'ok', text: i18n.t('social.confirmationEmailSentAgain') });
      setCooldown(RESEND_COOLDOWN_SECONDS);
    } catch (error) {
      log.w('[CheckEmailModal] resend failed', error);
      setStatus({ tone: 'error', text: error instanceof Error ? error.message : i18n.t('social.resendFailedTryAgain') });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <Modal
      title={reason === 'signup' ? i18n.t('social.signUpSuccessful') : i18n.t('social.accountNotConfirmedYet')}
      onClose={onDone}
      footer={
        <button className="btn-primary w-full sm:w-auto" onClick={onDone}>
          <CheckCircle2 className="h-4 w-4" /> {i18n.t('social.confirmedSign')}
        </button>
      }
    >
      <div className="space-y-4 text-center text-sm">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-accent/15 text-accent">
          <MailCheck className="h-8 w-8" />
        </span>
        <div>
          <p className="text-base font-semibold">{i18n.t('social.checkEmailActivateAccount')}</p>
          <p className="mt-1 text-muted">
            {i18n.t('social.weSentConfirmationLink')} <b className="text-text">{email}</b>{i18n.t('social.openEmailClickLink')}
          </p>
        </div>
        <a href={mailbox.url} target="_blank" rel="noreferrer" className="btn-ghost w-full">
          <ExternalLink className="h-4 w-4" /> {i18n.t('social.open', { name: mailbox.name })}
        </a>
        <ul className="space-y-1 rounded-2xl bg-surface-2/60 p-3 text-left text-xs text-muted">
          <li>{i18n.t('social.noEmailCheck')} <b>{i18n.t('social.spamPromotionsUpdates')}</b>.</li>
          <li>{i18n.t('social.emailMayTakeFew')}</li>
          <li>{i18n.t('social.confirmationLinkCanOnly')}</li>
        </ul>
        <button type="button" onClick={handleResend} disabled={cooldown > 0 || isSending} className="inline-flex items-center gap-1.5 text-xs text-accent hover:underline disabled:cursor-not-allowed disabled:text-muted disabled:no-underline">
          <RefreshCw className={`h-3.5 w-3.5 ${isSending ? 'animate-spin' : ''}`} />
          {cooldown > 0 ? i18n.t('social.resendEmailS', { cooldown }) : i18n.t('social.resendConfirmationEmail')}
        </button>
        {status && <p className={`text-xs ${status.tone === 'ok' ? 'text-profit' : 'text-loss'}`}>{status.text}</p>}
      </div>
    </Modal>
  );
}
