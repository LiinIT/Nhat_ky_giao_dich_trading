import { useState } from 'react';
import type { Ban } from '../../../types/security';
import { Modal } from '../../../components/Modal';
import { FormField } from '../../../components/form/FormField';
import { useUnban } from '../../../hooks/useSecurity';
import { i18n } from '../../../i18n';

const MIN_REASON_LENGTH = 3;

export function UnbanModal({ ban, onClose }: { ban: Ban; onClose: () => void }) {
  const [reason, setReason] = useState('');
  const unban = useUnban();
  const target = ban.target_type === 'ip' ? `IP ${ban.ip}` : ban.user_email ?? i18n.t('social.account2');

  return (
    <Modal
      title={i18n.t('social.unban2', { target })}
      onClose={onClose}
      footer={
        <>
          {unban.error && <p className="mr-auto self-center text-sm text-loss">{unban.error.message}</p>}
          <button className="btn-ghost" onClick={onClose}>{i18n.t('social.cancel')}</button>
          <button
            className="btn-primary"
            disabled={reason.trim().length < MIN_REASON_LENGTH || unban.isPending}
            onClick={() => unban.mutate({ banId: ban.id, reason }, { onSuccess: onClose })}
          >
            {i18n.t('social.unban')}
          </button>
        </>
      }
    >
      <p className="mb-3 text-sm text-muted">{i18n.t('social.banReason')} <span className="text-text">{ban.reason}</span></p>
      <FormField label={i18n.t('social.unbanReasonRequiredSaved')}>
        <textarea className="input" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder={i18n.t('social.eGVerifiedAs')} />
      </FormField>
    </Modal>
  );
}
