import type { ReactNode } from 'react';
import type { FriendshipRow } from '../../../types/friends';
import { Card } from '../../../components/Card';
import { EmptyState } from '../../../components/StateViews';
import { useRemoveFriend, useRespondFriendRequest } from '../../../hooks/useFriends';
import { personLabel } from '../../../utils/sharedTrades';
import { formatDateTime } from '../../../utils/format';
import { PersonAvatar } from './PersonAvatar';
import { i18n } from '../../../i18n';

export function FriendRequests({ friendships }: { friendships: FriendshipRow[] }) {
  const respond = useRespondFriendRequest();
  const remove = useRemoveFriend();
  const incoming = friendships.filter((item) => item.status === 'pending' && item.direction === 'incoming');
  const outgoing = friendships.filter((item) => item.status === 'pending' && item.direction === 'outgoing');

  const row = (item: FriendshipRow, actions: ReactNode) => (
    <li key={item.friendship_id} className="flex items-center gap-3 rounded-2xl bg-surface-2/50 px-3 py-2.5">
      <PersonAvatar person={item} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{personLabel(item)}</p>
        <p className="text-xs text-muted">{item.username ? `@${item.username} · ` : ''}{formatDateTime(item.created_at)}</p>
      </div>
      <div className="flex gap-2">{actions}</div>
    </li>
  );

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card title={i18n.t('social.incomingRequests', { count: incoming.length })}>
        {incoming.length === 0 ? (
          <EmptyState message={i18n.t('social.noRequests')} />
        ) : (
          <ul className="space-y-2">
            {incoming.map((item) =>
              row(
                item,
                <>
                  <button className="btn-primary px-3 py-1 text-xs" onClick={() => respond.mutate({ id: item.friendship_id, accept: true })}>{i18n.t('social.accept')}</button>
                  <button className="btn-ghost px-3 py-1 text-xs" onClick={() => respond.mutate({ id: item.friendship_id, accept: false })}>{i18n.t('social.decline')}</button>
                </>,
              ),
            )}
          </ul>
        )}
      </Card>
      <Card title={i18n.t('social.sent', { count: outgoing.length })}>
        {outgoing.length === 0 ? (
          <EmptyState message={i18n.t('social.noRequestsSent')} />
        ) : (
          <ul className="space-y-2">
            {outgoing.map((item) => row(item, <button className="btn-ghost px-3 py-1 text-xs" onClick={() => remove.mutate(item.other_id)}>{i18n.t('social.cancel')}</button>))}
          </ul>
        )}
      </Card>
    </div>
  );
}
