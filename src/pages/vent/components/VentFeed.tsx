import { EmptyState, ErrorState, LoadingState } from '../../../components/StateViews';
import { useVentFeed } from '../../../hooks/useVent';
import { VentPostCard } from './VentPostCard';
import { i18n } from '../../../i18n';
import { displayValue } from '../../../i18n/valueLabels';

export function VentFeed({ emotion, canModerate }: { emotion: string | null; canModerate: boolean }) {
  const { data, isLoading, error, refetch, hasNextPage, fetchNextPage, isFetchingNextPage } = useVentFeed(emotion);
  const posts = data?.pages.flat() ?? [];

  if (isLoading) return <LoadingState />;
  if (error) return <ErrorState error={error} onRetry={() => refetch()} />;
  if (!posts.length) return <EmptyState message={emotion ? i18n.t('social.noPostsTaggedYet', { emotion: displayValue(emotion) }) : i18n.t('social.nobodyHasVentedYet')} />;

  return (
    <div className="space-y-3">
      {posts.map((post) => (
        <VentPostCard key={post.id} post={post} canModerate={canModerate} />
      ))}
      {hasNextPage && (
        <div className="flex justify-center">
          <button type="button" className="btn-ghost" disabled={isFetchingNextPage} onClick={() => fetchNextPage()}>
            {isFetchingNextPage ? i18n.t('social.loading') : i18n.t('social.loadMore')}
          </button>
        </div>
      )}
    </div>
  );
}
