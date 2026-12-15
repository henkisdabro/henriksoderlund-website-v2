# Deployment Guide

This document outlines the automated deployment process for the website using GitHub Actions and Cloudflare Workers.

## Automated Deployment

### Overview

The website uses GitHub Actions for automated building and deployment to Cloudflare Workers. The workflow includes:

One job, `build-test-deploy`, runs these in order, so a failure at any step stops the deploy:

1. **Build Process**: Dependencies, linting, Astro check, and Astro build
2. **Verification**: Ensures all required files are generated
3. **Lead-capture tests**: the Playwright suite against the built Worker, in Playwright's Chromium headless shell - see `docs/LEAD-CAPTURE-TESTS.md`
4. **Deployment**: Deploys to Cloudflare Workers (main branch only), then runs the same lead-capture checks against production

### Workflow Triggers

- **Push to `main`**: Full build, verification, and deployment
- **Pull Requests**: Build and verification only (no deployment)

Runs share a concurrency group per ref: pushes to `main` queue behind the running deploy (GitHub keeps only the newest pending run) and are never cancelled mid-deploy, while a new push to a pull request cancels that PR's superseded run.

### Required Setup

#### 1. Disable Cloudflare Automatic Builds

**IMPORTANT**: Cloudflare Workers has automatic builds when connected to GitHub. You must disable this to avoid conflicts:

1. Go to your Cloudflare Workers dashboard
2. Select your worker (`henriksoderlund-website-v2`)
3. Go to **Settings** > **Triggers**
4. Under **Deploy Hooks**, disable "Automatic deployments"
5. Or disconnect the GitHub integration if present

#### 2. GitHub Repository Secrets

Add these secrets to your GitHub repository settings (`Settings` > `Secrets and variables` > `Actions`):

1. **`CLOUDFLARE_API_TOKEN`**
   - Go to [Cloudflare API Tokens](https://dash.cloudflare.com/profile/api-tokens)
   - Create token with "Custom token" template
   - Permissions needed:
     - `Account:Cloudflare Workers:Edit`
     - `Zone:Zone Settings:Read`
     - `Zone:Zone:Read`

2. **`CONTACT_SYNTHETIC_TOKEN`** - must equal the Worker secret of the same name; used by the production synthetic contact-form check

3. **`CLOUDFLARE_ACCOUNT_ID`**
   - Found in Cloudflare dashboard sidebar
   - Or run: `wrangler whoami`

### Workflow Features

#### Build Verification

- Dependency installation with pnpm, frozen lockfile
- Oxlint code quality checks
- Astro check (type checking)
- Astro build process
- Markdown endpoint generation
- File existence verification
- Build artifact inspection

#### Deployment Safety

- Only deploys on successful builds
- Main branch protection
- Separate PR workflow (build-only)
- Detailed deployment summaries

#### IndexNow Submission

After the smoke test, the workflow submits pages whose content changed in the deploy to IndexNow, which passes them to Bing, Yandex and the other participating engines (Google does not take part). It hashes each sitemap page before and after deploying, with the Worker's per-request `nonce` stripped, so an unchanged page is never resubmitted.

The key lives in the workflow and in `public/<key>.txt`, which engines fetch to verify it. It is public by design, not a secret. To rotate it, change both together. A rejected submission is a warning, not a failed deploy.

## Generated Files

The following files are automatically generated during `astro build`:

### Text and Markdown Endpoints

`scripts/verify-build.mjs` is the source of truth: its `textEndpoints` list names every endpoint the build must produce, and the build fails if one is missing or too small. At the time of writing that is:

- `dist/client/llms.txt` and `dist/client/llms-full.txt`
- `dist/client/index.html.md`, `expertise.md`, `builds.md`, `consultancy.md`, `perth-analytics-consultant.md`, `work-experience.md` and `contact.md`

They are generated from the `.md.ts` and `.txt.ts` endpoint files in `src/pages/` and follow the [llms.txt specification](https://llmstxt.org/).

### Sitemap

Generated automatically by the `@astrojs/sitemap` integration.

## No Manual Deployment

Production deploys only from CI, on push to `main`. Do not deploy by hand: the `deploy` script in `package.json` skips `astro check` and the Playwright gate, and a hand deploy can race CI.

## Troubleshooting

### Build Failures

1. **Astro check fails**
   - Run `pnpm run check` locally
   - Fix type errors before pushing

2. **Markdown endpoint generation fails**
   - Verify `.md.ts` files in `src/pages/` are correctly structured
   - Check data imports from `src/data/` directory

3. **Deployment fails**
   - Verify Cloudflare secrets are set correctly
   - Check `wrangler.json` configuration
   - **Most common**: Ensure Cloudflare automatic builds are disabled

### Conflicting Deployments

If you see duplicate deployments or build conflicts:

1. **Check Cloudflare Workers Dashboard**
   - Look for automatic deployments happening simultaneously
   - Disable automatic builds if they're still enabled

2. **GitHub Actions Logs**
   - Check if deployment step completed successfully
   - Look for wrangler command output

3. **Wrangler CLI Debug**

   ```bash
   # Test deployment locally
   pnpm run build
   npx wrangler deploy --dry-run
   ```

### File Verification Errors

`pnpm run build` ends with `scripts/verify-build.mjs`, which checks that the pages, the text
endpoints, the sitemaps and the server files exist under `dist/` and are not empty. The lists are at
the top of that script.

If a `.md` endpoint fails, check the `.md.ts` endpoint files in `src/pages/`.

## Monitoring

### GitHub Actions Dashboard

- View workflow runs in the "Actions" tab
- Each run shows detailed build logs
- The deployment summary lists the live page URLs

### Cloudflare Dashboard

- Monitor deployment status
- View worker analytics
- Check for runtime errors

## Development Workflow

1. **Feature Development**

   ```bash
   git checkout -b feature/new-feature
   # Make changes
   git push origin feature/new-feature
   ```

2. **Pull Request**
   - GitHub Actions runs build verification
   - Review build summary in PR checks
   - No deployment occurs

3. **Merge to Main**
   - Automatic deployment triggered
   - Files generated and deployed
   - Available at production URLs

This ensures a safe, automated deployment process with proper verification at every step.
