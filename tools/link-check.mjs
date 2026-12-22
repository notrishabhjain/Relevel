/* Opens every outside link the course gives a learner and reports the dead ones.
   `node tools/link-check.mjs` (needs the open internet; .github/workflows/links.yml
   runs it every week). `--list` prints the links without opening them.

   Dead means the site itself says the page is gone (404, 410) or its name no
   longer exists. A site that refuses robots, or is slow, proves nothing about
   the page, so it is listed as "could not check" and does not fail the run. */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root = new URL('..', import.meta.url).pathname;
const files = ['src', 'book', 'plan', 'worksheet'].flatMap(function walk(p) {
  const f = path.join(root, p);
  return fs.statSync(f).isDirectory() ? fs.readdirSync(f).flatMap(x => walk(path.join(p, x))) : /\.(m?js|md|json)$/.test(p) ? [p] : [];
});
/* addresses a program calls, and the site itself: not pages to read */
const SKIP = [/^http:\/\/www\.w3\.org\/2000\/svg/, /…|example\.|localhost|\$\{|YOUR|<|\{/, /^https:\/\/cdn\./, /^https:\/\/api\./, /\/v1$|\/v1beta\/openai$/,
  /^https:\/\/aifromzero\.vercel\.app/, /^https:\/\/github\.com\/(settings|login)/, /linkedin\.com\/(profile\/add|sharing)/, /\/pyodide\/v$/];
const links = new Map();
/* the reading lists put some addresses together from a base and an ending, so
   they are read as the app reads them, not out of the source text */
{ const ctx = { window: {} }; vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(root, 'src/data/reading.js'), 'utf8'), ctx);
  for (const [id, list] of Object.entries(ctx.window.READING)) for (const r of list) { if (!links.has(r[3])) links.set(r[3], new Set()); links.get(r[3]).add('reading list of ' + id); } }
for (const f of files) if (f !== 'src/data/reading.js') for (const m of fs.readFileSync(path.join(root, f), 'utf8').matchAll(/https?:\/\/[^\s"'<>`\\|]+/g)) {
  let u = m[0].replace(/[.,;:*]+$/, '');
  while (/[)\]]$/.test(u) && (u.match(/[)\]]/g) || []).length > (u.match(/[([]/g) || []).length) u = u.slice(0, -1);
  u = u.replace(/&amp;/g, '&').replace(/[.,;:]+$/, '');
  if (!/^https?:\/\/[^/]+\.[a-z]{2,}/i.test(u) || SKIP.some(r => r.test(u))) continue;
  if (!links.has(u)) links.set(u, new Set());
  links.get(u).add(f);
}
if (process.argv.includes('--list')) { for (const u of links.keys()) console.log(u); process.exit(0); }

const sleep = ms => new Promise(r => setTimeout(r, ms));
async function open(u) {
  let last = '';
  for (let i = 0; i < 3; i++) {
    if (i) await sleep(4000 * i);
    try {
      const r = await fetch(u, { redirect: 'follow', signal: AbortSignal.timeout(25000), headers: { 'user-agent': 'Mozilla/5.0 (compatible; course-link-check/1.0)', accept: 'text/html,application/pdf,*/*' } });
      const type = r.headers.get('content-type') || '', body = /html/.test(type) ? (await r.text()).slice(0, 200000) : (r.body && await r.body.cancel(), '');
      const title = ((body.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '').replace(/\s+/g, ' ').trim().slice(0, 110);
      if (r.ok) return { state: 'ok', code: r.status, title, final: r.url };
      last = String(r.status);
      if (r.status === 404 || r.status === 410) return { state: 'dead', code: r.status, title };
    } catch (e) {
      last = (e.cause && e.cause.code) || e.name;
      if (last === 'ENOTFOUND' && i === 2) return { state: 'dead', code: 'no such site' };
    }
  }
  return { state: 'unsure', code: last };
}
/* one site at a time gets one request at a time, a second apart */
const hosts = new Map();
for (const u of links.keys()) { const h = new URL(u).host; hosts.set(h, [...(hosts.get(h) || []), u]); }
const queue = [...hosts.values()], res = [];
await Promise.all(Array.from({ length: 16 }, async () => {
  for (let list; (list = queue.shift());) for (const u of list) { res.push({ u, ...(await open(u)) }); await sleep(1000); }
}));
res.sort((a, b) => a.u < b.u ? -1 : 1);
const by = s => res.filter(r => r.state === s), where = r => [...links.get(r.u)].slice(0, 3).join(', ');
for (const r of by('ok')) console.log('ok      ', r.u, '|', r.title, r.final && r.final.replace(/\/$/, '') !== r.u.replace(/\/$/, '') ? '| now ' + r.final.slice(0, 160) : '');
for (const r of by('unsure')) console.log('unsure  ', r.code, r.u);
for (const r of by('dead')) console.log('DEAD    ', r.code, r.u, '|', where(r));
const line = `${res.length} links: ${by('ok').length} open, ${by('dead').length} dead, ${by('unsure').length} could not be checked`;
console.log('\n' + line);
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### ${line}\n\n` +
  by('dead').map(r => `- **dead (${r.code})** ${r.u} in \`${where(r)}\``).join('\n') + '\n\n' + by('unsure').map(r => `- not checked (${r.code}) ${r.u}`).join('\n') + '\n');
process.exit(by('dead').length ? 1 : 0);
