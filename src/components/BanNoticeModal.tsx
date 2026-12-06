import { useTranslation } from 'react-i18next';
import { Mail, MessageCircle, ShieldBan } from 'lucide-react';
import { Modal } from './Modal';
import { SUPPORT_EMAIL, SUPPORT_ZALO, SUPPORT_ZALO_URL, supportMailUrl } from '../constants/support';
import { formatDateTime } from '../utils/format';
import type { AccessStatus } from '../types/security';

interface BanNoticeModalProps {
  status: AccessStatus;
  onClose: () => void;
}

export function BanNoticeModal({ status, onClose }: BanNoticeModalProps) {
  const { t } = useTranslation();
  const expires = status.expires_at ? formatDateTime(status.expires_at) : t('ban.forever');
  const subject = t('ban.mailSubject');
  const body = t('ban.mailBody', { reason: status.reason ?? '—', expires });

  return (
    <Modal title={t('ban.title')} onClose={onClose}>
      <div className="space-y-4 text-center text-sm">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-loss/15 text-loss">
          <ShieldBan className="h-8 w-8" />
        </span>
        <div>
          <p className="text-base font-semibold">{status.target_type === 'ip' ? t('ban.ipBanned') : t('ban.accountBanned')}</p>
          <p className="mt-1 text-muted">{t('ban.noAccess')}</p>
        </div>
        <dl className="space-y-1 rounded-2xl bg-surface-2/60 p-3 text-left">
          <div className="flex justify-between gap-3">
            <dt className="text-muted">{t('ban.reason')}</dt>
            <dd className="text-right font-medium">{status.reason ?? '—'}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted">{t('ban.expires')}</dt>
            <dd className="text-right font-medium">{expires}</dd>
          </div>
        </dl>
        <div>
          <p className="mb-2 text-xs text-muted">{t('ban.contact')}</p>
          <div className="grid gap-2 sm:grid-cols-2">
            <a href={supportMailUrl(subject, body)} target="_blank" rel="noreferrer" className="btn-ghost">
              <Mail className="h-4 w-4" /> {SUPPORT_EMAIL}
            </a>
            <a href={SUPPORT_ZALO_URL} target="_blank" rel="noreferrer" className="btn-ghost">
              <MessageCircle className="h-4 w-4" /> Zalo {SUPPORT_ZALO}
            </a>
          </div>
        </div>
      </div>
    </Modal>
  );
}
