import type { NewsItem, NewsReview } from '../../../types/news';
import { BiasBadge } from '../../../components/Badges';
import { i18n } from '../../../i18n';

interface ReviewCellProps {
  item: NewsItem;
  review: NewsReview | undefined;
  onReview: (item: NewsItem) => void;
}

export function ReviewCell({ item, review, onReview }: ReviewCellProps) {
  return (
    <button onClick={() => onReview(item)} className="flex items-center gap-2 text-xs text-accent hover:underline" title={review?.note ?? undefined}>
      {review ? (
        <>
          <BiasBadge bias={review.bias} />
          {review.asset && <span className="text-muted">{review.asset}</span>}
        </>
      ) : (
        i18n.t('news.review')
      )}
    </button>
  );
}
