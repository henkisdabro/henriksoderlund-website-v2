import { test, expect } from './fixtures';

test('the focus ring on the theme button is for the keyboard only', async ({ page }) => {
  await page.goto('/');
  const toggle = page.locator('#theme-toggle');
  await toggle.click();
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveCSS('outline-style', 'none');

  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await expect(toggle).toBeFocused();
  await expect(toggle).not.toHaveCSS('outline-style', 'none');
});

for (const [path, width] of [['/perth-analytics-consultant', 375], ['/contact', 820]] as const) {
  test(`${path}: the title clears the menu button at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(path);
    const titleTop = await page.locator('h1').evaluate((h1) => {
      const text = document.createRange();
      text.selectNodeContents(h1);
      return text.getBoundingClientRect().top;
    });
    const menu = (await page.locator('#navigation-box').boundingBox())!;
    expect(titleTop).toBeGreaterThanOrEqual(menu.y + menu.height);
  });
}
