// Ad-hoc end-to-end verification of the login flow against the running dev server
// in mock mode (MSW). Drives a real browser: boot → login page → submit creds →
// dashboard with mock-served stats. Logs each assertion; exits non-zero on failure.
import { chromium } from 'playwright';

const BASE = 'http://localhost:5173';
const results = [];
const ok = (msg) => results.push(`✅ ${msg}`);
const fail = (msg) => {
  results.push(`❌ ${msg}`);
  throw new Error(msg);
};

const browser = await chromium.launch();
const page = await browser.newPage();
// Track only UNCAUGHT JS exceptions. HTTP 401 responses are expected here (mock
// refresh returns 401 on boot by design; invalid-login returns 401) and the
// browser logs them as "Failed to load resource" — that's network noise, not a bug.
const pageErrors = [];
page.on('pageerror', (e) => pageErrors.push(e.message));

try {
  await page.goto(BASE, { waitUntil: 'networkidle' });

  // 1. App boots to the login page (silent refresh 401 → unauthenticated).
  await page.getByRole('heading', { name: /sign in/i }).waitFor({ timeout: 10000 });
  ok('Boots to the login page');

  // 2. Invalid credentials → safe, generic error (no enumeration).
  await page.getByLabel(/email/i).fill('wrong@example.com');
  await page.getByLabel(/password/i).fill('password123');
  await page.getByRole('button', { name: /sign in/i }).click();
  await page.getByText(/invalid email or password/i).waitFor({ timeout: 10000 });
  ok('Invalid credentials show a safe error message');

  // 3. Valid credentials → redirect to dashboard.
  await page.getByLabel(/email/i).fill('user@example.com');
  await page.getByLabel(/password/i).fill('password123');
  await page.getByRole('button', { name: /sign in/i }).click();
  await page.getByRole('heading', { name: /^dashboard$/i }).waitFor({ timeout: 10000 });
  ok('Valid credentials redirect to the dashboard');

  // 4. Dashboard renders mock-served stats (proves authed API call works).
  await page.getByText(/active users:\s*128/i).waitFor({ timeout: 10000 });
  ok('Dashboard renders mock-served stats (Active users: 128)');

  // 5. Logout returns to the login page.
  await page.getByRole('button', { name: /sign out/i }).click();
  await page.getByRole('heading', { name: /sign in/i }).waitFor({ timeout: 10000 });
  ok('Sign out returns to the login page');

  if (pageErrors.length) fail(`Uncaught JS exceptions: ${pageErrors.join(' | ')}`);
  ok('No uncaught JS exceptions during the flow');
} finally {
  console.log('\n' + results.join('\n'));
  await browser.close();
}
