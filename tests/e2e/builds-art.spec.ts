import { test, expect } from './fixtures';

// The bills illustration on /builds is animated in CSS alone, and only the
// production build minifies that CSS. On 20261210 the minifier rewrote a
// shorthand to `animation: none` and the live page showed a still picture,
// while the dev server animated as designed - so this checks the built page.
test('every scene of the bills illustration is animating', async ({ page }) => {
  await page.goto('/builds');
  const scenes = await page.locator('.bills-art .ba-scene').evaluateAll((els) =>
    els.map((el) => el.getAnimations().filter((a) => a.playState === 'running').length),
  );
  expect(scenes.length).toBeGreaterThan(0);
  expect(scenes.every((running) => running === 1)).toBe(true);
});
