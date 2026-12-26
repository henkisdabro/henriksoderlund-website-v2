import { test, expect } from './fixtures';
import { consultationData } from '../../src/data/consultation';
import { expertiseData } from '../../src/data/expertise';
import { perthAnalyticsData } from '../../src/data/perthAnalytics';
import { CALENDLY_URL } from '../../src/data/links';

// The .md twins are each page's plain-text version and feed /llms-full.txt,
// so they must carry what the HTML page shows.

for (const path of ['/consultancy.md', '/llms-full.txt']) {
  test(`${path} carries the consultancy technology stack, quality guarantee and FAQ`, async ({ request }) => {
    const text = await (await request.get(path)).text();
    expect(text).toContain('### Technology Stack\n\n- Asana API for workflow automation');
    expect(text).toContain(`## Quality Guarantee\n\n${consultationData.qualityGuarantee.paragraph}`);
    expect(text).toContain('## Frequently Asked Questions');
    for (const { question, answer } of consultationData.faq.items) {
      expect(text).toContain(`### ${question}\n\n${answer}`);
    }
  });
}

for (const path of ['/expertise.md', '/llms-full.txt']) {
  test(`${path} bolds the skills the expertise page highlights`, async ({ request }) => {
    const text = await (await request.get(path)).text();
    expect(text).toContain('- **GA4**\n');
    expect(text).toContain('- **Claude Code**\n');
    expect(text).toContain('- **Cloudflare Workers**\n');
  });
}

test('/expertise.md leaves every other skill unbolded', async ({ request }) => {
  const lines = (await (await request.get('/expertise.md')).text()).split('\n');
  for (const group of expertiseData.skills.groups) {
    for (const skill of group.skills.filter((s) => !group.core?.includes(s))) {
      expect(lines).toContain(`- ${skill}`);
    }
  }
});

test('/perth-analytics-consultant.md links each thing it invites the reader to check', async ({ request }) => {
  const text = await (await request.get('/perth-analytics-consultant.md')).text();
  expect(text).toContain('[IPmeta Tag Template](https://github.com/henkisdabro/gtm-templates-ipmeta-ga4)');
  expect(text).toContain('[ascribe.to](https://ascribe.to)');
  expect(text).toContain('[Agency automation build](https://www.henriksoderlund.com/consultancy#case-study)');
});

test('/index.html.md carries every homepage paragraph', async ({ page, request }) => {
  // The page and its twin are typed separately. The twin is ASCII with
  // markdown links; the page has typographic characters and plain link text.
  const plain = (s: string) => s.replace(/\s+/g, ' ').trim();
  const twin = plain((await (await request.get('/index.html.md')).text()).replace(/\[([^\]]+)\]\([^)]+\)/g, '$1'));
  await page.goto('/');
  const paragraphs = (await page.locator('.home-page p').allTextContents()).map(plain);
  expect(paragraphs.length).toBeGreaterThan(4);
  for (const paragraph of paragraphs) expect(twin).toContain(paragraph);
});

for (const path of ['/index.html.md', '/consultancy.md', '/perth-analytics-consultant.md', '/contact.md']) {
  test(`${path} links the booking page and the contact form`, async ({ request }) => {
    const text = await (await request.get(path)).text();
    expect(text).toContain(`](${CALENDLY_URL})`);
    expect(text).toContain('](https://www.henriksoderlund.com/contact)');
  });
}

test('/perth-analytics-consultant.md carries the server-side tagging section and the closing invitation', async ({ request }) => {
  const text = await (await request.get('/perth-analytics-consultant.md')).text();
  expect(text).toContain('## How server-side tagging changes the path\n\nFour requests leave the browser');
  expect(text).toContain(`## Start with a conversation\n\n${perthAnalyticsData.cta.paragraph}`);
});

test('/expertise.md links the work each skill group can be seen in', async ({ request }) => {
  const text = await (await request.get('/expertise.md')).text();
  for (const { name, proof } of expertiseData.skills.groups) {
    if (!proof) continue;
    expect(text).toContain(
      `### ${name}\n\nSeen in [${proof.text}](https://www.henriksoderlund.com${proof.href})\n\n`
    );
  }
});
