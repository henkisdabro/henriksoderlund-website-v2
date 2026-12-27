# Local Worker testing

Three ways to run `src/worker.ts` locally, for checking redirects, security headers and the CSP:

| Command | What it runs | Use it for |
|---|---|---|
| `pnpm run dev` | the Worker on Vite's dev server | everyday work |
| `pnpm run preview` | the built Worker, after `pnpm run build` | a look at the build |
| `node tests/e2e/serve-worker.mjs` | a copy of the built Worker, with test secrets and simulated email | anything the contact form or a test touches |

```bash
pnpm run build
node tests/e2e/serve-worker.mjs 8810 1x0000000000000000000000000000000AA   # http://127.0.0.1:8810
```

The second argument is Turnstile's always-pass test secret. To submit the form, also swap the page's site key for the test key, as `tests/e2e/contact-form.spec.ts` does.

## `astro dev` and `astro preview`

- Both listen on `localhost`, **not** `127.0.0.1`: requests to the IP address are refused while the server is up.
- Both go to the background when Astro detects an AI agent, and stay in the foreground in a person's terminal. In the background they return before the port answers, so wait for it. Stop dev with `astro dev stop`; `pkill -f "astro dev"` does not reliably work.

  ```bash
  until curl -sf -o /dev/null http://localhost:4321/; do sleep 1; done
  ```

- Dev answers a trailing slash itself: `/expertise/` is a 404 there, and the Worker's 301 in preview and production.
- Preview serves `.cloudflare/output/`, which the build writes. Without it, preview stops with "No build output found".

## Expected results

- `/` returns 200
- `/skills` returns 301 to `/expertise`
- `/index.xml` returns **410 Gone**, not a redirect - defunct Hugo-era feed paths are in the `GONE` set in `src/worker.ts` deliberately, to avoid Google's soft-404 classification

Redirect `Location` hosts will point at `127.0.0.1:<port>` locally. The naked-domain to-`www` branch in `src/worker.ts` only fires for `hostname === 'henriksoderlund.com'`, so it stays dormant on localhost and resolves to `https://www.henriksoderlund.com` in production.

The authoritative check remains the post-deploy smoke test in `.github/workflows/deploy.yml`, which runs against the deployed site and asserts both status codes and body sizes.
