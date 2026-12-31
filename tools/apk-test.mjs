/* The Android app (android/), checked without a phone (Dec 2026).

   1. The rules that pick which packed file answers which address
      (android/src/.../Paths.java), on a normal JVM.
   2. The app itself, simulated: the files the APK packs (build/android/assets,
      made by `node android/build.mjs`) are served by the same Java rules
      (android/test/SimServer.java) to a browser that says it is the app, with
      every other address cut off, as on a phone in airplane mode. Every module
      has to open, the app bar has to join them, downloads and printing have to
      reach the app, and Python has to run from the copy inside the app.

   Skips what it cannot do here (no Java, or the APK not built) and says so. */
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let pass = 0, fail = 0;
const ok = (c, m, extra) => { c ? (pass++, console.log('  ok  ', m)) : (fail++, console.log('  FAIL', m, extra ?? '')); };
const done = () => { console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0); };

console.log('\n— the app’s address rules (Paths.java) —');
const javac = spawnSync('javac', ['-version'], { encoding: 'utf8' });
if (javac.status !== 0) { console.log('  skip: no Java compiler here'); done(); }
const CLS = path.join(R, 'build/apk-test-classes');
fs.rmSync(CLS, { recursive: true, force: true });
const c = spawnSync('javac', ['-encoding', 'UTF-8', '-d', CLS, 'android/src/com/aifromzero/app/Paths.java', 'android/src/com/aifromzero/app/When.java', 'android/src/com/aifromzero/app/Updates.java', 'android/test/PathsTest.java', 'android/test/SimServer.java'], { cwd: R, encoding: 'utf8' });
ok(c.status === 0, 'the rules and their tests compile', c.stderr);
if (c.status !== 0) done();
const t = spawnSync('java', ['-cp', CLS, 'com.aifromzero.app.PathsTest'], { encoding: 'utf8' });
const lines = (t.stdout || '').split('\n').filter(l => /^\s+(ok|FAIL)/.test(l));
lines.forEach(l => { const good = /^\s+ok/.test(l); ok(good, 'Paths: ' + l.replace(/^\s+(ok|FAIL)\s+/, '')); });
ok(t.status === 0 && lines.length >= 15, 'every address rule holds', t.stdout + t.stderr);

const ASSETS = path.join(R, 'build/android/assets');
if (!fs.existsSync(path.join(ASSETS, 'site/app/index.html'))) { console.log('\n  skip the app in a browser: build it first (node build.js && node android/build.mjs)'); done(); }

