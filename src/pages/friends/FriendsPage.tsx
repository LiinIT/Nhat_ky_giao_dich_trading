import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { FriendshipRow } from '../../types/friends';
import { PageHeader } from '../../components/PageHeader';
import { ErrorState, LoadingState } from '../../components/StateViews';
import { useFriendships } from '../../hooks/useFriends';
import { PeopleSearch } from './components/PeopleSearch';
import { FriendList } from './components/FriendList';
import { FriendRequests } from './components/FriendRequests';
import { Leaderboard } from './components/Leaderboard';
import { FriendJournalModal } from './components/FriendJournalModal';

type Tab = 'search' | 'friends' | 'requests' | 'leaderboard';

export function FriendsPage() {
  const { data: friendships = [], isLoading, error, refetch } = useFriendships();
  const [tab, setTab] = useState<Tab>('search');
  const [openFriend, setOpenFriend] = useState<FriendshipRow | null>(null);
  const incomingCount = friendships.filter((item) => item.status === 'pending' && item.direction === 'incoming').length;
  const friendCount = friendships.filter((item) => item.status === 'accepted').length;

  const tabs: { value: Tab; label: string; badge?: number }[] = [
    { value: 'search', label: 'Tìm kiếm' },
    { value: 'friends', label: 'Bạn bè', badge: friendCount },
    { value: 'requests', label: 'Lời mời', badge: incomingCount },
    { value: 'leaderboard', label: 'Xếp hạng' },
  ];

  return (
    <>
      <PageHeader title="Bạn bè" subtitle="Tìm bạn theo @username, kết bạn, xem nhật ký (chỉ đọc) và so tài hàng tháng" />
      <div className="mb-4 inline-flex flex-wrap gap-1 rounded-full bg-surface-2 p-1">
        {tabs.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setTab(item.value)}
            className={`relative rounded-full px-4 py-1.5 text-sm transition-colors ${tab === item.value ? 'text-on-accent' : 'text-muted hover:text-text'}`}
          >
            {tab === item.value && <motion.span layoutId="friends-tab" className="absolute inset-0 rounded-full bg-accent" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
            <span className="relative">
              {item.label}
              {item.badge ? <span className="ml-1.5 rounded-full bg-tertiary/25 px-1.5 text-[10px] font-bold">{item.badge}</span> : null}
            </span>
          </button>
        ))}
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
