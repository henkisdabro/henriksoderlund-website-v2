import { test, expect } from './fixtures';

// What keeps the site in search results: every sitemap page can be indexed
// under its own URL, an unknown URL is a real 404, and the bare domain leads
// to www. Runs against the local build before deploy and against production
// after it.
const production = process.env.E2E_TARGET === 'production';

test('every sitemap page can be indexed under its own URL', async ({ request }) => {
  const sitemap = await (await request.get('/sitemap-0.xml')).text();
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  expect(urls).toContain('https://www.henriksoderlund.com/contact');

  for (const url of urls) {
    const res = await request.get(new URL(url).pathname, { maxRedirects: 0 });
    expect.soft(res.status(), url).toBe(200);
    expect.soft(res.headers()['x-robots-tag'] ?? '', `${url} X-Robots-Tag`).not.toContain('noindex');
    const html = await res.text();
    expect.soft(html.match(/<meta name="robots" content="([^"]*)"/)?.[1] ?? '', `${url} robots meta`).toMatch(/^index\b/);
    expect.soft(html.match(/<link rel="canonical" href="([^"]*)"/)?.[1], `${url} canonical`).toBe(url);
  }
});

test('an unknown URL is a 404', async ({ request }) => {
  expect((await request.get('/does-not-exist')).status()).toBe(404);
});

// The HSTS preload listing needs the header on this redirect too.
test('the bare domain redirects to www with HSTS', async ({ request }) => {
  const path = '/expertise?a=1';
  const res = await request.get(production ? `https://henriksoderlund.com${path}` : path, {
    maxRedirects: 0,
    headers: production ? {} : { Host: 'henriksoderlund.com' },
  });
  expect(res.status()).toBe(301);
  expect(res.headers()['location']).toBe(`https://www.henriksoderlund.com${path}`);
  expect(res.headers()['strict-transport-security']).toContain('includeSubDomains');
});
