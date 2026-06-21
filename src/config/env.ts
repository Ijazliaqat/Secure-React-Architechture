import { z } from 'zod';


const envSchema = z.object({
  VITE_API_BASE_URL: z.string().url(),
  VITE_APP_NAME: z.string().min(1).default('Secure SaaS'),
  VITE_APP_ENV: z.enum(['development', 'staging', 'production']).default('development'),
  VITE_SENTRY_DSN: z.string().optional(),
  VITE_ENABLE_MOCK_API: z
    .enum(['true', 'false'])
    .default('false')
    .transform((v) => v === 'true'),
});

const parsed = envSchema.safeParse(import.meta.env);

if (!parsed.success) {
  // Surface a precise message; do not start the app in a broken state.
  console.error('❌ Invalid environment variables:', parsed.error.flatten().fieldErrors);
  throw new Error('Invalid environment configuration. See console for details.');
}

export const env = {
  apiBaseUrl: parsed.data.VITE_API_BASE_URL,
  appName: parsed.data.VITE_APP_NAME,
  appEnv: parsed.data.VITE_APP_ENV,
  sentryDsn: parsed.data.VITE_SENTRY_DSN,
  enableMockApi: parsed.data.VITE_ENABLE_MOCK_API,
  isProd: parsed.data.VITE_APP_ENV === 'production',
} as const;
