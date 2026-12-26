import type { Page } from '@playwright/test';
import { test, expect } from './fixtures';

// Up to 1024px wide the menu is an overlay on top of the page; above that it is
// a sidebar whose state is kept for the session. Up to 1335px the open sidebar
// covers the start of the text, so there it starts closed.
// Runs against the local build before deploy and against production after it.

// Full Chrome with the bfcache on, for the reason given in bfcache.spec.ts.
test.use({ channel: 'chrome', launchOptions: { ignoreDefaultArgs: ['--disable-back-forward-cache'] } });

const LANDSCAPE = { width: 1180, height: 820 };
const PORTRAIT = { width: 820, height: 1180 };

const menuButton = (page: Page) => page.locator('#collapse-btn');
const expectMenu = (page: Page, state: 'open' | 'closed') =>
  expect(menuButton(page)).toHaveAttribute('aria-expanded', String(state === 'open'));

/** Resizes, then waits a frame: by then the page has heard about the breakpoint. */
async function turn(page: Page, size: { width: number; height: number }) {
  await page.setViewportSize(size);
  await page.waitForFunction((width) => window.innerWidth === width, size.width);
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
}

test('phone: Escape, a tap on the page and a page link close the menu', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expectMenu(page, 'closed');

  await menuButton(page).click();
  await expectMenu(page, 'open');
  await page.keyboard.press('Escape');
  await expectMenu(page, 'closed');

  await menuButton(page).click();
  await expectMenu(page, 'open');
  await page.mouse.click(380, 830);
  await expectMenu(page, 'closed');

  // Held on this page: the next page starts closed whatever the link did here.
  await menuButton(page).click();
  await expectMenu(page, 'open');
  await page.evaluate(() => document.addEventListener('click', (e) => e.preventDefault(), { once: true }));
  await page.locator('.nav-page-link[href="/expertise"]').click();
  await expectMenu(page, 'closed');
});

test('the menu starts closed where it would cover the text, and open where it fits', async ({ page }) => {
  await page.setViewportSize({ width: 1335, height: 800 });
  await page.goto('/expertise');
  await expectMenu(page, 'closed');
  await turn(page, { width: 1336, height: 800 });
  await expectMenu(page, 'open');
  const menu = (await page.locator('#navigation-box').boundingBox())!;
  const heading = (await page.locator('h1').boundingBox())!;
  expect(menu.x + menu.width).toBeLessThanOrEqual(heading.x);
});

test('small laptop: a menu opened by hand stays open on the next page', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/');
  await expectMenu(page, 'closed');
  await menuButton(page).click();
  await page.goto('/expertise');
  await expectMenu(page, 'open');
});

test('tablet: a menu opened in landscape closes in portrait and is back in landscape', async ({ page }) => {
  await page.setViewportSize(LANDSCAPE);
  await page.goto('/');
  await expectMenu(page, 'closed');
  await menuButton(page).click();
  await expectMenu(page, 'open');

  await turn(page, PORTRAIT);
  await expectMenu(page, 'closed');
  await turn(page, LANDSCAPE);
  await expectMenu(page, 'open');
});

test('tablet: a menu closed by hand stays closed on both turns', async ({ page }) => {
  await page.setViewportSize(LANDSCAPE);
  await page.goto('/');
  await menuButton(page).click();
  await expectMenu(page, 'open');
  await menuButton(page).click();
  await expectMenu(page, 'closed');

  await turn(page, PORTRAIT);
  await expectMenu(page, 'closed');
  await turn(page, LANDSCAPE);
  await expectMenu(page, 'closed');
});

test('Back keeps the menu closed after it was closed on the next page', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expectMenu(page, 'open');
  await page.goto('/expertise');
  await menuButton(page).click();
  await expectMenu(page, 'closed');

  // A restore fires pageshow but never load, which goBack() waits for by default.
  await page.goBack({ waitUntil: 'commit' });
  await expect(page).toHaveURL(/\/$/);
  await expectMenu(page, 'closed');
});

test('phone: tabbing past the open menu closes it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await page.goto('/');
  await menuButton(page).focus();
  await page.keyboard.press('Enter');
  await expectMenu(page, 'open');

  const links = page.locator('.nav-page-link');
  for (let i = 0; i < (await links.count()); i++) await page.keyboard.press('Tab');
  await expect(links.last()).toBeFocused();
  await expectMenu(page, 'open');
  await page.keyboard.press('Tab');
  await expectMenu(page, 'closed');
});

test('the menu names the open page to screen readers', async ({ page }) => {
  await page.goto('/builds');
  const current = page.locator('#navigation-box [aria-current="page"]');
  await expect(current).toHaveCount(1);
  await expect(current).toHaveAttribute('href', '/builds');
});
