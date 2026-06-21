import { z } from 'zod';
import { httpClient } from '@/lib/http/httpClient';
import type { DashboardStats } from '@/features/dashboard/types';


const dashboardStatsSchema = z.object({
  activeUsers: z.number().int().nonnegative(),
  mrr: z.number().nonnegative(),
});

export const dashboardApi = {
  async getStats(signal?: AbortSignal): Promise<DashboardStats> {
    const { data } = await httpClient.get('/dashboard/stats', signal ? { signal } : undefined);
    return dashboardStatsSchema.parse(data);
  },
};
