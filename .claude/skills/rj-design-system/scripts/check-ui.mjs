#!/usr/bin/env node
// Opens real pages and checks them against the design system, in every state a visitor can reach:
// menu open, each tab, popover, fold and dialog; phone, tablet and desktop; light and dark.
//   node check-ui.mjs http://localhost:3000/ http://localhost:3000/settings
//   options: --widths 390,820,1280   --themes light,dark   --shots <folder>   --look teal,xlarge,roomy
// Needs Playwright (npm i -D playwright). Prints "ok" or one line per problem, and then exits 1.
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { mkdirSync } from 'node:fs';

let chromium;
for (const from of [join(process.cwd(), 'x.js'), import.meta.url]) { try { ({ chromium } = createRequire(from)('playwright')); break; } catch { /* try the next place */ } }
if (!chromium) { console.error('Playwright is missing: npm i -D playwright && npx playwright install chromium'); process.exit(2); }
const args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf('--' + n); return i < 0 ? d : args.splice(i, 2)[1]; };
const widths = opt('widths', '390,820,1280').split(',').map(Number), themes = opt('themes', 'light,dark').split(','), shots = opt('shots', ''), choice = opt('look', '').split(',');
if (!args.length) { console.error('Give at least one address.'); process.exit(2); }
if (shots) mkdirSync(shots, { recursive: true });

