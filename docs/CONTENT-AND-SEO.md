# Content and SEO

Rules specific to this site. The house style rules that apply to all of Henrik's projects live in his global config and are not repeated here.

## Voice

Professional, direct, technical without excessive formality. This is a consulting shopfront, so claims are specific and evidenced rather than promotional. Terminology stays uniform across pages, structured data and the markdown endpoints - the same service should not be "consultancy" in one place and "consulting services" in another.

Henrik's positioning is one label everywhere since 20261009: **Independent Technology Consultant**
(title case as a job title in structured data and on Work Experience, lower case in prose). It
replaced "Technology Leader & Automation Architect", "Technology Leader & AI Innovator" and
"Digital Consultant", which had drifted apart across surfaces - do not reintroduce them. The
homepage leads with the problem and the building, not with analytics; the Perth page is where the
GA4 and measurement specialism lives.

## Structured data and social metadata

Generated in `src/layouts/BaseLayout.astro` and `src/components/SEO.astro`:

- **JSON-LD** emits three sitewide nodes from `BaseLayout.astro`: `Person` (`#person` - Perth AU, English and Swedish, education, awards), `ProfessionalService` (`#practice` - address, `areaServed`, `sameAs`, and an offer catalog built from `src/data/consultation.ts`), and `WebSite` (`#website`, authored by `#person` and published by `#practice`).
- `/consultancy` adds two page-scoped nodes: a `Service` (`/consultancy#service`) whose `provider` points at `#practice`, and a `FAQPage` built from `consultationData.faq`. The offer catalog lives only on `#practice` - do not re-declare it on the page `Service`.
- `/perth-analytics-consultant` adds its own `Service` and `FAQPage`. That `Service` carries the page's four-stage ladder as a nested offer catalog. This is the page's own offering, not a re-declaration of the `#practice` catalog, and the page's `WebPage` node names it as `mainEntity`.
- Every node is `@id`-linked rather than repeated, so a change of entity name or service list happens in one place. Validate with the Rich Results Test after touching any of them.
- **Tools and topics** come from `ENTITIES` in `src/data/entities.ts`, linked to Wikidata and Wikipedia via `sameAs`. They feed `knowsAbout` on `#person` and `#practice` and the per-page `mentions` passed to `BaseLayout`. Four rules:
  - List only what the page's visible copy names.
  - Look up a new Wikidata ID with the Wikidata API; do not recall it.
  - Type software as `Thing`, never `SoftwareApplication` or `Product`: Google reads those as listings that need offers and ratings.
  - Do not put `about` on a `Service`: schema.org defines it only on creative works such as `WebPage`.
- **Open Graph** uses `og:type: profile` on the homepage and `website` elsewhere, with a 1200x630 image.
- **Twitter cards** use summary_large_image with creator and site metadata.
- **Canonical links** are self-referential on every page, and the canonical `Link` header is set at the Worker level in `src/worker.ts` for 2xx responses. Both must agree.
- Google Search Console and Ahrefs verification tags live in the layout.

## Internal links

Contextual body links into `/perth-analytics-consultant` carry descriptive anchor text, each different on the page, inside sentences that already talk about the target. `tests/e2e/internal-links.spec.ts` pins each one's `href` and text, so rewording a linked phrase fails the suite - update the table in the same change. Paragraphs in `src/data/workExperience.ts` can carry inline links as `{ text, href }` parts; the `.md` endpoint renders them as absolute markdown links.

## Sitemap priorities

Set in the `serialize` callback in `astro.config.mjs`: home 1.0, expertise / builds 0.9, consultancy / perth-analytics-consultant / work-experience / contact 0.8, privacy 0.3, anything else 0.5. A new page with no entry in the priority map silently gets 0.5 - add it deliberately.

## Analytics

