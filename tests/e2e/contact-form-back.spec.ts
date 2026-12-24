import type { Page } from '@playwright/test';
import { test, expect } from '@playwright/test';

// Going Back after sending a message. Full Chrome with the back/forward cache
// left on, as in bfcache.spec.ts. Request interception turns the HTTP cache
// off, which decides what Back shows, so this spec does without the shared
// fixtures: outside hosts are unreachable instead, bar Turnstile's.
test.use({
  channel: 'chrome',
  launchOptions: {
    ignoreDefaultArgs: ['--disable-back-forward-cache'],
    args: ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE challenges.cloudflare.com'],
  },
});

const sent = (page: Page) => page.getByRole('heading', { name: 'Message sent successfully' });

async function sendMessage(page: Page) {
  await page.goto('/contact');
  // Turnstile renders on the first use of the form, so the always-solvable
  // test key can still take the place of the production key.
  await page
    .locator('.cf-turnstile')
    .evaluate((el) => el.setAttribute('data-sitekey', '1x00000000000000000000AA'));
  await page.getByLabel('Name').fill('Ada Lovelace');
  await page.getByLabel('Email').fill('ada@example.com');
  await page.getByLabel('Message').fill('We need help with our GA4 migration.');
  await page.getByRole('button', { name: 'Send Message' }).click();
  await expect(sent(page)).toBeVisible({ timeout: 20_000 });
}

test('Back after sending gives a form that sends again', async ({ page }) => {
  await page.addInitScript(() => {
    window.addEventListener('pageshow', (e) => {
      window.__restored = e.persisted;
    });
  });
  await sendMessage(page);

  // A restore fires pageshow but never load, which goBack() waits for by default.
  await page.goBack({ waitUntil: 'commit' });
  await expect
    .poll(() => page.evaluate(() => window.__restored), { message: 'Back was not served from the bfcache' })
    .toBe(true);
  const button = page.getByRole('button', { name: 'Send Message' });
  await expect(button).toBeEnabled();
  await button.click();
  // Turnstile's test key gives the same token every time, so the server takes
  // the second message for a resend. Either answer proves the form posted.
  await expect(
    page.getByRole('heading', { name: /^Message (sent successfully|already sent)$/ })
  ).toBeVisible({ timeout: 20_000 });
});

test('Back to the result page does not count the lead again', async ({ page }) => {
  const leads = () =>
    page.evaluate(() => (window.dataLayer ?? []).filter((e) => e.event === 'generate_lead').length);
  await sendMessage(page);
  expect(await leads()).toBe(1);

  await page.goto('/privacy');
  await page.goBack();
  await expect(sent(page)).toBeVisible();
  expect(await leads()).toBe(0);
});
