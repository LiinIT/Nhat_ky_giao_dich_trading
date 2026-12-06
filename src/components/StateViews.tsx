import type { ReactNode } from 'react';

export function LoadingState({ label = 'Đang tải...' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-muted border-t-transparent" />
      {label}
    </div>
  );
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const message = error instanceof Error ? error.message : 'Đã xảy ra lỗi không xác định';
  return (
    <div className="rounded-lg border border-loss/40 bg-loss/10 p-4 text-sm text-loss">
      <p>Lỗi: {message}</p>
      {onRetry && (
        <button className="btn-ghost mt-3" onClick={onRetry}>
          Thử lại
        </button>
      )}
    </div>
  );
}

export function EmptyState({ message, action }: { message: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 py-10 text-center text-sm text-muted">
      <p>{message}</p>
      {action}
    </div>
  );
}