/* runs in the page: what is on screen now */
const inspect = () => {
  /* 44px under a finger; with a mouse on a wide window the compact look goes down to the token */
  const tap = Math.min(44, innerWidth >= 860 && matchMedia('(pointer:fine)').matches ? parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--rj-tap')) || 44 : 44) - .5;
  const out = [], W = document.documentElement.clientWidth, H = innerHeight, say = (k, m) => out.push(k + ': ' + m);
  const text = (e) => (e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 36), tag = (e) => e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/)[0] : '');
  const modal = document.querySelector('dialog:modal'), over = modal || document.querySelector('.rj-pop:not([hidden])') || document.querySelector('.rj-nav.is-open'), scope = over || document.body;
  const seen = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && !e.closest('[hidden]') && (!e.checkVisibility || e.checkVisibility()); };
  const name = (e) => (e.getAttribute('aria-label') || (e.getAttribute('aria-labelledby') || '').split(' ').map((i) => document.getElementById(i)?.textContent || '').join(' ') || [...(e.labels || [])].map((l) => l.textContent).join(' ') || e.textContent || e.title || '').trim();
  if (document.documentElement.scrollWidth > W + 1) say('sideways scroll', `${document.documentElement.scrollWidth}px of content in ${W}px`);
  const ids = [...document.querySelectorAll('[id]')].map((e) => e.id); new Set(ids.filter((x, i) => ids.indexOf(x) !== i)).forEach((x) => say('id used twice', x));
  if (!over) {
    let last = 0; const heads = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter((h) => !h.closest('dialog,[hidden]'));
    if (heads.filter((h) => h.tagName === 'H1').length !== 1) say('headings', 'a page needs exactly one h1');
    for (const h of heads) { const n = +h.tagName[1]; if (n > last + 1) say('headings', `h${last} is followed by h${n} "${text(h)}"`); last = n; }
  }
  for (const e of scope.querySelectorAll('button,a[href],input:not([type=hidden]),select,textarea,summary')) {
    if (!seen(e)) continue;
    if (!name(e)) say('no name', tag(e));
    if (e.matches('input,select,textarea') && !name(e)) say('no label', e.id || tag(e));
    const inline = e.matches('a') && getComputedStyle(e).display === 'inline', box = e.closest('label') || e, r = box.getBoundingClientRect(), after = getComputedStyle(e, '::after');
    if (!inline && !e.closest('[inert]') && !(after.position === 'absolute' && (after.inset === '0px' || parseFloat(after.height) >= tap)) && r.height < tap) say('small target', `${Math.round(r.height)}px high ${tag(e)} "${name(e).slice(0, 30)}"`);
  }
  for (const e of scope.querySelectorAll('[aria-controls],[aria-describedby],[aria-labelledby]')) for (const k of ['aria-controls', 'aria-describedby', 'aria-labelledby']) for (const i of (e.getAttribute(k) || '').split(/\s+/)) if (i && !document.getElementById(i)) say('points at nothing', `${k}="${i}"`);
  for (const t of scope.querySelectorAll('table:not([role=presentation])')) if (seen(t)) { if (!t.caption?.textContent.trim()) say('table', 'no caption'); if (t.querySelector('th:not([scope])')) say('table', 'th without scope'); }
  /* text that is really on top, for the contrast check */
  const runs = [], walk = document.createTreeWalker(scope, 4);
  while (walk.nextNode()) {
    const n = walk.currentNode, e = n.parentElement; if (!n.data.trim() || e.closest('script,style,noscript,option') || !seen(e) || e.closest(':disabled,[aria-disabled=true]')) continue;
    const s = getComputedStyle(e), size = parseFloat(s.fontSize), svg = !!e.closest('svg');
    if (!size) continue; const drawn = svg ? size * (e.getScreenCTM?.()?.a ?? 1) : size; if (drawn < 12.9 && !(svg && e.closest('[aria-hidden=true]'))) say(svg ? 'small text in a drawing' : 'small text', `${Math.round(drawn)}px "${text(e)}"`);
    const clip = []; for (let p = e; p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).overflow !== 'visible') clip.push(p.getBoundingClientRect());
    const range = document.createRange(); range.selectNodeContents(n);
    for (const r of [...range.getClientRects()].slice(0, 6)) {
      if (r.width < 4 || r.top < 0 || r.bottom > H || r.left < 0 || r.right > W || clip.some((c) => r.left < c.left - 1 || r.right > c.right + 1 || r.top < c.top - 1 || r.bottom > c.bottom + 1)) continue;
      if (![[0.5, 0.5], [0.02, 0.1], [0.98, 0.1], [0.02, 0.9], [0.98, 0.9]].every(([a, b]) => { const top = document.elementFromPoint(r.x + r.width * a, r.y + r.height * b); return top && (e === top || e.contains(top) || top.contains(e)); })) continue;
      runs.push({ x: r.x, y: r.y, w: r.width, h: r.height, color: svg ? s.fill : s.color, big: size >= 24 || (size >= 18.66 && +s.fontWeight >= 700), t: text(e), k: tag(e) });
    }
  }
  return { out, runs };
};
/* runs in a blank page: compares each run of text with the pixels behind it, so gradients count too */
const compare = async ({ png, runs }) => {
  const img = await createImageBitmap(await (await fetch('data:image/png;base64,' + png)).blob()), c = new OffscreenCanvas(img.width, img.height), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0);
  const p = new OffscreenCanvas(1, 1).getContext('2d', { willReadFrequently: true });
  const rgb = (s) => { p.clearRect(0, 0, 1, 1); p.fillStyle = s; p.fillRect(0, 0, 1, 1); const d = p.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const lum = (c) => { const f = c.map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
  const bad = new Set();
  for (const r of runs) {
    const f = rgb(r.color); let worst = 99;
    for (const fx of [0.02, 0.25, 0.5, 0.75, 0.98]) for (const fy of [0.3, 0.7]) {
      const b = [...x.getImageData(Math.min(img.width - 1, Math.round(r.x + r.w * fx)), Math.min(img.height - 1, Math.round(r.y + r.h * fy)), 1, 1).data].slice(0, 3);
      const l = [lum([0, 1, 2].map((i) => f[i] * f[3] + b[i] * (1 - f[3]))), lum(b)].sort((m, n) => n - m); worst = Math.min(worst, (l[0] + 0.05) / (l[1] + 0.05));
    }
    if (worst < (r.big ? 3 : 4.5) - 0.02) bad.add(`contrast: ${worst.toFixed(2)} ${r.k} "${r.t}"`);
  }
  return [...bad];
};

const found = new Map(); let states = 0, runsSeen = 0;
const browser = await chromium.launch({ args: ['--no-sandbox'] });
const jobs = args.flatMap((url) => widths.flatMap((w) => themes.map((t) => [url, w, t])));
async function run([url, width, theme]) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce', colorScheme: theme });
  const page = await ctx.newPage(), lab = await ctx.newPage(); const where = `${new URL(url).pathname} ${width}px ${theme}`;
  const add = (m, state) => { const k = m; if (!found.has(k)) found.set(k, new Set()); found.get(k).add(`${where}${state ? ', ' + state : ''}`); };
  page.on('pageerror', (e) => add('script error: ' + e.message)); page.on('console', (m) => m.type() === 'error' && add('console: ' + m.text().slice(0, 120)));
  const load = async () => { await page.goto(url, { waitUntil: 'networkidle' }); await page.evaluate((t) => { t === 'dark' ? document.documentElement.setAttribute('data-theme', 'dark') : document.documentElement.setAttribute('data-theme', 'light'); document.documentElement.classList.toggle('dark', t === 'dark'); }, theme); await page.evaluate((l) => ['colour', 'text', 'space'].forEach((k, i) => l[i] && document.documentElement.setAttribute('data-' + k, l[i])), choice); await page.evaluate(() => document.fonts.ready); };
  const still = () => [scrollX, scrollY, document.documentElement.scrollHeight, document.querySelector('nav')?.className].join();
  const look = async (state, whole) => {
    states++; const max = whole ? await page.evaluate(() => document.documentElement.scrollHeight) : 1;
    for (let y = 0; y < max; y += 780) {
      if (whole) await page.evaluate((v) => scrollTo(0, v), y); await page.waitForTimeout(60);
      // the colours and the picture must show the same moment: do both again if the page moved in between
      let r, png; for (let again = 0; again < 4; again++) {
        const at = await page.evaluate(still); r = await page.evaluate(inspect); if (shots && y === 0 && !again) await page.screenshot({ path: join(shots, `${where} ${state || 'start'}`.replace(/[^\w]+/g, '-').replace(/^-/, '') + '.png') });
        const css = await page.addStyleTag({ content: '*,*::placeholder{color:transparent!important;-webkit-text-fill-color:transparent!important;caret-color:transparent!important;text-decoration-color:transparent!important}svg text{fill:transparent!important}' });
        png = (await page.screenshot({ scale: 'css' })).toString('base64'); await css.evaluate((e) => e.remove());
        if (await page.evaluate(still) === at) break; await page.waitForTimeout(120);
      }
      r.out.forEach((m) => add(m, state)); runsSeen += r.runs.length;
      (await lab.evaluate(compare, { png, runs: r.runs })).forEach((m) => add(m, state));
    }
  };
  await load(); await look('', true);
  const menu = await page.$('nav button[aria-expanded="false"]');
  if (menu && await menu.isVisible()) {
    await page.evaluate(() => scrollTo(0, 0)); await menu.click(); await page.waitForTimeout(120); await look('menu open');
    if (await menu.getAttribute('aria-expanded') !== 'true') add('menu: aria-expanded does not change');
    await page.keyboard.press('Escape');
  }
  const tabs = await page.locator('[role="tab"][aria-selected="false"]').evaluateAll((l) => l.map((e) => e.id).filter(Boolean));
  for (const id of tabs) { const t = page.locator('#' + CSS_escape(id)); if (!await t.isVisible()) continue; await t.click(); await look('tab ' + id, true); }
  const pops = page.locator('[data-pop][aria-controls]:visible'); for (let i = 0; i < Math.min(await pops.count(), 6); i++) { await pops.nth(i).click(); await look('popover ' + await pops.nth(i).getAttribute('aria-controls')); await page.keyboard.press('Escape'); }
  await page.evaluate(() => document.querySelectorAll('details').forEach((x) => { x.removeAttribute('name'); x.open = true; })); if (await page.locator('details').count()) await look('folds open', true);
  for (const id of await page.locator('dialog[id]').evaluateAll((l) => l.map((e) => e.id))) { await page.evaluate((i) => { document.querySelectorAll('dialog[open]').forEach((x) => x.close()); document.getElementById(i).showModal(); }, id); await look('dialog ' + id); }
  await ctx.close();
}
function CSS_escape(s) { return s.replace(/[^\w-]/g, (c) => '\\' + c); }
const queue = [...jobs]; await Promise.all(Array.from({ length: Math.min(6, jobs.length) }, async () => { while (queue.length) { const j = queue.shift(); try { await run(j); } catch (e) { found.set(`could not finish ${j.join(' ')}: ${e.message.split('\n')[0]}`, new Set(['run'])); } } }));
await browser.close();
if (!runsSeen) found.set('nothing was checked: no text found', new Set(['all']));
for (const [m, w] of found) console.log(`${m}  [${[...w][0]}${w.size > 1 ? `, and ${w.size - 1} more` : ''}]`);
if (!found.size) console.log(`ok: ${states} states, ${runsSeen} pieces of text, ${args.length} page${args.length > 1 ? 's' : ''}`);
process.exit(found.size ? 1 : 0);
