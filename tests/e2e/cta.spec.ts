import { test, expect, dataLayerEvents, cspViolations } from './fixtures';
import { loadContainer, unforwardedKeys, type Container } from './gtm';
import { CALENDLY_URL } from '../../src/data/links';

// Runs against the local build before deploy and against production after it.

let container: Container;
test.beforeAll(async () => {
  container = await loadContainer();
});

for (const path of ['/', '/consultancy', '/perth-analytics-consultant', '/contact']) {
  test(`${path}: the booking CTA opens Calendly and both steps are measured`, async ({ page, context }) => {
    await page.goto(path);
    // The Calendly page itself is checked in production.spec.ts. This stub
    // stands in for it and reports a booking the way the real embed does: a
    // postMessage from the calendly.com origin, which the site checks.
    await context.route(/calendly\.com/, (route) =>
      route.fulfill({
        contentType: 'text/html',
        body: `<script>parent.postMessage({ event: 'calendly.event_scheduled', payload: {} }, '*')</script>`,
      })
    );

    await page.locator(`a[href="${CALENDLY_URL}"]`).first().click();
    const dialog = page.locator('#booking-dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('iframe')).toHaveAttribute('src', new RegExp(new URL(CALENDLY_URL).pathname));

    const start = (await dataLayerEvents(page)).find((e) => e.event === 'booking_start');
    expect(start, 'booking_start was not pushed').toMatchObject({ link_url: CALENDLY_URL });
    expect(unforwardedKeys(container, start!), 'booking_start keys GTM drops').toEqual([]);

    await expect
      .poll(async () => (await dataLayerEvents(page)).find((e) => e.event === 'booking_complete'), {
        message: 'booking_complete was not pushed',
      })
      .toMatchObject({ link_url: CALENDLY_URL, cta_location: start!.cta_location });
    const complete = (await dataLayerEvents(page)).find((e) => e.event === 'booking_complete');
    expect(unforwardedKeys(container, complete!), 'booking_complete keys GTM drops').toEqual([]);

    expect(await cspViolations(page), 'the Calendly frame is blocked by the CSP').toEqual([]);
  });
}

for (const path of ['/', '/consultancy', '/perth-analytics-consultant']) {
  test(`${path}: "Send a Message" reaches the contact form`, async ({ page }) => {
    await page.goto(path);
    await page.getByRole('link', { name: 'Send a Message' }).click();
    await expect(page).toHaveURL(/\/contact$/);
    await expect(page.getByRole('button', { name: 'Send Message' })).toBeVisible();
  });
}

test('Back leaves the page after the booking popup was opened and closed', async ({ page, context }) => {
  await context.route(/calendly\.com/, (route) => route.fulfill({ contentType: 'text/html', body: '<p>Pick a time</p>' }));
  await page.goto('/builds');
  await page.goto('/');

  const dialog = page.locator('#booking-dialog');
  for (let i = 0; i < 2; i++) {
    await page.locator(`a[href="${CALENDLY_URL}"]`).first().click();
    await expect(dialog.frameLocator('iframe').getByText('Pick a time')).toBeVisible();
    await dialog.getByRole('button', { name: 'Close' }).click();
    await expect(dialog.locator('iframe')).not.toHaveAttribute('src');
  }

  // Not goBack(): it waits for the page itself to navigate, and the fault is
  // that only the hidden frame does.
  await page.evaluate(() => history.back());
  await expect(page).toHaveURL(/\/builds$/);
});

test('a pressed button keeps its glow under the pointer, a tabbed-to one centres it', async ({ page }) => {
  await page.goto('/');
  const button = page.getByRole('link', { name: 'Send a Message' });
  const glowX = () => button.evaluate((el) => el.style.getPropertyValue('--mx'));

  await button.hover({ position: { x: 12, y: 12 } });
  await expect.poll(glowX).toMatch(/px$/);
  await page.mouse.down();
  await expect(button).toBeFocused();
  expect(await glowX()).toMatch(/px$/);

  // Released off the button, so the press does not follow the link.
  await page.mouse.move(0, 0);
  await page.mouse.up();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await expect(button).toBeFocused();
  expect(await glowX()).toBe('');
});
