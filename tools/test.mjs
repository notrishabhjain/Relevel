#!/usr/bin/env node
/* The whole test suite. Each suite gets its own dev server on a free port,
   backed by a fresh in-memory Postgres, so version numbers and seeded content
   are the same whether you run one suite or both, and in any order.

   `node tools/test.mjs`  |  `node tools/test.mjs api`  |  `... browser` */

import { spawn } from 'node:child_process';
import { startFakeGithub } from './fake-github.mjs';
import net from 'node:net';

const freePort = () => new Promise(res => {
  const s = net.createServer();
  s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => res(p)); });
});

async function withServer(fn) {
  const port = await freePort();
  const base = 'http://127.0.0.1:' + port;
  /* the hands-on suite's fake model provider, which the relay may forward to */
  const fakePort = await freePort();
  /* and a stand-in for GitHub's device sign-in (tools/fake-github.mjs) */
  const ghPort = await freePort();
  const fakeGh = await startFakeGithub(ghPort);
  const env = { ...process.env, PORT: String(port), CONTENT_EDITORS: 'localdev', BASE: base,
    FAKE_LLM_PORT: String(fakePort), LLM_EXTRA_BASES: 'http://127.0.0.1:' + fakePort + '/v1',
    GITHUB_CLIENT_ID: 'test-client', GITHUB_BASE: 'http://127.0.0.1:' + ghPort, GITHUB_API_BASE: 'http://127.0.0.1:' + ghPort };
  delete env.GITHUB_CLIENT_SECRET;               // the device flow needs only the client id
  delete env.PGLITE_DIR;                       // always a fresh database
  const server = spawn(process.execPath, ['tools/dev-server.js'],
    { env, stdio: ['ignore', 'ignore', 'inherit'] });
  try {
    for (let i = 0; ; i++) {
      try {
        const j = await (await fetch(base + '/api/health')).json();
        if (j.dbReady) break;
        if (i > 60) throw new Error('database never became ready: ' + JSON.stringify(j));
      } catch (e) {
        if (i > 60) throw e;
        await new Promise(r => setTimeout(r, 500));
      }
    }
    return await fn(env);
  } finally { server.kill('SIGKILL'); fakeGh.close(); }
}

/* The curriculum is data, and its failures are silent — check it before
   spending two minutes booting browsers. */
{
  const code = await new Promise(res =>
    spawn(process.execPath, ['tools/content-check.mjs'], { stdio: 'inherit' }).on('exit', res));
  if (code) { console.error('\ncontent check failed\n'); process.exit(1); }
}
/* A term with no definition anywhere is the commonest reason a reader stops. */
{
  const code = await new Promise(res =>
    spawn(process.execPath, ['tools/jargon-check.mjs'], { stdio: 'inherit' }).on('exit', res));
  if (code) { console.error('\njargon check failed\n'); process.exit(1); }
}

/* Every chapter's reading list: the real world and the research. */
{
  const code = await new Promise(res =>
    spawn(process.execPath, ['tools/reading-check.mjs'], { stdio: 'inherit' }).on('exit', res));
  if (code) { console.error('\nreading check failed\n'); process.exit(1); }
}

/* What a deploy does to a database that already exists — the failure that
   looked like green CI and a stale live app. */
{
  const code = await new Promise(res =>
    spawn(process.execPath, ['tools/seed-test.mjs'], { stdio: 'inherit' }).on('exit', res));
  if (code) { console.error('\nseeding check failed\n'); process.exit(1); }
}

/* The figures: complete in both languages, and on every page that should have one. */
{
  const code = await new Promise(res =>
    spawn(process.execPath, ['tools/fig-check.mjs'], { stdio: 'inherit' }).on('exit', res));
  if (code) { console.error('\nfigure check failed\n'); process.exit(1); }
}

/* The reading edition: its order, its words and its links, before any browser. */
{
  const code = await new Promise(res =>
    spawn(process.execPath, ['tools/book-check.mjs'], { stdio: 'inherit' }).on('exit', res));
  if (code) { console.error('\nbook check failed\n'); process.exit(1); }
}

const only = process.argv[2];
const suites = [['api', 'tools/api-test.mjs'], ['browser', 'tools/browser-test.mjs'], ['book', 'tools/book-test.mjs'], ['plan', 'tools/plan-test.mjs'], ['handson', 'tools/handson-test.mjs'], ['narrate', 'tools/narrate-test.mjs'], ['a11y', 'tools/a11y-test.mjs'], ['apk', 'tools/apk-test.mjs']]
  .filter(([n]) => !only || n === only);
if (!suites.length) { console.error('unknown suite: ' + only); process.exit(2); }

let failed = 0;
for (const [name, file] of suites) {
  console.log('\n════ ' + name + ' ════');
  /* Output is echoed as it comes, and any FAIL line is repeated as a GitHub
     annotation, which stays readable from the check run when the log does not. */
  const code = await withServer(env => new Promise(res => {
    const child = spawn(process.execPath, [file], { env, stdio: ['ignore', 'pipe', 'inherit'] });
    let buf = '';
    child.stdout.on('data', d => {
      process.stdout.write(d);
      buf += d;
      let i;
      while ((i = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, i); buf = buf.slice(i + 1);
        if (process.env.GITHUB_ACTIONS && /FAIL|page error/.test(line))
          console.log('::error title=' + name + '::' + line.trim().replace(/[\r\n%]/g, ' '));
      }
    });
    child.on('exit', res);
  }));
  if (code) failed++;
}
console.log(failed ? '\n' + failed + ' suite(s) failed\n' : '\nall suites passed\n');
process.exit(failed ? 1 : 0);
