import { test, expect } from './fixtures';

// Runs against the local build before deploy and against production after it.

test('the Perth page prints its service and symptom headings', async ({ page }) => {
  await page.goto('/perth-analytics-consultant');
  await page.emulateMedia({ media: 'print' });
  const headings = page.locator('.fold-trigger');
  await expect(headings).toHaveCount(8);
  for (const heading of await headings.all()) await expect(heading).toBeVisible();
});

test('the Perth page links each thing it invites the reader to check', async ({ page }) => {
  await page.goto('/perth-analytics-consultant');
  const links = page.locator('section:has(#proof) a');
  expect(await links.evaluateAll((all) => all.map((a) => [a.textContent, a.getAttribute('href')]))).toEqual([
    ['IPmeta Tag Template', 'https://github.com/henkisdabro/gtm-templates-ipmeta-ga4'],
    [
      'ascribe.to',
      'https://ascribe.to/?utm_source=henriksoderlund&utm_medium=referral&utm_campaign=portfolio&utm_content=perth-proof-link',
    ],
    ['Agency automation build', '/consultancy#case-study'],
  ]);
});

test('no skill on the expertise page is cut off on a 320px phone in the dark theme', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/expertise');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.evaluate(() => document.fonts.ready);
  const overruns = await page.locator('.skill-line li').evaluateAll((items) =>
    items.flatMap((item) => {
      const text = document.createRange();
      text.selectNodeContents(item);
      const { right } = text.getBoundingClientRect();
      const column = item.closest('.skill-row')!.getBoundingClientRect().right;
      return right > column + 1 ? [`${item.textContent}: ${Math.round(right)} of ${Math.round(column)}`] : [];
    })
  );
  expect(overruns).toEqual([]);
});

test('the Perth diagram can be reached by keyboard in a window too narrow for it', async ({ page }) => {
  await page.goto('/perth-analytics-consultant');
  // Safari does not make a scrolling area focusable by itself.
  await expect(page.getByRole('region', { name: 'Server-side tagging diagram' })).toHaveAttribute('tabindex', '0');
});
