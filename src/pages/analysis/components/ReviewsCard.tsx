import { Plus } from 'lucide-react';
import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import type { Trade } from '../../../types/trade';
import { useDeleteReview, useReviews } from '../../../hooks/useJournal';
import { Card } from '../../../components/Card';
import { EmptyState, ErrorState, LoadingState } from '../../../components/StateViews';
import { ReviewFormModal } from './ReviewFormModal';
import { ReviewItem } from './ReviewItem';

export function ReviewsCard({ trades }: { trades: Trade[] }) {
  const { data: reviews = [], isLoading, error, refetch } = useReviews();
  const deleteReview = useDeleteReview();
  const [isFormOpen, setIsFormOpen] = useState(false);

  return (
    <Card
      title="Kiểm kê định kỳ"
      actions={<button className="btn-primary px-2 py-1 text-xs" onClick={() => setIsFormOpen(true)}><Plus className="h-3.5 w-3.5" /> Kiểm kê</button>}
    >
      {isLoading && <LoadingState />}
      {error && <ErrorState error={error} onRetry={refetch} />}
      {!isLoading && !error && !reviews.length && <EmptyState message="Chưa có bản kiểm kê nào. Nên làm mỗi cuối tuần." />}
      <div className="space-y-3">
        {reviews.map((review) => (
          <ReviewItem key={review.id} review={review} trades={trades} onDelete={() => deleteReview.mutate(review.id)} />
        ))}
      </div>
      <AnimatePresence>{isFormOpen && <ReviewFormModal onClose={() => setIsFormOpen(false)} />}</AnimatePresence>
    </Card>
  );
}
