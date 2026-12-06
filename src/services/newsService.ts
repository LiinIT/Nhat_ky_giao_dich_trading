import { supabase } from '../lib/supabase';
import { log } from '../lib/logger';
import type { NewsItem, NewsReview, NewsReviewInput } from '../types/news';

const NEWS_LIMIT = 300;

export async function fetchNews(): Promise<NewsItem[]> {
  log.d('[newsService] fetchNews');
  const { data, error } = await supabase
    .from('news_items')
    .select('*')
    .order('published_at', { ascending: false, nullsFirst: false })
    .limit(NEWS_LIMIT);
  if (error) throw error;
  return data as NewsItem[];
}

export async function fetchNewsReviews(): Promise<NewsReview[]> {
  const { data, error } = await supabase.from('news_reviews').select('*');
  if (error) throw error;
  return data as NewsReview[];
}

export async function saveNewsReview(input: NewsReviewInput): Promise<void> {
  log.d(`[newsService] saveNewsReview news=${input.news_id} bias=${input.bias}`);
  const { error } = await supabase
    .from('news_reviews')
    .upsert(input, { onConflict: 'user_id,news_id' });
  if (error) throw error;
}

