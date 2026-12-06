import { useState } from 'react';
import { BookOpen, Lock, UserMinus, UserX } from 'lucide-react';
import type { FriendshipRow } from '../../../types/friends';
import { Card } from '../../../components/Card';
import { EmptyState } from '../../../components/StateViews';
import { useBlockPerson, useRemoveFriend } from '../../../hooks/useFriends';
import { personLabel } from '../../../utils/sharedTrades';
import { PersonAvatar } from './PersonAvatar';
import { i18n } from '../../../i18n';

interface FriendListProps {
  friendships: FriendshipRow[];
  onOpenJournal: (friend: FriendshipRow) => void;
}

export function FriendList({ friendships, onOpenJournal }: FriendListProps) {
  const remove = useRemoveFriend();
  const block = useBlockPerson();
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const friends = friendships.filter((item) => item.status === 'accepted');

  return (
    <Card title={i18n.t('social.friends2', { count: friends.length })}>
      {friends.length === 0 ? (
        <EmptyState message={i18n.t('social.noFriendsYetSearch')} />
      ) : (
        <ul className="grid gap-2 md:grid-cols-2">
          {friends.map((friend) => (
            <li key={friend.friendship_id} className="rounded-2xl bg-surface-2/50 p-3">
              <div className="flex items-center gap-3">
                <PersonAvatar person={friend} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{personLabel(friend)}</p>
                  {friend.username && <p className="text-xs text-muted">@{friend.username}</p>}
                </div>
                {friend.share_with_friends ? (
                  <button className="btn-primary px-3 py-1 text-xs" onClick={() => onOpenJournal(friend)}>
                    <BookOpen className="h-3.5 w-3.5" /> {i18n.t('social.journal')}
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] text-muted"><Lock className="h-3 w-3" /> {i18n.t('social.notSharing')}</span>
                )}
              </div>
              <div className="mt-2 flex justify-end gap-3 text-[11px]">
                {confirmingId === friend.friendship_id ? (
                  <>
                    <span className="text-muted">{i18n.t('social.unfriend')}</span>
                    <button className="text-loss hover:underline" onClick={() => remove.mutate(friend.other_id)}>{i18n.t('social.yes')}</button>
                    <button className="text-muted hover:underline" onClick={() => setConfirmingId(null)}>{i18n.t('social.no')}</button>
                  </>
                ) : (
                  <>
                    <button className="inline-flex items-center gap-1 text-muted hover:text-text" onClick={() => setConfirmingId(friend.friendship_id)}>
                      <UserMinus className="h-3 w-3" /> {i18n.t('social.unfriend2')}
                    </button>
                    <button className="inline-flex items-center gap-1 text-muted hover:text-loss" onClick={() => block.mutate(friend.other_id)}>
                      <UserX className="h-3 w-3" /> {i18n.t('social.block')}
                    </button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
