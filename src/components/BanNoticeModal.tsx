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
  const subject = 'Yêu cầu gỡ chặn — Nhật ký giao dịch';
  const body = `Xin chào,\n\nTôi bị chặn truy cập.\nLý do hiển thị: ${status.reason ?? '—'}\nHết hạn: ${status.expires_at ? formatDateTime(status.expires_at) : 'Vĩnh viễn'}\n\nMong được hỗ trợ.`;

  return (
    <Modal title="Truy cập bị chặn" onClose={onClose}>
      <div className="space-y-4 text-center text-sm">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-loss/15 text-loss">
          <ShieldBan className="h-8 w-8" />
        </span>
        <div>
          <p className="text-base font-semibold">{status.target_type === 'ip' ? 'Địa chỉ IP của bạn đã bị chặn' : 'Tài khoản của bạn đã bị chặn'}</p>
          <p className="mt-1 text-muted">Bạn tạm thời không thể truy cập dữ liệu.</p>
        </div>
        <dl className="space-y-1 rounded-2xl bg-surface-2/60 p-3 text-left">
          <div className="flex justify-between gap-3">
            <dt className="text-muted">Lý do</dt>
            <dd className="text-right font-medium">{status.reason ?? '—'}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted">Hết hạn</dt>
            <dd className="text-right font-medium">{status.expires_at ? formatDateTime(status.expires_at) : 'Vĩnh viễn'}</dd>
          </div>
        </dl>
        <div>
          <p className="mb-2 text-xs text-muted">Nếu bạn cho rằng đây là nhầm lẫn, liên hệ hỗ trợ:</p>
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
