import { bindings, defineConfig, triggers } from 'cf/config';

export default defineConfig(({ mode }) => ({
  worker: {
    name: 'henriksoderlund-website-v2',
    compatibilityDate: '2026-03-01',
    compatibilityFlags: ['nodejs_compat'],
    entrypoint: './src/worker.ts',
    // Issues groups crashes, 5xx responses and console.error calls in the
    // dashboard, so a visitor's failed contact message shows up there.
    observability: { enabled: true, issues: { enabled: true } },
    // The Worker must see every request, prerendered pages included: they get
    // their security headers and CSP nonce there. Not in dev, where it would
    // answer Vite's own asset requests with a 404.
    assets: { runWorkerFirst: mode === 'production' },
    // The www custom domain is set in the Cloudflare dashboard, not here.
    triggers: [triggers.fetch({ pattern: 'henriksoderlund.com/*', zone: 'henriksoderlund.com' })],
    env: {
      TURNSTILE_SITE_KEY: bindings.text('0x4AAAAAACxasQskYMJsn7bk'),
      TURNSTILE_SECRET_KEY: bindings.secret(),
      CONTACT_SYNTHETIC_TOKEN: bindings.secret(),
      EMAIL: bindings.sendEmail({
        allowedSenderAddresses: ['noreply@henriksoderlund.com'],
        allowedDestinationAddresses: ['admin@henriksoderlund.com', 'admin+synthetic@henriksoderlund.com'],
      }),
    },
  },
}));
