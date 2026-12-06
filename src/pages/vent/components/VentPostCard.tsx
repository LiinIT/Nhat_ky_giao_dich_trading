import { useState } from 'react';
import { Trash2, UserRound, VenetianMask } from 'lucide-react';
import { MOODS } from '../../../constants/vent';
import { useDeleteVentPost } from '../../../hooks/useVent';
import type { VentPost } from '../../../types/vent';
import { formatDateTime } from '../../../utils/format';
import { VentTradeBadge } from './VentTradeBadge';

export function VentPostCard({ post, canModerate }: { post: VentPost; canModerate: boolean }) {
  const deletePost = useDeleteVentPost();
  const [isConfirming, setIsConfirming] = useState(false);
  const mood = MOODS.find((item) => item.value === post.mood);
  const AuthorIcon = post.is_anonymous ? VenetianMask : UserRound;
  const canDelete = post.is_mine || canModerate;

  return (
    <article className="rounded-2xl bg-surface/80 p-4 ring-1 ring-border/50">
      <header className="mb-2 flex items-start gap-3">
        <span className="text-2xl leading-none" title={mood?.label}>
          {mood?.emoji}
        </span>
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-1.5 text-sm font-semibold">
            <AuthorIcon className="h-3.5 w-3.5 text-muted" />
            {post.is_anonymous ? 'Ẩn danh' : post.author_name}
            {post.is_anonymous && post.author_name && <span className="text-xs font-normal text-muted">({post.author_name})</span>}
            {post.is_mine && <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-medium text-accent">Của bạn</span>}
          </p>
          <p className="text-xs text-muted">{formatDateTime(post.created_at)}</p>
        </div>
        {canDelete && (
          <button
            type="button"
            className={`shrink-0 rounded-full px-2 py-1 text-xs transition-colors ${isConfirming ? 'bg-loss/15 text-loss' : 'text-muted hover:text-loss'}`}
            disabled={deletePost.isPending}
            onClick={() => (isConfirming ? deletePost.mutate(post.id) : setIsConfirming(true))}
            onBlur={() => setIsConfirming(false)}
            aria-label="Xoá bài"
          >
            {isConfirming ? 'Bấm lần nữa để xoá' : <Trash2 className="h-3.5 w-3.5" />}
          </button>
        )}
      </header>
      <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{post.content}</p>
      {(post.emotions.length > 0 || post.trade_date || post.trade_asset) && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {post.emotions.map((emotion) => (
            <span key={emotion} className="rounded-full bg-tertiary/15 px-2 py-0.5 text-[11px]">
              {emotion}
            </span>
          ))}
          <VentTradeBadge post={post} />
        </div>
      )}
      {deletePost.error && <p className="mt-2 text-xs text-loss">{deletePost.error.message}</p>}
    </article>
  );
}
