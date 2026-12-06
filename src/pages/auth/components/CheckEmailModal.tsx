import { useEffect, useState } from 'react';
import { CheckCircle2, ExternalLink, MailCheck, RefreshCw } from 'lucide-react';
import { Modal } from '../../../components/Modal';
import { resendSignupEmail } from '../../../services/authService';
import { log } from '../../../lib/logger';
import { mailboxFor } from './mailboxLink';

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
      setStatus({ tone: 'ok', text: 'Đã gửi lại email xác nhận.' });
      setCooldown(RESEND_COOLDOWN_SECONDS);
    } catch (error) {
      log.w('[CheckEmailModal] resend failed', error);
      setStatus({ tone: 'error', text: error instanceof Error ? error.message : 'Gửi lại thất bại, thử lại sau.' });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <Modal
      title={reason === 'signup' ? 'Đăng ký thành công' : 'Tài khoản chưa được xác nhận'}
      onClose={onDone}
      footer={
        <button className="btn-primary w-full sm:w-auto" onClick={onDone}>
          <CheckCircle2 className="h-4 w-4" /> Đã xác nhận, đăng nhập
        </button>
      }
    >
      <div className="space-y-4 text-center text-sm">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-accent/15 text-accent">
          <MailCheck className="h-8 w-8" />
        </span>
        <div>
          <p className="text-base font-semibold">Kiểm tra email để kích hoạt tài khoản</p>
          <p className="mt-1 text-muted">
            Chúng tôi đã gửi link xác nhận tới <b className="text-text">{email}</b>. Mở email và bấm vào link để kích hoạt, sau đó quay lại đăng nhập.
          </p>
        </div>
        <a href={mailbox.url} target="_blank" rel="noreferrer" className="btn-ghost w-full">
          <ExternalLink className="h-4 w-4" /> Mở {mailbox.name}
        </a>
        <ul className="space-y-1 rounded-2xl bg-surface-2/60 p-3 text-left text-xs text-muted">
          <li>• Không thấy email? Kiểm tra thư mục <b>Spam / Quảng cáo / Cập nhật</b>.</li>
          <li>• Email có thể đến chậm vài phút.</li>
          <li>• Link xác nhận chỉ dùng được một lần.</li>
        </ul>
        <button type="button" onClick={handleResend} disabled={cooldown > 0 || isSending} className="inline-flex items-center gap-1.5 text-xs text-accent hover:underline disabled:cursor-not-allowed disabled:text-muted disabled:no-underline">
          <RefreshCw className={`h-3.5 w-3.5 ${isSending ? 'animate-spin' : ''}`} />
          {cooldown > 0 ? `Gửi lại email sau ${cooldown}s` : 'Gửi lại email xác nhận'}
        </button>
        {status && <p className={`text-xs ${status.tone === 'ok' ? 'text-profit' : 'text-loss'}`}>{status.text}</p>}
      </div>
    </Modal>
  );
}
