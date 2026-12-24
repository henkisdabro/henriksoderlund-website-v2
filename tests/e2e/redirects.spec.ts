import { test, expect } from './fixtures';

// Redirect, trailing-slash and 410 handling in src/worker.ts. Each legacy URL
// must resolve in one hop, keeping campaign parameters and dropping the rest.
// Runs against the local build before deploy and against production after it.
const REDIRECTS: [string, string][] = [
  ['/skills', '/expertise'],
  ['/skills/', '/expertise'],
  ['/blog/x', '/'],
  ['/blog/x/', '/'],
  ['/education.md', '/work-experience.md'],
  ['/index.md', '/index.html.md'],
  ['/skills?utm_source=a&junk=1', '/expertise?utm_source=a'],
  ['/skills/?utm_source=a&junk=1', '/expertise?utm_source=a'],
  ['/blog/x?utm_source=a&junk=1', '/?utm_source=a'],
  ['/blog/x/?utm_source=a&junk=1', '/?utm_source=a'],
  ['/privacy.html', '/privacy'],
  ['/contact.html', '/contact'],
  ['/index.html', '/'],
  ['/index', '/'],
  ['/expertise/index.html/', '/expertise'],
  ['/privacy.html?utm_source=a&junk=1', '/privacy?utm_source=a&junk=1'],
];

for (const [path, target] of REDIRECTS) {
  test(`${path} 301s straight to ${target}`, async ({ request, baseURL }) => {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status()).toBe(301);
    expect(response.headers()['location']).toBe(new URL(target, baseURL).toString());
  });
}

// The first is Google's site verification file, the second the homepage's
// markdown twin.
for (const path of ['/google52d2217b2a4bc22f.html', '/index.html.md']) {
  test(`${path} is served, not redirected`, async ({ request }) => {
    expect((await request.get(path, { maxRedirects: 0 })).status()).toBe(200);
  });
}

for (const path of ['/feed', '/feed/']) {
  test(`${path} is 410 Gone with no redirect first`, async ({ request }) => {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status()).toBe(410);
    expect(response.headers()['x-robots-tag']).toBe('noindex');
  });
}
