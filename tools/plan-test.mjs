/* The /plan/ page in a real browser against the dev server: tabs, anchors, the
   tracker, saving to an account, and the old URLs. `node tools/plan-test.mjs` */
import { chromium } from 'playwright';
import fs from 'node:fs';
/* a week and a long part are folds: open what something stands in, as a tap on its heading does */
const reveal = (pg, sel) => pg.evaluate(q => { for (let d = document.querySelector(q); d; d = d.parentElement) if (d.tagName === 'DETAILS') d.open = true; }, sel);

const B = process.env.BASE || 'http://127.0.0.1:8788';
let pass = 0, fail = 0;
const ok = (c, m, extra) => { c ? (pass++, console.log('  ok  ', m)) : (fail++, console.log('  FAIL', m, extra ?? '')); };
{
  const html = fs.readFileSync(new URL('../dist/site/plan/index.html', import.meta.url), 'utf8');
  const n = (html.match(/>Hands-on: /g) || []).length;
  ok(n >= 8 && /agentic-ai-from-scratch\.vercel\.app\/lessons\/03-the-agent-loop/.test(html) && /modal\.com\/gpu-glossary\//.test(html),
    'the weeks link the free lessons that build their chapters, under Going further', String(n));
}

const HERE = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(fs.existsSync(HERE) ? { executablePath: HERE } : {});
const device = async (signedIn, vp) => {
  const ctx = await browser.newContext({ serviceWorkers: 'block', viewport: vp || { width: 1100, height: 900 } });
  await ctx.route('**/*', r => r.request().url().startsWith(B) ? r.continue() : r.abort());
  const page = await ctx.newPage();
  page.on('pageerror', e => { fail++; console.log('  FAIL [page error]', e.message); });
  if (signedIn) await page.goto(B + '/api/dev/login?login=localdev');
  return { ctx, page };
};
const visible = (page, tab) => page.evaluate(t => { const e = document.querySelector(`[data-tab="${t}"]`); return !!e && e.offsetParent !== null; }, tab);
const sleep = ms => new Promise(r => setTimeout(r, ms));

