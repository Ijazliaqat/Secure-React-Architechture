import { env } from '@/config/env';


type LogContext = Record<string, unknown>;

function report(level: 'error' | 'warn', message: string, context?: LogContext): void {
  // In production, forward to Sentry/Datadog here using env.sentryDsn.
  // Never log tokens, passwords, or PII.
  if (level === 'error') console.error(message, context ?? '');
  else console.warn(message, context ?? '');
}

export const logger = {
  debug(message: string, context?: LogContext): void {
    if (!env.isProd) console.warn(`[debug] ${message}`, context ?? '');
  },
  warn(message: string, context?: LogContext): void {
    report('warn', message, context);
  },
  error(message: string, error?: unknown, context?: LogContext): void {
    report('error', message, { ...context, error });
  },
};
