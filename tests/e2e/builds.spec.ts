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

test('the menu is not drawn above the overlay as it opens', async ({ page }) => {
  // Records which named layers the browser animates when the transition starts.
  await page.addInitScript(() => {
    const start = document.startViewTransition;
    document.startViewTransition = function (update) {
      const transition = start.call(document, update as ViewTransitionUpdateCallback);
      transition.ready.then(() => {
        (window as unknown as { e2eLayers: string }).e2eLayers = document
          .getAnimations()
          .map((a) => (a.effect as KeyframeEffect).pseudoElement ?? '')
          .join(' ');
      });
      return transition;
    };
  });
  await page.goto('/builds');
  await page.getByRole('button', { name: 'View ascribe fullscreen' }).click();
  const layers = () => page.evaluate(() => (window as unknown as { e2eLayers?: string }).e2eLayers);
  await expect.poll(layers).toContain('(build-shot)');
  expect(await layers()).not.toContain('(navigation)');

  // The name is what holds the menu still from one page to the next.
  await page.keyboard.press('Escape');
  await expect(page.locator('#navigation-box')).toHaveCSS('view-transition-name', 'navigation');
});

for (const viewport of [{ width: 667, height: 375 }, { width: 844, height: 390 }]) {
  test(`fullscreen does not shrink a drawing at ${viewport.width}x${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/builds');
    // The scale the drawing is painted at: its box may be wider than the drawing.
    const scale = (svg: SVGSVGElement) => svg.getScreenCTM()!.a;
    const shot = page.getByRole('button', { name: 'View Bills Automation fullscreen' });
    const onCard = await shot.locator('.build-shot-frame svg').evaluate(scale);
    await shot.click();
    const inOverlay = await page.locator('.build-dialog-art svg').evaluate(scale);
    expect(inOverlay).toBeGreaterThanOrEqual(onCard);
  });
}

test('a half-width card downloads a picture close to its size', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/builds');
  const picture = page.getByAltText('Performance Dashboards screenshot');
  await picture.scrollIntoViewIfNeeded();
  await expect.poll(() => picture.evaluate((img: HTMLImageElement) => img.currentSrc)).not.toBe('');
  // naturalWidth on the page is corrected for `sizes`; a bare copy gives the file's own.
  const width = await picture.evaluate(async (img: HTMLImageElement) => {
    const file = new Image();
    file.src = img.currentSrc;
    await file.decode();
    return file.naturalWidth;
  });
  expect(width).toBe(640);
});

test('open source tiles stay inside their column at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/builds');
  const overhang = await page.locator('.opensource-grid').evaluate((grid) => {
    const edge = grid.getBoundingClientRect().right;
    return [...grid.children].map((tile) => tile.getBoundingClientRect().right - edge);
  });
  expect(overhang.length).toBeGreaterThan(0);
  expect(Math.max(...overhang)).toBeLessThanOrEqual(0.5);
});

test('every build prints with its picture and at full strength', async ({ page }) => {
  await page.goto('/builds');
  await page.emulateMedia({ media: 'print' });
  const cards = await page.locator('.build-card').evaluateAll((els) =>
    els.map((card) => ({
      picture: getComputedStyle(card.querySelector('.build-shot')!).display,
      fade: getComputedStyle(card).animationName,
    })),
  );
  expect(cards.length).toBeGreaterThan(0);
  for (const card of cards) expect(card).toEqual({ picture: 'flex', fade: 'none' });
});

test('the overlay picture can be reached by keyboard, after the visit link or close button', async ({ page }) => {
  await page.goto('/builds');
  const overlay = page.locator('#build-dialog');
  // Safari does not make a scrolling area focusable by itself.
  await expect(overlay.locator('.build-dialog-scroll')).toHaveAttribute('tabindex', '0');

  await page.getByRole('button', { name: 'View ascribe fullscreen' }).click();
  await expect(overlay.getByRole('region', { name: 'Build preview' })).toBeVisible();
  await expect(overlay.getByRole('link', { name: 'Visit ascribe' })).toBeFocused();
  await page.keyboard.press('Escape');

  await page.getByRole('button', { name: 'View Bills Automation fullscreen' }).click();
  await expect(overlay.getByRole('button', { name: 'Close fullscreen view' })).toBeFocused();
});

for (const width of [390, 1280]) {
  test(`the GitHub activity chart keeps its shape at ${width}px`, async ({ page }) => {
    await page.route('https://ghchart.rshah.org/**', (route) =>
      route.fulfill({
        contentType: 'image/svg+xml',
        body: '<svg xmlns="http://www.w3.org/2000/svg" width="663" height="104"/>',
      }),
    );
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/builds');
    const chart = page.locator('.github-chart');
    await chart.scrollIntoViewIfNeeded();
    await expect.poll(() => chart.evaluate((img: HTMLImageElement) => img.complete)).toBe(true);
    const box = (await chart.boundingBox())!;
    expect(box.width / box.height).toBeCloseTo(663 / 104, 1);
  });
}
