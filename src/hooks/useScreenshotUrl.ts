import { useQuery } from '@tanstack/react-query';
import { getScreenshotUrl } from '../services/storageService';

const SIGNED_URL_STALE_MS = 50 * 60_000;

export function useScreenshotUrl(path: string | null) {
  return useQuery({
    queryKey: ['screenshot', path],
    queryFn: () => getScreenshotUrl(path ?? ''),
    enabled: Boolean(path),
    staleTime: SIGNED_URL_STALE_MS,
  });
}