console.log('\n— the app, offline, every module —');
const PORT = 8795, TOKEN = 'tok-' + Math.random().toString(36).slice(2), BASE = 'http://127.0.0.1:' + PORT;
const sim = spawn('java', ['-cp', CLS, 'com.aifromzero.app.SimServer', ASSETS, String(PORT), TOKEN], { stdio: ['ignore', 'pipe', 'inherit'] });
await new Promise((res, rej) => { sim.stdout.on('data', d => /sim: serving/.test(String(d)) && res()); sim.on('exit', code => rej(new Error('sim exited ' + code))); setTimeout(() => rej(new Error('sim did not start')), 15000); });
const { chromium } = await import('playwright');
const HERE = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(fs.existsSync(HERE) ? { executablePath: HERE } : {});
try {
  const ctx = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36 AIFZApp/test',
    viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, serviceWorkers: 'block'
  });
  const outside = [];
  await ctx.route('**/*', r => { const u = r.request().url(); if (u.startsWith(BASE)) return r.continue(); outside.push(u); return r.abort(); });
  /* what MainActivity adds to every page: the bridge, as window.AIFZAndroid */
  await ctx.addInitScript(() => {
    window.__saved = []; window.__printed = null;
    window.AIFZAndroid = { version: () => 'test', saveFile: (t, n, m, b) => window.__saved.push({ t, n, m, len: b.length }), print: (t, title) => { window.__printed = [t, title]; },
      focus: (t, a, b, c) => { (window.__focus = window.__focus || []).push({ t, a, b, c }); }, focusOff: () => {}, notifyState: () => 'on', askNotify: () => {}, focusShown: () => (window.__focus || []).length > 0 };
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const dockOn = () => page.evaluate(() => (document.querySelector('.aifz-dock .on') || {}).dataset?.tab);

  await page.goto(BASE + '/app/');
  await page.waitForSelector('.rj-home h1');
  await page.waitForSelector('.aifz-dock');
  const home = await page.evaluate(() => ({ tabs: [...document.querySelectorAll('.aifz-dock [data-tab]')].map(a => a.dataset.tab), app: document.documentElement.classList.contains('aifz-app'),
    token: window.__AIFZ_TOKEN, signIn: /Sign in to keep your work/.test(document.body.innerText) }));
  ok(home.app && home.tabs.join() === 'today,course,story,worksheet,more' && await dockOn() === 'today', 'the app opens on Today, with one bar for every module', JSON.stringify(home));
  ok(home.token === TOKEN, 'the page carries the bridge token the app put in it');
  ok(!home.signIn, 'no sign-in offer: the app keeps your work on the phone');
  /* the app's own address has no backend: the course content and the model relay answer so at once */
  const api = await page.evaluate(async () => { const r = await fetch('/api/content'); return [r.status, (await r.json()).app]; });
  ok(api[0] === 404 && api[1] === true, 'the backend’s addresses answer at once that there is none', JSON.stringify(api));
  /* only the account calls leave for the real site (src/apishim.js); here every other address is cut off, so they fail fast and the app carries on */
  const acct = await page.evaluate(async () => ({ shim: !!window.AIFZ_API, health: await fetch('/api/health').then(() => 'answered', () => 'failed fast') }));
  ok(acct.shim && acct.health === 'failed fast', 'account calls go to the real site, and offline they fail fast without breaking the app', JSON.stringify(acct));

  await page.locator('.aifz-dock [data-tab="course"]').click();
  const course = await page.waitForFunction(() => /#\/start/.test(location.hash) && (document.querySelector('.aifz-dock .on') || {}).dataset?.tab === 'course', null, { timeout: 8000 }).then(() => true, () => false);
  ok(course, 'Course opens the course page');

  await page.locator('.aifz-dock [data-tab="story"]').click();
  await page.waitForURL(/\/book\/$/);
  await page.waitForSelector('.aifz-dock');
  const book = await page.evaluate(async () => { await document.fonts.ready; return { on: (document.querySelector('.aifz-dock .on') || {}).dataset?.tab, serif: document.fonts.check('16px Newsreader'), h: !!document.querySelector('h1') }; });
  ok(book.on === 'story' && book.h, 'Story opens the book, inside the app', JSON.stringify(book));
  ok(book.serif, 'the book’s fonts come from inside the app');

  await page.locator('.aifz-dock [data-tab="worksheet"]').click();
  await page.waitForURL(/\/worksheet\/$/);
  await page.waitForSelector('#ws-hello .sh-title');
  ok(await dockOn() === 'worksheet', 'Worksheet opens the worksheet, with its story start');
  await page.locator('#ws-full-on').click();
  /* the spreadsheet and print buttons sit in the page's action row, which a phone folds away */
  await page.evaluate(() => document.getElementById('ws-csv').click());
  await page.waitForFunction(() => window.__saved.length > 0, null, { timeout: 5000 }).catch(() => {});
  const saved = await page.evaluate(() => window.__saved[0] || null);
  ok(saved && saved.t === TOKEN && /^ai-from-zero-worksheet\.csv$/.test(saved.n) && saved.len > 100, 'a download (the worksheet as CSV) is handed to the app to save', JSON.stringify(saved));
  await page.evaluate(() => document.getElementById('ws-print').click());
  ok(await page.evaluate(t => !!window.__printed && window.__printed[0] === t, TOKEN), '“Save as PDF” goes to the phone’s print service');

  await page.locator('.aifz-dock [data-tab="more"]').click();
  await page.waitForSelector('.aifz-sheet.open');
  const tiles = await page.evaluate(() => [...document.querySelectorAll('.aifz-sheet [data-tile]')].map(a => a.dataset.tile));
  ok(['plan', 'practice', 'labs', 'glossary', 'project', 'data', 'language'].every(x => tiles.includes(x)), 'More opens the rest: plan, practice, labs, glossary, project, backups, language', tiles.join());
  ok(await page.evaluate(() => window.__aifzBack() === true && !document.querySelector('.aifz-sheet.open')), 'the phone’s Back button closes the sheet first');
  await page.locator('.aifz-dock [data-tab="more"]').click();
  await page.locator('.aifz-sheet [data-tile="plan"]').click();
  await page.waitForURL(/\/plan\/$/);
  await page.waitForSelector('.aifz-dock');
  ok(await page.evaluate(() => !!document.querySelector('h1') && !window.__aifzBack()), 'the plan opens from More, and Back then leaves the page');

  await page.goto(BASE + '/book/hi/');
  await page.waitForSelector('.aifz-dock');
  ok(await page.evaluate(() => /Kahani/.test(document.querySelector('.aifz-dock [data-tab="story"]').textContent)), 'the Hinglish book gets the bar in Hinglish');

  await page.goto(BASE + '/app/#/offline');
  await page.waitForSelector('.phead h1');
  ok(/Android app/.test(await page.locator('.phead').innerText()) && !(await page.locator('.offbox').count()), 'the offline page says everything is already on the phone');

  /* the whole chapter on one page, as the other tests read it */
  await page.evaluate(() => { window.STORE.S.lessonAll = true; window.STORE.flush(); });
  await page.goto(BASE + '/app/#/ch/chpy');
  await page.reload();
  await page.waitForSelector('.pycell .pyrun');
  const cell = page.locator('.pycell').filter({ has: page.locator('.pyrun') }).first();
  await cell.locator('.pyrun').click();
  await cell.locator('.pystat.ok, .pystat.bad').waitFor({ timeout: 180000 });
  const out = await cell.locator('.pyout').innerText();
  ok(/Hello from Python/.test(out), 'Python runs from the copy inside the app, with no internet', out.slice(0, 160));
  /* the libraries the lessons import, when the build packed them (--python=full) */
  const packed = JSON.parse(fs.readFileSync(path.join(ASSETS, 'site/app-version.json'), 'utf8')).packages || [];
  if (packed.includes('numpy') && packed.includes('regex')) {
    const r = await page.evaluate(async () => {
      let o = '';
      const res = await window.PY.run('import numpy as np, regex\nprint("dot", int(np.array([3, 4]).dot([3, 4])), regex.sub(r"\\d", "#", "pin 4021"))', (s, t) => { o += t; });
      return { ok: res.ok, o };
    });
    ok(r.ok && /dot 25 pin ####/.test(r.o), 'numpy and regex load from inside the app too', r.o.slice(0, 200));
  } else console.log('  --   this build has core Python only (no --python=full), so numpy is not checked');

  /* the focus card (Dec 2026): one tap on Today turns it on, before any start; it names the next step and opens it */
  await page.evaluate(() => { location.hash = '#/'; }); await page.waitForSelector('.hm-next .fnotify.compact button', { timeout: 8000 });
  ok(/Keep your next step in your notifications/.test(await page.locator('.hm-next').textContent()), 'Today offers the focus card in the app, even before the first start');
  await page.locator('.hm-next button:has-text("Turn on the focus card")').click(); await page.waitForTimeout(1500);
  const fc = await page.evaluate(() => (window.__focus || []).slice(-1)[0] || null);
  ok(!!fc && fc.t === TOKEN && /Next 5 minutes/.test(fc.a) && /^#\//.test(fc.c), 'the focus card names the next five-minute step and the address it opens', JSON.stringify(fc));
  ok(await page.locator('.hm-next .fnotify.compact button').count() === 0, 'once it is on, Today stops asking');
  await page.evaluate(() => { location.hash = '#/focus'; }); await page.waitForSelector('.focuspage');
  ok(/In your notifications/.test(await page.locator('.focuspage').textContent()), 'the Focus page says the card is showing');
  await page.locator('.fstart button').click(); await page.waitForTimeout(800);
  ok(await page.evaluate(() => !!document.getElementById('focusbar') && window.FOCUS.streak() === 1), 'five minutes start with one tap, and the start counts at once');
  /* the screens under a finger, on a small phone, with ordinary and with large text (Dec 2026: a rule for
     touch screens had crushed the switches on the Look page, and no desktop test could see it) */
  const faults = [];
  for (const [w, zoom, look] of [[360, 1, {}], [360, 1.3, {}], [412, 1.15, { text: 'xlarge', space: 'roomy' }]]) {
    await page.setViewportSize({ width: w, height: 780 });
    await page.evaluate(l => window.rjLook({ text: '', space: '', ...l }), look);
    for (const u of ['app/#/', 'app/#/look', 'app/#/ch/ch5', 'app/#/start', 'app/#/map', 'app/#/paths', 'app/#/playground', 'app/#/language', 'app/#/skills', 'app/#/data', 'plan/', 'worksheet/', 'book/']) {
      await page.goto('about:blank'); await page.goto(BASE + '/' + u); await page.waitForTimeout(350);
      const bad = await page.evaluate(z => { const d = document.documentElement; d.style.fontSize = z * 100 + '%'; const o = [], W = d.clientWidth;
        if (Math.max(d.scrollWidth, document.body.scrollWidth) > W + 1) o.push('wider than the phone by ' + (d.scrollWidth - W));
        for (const e of document.querySelectorAll('.aifz-dock a,.aifz-dock button')) { const r = e.getBoundingClientRect(), l = e.querySelector('.dk-l'); if (r.left < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || l.scrollWidth > l.clientWidth + 1) o.push('the bar cuts ' + e.textContent.trim()); }
        for (const e of document.querySelectorAll('.rj-switch input')) { const r = e.getBoundingClientRect(); if (r.width < 48 || r.height < 28) o.push('a switch is ' + Math.round(r.width) + 'x' + Math.round(r.height)); }
        for (const e of document.querySelectorAll('.hm-facts .rj-kpi')) { const t = [...e.children].map(x => x.getBoundingClientRect().top); if (!(t[0] < t[1] && t[1] < t[2])) o.push('a figure runs into its words'); }
        return o; }, zoom);
      for (const x of bad) faults.push(w + 'px ' + zoom + ' ' + u + ': ' + x);
    }
  }
  ok(!faults.length, 'on a phone nothing is cut, crushed or wider than the screen, with large text too', [...new Set(faults)].slice(0, 6).join(' | '));
  await page.evaluate(() => window.rjLook({ text: '', space: '' })); await page.setViewportSize({ width: 412, height: 915 });
  await page.goto('about:blank'); await page.goto(BASE + '/' + 'app/#/look'); await page.waitForSelector('.rj-prefs');
  await page.locator('.rj-options label:text-is("Teal")').tap(); await page.locator('.rj-switch', { hasText: 'Underline every link' }).tap();
  const lk = await page.evaluate(() => { const o = window.rjLook(), i = document.querySelector('.rj-switch input[value=line]'); return { c: o.colour, l: o.links, on: i.checked, a: getComputedStyle(document.documentElement).getPropertyValue('--rj-accent').trim() }; });
  ok(lk.c === 'teal' && lk.l === 'line' && lk.on && lk.a === '#07736B', 'the Look page answers a finger', JSON.stringify(lk));
  await page.tap('.lookreset');
  const cdn = outside.filter(u => /cdn\.jsdelivr\.net|fonts\.(googleapis|gstatic)\.com/.test(u));
  ok(!cdn.length, 'nothing was fetched from a CDN or Google Fonts', cdn.slice(0, 3).join(' '));
  ok(!errors.length, 'no page errors on the way', errors.slice(0, 3).join(' | '));
  await ctx.close();
} finally {
  await browser.close();
  sim.kill();
}
done();
