import { test, expect } from './fixtures';
import { CALENDLY_URL } from '../../src/data/links';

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

test('the social links sit in the same place on the homepage as elsewhere', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const rightEdge = async (path: string) => {
    await page.goto(path);
    const box = (await page.locator('.social-links').boundingBox())!;
    return box.x + box.width;
  };
  expect(await rightEdge('/')).toBe(await rightEdge('/builds'));
});

test('the opened menu keeps a usable height at 400% zoom', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 256 });
  await page.goto('/');
  await page.locator('#collapse-btn').click();
  await expect
    .poll(async () => (await page.locator('#navigation-box').boundingBox())!.height)
    .toBeGreaterThan(200);
});

test('the menu icon shows in high contrast mode', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.emulateMedia({ forcedColors: 'active' });
  await page.goto('/');
  const background = (selector: string) =>
    page.locator(selector).first().evaluate((el) => getComputedStyle(el).backgroundColor);
  await expect
    .poll(() => background('.hamburger-icon span'))
    .not.toBe(await background('.nav-box-header'));
});

test('the page cannot scroll behind the booking popup', async ({ page }) => {
  await page.route(/calendly\.com/, (route) => route.fulfill({ contentType: 'text/html', body: '' }));
  await page.goto('/');
  await page.locator(`a[href="${CALENDLY_URL}"]`).first().click();
  await expect(page.locator('#booking-dialog')).toBeVisible();
  await expect(page.locator('html')).toHaveCSS('overflow-y', 'hidden');
  await page.keyboard.press('Escape');
  await expect(page.locator('html')).not.toHaveCSS('overflow-y', 'hidden');
});

test('the homepage drawing stays off the processor under Windows software rendering', async ({ page }) => {
  await page.addInitScript(() => {
    const real = WebGL2RenderingContext.prototype.getParameter;
    WebGL2RenderingContext.prototype.getParameter = function (name) {
      const UNMASKED_RENDERER_WEBGL = 0x9246;
      return name === UNMASKED_RENDERER_WEBGL
        ? 'ANGLE (Microsoft, Microsoft Basic Render Driver Direct3D11 vs_5_0 ps_5_0, D3D11)'
        : real.call(this, name);
    };
  });
  await page.goto('/');
  await expect(page.locator('#gg-field')).toHaveClass(/no-gl/);
});

test('the Perth page subtitle is styled like the consultancy one', async ({ page }) => {
  const type = async (path: string) => {
    await page.goto(path);
    return page.locator('.hero-subtitle').evaluate((el) => {
      const { fontSize, fontWeight } = getComputedStyle(el);
      return { fontSize, fontWeight };
    });
  };
  expect(await type('/perth-analytics-consultant')).toEqual(await type('/consultancy'));
});
