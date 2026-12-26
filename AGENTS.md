# henriksoderlund-website-v2

Henrik Soderlund's professional portfolio site, live at <https://www.henriksoderlund.com>. Astro on Cloudflare Workers, with a custom Worker entry (`src/worker.ts`) wrapping the Astro handler.

Copy on this site is Henrik's own and is not yours to improve. SEO, structure and formatting fixes are fine; ask before changing wording.

## Build and deploy

`pnpm run dev` and `pnpm run preview` both run `src/worker.ts`; preview serves the last build. Trailing slashes behave differently in dev.

Production deploys from GitHub Actions on push to `main`. Do not deploy by hand: CI's artifact verification is the guard against the 0-byte-HTML failure below, and Cloudflare's own auto-build must stay disabled to avoid racing it.

**Server secrets must stay `optional: true` in the `astro.config.mjs` env schema.** The Cloudflare adapter's prerender subprocess reads secrets from `.dev.vars`, not from the process environment. CI has no `.dev.vars`, so a required secret throws `EnvInvalidVariables` inside prerendering, writes 0-byte HTML for every page, and still exits 0. Runtime validation for `TURNSTILE_SECRET_KEY` and `CONTACT_SYNTHETIC_TOKEN` belongs in `src/actions/index.ts` instead. This shipped an undetected full-site outage once already.

`output: 'server'` is likewise mandatory - Astro Actions need a server runtime, and the contact form is an Action. Pages opt into static delivery individually with `export const prerender = true`.

## The Worker is where the edges live

Astro middleware does not run for prerendered pages on Cloudflare: the asset binding serves them via `env.ASSETS.fetch()` and never enters the render pipeline. So anything that must apply to every response lives in `src/worker.ts`, not in middleware.

- **Redirects** go in the `REDIRECTS` map in `src/worker.ts`. Astro's `redirects` config and `public/_redirects` both produce a 200 rewrite here, not a 301, because the asset binding intercepts first.
- **`'unsafe-eval'` in the CSP is deliberate.** The GTM container has a Custom JavaScript variable (`cjs - hit timestamp`), and GTM runs those through eval: without `'unsafe-eval'` they silently resolve to `undefined`. Removing it is the obvious hardening move and the wrong one, unless that variable is first rebuilt as a custom template.
- **`/wro1/*` is the Google tag gateway path**, proxied to Google by `tagGateway()` in `src/worker.ts`; only the apex redirect may run before it. Cloudflare's dashboard integration must stay off: it answers the path first and injects unnonced scripts into every page, even with "Set up tag" off. Do not allowlist those scripts. Switching it on is the emergency rollback if the proxy breaks. Only `www.henriksoderlund.com` loads the Live container; every other host loads Staging, by allowlist in `BaseLayout.astro`.
- **`run_worker_first` must not appear in the source `wrangler.json`.** The Cloudflare Vite plugin picks it up in dev and routes Vite's own assets through the Worker, 404ing everything. `scripts/patch-wrangler.mjs` adds it to the built config only.

Rate limiting is Cloudflare WAF dashboard configuration, not code - do not look for it in the repo.

## Generated text

`/llms.txt`, `/llms-full.txt` and the per-page `*.md` endpoints are plain-text contracts. Run generated text through `removeEmojis()` (`src/utils/removeEmojis.ts`) and transliterate rather than emit non-ASCII: `oe` for `ö`, straight quotes, hyphens.

## Deeper docs

- `docs/LOCAL-WORKER-TESTING.md` - running the Worker locally to check redirects, headers, CSP or the contact form. Read it before running Wrangler by hand.
- `docs/CONTENT-AND-SEO.md` - editing structured data, Open Graph, sitemap priorities, the llms.txt endpoints, or writing site copy.
- `docs/DEPLOYMENT.md` - changing the CI workflow or the Cloudflare-side deployment setup.
- `docs/LEAD-CAPTURE-TESTS.md` - touching the contact form, its email sending, a CTA or any dataLayer event. The suite gates deploys and fails on GTM drift by design.
- `docs/UTM-TAXONOMY.md` - tagging any inbound link Henrik controls; `utm_medium` values outside GA4's recognised set land the session in Unassigned.
