import type { NewsItem, NewsReview } from '../../../types/news';

export interface NewsListProps {
  items: NewsItem[];
  reviewsByNewsId: Map<string, NewsReview>;
  onReview: (item: NewsItem) => void;
}
