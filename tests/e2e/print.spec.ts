import { test, expect } from './fixtures';
import { CALENDLY_URL } from '../../src/data/links';

test('a page prints on light cards when the dark theme was chosen', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('theme', 'dark'));
  await page.goto('/consultancy');
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.service-pillar').first()).toHaveCSS('background-color', 'rgb(255, 255, 255)');
});

for (const path of ['/', '/consultancy', '/perth-analytics-consultant']) {
  test(`${path}: the printed booking button shows its address`, async ({ page }) => {
    await page.goto(path);
    await page.emulateMedia({ media: 'print' });
    const button = page.locator(`a[href="${CALENDLY_URL}"][data-glow]`);
    await expect(button).toHaveCSS('position', 'static', { pseudo: 'after' });
    await expect(button).toHaveCSS('opacity', '1', { pseudo: 'after' });
    await expect(button).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  });
}
