import { useState } from 'react';
import type { Ban } from '../../../types/security';
import { Modal } from '../../../components/Modal';
import { FormField } from '../../../components/form/FormField';
import { useUnban } from '../../../hooks/useSecurity';

const MIN_REASON_LENGTH = 3;

export function UnbanModal({ ban, onClose }: { ban: Ban; onClose: () => void }) {
  const [reason, setReason] = useState('');
  const unban = useUnban();
  const target = ban.target_type === 'ip' ? `IP ${ban.ip}` : ban.user_email ?? 'tài khoản';

  return (
    <Modal
      title={`Gỡ ban ${target}`}
      onClose={onClose}
      footer={
        <>
          {unban.error && <p className="mr-auto self-center text-sm text-loss">{unban.error.message}</p>}
          <button className="btn-ghost" onClick={onClose}>Huỷ</button>
          <button
            className="btn-primary"
            disabled={reason.trim().length < MIN_REASON_LENGTH || unban.isPending}
            onClick={() => unban.mutate({ banId: ban.id, reason }, { onSuccess: onClose })}
          >
            Gỡ ban
          </button>
        </>
      }
    >
      <p className="mb-3 text-sm text-muted">Lý do ban: <span className="text-text">{ban.reason}</span></p>
      <FormField label="Lý do gỡ ban (bắt buộc, được lưu vào lịch sử)">
        <textarea className="input" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="vd Đã xác minh là chặn nhầm" />
      </FormField>
    </Modal>
  );
}
