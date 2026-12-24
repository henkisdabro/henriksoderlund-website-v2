import { test, expect } from './fixtures';

// Every page asks for the GTM container, and the right one: production from
// the site's own /wro1/ path, every other host the staging environment. The
// fixtures block the request, but it can still be seen leaving.
// Runs against the local build before deploy and against production after it.
const production = process.env.E2E_TARGET === 'production';

// One prerendered page and the one rendered per request.
for (const path of ['/', '/contact']) {
  test(`${path} requests the ${production ? 'live' : 'staging'} GTM container`, async ({ page }) => {
    const request = page.waitForRequest(/\/gtm\.js\?/);
    await page.goto(path);
    const url = new URL((await request).url());
    expect(url.searchParams.get('id')).toBe('GTM-KM56HHS2');
    if (production) {
      expect(url.pathname).toBe('/wro1/gtm.js');
      expect(url.searchParams.has('gtm_preview')).toBe(false);
    } else {
      expect(url.searchParams.get('gtm_preview')).toBe('env-34');
    }
  });
}
