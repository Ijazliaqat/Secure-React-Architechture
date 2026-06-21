import axios, {
  type AxiosError,
  type AxiosInstance,
  type InternalAxiosRequestConfig,
} from 'axios';
import { env } from '@/config/env';
import { HTTP_TIMEOUT_MS } from '@/config/constants';
import { tokenStorage } from '@/lib/storage/tokenStorage';
import { logger } from '@/lib/logger/logger';
import { normalizeError } from './normalizeError';


export const httpClient: AxiosInstance = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: HTTP_TIMEOUT_MS,
  withCredentials: true, // send/receive httpOnly cookies (refresh token, CSRF)
  headers: { 'Content-Type': 'application/json' },
});

// ── Request: attach bearer token ──────────────────────────────────────────────
httpClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = tokenStorage.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── Response: single-flight refresh on 401, then normalize errors ─────────────
type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };


let refreshFn: (() => Promise<string>) | null = null;
let onAuthFailure: (() => void) | null = null;

export function registerAuthHandlers(handlers: {
  refresh: () => Promise<string>;
  onFailure: () => void;
}): void {
  refreshFn = handlers.refresh;
  onAuthFailure = handlers.onFailure;
}

// Shared promise so concurrent 401s trigger ONE refresh, not a stampede.
let refreshPromise: Promise<string> | null = null;

httpClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetriableConfig | undefined;
    const status = error.response?.status;

    // Auth endpoints must NOT trigger a token refresh: a 401 from /auth/login is a
    // failed login (propagate it to the form), and refreshing on /auth/refresh would
    // loop. Only authenticated requests should attempt a silent refresh.
    const isAuthEndpoint = /\/auth\/(login|refresh|logout)\b/.test(original?.url ?? '');

    if (status === 401 && original && !original._retry && !isAuthEndpoint && refreshFn) {
      original._retry = true;
      try {
        refreshPromise ??= refreshFn().finally(() => {
          refreshPromise = null;
        });
        const newToken = await refreshPromise;
        original.headers.Authorization = `Bearer ${newToken}`;
        return httpClient(original);
      } catch (refreshError) {
        logger.warn('Token refresh failed; forcing logout');
        onAuthFailure?.();
        return Promise.reject(normalizeError(refreshError));
      }
    }

    return Promise.reject(normalizeError(error));
  },
);
