import type { ActiveSession } from '../../../types/security';
import { describeUserAgent } from '../../../utils/userAgent';
import { formatDateTime } from '../../../utils/format';
import { i18n } from '../../../i18n';

export function ActiveSessionList({ sessions }: { sessions: ActiveSession[] }) {
  if (sessions.length === 0) return <p className="py-2 text-xs text-muted">{i18n.t('social.nobodyActive')}</p>;
  return (
    <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
      {sessions.map((session) => (
        <li key={session.session_id} className="rounded-xl bg-profit/10 px-3 py-2 text-xs ring-1 ring-profit/25">
          <p className="flex items-center gap-1.5 truncate font-medium text-text">
            <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-profit" />
            {session.email ?? session.user_id}
          </p>
          <p className="mt-0.5 truncate text-muted">
            <span className="font-mono">{session.ip ?? '—'}</span> · {describeUserAgent(session.user_agent)}
          </p>
          <p className="mt-0.5 text-[11px] text-muted">
            {i18n.t('social.signedInAt', { time: formatDateTime(session.signed_in_at) })} · {i18n.t('social.activeAt', { time: formatDateTime(session.last_active_at) })}
          </p>
        </li>
      ))}
    </ul>
  );
}
