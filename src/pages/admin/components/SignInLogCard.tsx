import { useMemo, useState } from 'react';
import { Card } from '../../../components/Card';
import { EmptyState, ErrorState, LoadingState } from '../../../components/StateViews';
import { useActiveSessions, useSignInLogs } from '../../../hooks/useSecurity';
import { ActiveSessionList } from './ActiveSessionList';
import { SignInHistoryList } from './SignInHistoryList';
import { i18n } from '../../../i18n';

export function SignInLogCard() {
  const logs = useSignInLogs();
  const active = useActiveSessions();
  const [emailQuery, setEmailQuery] = useState('');
  const query = emailQuery.trim().toLowerCase();
  const rows = useMemo(() => (logs.data ?? []).filter((entry) => !query || (entry.email ?? '').toLowerCase().includes(query)), [logs.data, query]);
  const error = logs.error ?? active.error;

  return (
    <Card
      title={i18n.t('social.signInLog')}
      actions={
        <input
          value={emailQuery}
          onChange={(event) => setEmailQuery(event.target.value)}
          placeholder={i18n.t('social.filterByEmail')}
          className="w-44 rounded-lg border border-border bg-surface-2 px-2.5 py-1.5 text-xs outline-none focus:border-accent"
        />
      }
    >
      {(logs.isLoading || active.isLoading) && <LoadingState />}
      {error && (
        <>
          <ErrorState error={error} onRetry={() => Promise.all([logs.refetch(), active.refetch()])} />
          <p className="text-center text-xs text-muted">{i18n.t('social.signInLogMissing')}</p>
        </>
      )}
      {!error && !logs.isLoading && !active.isLoading && (
        <div className="space-y-4">
          <section>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">{i18n.t('social.signedInNow', { count: active.data?.length ?? 0 })}</h3>
            <ActiveSessionList sessions={active.data ?? []} />
          </section>
          <section>
            <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">{i18n.t('social.signInHistory')}</h3>
            {rows.length ? <SignInHistoryList logs={rows} /> : <EmptyState message={i18n.t('social.noSignInsYet')} />}
          </section>
        </div>
      )}
    </Card>
  );
}
