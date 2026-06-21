

export const HTTP_TIMEOUT_MS = 15_000;
export const MAX_RETRY_ATTEMPTS = 2;


export const queryKeys = {
  auth: {
    currentUser: ['auth', 'currentUser'] as const,
  },
  dashboard: {
    stats: ['dashboard', 'stats'] as const,
  },
} as const;


export const QUERY_STALE_TIME = 60_000; // 1 min
export const QUERY_GC_TIME = 5 * 60_000; // 5 min
