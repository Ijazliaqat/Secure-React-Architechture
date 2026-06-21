import { QueryClient } from '@tanstack/react-query';
import { MAX_RETRY_ATTEMPTS, QUERY_GC_TIME, QUERY_STALE_TIME } from '@/config/constants';
import type { ApiError } from '@/types/api';


export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: QUERY_STALE_TIME,
        gcTime: QUERY_GC_TIME,
        retry: (failureCount, error) => {
          const status = (error as unknown as ApiError)?.status;
          if (status && status >= 400 && status < 500) return false;
          return failureCount < MAX_RETRY_ATTEMPTS;
        },
        refetchOnWindowFocus: false,
      },
      mutations: { retry: false },
    },
  });
}
