import { EmptyState, ErrorState, LoadingState } from '../../../components/StateViews';
import { useVentFeed } from '../../../hooks/useVent';
import { VentPostCard } from './VentPostCard';

export function VentFeed({ emotion, canModerate }: { emotion: string | null; canModerate: boolean }) {
  const { data, isLoading, error, refetch, hasNextPage, fetchNextPage, isFetchingNextPage } = useVentFeed(emotion);
  const posts = data?.pages.flat() ?? [];

  if (isLoading) return <LoadingState />;
  if (error) return <ErrorState error={error} onRetry={() => refetch()} />;
  if (!posts.length) return <EmptyState message={emotion ? `Chưa có bài nào gắn cảm xúc "${emotion}".` : 'Chưa có ai trải lòng. Bạn có thể là người đầu tiên.'} />;

  return (
    <div className="space-y-3">
      {posts.map((post) => (
        <VentPostCard key={post.id} post={post} canModerate={canModerate} />
      ))}
      {hasNextPage && (
        <div className="flex justify-center">
          <button type="button" className="btn-ghost" disabled={isFetchingNextPage} onClick={() => fetchNextPage()}>
            {isFetchingNextPage ? 'Đang tải…' : 'Xem thêm'}
          </button>
        </div>
      )}
    </div>
  );
}
