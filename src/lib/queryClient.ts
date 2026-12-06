import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';

const ACCESS_KEY = ['access-status'];
const isAccessBlocked = (error: unknown) => error instanceof Error && error.message.startsWith('Truy cập bị chặn');

export const queryClient: QueryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error) => {
      if (isAccessBlocked(error)) queryClient.invalidateQueries({ queryKey: ACCESS_KEY });
    },
  }),
  mutationCache: new MutationCache({
    onError: (error) => {
      if (isAccessBlocked(error)) queryClient.invalidateQueries({ queryKey: ACCESS_KEY });
    },
  }),
  defaultOptions: {
    queries: { staleTime: 60_000, retry: 1, refetchOnWindowFocus: false },
  },
});
