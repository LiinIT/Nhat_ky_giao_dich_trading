import type { SignInLog } from '../../../types/security';
import { describeUserAgent } from '../../../utils/userAgent';
import { formatDateTime } from '../../../utils/format';

export function SignInHistoryList({ logs }: { logs: SignInLog[] }) {
  return (
    <ul className="max-h-[420px] divide-y divide-border/50 overflow-y-auto text-sm">
      {logs.map((entry) => (
        <li key={entry.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2">
          <span className="min-w-0 flex-1 truncate font-medium">{entry.email ?? entry.user_id}</span>
          <span className="font-mono text-xs text-muted">{entry.ip ?? '—'}</span>
          <span className="text-xs text-muted">{describeUserAgent(entry.user_agent)}</span>
          <span className="text-[11px] tabular-nums text-muted">{formatDateTime(entry.created_at)}</span>
        </li>
      ))}
    </ul>
  );
}