console.log('\n— tabs and anchors —');
{
  const { ctx, page } = await device(false);
  await page.goto(B + '/plan/');
  ok(await visible(page, 'plan') && !(await visible(page, 'build')) && !(await visible(page, 'curriculum')), 'opens on the Plan tab with the others hidden');
  await page.click('header.bar a[data-go="build"]');
  await page.waitForFunction(() => location.hash === '#build').catch(() => {});
  await sleep(300);                        // the panel switches on hashchange, a tick after the click
  ok(await visible(page, 'build') && !(await visible(page, 'plan')), 'the How to build tab switches panels without a page load');
  await page.goto(B + '/plan/#publish'); await page.reload();
  ok(await visible(page, 'build'), 'a recipe anchor opens the build tab');
  /* smooth scrolling takes a moment, longer on a slow machine: wait for it to arrive instead of for a fixed time */
  const inView = await page.waitForFunction(() => { const r = document.getElementById('publish').getBoundingClientRect(); return r.top >= 0 && r.top < innerHeight / 2; }, null, { timeout: 10000 }).then(() => true, () => false);
  ok(inView, 'and scrolls to that recipe');
  await page.goto(B + '/plan/#w12'); await page.reload();
  const opened = await page.evaluate(() => document.getElementById('w12').closest('details').open && document.getElementById('w12').offsetParent !== null);
  ok(await visible(page, 'plan') && opened, 'a week anchor opens the plan tab and expands its month');
  const w12 = await page.evaluate(() => ({ steps: [...document.querySelectorAll('#w12 li.st')].map(li => li.getAttribute('data-step')),
    chapter: (document.querySelector('#w12 li[data-step="c:ch7"] a') || {}).getAttribute && document.querySelector('#w12 li[data-step="c:ch7"] a').getAttribute('href'),
    recipe: !!document.querySelector('#w12 a[href="#small-publish"]') }));
  ok(w12.steps.length >= 3 && w12.chapter === '../app/#/ch/ch7' && w12.recipe, 'week 12 lists its route steps, links each to the playbook, and links its recipe', JSON.stringify(w12));
  const extra = await page.evaluate(() => ({
    jobs: document.querySelectorAll('article.wk p.why b').length,
    weeks: document.querySelectorAll('article.wk').length,
    job12: [...document.querySelectorAll('#w12 p.why b')].map(b => b.textContent),
    publish: !!document.querySelector('#w12 li[data-step="t:publish-v0"]'),
    smallRecipe: !!document.querySelector('#w12 a[href="#small-publish"]'),
    ask: document.querySelectorAll('.gate ul.small li').length }));
  ok(extra.job12.includes('For the job') && extra.jobs === extra.weeks * 2, 'every week shows a "Why now" and a "For the job" line', JSON.stringify(extra));
  ok(extra.publish && extra.smallRecipe, 'week 12 has a publish step and links the small publish recipe', JSON.stringify(extra));
  ok(extra.ask === 12, 'each of the six monthly reviews asks two questions', extra.ask);
  await sleep(1200);
  await reveal(page, '#w12 .ctl'); await page.click('#w12 a[href="#small-publish"]');
  await page.waitForFunction(() => location.hash === '#small-publish');
  /* the tab changes on the hashchange event, which can land just after the hash does */
  await page.waitForFunction(() => { const e = document.querySelector('[data-tab="build"]'); return !!e && e.offsetParent !== null; }, null, { timeout: 3000 }).catch(() => {});
  ok(await visible(page, 'build'), 'clicking a week’s recipe link jumps to the build tab');
  await page.goto(B + '/plan/ship.html#publish');
  await page.waitForURL(/\/plan\/#publish$/);
  ok(await visible(page, 'build'), 'the old ship.html link redirects into the tab');
  await page.goto(B + '/plan/curriculum.html');
  await page.waitForURL(/\/plan\/#curriculum$/);
  ok(await visible(page, 'curriculum'), 'the old curriculum.html link redirects into the tab');
  await ctx.close();
}

console.log('\n— tracker in this browser —');
{
  const { ctx, page } = await device(false);
  await page.goto(B + '/plan/#w1'); await page.reload();
  await reveal(page, '#w1 .ctl'); await page.check('#w1 li[data-step="t:review-1"] input');
  await page.fill('#w1 input[data-f="link"]', 'https://example.com/my-notes');
  await page.press('#w1 input[data-f="link"]', 'Tab');
  await reveal(page, '#park-input'); await page.fill('#park-input', 'Learn Rust'); await page.click('#park-add');
  await page.reload();
  ok(await page.isChecked('#w1 li[data-step="t:review-1"] input'), 'a ticked step survives a reload');
  ok(await page.evaluate(() => !!JSON.parse(localStorage.getItem('aifz2027')).steps['t:review-1']), 'and is saved in the one shared progress record');
  ok(await page.isDisabled('#w1 li[data-step="c:ch0"] input'), 'a chapter step is ticked from the playbook, not here');
  ok((await page.inputValue('#w1 input[data-f="link"]')).includes('my-notes'), 'the week’s link survives too');
  ok((await page.textContent('#parking-list')).includes('Learn Rust'), 'and the parking lot');
  const done = await page.evaluate(() => [...document.querySelectorAll('#status .stat')].find(s => /Steps done/.test(s.textContent)).querySelector('.v').textContent);
  ok(/^1\b/.test(done), 'the status panel counts it', done);
  ok((await page.textContent('#sync')).includes('this browser only'), 'it says the tracker is saved in this browser only');
  await reveal(page, '#park-input'); await page.click('#parking-list [data-del]');
  ok(!(await page.textContent('#parking-list')).includes('Learn Rust'), 'a parked item can be removed');
  await ctx.close();
}

console.log('\n— tracker in an account —');
{
  const a = await device(true);
  await a.page.goto(B + '/plan/');
  await a.page.waitForFunction(() => /Synced to your account/.test(document.querySelector('#sync').textContent));
  ok(true, 'a signed-in visitor is told it syncs to their account');
  await reveal(a.page, '#w2 .ctl'); await a.page.check('#w2 li[data-step="t:review-2"] input');
  await a.page.fill('#w2 input[data-f="note"]', 'embeddings were the hard part');
  await a.page.press('#w2 input[data-f="note"]', 'Tab');
  await a.page.waitForFunction(() => /Saved to your account/.test(document.querySelector('#sync-text').textContent));
  const b = await device(true);
  await b.page.goto(B + '/plan/');
  await b.page.waitForFunction(() => document.querySelector('#w2 li[data-step="t:review-2"] input').checked, null, { timeout: 8000 });
  ok((await b.page.inputValue('#w2 input[data-f="note"]')).includes('embeddings'), 'a second device sees the same ticks and notes');
  await b.page.check('#share-on');
  await b.page.waitForFunction(() => /api\/plan-status\?id=/.test(document.querySelector('#sync').textContent));
  const url = await b.page.evaluate(() => document.querySelector('#sync code').textContent);
  const s = await (await fetch(url)).json();
  ok(s.of === 28 && s.stepsDone >= 1 && !JSON.stringify(s).includes('embeddings'), 'the check-in link returns route counts and no notes', s);
  await b.page.uncheck('#share-on');
  await sleep(500);
  ok((await fetch(url)).status === 404, 'switching sharing off kills the link');
  await a.ctx.close(); await b.ctx.close();
}

console.log('\n— in Hinglish —');
{
  const { ctx, page } = await device(false, { width: 390, height: 800 });
  await page.goto(B + '/plan/'); await page.click('#lang'); await page.waitForURL(/\/plan\/hi\/$/);
  ok(await visible(page, 'plan') && /Hafta \d+ \/ 28|Shuru/.test(await page.textContent('#status')), 'one tap opens the plan in Hinglish, tracker and all');
  ok(await page.locator('li.st').count() === await page.evaluate(() => document.querySelectorAll('li.st[data-step]').length) && await page.locator('a[href="../../book/hi/"]').count() >= 1, 'it has every step, and links to the Hinglish book');
  await page.goto(B + '/plan/hi/#w1'); await page.reload(); await page.check('#w1 li[data-step="t:review-1"] input');
  await page.goto(B + '/plan/#w1'); await page.reload();
  ok(await page.isChecked('#w1 li[data-step="t:review-1"] input'), 'a tick made in Hinglish shows in English: one record');
  for (const t of ['plan', 'build', 'curriculum']) { await page.goto(B + '/plan/hi/#' + t); await page.reload(); const w = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(await visible(page, t) && w <= 1, 'the Hinglish ' + t + ' tab opens and does not scroll sideways', w); }
  await page.click('#lang'); await page.waitForURL(/\/plan\/$/); ok(true, 'and one tap goes back to English');
  await ctx.close();
}

console.log('\n— phone width —');
{
  const { ctx, page } = await device(false, { width: 390, height: 800 });
  for (const t of ['plan', 'build', 'curriculum']) {
    await page.goto(B + '/plan/#' + t); await page.reload();
    const w = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    ok(w <= 1, 'the ' + t + ' tab does not scroll sideways', w);
  }
  await ctx.close();
}

await browser.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed\n');
process.exit(fail ? 1 : 0);
