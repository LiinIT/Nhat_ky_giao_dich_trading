import { useScreenshotUrl } from '../../../hooks/useScreenshotUrl';
import { ErrorState, LoadingState } from '../../../components/StateViews';

export function TradeScreenshot({ path }: { path: string }) {
  const { data: url, isLoading, error } = useScreenshotUrl(path);

  if (isLoading) return <LoadingState label="Đang tải ảnh..." />;
  if (error || !url) return <ErrorState error={error} />;

  return (
    <a href={url} target="_blank" rel="noreferrer" className="mt-4 block">
      <img src={url} alt="Ảnh chart" className="max-h-[420px] w-full rounded-2xl border border-border object-contain" />
    </a>
  );
}
