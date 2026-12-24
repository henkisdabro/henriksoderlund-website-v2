import { test, expect } from './fixtures';

// Runs against the local build before deploy and against production after it.

test('the Perth page prints its service and symptom headings', async ({ page }) => {
  await page.goto('/perth-analytics-consultant');
  await page.emulateMedia({ media: 'print' });
  const headings = page.locator('.fold-trigger');
  await expect(headings).toHaveCount(8);
  for (const heading of await headings.all()) await expect(heading).toBeVisible();
});
