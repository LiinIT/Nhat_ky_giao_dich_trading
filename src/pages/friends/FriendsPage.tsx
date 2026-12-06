import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { PillTabs, type PillTab } from '../../components/PillTabs';
import type { FriendshipRow } from '../../types/friends';
import { PageHeader } from '../../components/PageHeader';
import { ErrorState, LoadingState } from '../../components/StateViews';
import { useFriendships } from '../../hooks/useFriends';
import { PeopleSearch } from './components/PeopleSearch';
import { FriendList } from './components/FriendList';
import { FriendRequests } from './components/FriendRequests';
import { Leaderboard } from './components/Leaderboard';
import { FriendJournalModal } from './components/FriendJournalModal';
import { i18n } from '../../i18n';

type Tab = 'search' | 'friends' | 'requests' | 'leaderboard';

export function FriendsPage() {
  const { data: friendships = [], isLoading, error, refetch } = useFriendships();
  const [tab, setTab] = useState<Tab>('search');
  const [openFriend, setOpenFriend] = useState<FriendshipRow | null>(null);
  const incomingCount = friendships.filter((item) => item.status === 'pending' && item.direction === 'incoming').length;
  const friendCount = friendships.filter((item) => item.status === 'accepted').length;

  const tabs: PillTab<Tab>[] = [
    { value: 'search', label: i18n.t('social.search') },
    { value: 'friends', label: i18n.t('social.friends'), badge: friendCount },
    { value: 'requests', label: i18n.t('social.requests'), badge: incomingCount },
    { value: 'leaderboard', label: i18n.t('social.leaderboard') },
  ];

  return (
    <>
      <PageHeader title={i18n.t('social.friends')} subtitle={i18n.t('social.findFriendsUsernameConnect')} />
      <div className="mb-4">
        <PillTabs tabs={tabs} value={tab} onChange={setTab} layoutId="friends-tab" />
      </div>
      {isLoading && <LoadingState />}
      {error && <ErrorState error={error} onRetry={refetch} />}
      {!isLoading && !error && (
        <>
          {tab === 'search' && <PeopleSearch />}
          {tab === 'friends' && <FriendList friendships={friendships} onOpenJournal={setOpenFriend} />}
          {tab === 'requests' && <FriendRequests friendships={friendships} />}
          {tab === 'leaderboard' && <Leaderboard friendships={friendships} />}
        </>
      )}
      <AnimatePresence>{openFriend && <FriendJournalModal key={openFriend.other_id} friend={openFriend} onClose={() => setOpenFriend(null)} />}</AnimatePresence>
    </>
  );
}
