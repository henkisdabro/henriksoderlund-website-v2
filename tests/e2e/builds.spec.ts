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
