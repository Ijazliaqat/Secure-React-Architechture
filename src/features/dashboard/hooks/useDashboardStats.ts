import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '@/features/dashboard/api/dashboardApi';
import { queryKeys, QUERY_STALE_TIME } from '@/config/constants';
import type { DashboardStats } from '@/features/dashboard/types';
import type { ApiError } from '@/types/api';


export function useDashboardStats() {
  return useQuery<DashboardStats, ApiError>({
    queryKey: queryKeys.dashboard.stats,
    queryFn: ({ signal }) => dashboardApi.getStats(signal),
    staleTime: QUERY_STALE_TIME,
  });
}
