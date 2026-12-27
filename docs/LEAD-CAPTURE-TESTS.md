# Lead-capture tests

The contact form and the booking CTAs are the site's only conversions, and both have failed silently before. The mail provider's sending domain lost its DKIM record and every submission was refused for months. At the same time, a dataLayer rename left GA4 without a single lead or form error. The deploy smoke test passed throughout: it proved the route existed, not that a message arrived.

This suite checks the outcome instead. It is Playwright, in `tests/e2e/`, with one config and two targets. CI installs only Playwright's Chromium headless shell, without `--with-deps`: GitHub's ubuntu runners already carry Chrome's system libraries, so the install takes ~4 s instead of ~20 s. Full Chrome (`channel: 'chrome'`, preinstalled there) was tried and dropped - no download, but every test ran ~1.5x slower, for a slower job overall. Four specs still run on full Chrome: `bfcache.spec.ts`, `contact-form-back.spec.ts` and `navigation.spec.ts`, because the headless shell has no back/forward cache at all, and `builds-video.spec.ts`. Locally they need Google Chrome installed.

## What runs where

| When | Command | Target | Specs |
|---|---|---|---|
| Every PR and push, **gates the deploy** | `pnpm run test:e2e` | built Worker, served locally | every spec in `tests/e2e/` except `production` |
| After every deploy | `pnpm run test:prod` | www.henriksoderlund.com | every spec in `tests/e2e/` except `contact-form` and `contact-form-back` |
| Daily, 06:00 Perth (`lead-capture-monitor.yml`) | `pnpm run test:prod` | www.henriksoderlund.com | same |

`testIgnore` in `playwright.config.ts` is the source of truth: each target skips what is named there and runs everything else, so a new spec gates both unless it is added there.

The daily run exists because neither of those failures came from a deploy. GitHub switches it off after 60 days without repository activity, and it then has to be enabled again under Actions.

## Local target: the real form, three ways

`serve-worker.mjs` runs a copy of the production build (including `src/worker.ts` and its CSP) three times over:

| Port | Turnstile secret | Proves |
|---|---|---|
| 8801 | always passes | a message reaches `CONTACT_EMAIL` with the right sender, subject and body; the success UI shows; `generate_lead` fires |
| 8802 | always fails | a bot block sends nothing and logs `form_error` as `bot_check`; the synthetic-check path works |
| 8803 | passes, send refused | a send failure shows the mailto fallback, never success, and logs `error_reason` |

A real browser fills the real form. The stand-ins are Turnstile's official test keys and the Email Service local simulator, which records each message in the server log instead of delivering it (`email.ts` reads it back). The server still makes a real siteverify call. The page's built-in site key is swapped for the test key in-flight, because the production key refuses `127.0.0.1`.

Reply-To is the one field the simulator does not record, so no local test covers it.

The three ports are fixed, and a run stops with an "already used" error if one of them is busy: stop the server left there first. Run one suite at a time: a second run in the same worktree still clears the first one's logs. A fresh worktree needs only `pnpm install`; `.dev.vars` is for submitting the form under `astro dev`.

## Production target

- **Synthetic submission.** A POST carrying `X-Synthetic-Check: <CONTACT_SYNTHETIC_TOKEN>` skips the human challenge but nothing else. The Action still calls siteverify and requires the exact `invalid-input-response` rejection, which a valid secret gives a dummy token (a bad secret gives `invalid-input-secret`). It then sends through the real `send_email` binding and sending domain, to `admin+synthetic@henriksoderlund.com` instead of the inbox. A leaked token can reach only that alias, which a Gmail filter archives. The binding's `allowedDestinationAddresses` enforces the same limit at the platform level.
- **Live CSP.** `/contact` loads the Turnstile iframe with zero CSP violations once a field is focused (Turnstile loads on first use of the form, not with the page), with no exceptions. If Cloudflare's injected tag-gateway loader scripts show up as violations, the dashboard tag-gateway integration has been switched back on: turn it off (see AGENTS.md) rather than allowlisting them.
- **Calendly.** The event behind every booking CTA renders and has a bookable time this month or next.

Analytics requests are blocked in every test (`fixtures.ts`; `contact-form-back.spec.ts` blocks outside hosts itself), so runs never count as visits or leads. The dataLayer still fills, and that is what the tests read.

## The GTM contract

`gtm.ts` downloads the published container (`gtm.js?id=GTM-KM56HHS2`) and resolves which GA4 tags fire on each event, and which dataLayer keys they forward. The checks:

- every `event:` pushed anywhere in `src/` fires a GA4 tag, unless it is in `UNTRACKED_EVENTS` with a reason
- no trigger waits for an event nothing in `src/` pushes, which is how a rename shows up
- every key the lead flows actually push at runtime (`generate_lead`, `form_error`, `booking_start`, `booking_complete`) is forwarded by the tag

So the site and the container have to change together, and the order depends on the change:

| Change | Order |
|---|---|
| Rename an event | Give the trigger one regex that matches both names and publish it. Merge the site change. Then set the trigger back to "equals" the new name: the checks skip regex triggers. Two "equals" triggers fail, because one is always left waiting. |
| Add an event | Publish the tag, re-run the pull request's checks, and merge straight after. Until the merge, the daily monitor and any other deploy fail on the waiting trigger. |

## Booking popup

A plain click on any Calendly link opens the booking page in an on-site `<dialog>` (`src/layouts/BaseLayout.astro`) instead of a new tab, because only an embedded booking page can report back. It posts `calendly.event_scheduled` from the `https://calendly.com` origin, which pushes `booking_complete` with the opening CTA's `cta_location` and `link_url` plus `time_to_book_sec`. A modified click (cmd/ctrl/shift) still opens Calendly in a new tab, and that booking goes unmeasured. `cta.spec` stands in for Calendly with a stub that sends the same message from the same origin, and checks the frame passes the CSP (`frame-src https://calendly.com`).

## Secrets

`TURNSTILE_SECRET_KEY` must be set on the Worker (`pnpm exec cf workers secrets update TURNSTILE_SECRET_KEY --worker henriksoderlund-website-v2`); without it the form refuses every message.

`CONTACT_SYNTHETIC_TOKEN` must hold the same value in two places: as a Worker secret (the same command with its name) and as a GitHub Actions secret. The production synthetic test fails in CI if the GitHub one is missing. It skips locally unless you export it.
