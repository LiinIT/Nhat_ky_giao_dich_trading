import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createAnalysisRequest,
  fetchIsAiOperator,
  fetchLatestRequest,
  fetchMarketAnalyses,
} from '../services/analysisService';
import { useCurrentUser } from './authContext';
import { log } from '../lib/logger';

export const MARKET_ANALYSES_KEY = ['market-analyses'];
export const ANALYSIS_REQUEST_KEY = ['analysis-request'];
const ACTIVE_POLL_MS = 15_000;

export function useMarketAnalyses() {
  return useQuery({ queryKey: MARKET_ANALYSES_KEY, queryFn: fetchMarketAnalyses });
}

export function useLatestAnalysisRequest() {
  return useQuery({
    queryKey: ANALYSIS_REQUEST_KEY,
    queryFn: fetchLatestRequest,
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return status === 'pending' || status === 'running' ? ACTIVE_POLL_MS : false;
    },
  });
}

export function useIsAiOperator() {
  const user = useCurrentUser();
  return useQuery({ queryKey: ['ai-operator', user.id], queryFn: () => fetchIsAiOperator(user.id), staleTime: Infinity });
}

export function useRequestAnalysis() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createAnalysisRequest,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ANALYSIS_REQUEST_KEY }),
    onError: (error) => log.e('[useRequestAnalysis] failed', error),
  });
}
