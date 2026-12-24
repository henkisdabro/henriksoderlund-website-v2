import { test, expect } from './fixtures';

test('a page prints on light cards when the dark theme was chosen', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('theme', 'dark'));
  await page.goto('/consultancy');
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.service-pillar').first()).toHaveCSS('background-color', 'rgb(255, 255, 255)');
});
