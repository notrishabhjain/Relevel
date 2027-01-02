/* Can it be read, and does every control have a name? One page of each kind, on
   a phone, in every theme a learner can be in: light, dark, another look, and a phone set to
   dark with nothing chosen in the app (which once put pale orange on white). */
import { chromium } from 'playwright';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const axe = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const B = process.env.BASE || 'http://127.0.0.1:8788';
const ALL = process.argv.includes('--all'), dist = new URL('../dist/site/', import.meta.url);
const chapters = JSON.parse(fs.readFileSync(new URL('../content/defaults.json', import.meta.url), 'utf8')).chapters.map(c => '/app/#/ch/' + c.id);
const views = ['', 'aigp', 'aigp/II.C', 'aigp/quiz/I', 'start', 'library', 'labs', 'practice', 'practice/exam', 'tutor', 'focus', 'rewards', 'certificate', 'new', 'evidence', 'paths', 'data', 'skills', 'scenarios', 'notebook', 'decisions', 'listen'].map(v => '/app/#/' + v);
const book = fs.readdirSync(new URL('book/', dist)).filter(f => /\.html$/.test(f)).map(f => '/book/' + f);
/* a story from each part of the book, because each part has its own colour */
const stories = book.filter((f, i) => f.endsWith('index.html') || i % 7 === 2);
const PAGES = [...views, ...(ALL ? chapters : ['ch0', 'a3', 'ch12', 'ch15mm', 'ch21cap', 'c6'].map(c => '/app/#/ch/' + c)), ...(ALL ? book : stories), '/plan/', '/plan/hi/', '/worksheet/', '/worksheet/hi/'];
const RULES = ['color-contrast', 'label', 'select-name', 'button-name', 'link-name', 'image-alt', 'nested-interactive', 'aria-required-children', 'aria-required-parent', 'aria-progressbar-name', 'scrollable-region-focusable'];
const HERE = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(fs.existsSync(HERE) ? { executablePath: HERE } : {});
let pass = 0, fail = 0;
console.log('\n— every kind of page can be read, and every control has a name —');
await Promise.all([['light', 'light', 'light'], ['dark', 'dark', 'dark'], ['a phone set to dark, nothing chosen', 'dark', null],
  /* the other end of the Look page: another colour, the largest text, the most room */
  ['teal, dark, extra large and roomy', 'dark', 'dark', { colour: 'teal', text: 'xlarge', space: 'roomy' }]].map(async ([name, scheme, theme, look]) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: scheme, reducedMotion: 'reduce', serviceWorkers: 'block' });
  await ctx.route('**/*', r => r.request().url().startsWith(B) ? r.continue() : r.abort());
  if (theme) await ctx.addInitScript(t => { localStorage.setItem('rj-theme', t); }, theme);
  if (look) await ctx.addInitScript(l => { for (const k in l) localStorage.setItem('rj-' + k, l[k]); }, look);
  const found = new Map(); let shown = 0;
  for (const u of PAGES) {
    const p = await ctx.newPage(); await p.goto(B + u);
    await p.addStyleTag({ content: '*{animation:none!important;transition:none!important}' });
    await p.waitForTimeout(450);
    await p.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = true; })); await p.waitForTimeout(80);
    if (theme && u.startsWith('/app') && await p.evaluate(() => document.documentElement.getAttribute('data-theme')) === theme) shown++;
    await p.evaluate(axe);
    const bad = await p.evaluate(rules => window.axe.run({ exclude: [['.cs-wm']] }, { runOnly: { type: 'rule', values: rules } }).then(r => r.violations.flatMap(v => v.nodes.map(n => {
      const d = n.any[0] && n.any[0].data; return v.id + ' ' + n.target.join(' ').replace(/\d+/g, '#').slice(-80) + (v.id === 'color-contrast' && d ? ' ' + d.fgColor + ' on ' + d.bgColor + ' ' + d.contrastRatio : ''); }))), RULES);
    for (const b of bad) if (!found.has(b)) found.set(b, u);
    await p.close();
  }
  const good = !found.size && (!theme || shown > 0);
  good ? pass++ : fail++;
  console.log(good ? '  ok  ' : '  FAIL', name + ': ' + PAGES.length + ' pages', theme && !shown ? '(the theme was never applied)' : '');
  for (const [b, u] of [...found].slice(0, ALL ? 80 : 25)) console.log('       ' + b + '  ' + u);
  await ctx.close();
}));
await browser.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
