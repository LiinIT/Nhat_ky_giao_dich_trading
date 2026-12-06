import { useEffect, useState } from 'react';
import { Check, Clock, Loader2, Search, UserPlus } from 'lucide-react';
import type { PersonResult } from '../../../types/friends';
import { Card } from '../../../components/Card';
import { usePeopleSearch, useRespondFriendRequest, useSendFriendRequest, useFriendships } from '../../../hooks/useFriends';
import { personLabel } from '../../../utils/sharedTrades';
import { PersonAvatar } from './PersonAvatar';
import { i18n } from '../../../i18n';

const DEBOUNCE_MS = 350;

function RelationAction({ person }: { person: PersonResult }) {
  const send = useSendFriendRequest();
  const respond = useRespondFriendRequest();
  const { data: friendships = [] } = useFriendships();

  if (person.relation === 'friend') return <span className="inline-flex items-center gap-1 text-xs text-profit"><Check className="h-3.5 w-3.5" /> {i18n.t('social.friends')}</span>;
  if (person.relation === 'outgoing') return <span className="inline-flex items-center gap-1 text-xs text-muted"><Clock className="h-3.5 w-3.5" /> {i18n.t('social.requestSent')}</span>;
  if (person.relation === 'incoming') {
    const request = friendships.find((item) => item.other_id === person.user_id && item.status === 'pending');
    return (
      <button className="btn-primary px-3 py-1 text-xs" disabled={!request || respond.isPending} onClick={() => request && respond.mutate({ id: request.friendship_id, accept: true })}>
        {i18n.t('social.accept')}
      </button>
    );
  }
  return (
    <div className="flex flex-col items-end gap-1">
      <button className="btn-ghost px-3 py-1 text-xs" disabled={send.isPending} onClick={() => send.mutate(person.user_id)}>
        <UserPlus className="h-3.5 w-3.5" /> {i18n.t('social.addFriend')}
      </button>
      {send.error && <span className="text-[10px] text-loss">{send.error.message}</span>}
    </div>
  );
}

export function PeopleSearch() {
  const [input, setInput] = useState('');
  const [query, setQuery] = useState('');
  const { data: people = [], isFetching, error } = usePeopleSearch(query);

  useEffect(() => {
    const timer = window.setTimeout(() => setQuery(input), DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [input]);

  return (
    <Card title={i18n.t('social.findFriends')}>
      <label className="mb-4 flex items-center gap-2 rounded-xl bg-surface-2 px-3 py-2.5">
        <Search className="h-4 w-4 text-muted" />
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder={i18n.t('social.enterUsernameDisplayName')}
          className="w-full bg-transparent text-sm outline-none placeholder:text-muted"
        />
        {isFetching && <Loader2 className="h-4 w-4 animate-spin text-muted" />}
      </label>
      {error && <p className="text-sm text-loss">{error.message}</p>}
      {query.replace(/^@/, '').trim().length >= 2 && !isFetching && people.length === 0 && (
        <p className="text-sm text-muted">{i18n.t('social.nobodyFoundUserMay')}</p>
      )}
      <ul className="space-y-2">
        {people.map((person) => (
          <li key={person.user_id} className="flex items-center gap-3 rounded-2xl bg-surface-2/50 px-3 py-2.5">
            <PersonAvatar person={person} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{personLabel(person)}</p>
              {person.username && <p className="text-xs text-muted">@{person.username}</p>}
            </div>
            <RelationAction person={person} />
          </li>
        ))}
      </ul>
    </Card>
  );
}
