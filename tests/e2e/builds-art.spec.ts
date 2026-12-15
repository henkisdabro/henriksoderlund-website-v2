import { test, expect } from './fixtures';

// The scene illustrations on /builds are animated in CSS alone, and only the
// production build minifies that CSS. On 20261210 the minifier rewrote a
// shorthand to `animation: none` and the live page showed a still picture,
// while the dev server animated as designed - so this checks the built page.
for (const art of ['bills-art', 'brain-art']) {
  test(`every scene of ${art} is animating`, async ({ page }) => {
    await page.goto('/builds');
    const scenes = await page.locator(`.${art} .ba-scene`).evaluateAll((els) =>
      els.map((el) => el.getAnimations().filter((a) => a.playState === 'running').length),
    );
    expect(scenes.length).toBeGreaterThan(0);
    expect(scenes.every((running) => running === 1)).toBe(true);
  });
}