- **GTM** container `GTM-KM56HHS2`, loaded first-party through the Google tag gateway measurement path `/wro1/gtm.js`, which `src/worker.ts` proxies to Google's origin, `fps.goog`.
- **dataLayer** is initialised in `BaseLayout.astro` before GTM loads, with production/development detection based on hostname.
- **Contact form events** are pushed from `src/components/ContactForm.astro`, all of them carrying `form_name: 'contact'`:
  - **`generate_lead`** on a successful submit, with `form_location` (the pathname).
  - **`contact_form_start`** on the first focus or input, at most once per session. The guard is a `sessionStorage` flag behind a `window` flag, because a validation error is a full render cycle and a per-document flag alone would refire on every correction. It is deliberately not called `form_start`: that is GA4's automatically collected Enhanced Measurement event, and reusing the name commingles the two.
  - **`form_error`** on any rejected submit except a resend of a message already sent, with `error_type` (`validation`, `bot_check` or `server`), `error_code`, `error_reason` (the server's own message for non-validation errors, such as `Failed to send email (E_SENDER_NOT_VERIFIED)`, so GA4 can tell a mail outage from a bot block) and `error_fields` - a comma-joined list of field NAMES only. No submitted value ever reaches the dataLayer.
  - **`turnstile_outcome`** with `outcome` (`success`, `error`, `expired` or `timeout`) and, where the widget supplies one, `error_code`. Turnstile loads on the first focus, pointer down or input in the form, so this counts visitors who started the form, not every `/contact` view. The callbacks live in the contact form's own closure, which also listens for the `site:theme` CustomEvent and does the remove()/render() pair itself, so a theme-triggered re-render keeps them.
  - Duplicate conversions are stopped in three places. The submit guard blocks a second click. The `contact_sent` cookie, checked before Turnstile, answers a refresh with "Message already sent", which pushes nothing. Going Back or Forward to a result page pushes nothing, because both pushes check the navigation type. Turnstile's single-use token is the last barrier when the cookie is missing.
- **Adding or renaming a dataLayer event is a GTM change too.** `tests/e2e/gtm-contract.spec.ts` reads the published container and fails CI until a GA4 tag fires on the new name and forwards its keys, or the event is listed in `UNTRACKED_EVENTS` in `tests/e2e/gtm.ts` with a reason. "The GTM contract" in `docs/LEAD-CAPTURE-TESTS.md` gives the order to publish in.
- Cloudflare Insights provides platform-level observability; the CSP allows `cloudflareinsights.com`.
- **Inbound links Henrik controls are UTM-tagged** to the convention in `docs/UTM-TAXONOMY.md`. `utm_medium` must be a value GA4's default channel grouping recognises, or the session lands in Unassigned.

## AI-readable endpoints

- `/llms.txt` - curated entry point with an ASCII logo and a page directory.
- `/llms-full.txt` - the whole site concatenated for LLM consumption.
- `/<page>.md` - per-page markdown, generated by the `*.md.ts` endpoints in `src/pages/` from the same `src/data/` sources the pages use, except home and contact: their text is typed separately in the endpoint, so change both. `src/worker.ts` also serves it at the page's own URL to any request with `Accept: text/markdown` (Markdown for Agents), and every HTML page's `Link` header carries `rel="describedby"` to `/llms.txt` plus `rel="alternate"` to its twin. Cloudflare's zone-level Markdown for Agents setting would convert the HTML instead; the hand-written twins are better, so leave it off.
- `robots.txt` carries explicit AI-crawler rules and a `Content-Signal` line (search, AI input and AI training all `yes`) in both groups.

All of these are plain text. `removeEmojis()` in `src/utils/removeEmojis.ts` enforces that automatically - both `markdownResponse()` and `plainTextResponse()` run every endpoint through it, so it strips emoji, transliterates `ö` to `oe` and the other Scandinavian vowels to digraphs, folds smart quotes and dashes (em dash to a spaced hyphen, en dash to a plain one), and drops anything still outside printable ASCII. Rendered HTML pages keep Henrik's original typography; only generated text is folded, so fix encoding in that helper rather than in `src/data/`. Verify by fetching the endpoint rather than by reading the source, since the failure mode is encoding that only shows up over the wire.
