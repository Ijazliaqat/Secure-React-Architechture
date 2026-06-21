import axios from 'axios';
import type { ApiError } from '@/types/api';


export function normalizeError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    const body = error.response?.data as
      | { code?: string; message?: string; fieldErrors?: Record<string, string> }
      | undefined;

    // No response → network/timeout.
    if (!error.response) {
      return {
        code: 'NETWORK_ERROR',
        message: 'Unable to reach the server. Check your connection and try again.',
      };
    }

    return {
      code: body?.code ?? `HTTP_${status}`,
      message: safeMessage(status, body?.message),
      ...(status !== undefined ? { status } : {}),
      ...(body?.fieldErrors ? { fieldErrors: body.fieldErrors } : {}),
    };
  }

  return { code: 'UNKNOWN', message: 'Something went wrong. Please try again.' };
}


function safeMessage(status: number | undefined, serverMessage?: string): string {
  switch (status) {
    case 400:
    case 422:
      return serverMessage ?? 'The submitted data is invalid.';
    case 401:
      // A structured server message (e.g. failed login) is contracted to be safe
      // and non-enumerating; trust it. Otherwise assume an expired/invalid session.
      return serverMessage ?? 'Your session has expired. Please sign in again.';
    case 403:
      return 'You do not have permission to perform this action.';
    case 404:
      return 'The requested resource was not found.';
    case 429:
      return 'Too many requests. Please slow down and try again shortly.';
    default:
      return 'Something went wrong on our end. Please try again later.';
  }
}
