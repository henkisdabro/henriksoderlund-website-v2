import { test, expect } from './fixtures';

// Layout, print and overlay behaviour of /builds.
// Runs against the local build before deploy and against production after it.

for (const viewport of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
  test(`a link to a build lands on the top of its card at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/builds#rotto-snorkel');
    const card = page.locator('.build-card', { has: page.getByRole('heading', { name: 'Rotto Snorkel' }) });
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
    const top = await card.evaluate((el) => el.getBoundingClientRect().top);
    expect(top).toBeGreaterThanOrEqual(0);
    expect(top).toBeLessThan(viewport.height / 2);
  });
}

test('the overlay never shows the previous build while the next one loads', async ({ page }) => {
  await page.goto('/builds');
  const overlay = page.locator('#build-dialog');
  const picture = overlay.locator('.build-dialog-scroll > img');
  const height = () => picture.evaluate((el) => el.getBoundingClientRect().height);

  await page.getByRole('button', { name: 'View ascribe fullscreen' }).click();
  await expect.poll(height).toBeGreaterThan(0);
  await page.keyboard.press('Escape');
  await expect(overlay).toBeHidden();

  const dashboards = page.getByRole('button', { name: 'Performance Dashboards fullscreen' });
  const held = await dashboards.getAttribute('data-full');
  await page.route(`**${held}`, () => {});
  await dashboards.click();
  await expect(overlay).toBeVisible();
  expect(await height()).toBe(0);
  await page.keyboard.press('Escape');

  await page.getByRole('button', { name: 'View Bills Automation fullscreen' }).click();
  await expect(overlay.locator('.build-dialog-art svg')).toBeVisible();
  await expect(picture).toBeHidden();
});
