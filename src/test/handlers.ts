import { http, HttpResponse } from 'msw';
import { env } from '@/config/env';

const base = env.apiBaseUrl;


export const handlers = [
  http.post(`${base}/auth/login`, async ({ request }) => {
    const body = (await request.json()) as { email: string; password: string };
    if (body.email === 'user@example.com' && body.password === 'password123') {
      return HttpResponse.json({
        accessToken: 'test-access-token',
        user: {
          id: 'u_1',
          email: body.email,
          name: 'Test User',
          roles: ['MEMBER'],
          permissions: ['billing:read'],
        },
      });
    }
    return HttpResponse.json(
      { code: 'AUTH_INVALID_CREDENTIALS', message: 'Invalid email or password.' },
      { status: 401 },
    );
  }),

  // No persistent session in mock mode → silent refresh on boot fails, so the
  // app lands on the login page (lets us demonstrate the login flow).
  http.post(`${base}/auth/refresh`, () =>
    HttpResponse.json({ code: 'AUTH_NO_SESSION', message: 'No active session.' }, { status: 401 }),
  ),

  http.get(`${base}/dashboard/stats`, () => HttpResponse.json({ activeUsers: 128, mrr: 5400 })),
];
