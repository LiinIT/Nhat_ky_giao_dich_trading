import { useMemo, useState } from 'react';
import type { SecurityEvent } from '../../../types/security';
import { Card } from '../../../components/Card';
import { Combobox } from '../../../components/form/Combobox';
import { EmptyState, ErrorState, LoadingState } from '../../../components/StateViews';
import { useSecurityEvents } from '../../../hooks/useSecurity';
import { formatDateTime } from '../../../utils/format';
import { i18n } from '../../../i18n';

const KIND_LABELS: Record<SecurityEvent['kind'], { label: string; className: string }> = {
  rate_limit: { label: i18n.t('social.writeLimitExceeded'), className: 'bg-warn/15 text-warn' },
  failed_login: { label: i18n.t('social.failedSign'), className: 'bg-tertiary/15 text-tertiary' },
  auto_ban: { label: i18n.t('social.autoBan'), className: 'bg-loss/15 text-loss' },
  blocked_request: { label: i18n.t('social.blocked'), className: 'bg-surface-3 text-muted' },
};
const KIND_OPTIONS = Object.entries(KIND_LABELS).map(([value, { label }]) => ({ value, label }));

function describe(event: SecurityEvent): string {
  return Object.entries(event.detail)
    .map(([key, value]) => `${key}: ${String(value)}`)
    .join(' · ');
}

export function SecurityEventsCard() {
  const { data: events = [], isLoading, error, refetch } = useSecurityEvents();
  const [kind, setKind] = useState('');
  const rows = useMemo(() => (kind ? events.filter((event) => event.kind === kind) : events), [events, kind]);

  return (
    <Card
      title={i18n.t('social.securityEventLog')}
      actions={
        <div className="w-44">
          <Combobox value={kind} onChange={setKind} options={KIND_OPTIONS} placeholder={i18n.t('social.allTypes')} />
        </div>
      }
    >
      {isLoading && <LoadingState />}
      {error && <ErrorState error={error} onRetry={refetch} />}
      {!isLoading && !error && rows.length === 0 && <EmptyState message={i18n.t('social.noEventsYet')} />}
      <ul className="max-h-[420px] divide-y divide-border/50 overflow-y-auto text-sm">
        {rows.map((event) => (
          <li key={event.id} className="flex flex-wrap items-center gap-2 py-2">
            <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${KIND_LABELS[event.kind].className}`}>{KIND_LABELS[event.kind].label}</span>
            <span className="font-mono text-xs">{event.ip ?? '—'}</span>
            <span className="min-w-0 flex-1 truncate text-xs text-muted">{describe(event)}</span>
            <span className="text-[11px] text-muted">{formatDateTime(event.created_at)}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
