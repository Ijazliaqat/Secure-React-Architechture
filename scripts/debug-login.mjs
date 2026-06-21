import { chromium } from 'playwright';
const browser = await chromium.launch();
const page = await browser.newPage();
page.on('console', (m) => console.log(`[console.${m.type()}]`, m.text()));
page.on('pageerror', (e) => console.log('[pageerror]', e.message));
page.on('response', async (r) => {
  if (r.url().includes('/auth/') || r.url().includes('/dashboard/')) {
    console.log(`[net] ${r.status()} ${r.request().method()} ${r.url()}`);
  }
});

await page.goto('http://localhost:5173', { waitUntil: 'networkidle' });
await page.getByRole('heading', { name: /sign in/i }).waitFor({ timeout: 10000 });
console.log('--- login page loaded ---');

await page.getByLabel(/email/i).fill('wrong@example.com');
await page.getByLabel(/password/i).fill('password123');
await page.getByRole('button', { name: /sign in/i }).click();
await page.waitForTimeout(3000);

const bodyText = await page.locator('body').innerText();
console.log('--- page text after submit ---\n' + bodyText);
await browser.close();
