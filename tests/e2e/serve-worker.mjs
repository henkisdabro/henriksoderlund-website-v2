// Serves the *built* Worker for the local E2E suite: the same build CI
// deploys, including src/worker.ts and its CSP, with test secrets, simulated
// email and its own state, which `pnpm run preview` does not offer.
//
//   node tests/e2e/serve-worker.mjs <port> <turnstile-secret> [--send-fails]
//
// --send-fails restricts the email binding to a recipient the form never
// uses, so every send is refused the way a broken sending domain would be.
//
// Each instance runs a copy of the build, so the one that gets deployed is
// never edited, instances share no state, and a developer's .dev.vars, which
// is read from the project root, never reaches a test run.
//
// Email Service sends are simulated locally: each message is printed and its
// body written to a file. The output is teed to test-results/ so the tests can
// read back exactly what would have been emailed.

import { cpSync, createWriteStream, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { stripVTControlCharacters } from 'node:util';
import cloudflare from '@astrojs/cloudflare';
import { preview } from 'astro';
import { WORKER_ROOT } from '../../scripts/strip-prerender-nonce.mjs';

const [port, turnstileSecret, mode] = process.argv.slice(2);

mkdirSync('test-results', { recursive: true });
const log = createWriteStream(`test-results/worker-${port}.log`);
for (const stream of [process.stdout, process.stderr]) {
  const write = stream.write.bind(stream);
  stream.write = (chunk, ...rest) => {
    // Playwright and CI turn colours on; the codes would break the tests' parsing.
    log.write(stripVTControlCharacters(Buffer.from(chunk).toString()));
    return write(chunk, ...rest);
  };
}

const root = `.cloudflare/e2e/${port}`;
const configPath = `${root}/${WORKER_ROOT}/worker.config.json`;
rmSync(root, { recursive: true, force: true });
cpSync('.cloudflare/output', `${root}/.cloudflare/output`, { recursive: true });

const config = JSON.parse(readFileSync(configPath, 'utf-8'));
config.env.TURNSTILE_SECRET_KEY = { type: 'text', value: turnstileSecret };
config.env.CONTACT_SYNTHETIC_TOKEN = { type: 'text', value: 'e2e-synthetic-token' };
if (mode === '--send-fails') {
  config.env.EMAIL.allowedDestinationAddresses = ['nobody@example.invalid'];
}
writeFileSync(configPath, JSON.stringify(config));

await preview({
  configFile: false,
  root,
  output: 'server',
  session: false,
  // Off, because instances starting together race for the same inspector port.
  adapter: cloudflare({ inspectorPort: false }),
  // The apex redirect test sends the bare domain as its Host.
  server: { host: '127.0.0.1', port: Number(port), allowedHosts: ['henriksoderlund.com'] },
});
