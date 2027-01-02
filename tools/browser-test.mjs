/* Drives the built site in a real browser against the dev server.

   The second device is a separate browser context, not a second tab: tabs share
   storage and would pass even if nothing reached the database. */
import { chromium } from 'playwright';
import os from 'node:os';
import path from 'node:path';
import { readFileSync } from 'node:fs';
/* Expected counts come from the build output rather than being typed here, so
   adding a chapter does not mean editing the tests to agree with it. */
const EXPECT = JSON.parse(readFileSync(new URL('../content/defaults.json', import.meta.url), 'utf8'));
const N = { chapters: EXPECT.chapters.length, items: EXPECT.items.length, skills: EXPECT.skills.length, exercises: EXPECT.exercises.length };

const B = process.env.BASE || 'http://127.0.0.1:8788';
let pass = 0, fail = 0;
const ok = (c, m, extra) => { c ? (pass++, console.log('  ok  ', m))
  : (fail++, console.log('  FAIL', m, extra ?? '')); };

/* This container ships a Chromium at a fixed path; anywhere else, let
   Playwright find the one it installed. */
import fs from 'node:fs';
const HERE = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(fs.existsSync(HERE) ? { executablePath: HERE } : {});
/* Long pages show their parts as folds (src/app/75-folds.js, its own tests below). Everywhere else a
   test stands for someone who has opened the part it looks at, so parts open as they are drawn. */
{ const make = browser.newContext.bind(browser);
  browser.newContext = async ({ closedFolds, ...o } = {}) => { const c = await make(o);
    if (!closedFolds) await c.addInitScript(() => { const open = () => document.querySelectorAll('details:is(.sfold,.artmore,.qweek,.wkf):not([open])').forEach(d => { d.open = true; });
      new MutationObserver(open).observe(document, { childList: true, subtree: true }); });
    return c; }; }
const newDevice = async (signedIn, login = 'localdev') => {
  const ctx = await browser.newContext({ serviceWorkers: 'block' });
  /* The page pulls webfonts from Google; there is no egress here and each
     attempt costs seconds, so nothing leaves localhost during a test. */
  await ctx.route('**/*', r => r.request().url().startsWith(B) ? r.continue() : r.abort());
  const page = await ctx.newPage();
  page.on('pageerror', e => console.log('    [page error]', e.message));
  if (signedIn) { await page.goto(B + '/api/dev/login?login=' + login); }
  return { ctx, page };
};
/* .pill and .lbl are CSS-uppercased, so read the DOM text, not the rendered text. */
const text = (page, sel) => page.evaluate(s => {
  const e = document.querySelector(s); return e ? e.textContent.trim() : '(missing)'; }, sel);
const mainText = page => text(page, '#main');
/* Going to the hash the page is already on fires no hashchange, so nothing
   re-renders. A revisit has to be a real load. */
/* The worksheet's reading panel: its frame can take a moment to attach on a slow machine. */
const appFrame = async page => {
  for (let i = 0; i < 75; i++) { const f = page.frames().find(x => /\/app\//.test(x.url())); if (f) return f; await page.waitForTimeout(200); }
  throw new Error('the reading panel never loaded the app');
};
const revisit = async page => {
  await page.reload();
  await page.waitForFunction(() => window.CONTENT && window.STUDIO && document.querySelector('#main'));
  await page.waitForTimeout(300);
};
/* The home opens one step at a time; tests of the whole-course view open that view first. */
const fullHome = async page => {
  await page.evaluate(() => { window.STORE.S.homeAll = true; window.STORE.flush(); });
  await revisit(page);
};
/* Start the course again, the guarded way: open the panel, skip the backup, type the word. */
const guardedReset = async page => {
  await boot(page, '#/data');
  await page.locator('details#reset > summary').click();
  await page.check('#reset input.rsnone');
  await page.fill('#reset input.rsword', 'RESTART');
  await page.locator('#reset button.rsgo').click();
};
/* Chapters open one part at a time (lesson mode). Tests of what a chapter contains
   read and click across the whole chapter, so they open it on one page; the
   lesson-mode tests pass { lesson: true } and see the parts. */
const boot = async (page, hash = '', opts = {}) => {
  await page.goto(B + '/app/' + hash);
  await page.waitForFunction(() => window.CONTENT && window.STUDIO && document.querySelector('#main'));
  await page.waitForTimeout(250);
  if (/^#\/ch\//.test(hash) && !opts.lesson && await page.evaluate(() => !window.STORE.S.lessonAll)) {
    await page.evaluate(() => { window.STORE.S.lessonAll = true; window.STORE.flush(); });
    await revisit(page);
  }
  /* a chapter keeps its background and its end-of-chapter extras in two folds
     (Dec 2026 UX audit); tests of what a chapter contains open them */
  if (/^#\/ch\//.test(hash) && !opts.lesson && !opts.folded) {
    await page.evaluate(() => document.querySelectorAll('details.chinfo, details.further').forEach(d => { d.open = true; }));
    await page.waitForTimeout(100);
  }
  /* the route, project and skills pages fold everything but what you need now;
     tests of their contents open the folds, as a learner would */
  if (/^#\/(start|project|skills)/.test(hash) && !opts.focus) {
    await page.evaluate(() => document.querySelectorAll('details.pfold').forEach(d => { d.open = true; }));
    await page.waitForTimeout(100);
  }
};

console.log('\n— the app loads from the database —');
const a = await newDevice(false);
await boot(a.page);
ok(await a.page.evaluate(() => window.CONTENT.source) === 'server', 'content came from the server, not the bundle');
ok(await a.page.evaluate(() => window.CHAPTERS.length) === N.chapters, `all ${N.chapters} chapters arrived`);
ok(await a.page.evaluate(() => window.ENG.ITEMS.length) === N.items, `the engine sees all ${N.items} questions`);
ok(await a.page.evaluate(() => window.SKILLS.length) === N.skills, `all ${N.skills} skills arrived`);

console.log('\n— the studio is read-only when signed out —');
await boot(a.page, '#/studio');
ok(await text(a.page, '.phead h1') === 'Studio', 'the studio renders', await text(a.page, '.phead h1'));
ok(await a.page.locator('.domcard').count() === 7, 'seven kinds of content are listed, Hinglish among them');
ok(await text(a.page, '.callout .lbl') === 'Read-only', 'a read-only banner explains why',
   await text(a.page, '.callout .lbl'));
await boot(a.page, '#/studio/items');
ok(await a.page.locator('.sitem').count() === 25, 'a long list shows its first 25');
const showAll = async pg => { while (await pg.locator('.smore button').count()) await pg.locator('.smore button').click(); };
await showAll(a.page);
ok(await a.page.locator('.sitem').count() === N.items, 'and every question, a page at a time');
ok(await a.page.locator('.sbar button.primary').isDisabled(), 'publish is off for a signed-out visitor');

console.log('\n— an editor edits a question —');
const b = await newDevice(true);
await boot(b.page, '#/studio/items');
ok(!(await b.page.locator('.callout .lbl').count()), 'no read-only banner for an editor');
await b.page.locator('.sitem .sitemmain').first().click();
await b.page.waitForSelector('.sform');
const stemBox = b.page.locator('.sform textarea').first();
await stemBox.fill('How many tokens is a 300-word answer, roughly?');
await b.page.waitForTimeout(150);
ok(await text(b.page, '.sbar .pill') === 'unpublished draft', 'the edit becomes a draft',
   await text(b.page, '.sbar .pill'));
ok(!(await b.page.locator('.sbar button.primary').isDisabled()), 'publish is available');

console.log('\n— a draft survives a reload —');
await boot(b.page, '#/studio/items');
ok(/^unpublished draft$/i.test(await text(b.page, '.sbar .pill')), 'the draft is still there after a reload',
   await text(b.page, '.sbar .pill'));
ok(/1 draft/i.test(await b.page.locator('.rail').innerText()), 'the sidebar says a draft is waiting');

console.log('\n— publishing —');
await b.page.locator('.sbar button.primary').first().click();
await b.page.waitForSelector('.sbar .sbarmsg.ok', { timeout: 15000 });
const msg = await text(b.page, '.sbar .sbarmsg.ok');
ok(/Published as v2/.test(msg), 'the publish reports a new version', msg);
ok(await text(b.page, '.sbar .pill') === 'published v2', 'the draft is gone',
   await text(b.page, '.sbar .pill'));
ok(await b.page.evaluate(() => window.ENG.byItem['I001'].stem) === 'How many tokens is a 300-word answer, roughly?',
   'the running app already uses the new text — no reload needed');

console.log('\n— a different device sees it, with nothing rebuilt —');
const c = await newDevice(false);
await boot(c.page);
ok(await c.page.evaluate(() => window.ENG.byItem['I001'].stem) === 'How many tokens is a 300-word answer, roughly?',
   'a browser that never saw the edit gets the new text');
ok(await c.page.evaluate(() => window.ENG.ITEMS.length) === N.items, 'and the rest of the bank is intact');

console.log('\n— two editors cannot overwrite each other —');
const d = await newDevice(true);
await boot(d.page, '#/studio/items');                       // d is now based on v2
await d.page.locator('.sitem .sitemmain').first().click();
await d.page.waitForSelector('.sform');
await d.page.locator('.sform textarea').first().fill('Device D wrote this');
await b.page.reload(); await b.page.waitForFunction(() => window.STUDIO);
await boot(b.page, '#/studio/items');                       // b publishes v3 first
await b.page.locator('.sitem .sitemmain').first().click();
await b.page.waitForSelector('.sform');
await b.page.locator('.sform textarea').first().fill('Device B wrote this');
await b.page.locator('.sbar button.primary').first().click();
await b.page.waitForSelector('.sbar .sbarmsg.ok', { timeout: 15000 });
ok(/v3/.test(await text(b.page, '.sbar .sbarmsg.ok')), 'device B publishes v3',
   await text(b.page, '.sbar .sbarmsg.ok'));
await d.page.locator('.sbar button.primary').first().click();
await d.page.waitForSelector('.sbar .sbarmsg.bad', { timeout: 15000 });
const conflict = await text(d.page, '.sbar .sbarmsg.bad');
ok(/saved this first/.test(conflict), 'device D is told, not silently overwritten', conflict);
const stillB = await c.page.evaluate(async () => (await (await fetch('/api/content?kind=items')).json())
  .content.items.data[0][4]);
ok(stillB === 'Device B wrote this', "device D's draft did not overwrite device B", stillB);

console.log('\n— bad content cannot be published —');
await boot(b.page, '#/studio/items/~json');
await b.page.locator('textarea').first().fill('{ not json');
await b.page.getByText('Apply to draft').click();
ok(/Not valid JSON/.test(await text(b.page, '.sbarmsg.bad')), 'unparseable JSON is caught before it can be saved',
   await text(b.page, '.sbarmsg.bad'));
const items = await b.page.evaluate(() => JSON.stringify(window.ALL_ITEMS));
const broken = JSON.parse(items); broken[0][6] = 42;
await b.page.locator('textarea').first().fill(JSON.stringify(broken));
await b.page.getByText('Apply to draft').click();
ok(/one option marked correct/.test(await text(b.page, '.sbarmsg.bad')),
   'an answer that indexes nothing is caught in the browser', await text(b.page, '.sbarmsg.bad'));

console.log('\n— the structured editors, not just the JSON —');
await boot(b.page, '#/studio/chapters'); await showAll(b.page);
ok(await b.page.locator('.sitem').count() === N.chapters, 'every chapter is listed');
await b.page.locator('.sitem .sitemmain').first().click();
await b.page.waitForSelector('.sform');
const titleBox = b.page.locator('.sform > .sfield:has(> label:text-is("title")) input');
ok(await titleBox.count() === 1, 'the chapter form has a title field');
await titleBox.fill('What Actually Happens When You Ask');
/* add a paragraph to the end of the reading */
const reading = b.page.locator('.sform > .sfield:has(> label:text-is("The reading"))');
await reading.getByText('+ Block', { exact: true }).click();
await reading.locator('.srow').last().locator('textarea').fill('A sentence added from the Studio.');
await b.page.locator('.sbar button.primary').first().click();
await b.page.waitForSelector('.sbar .sbarmsg.ok', { timeout: 15000 });
ok(/Published/.test(await text(b.page, '.sbar .sbarmsg.ok')), 'the chapter publishes',
   await text(b.page, '.sbar .sbarmsg.ok'));
ok(await b.page.evaluate(() => window.CHAPTERS[0].title) === 'What Actually Happens When You Ask',
   'the new title is live in the running app');
await boot(b.page, '#/ch/' + await b.page.evaluate(() => window.CHAPTERS[0].id));
ok((await b.page.locator('#main').innerText()).includes('A sentence added from the Studio.'),
   'the added paragraph renders inside the chapter');
ok((await b.page.locator('#main').innerText()).includes('What Actually Happens When You Ask'),
   'and the chapter heading uses the new title');

console.log('\n— adding a skill from scratch —');
const before = await b.page.evaluate(() => window.SKILLS.length);
await boot(b.page, '#/studio/skills');
await b.page.getByText('+ New skill', { exact: true }).click();
await b.page.waitForSelector('.sform');
await b.page.locator('.sform .sfield:has(> label:text-is("name")) input').fill('Reading a model card');
await b.page.locator('.sbar button.primary').first().click();
await b.page.waitForSelector('.sbar .sbarmsg.ok', { timeout: 15000 });
ok(await b.page.evaluate(() => window.SKILLS.length) === before + 1, 'the new skill is live');
ok(await b.page.evaluate(() => window.SKILLS[window.SKILLS.length - 1].n) === 'Reading a model card',
   'with the name that was typed');
await boot(b.page, '#/skills');
ok((await b.page.locator('#main').innerText()).includes('Reading a model card'),
   'and it appears in the skill matrix, which is what mastery is tracked against');

console.log('\n— writing a question against it —');
const skillId = await b.page.evaluate(() => window.SKILLS[window.SKILLS.length - 1].id);
await boot(b.page, '#/studio/items');
await b.page.getByText('+ New question', { exact: true }).click();
await b.page.waitForSelector('.sform');
await b.page.locator('.sform .sfield:has(> label:text-is("skill")) select').selectOption(skillId);
await b.page.locator('.sform > .sfield:has(> label:text-is("question")) textarea')
  .fill('What does a model card tell you that a benchmark score does not?');
const opts = b.page.locator('.sform .sfield:has(> label:text-is("Options")) .srow');
await opts.nth(0).locator('input[type=text]').fill('Its intended use and known limits');
await opts.nth(1).locator('input[type=text]').fill('Its rank on a leaderboard');
await b.page.locator('.sform .sfield:has(> label:text-is("explanation")) textarea')
  .fill('A card states what the model is for and where it fails; a score does not.');
await b.page.locator('.sbar button.primary').first().click();
await b.page.waitForSelector('.sbar .sbarmsg.ok', { timeout: 15000 });
const pubmsg = await text(b.page, '.sbar .sbarmsg.ok');
ok(/Published/.test(pubmsg), 'the new question publishes', pubmsg);
ok(await b.page.evaluate(() => window.ENG.ITEMS.length) === N.items + 1, 'the engine picked it up');
ok((await b.page.evaluate(sk => (window.ENG.bySkill[sk] || []).length, skillId)) === 1,
   'and filed it under the new skill, so that skill can now be practised');

console.log('\n— reference tables —');
await boot(b.page, '#/studio/reference');
/* Counted from the bundle rather than typed here, so adding a reference table
   — the appendices were the twelfth — is not also a test edit. */
const refTables = Object.keys(EXPECT.reference).length;
ok(await b.page.locator('.sitem').count() === refTables,
   `all ${refTables} reference tables are listed`);
const glossBefore = await b.page.evaluate(() => window.GLOSSARY.length);
await boot(b.page, '#/studio/reference/GLOSSARY');
const grown = await b.page.evaluate(() => {
  const g = JSON.parse(JSON.stringify(window.GLOSSARY));
  g.push(JSON.parse(JSON.stringify(g[0])));
  return JSON.stringify(g, null, 2);
});
await b.page.locator('textarea').first().fill(grown);
await b.page.getByText('Apply to draft').click();
ok(/Applied/.test(await text(b.page, '.sbarmsg.ok')), 'the reference edit applies to the draft',
   await text(b.page, '.sbarmsg.ok'));
await b.page.locator('.sbar button.primary').first().click();
await b.page.waitForSelector('.sbar .sbarmsg.ok', { timeout: 15000 });
ok(await b.page.evaluate(() => window.GLOSSARY.length) === glossBefore + 1,
   'and publishing makes it live');

console.log('\n— everything above survives on a device that was never touched —');
const g = await newDevice(false);
await boot(g.page);
ok(await g.page.evaluate(() => window.SKILLS.length) === before + 1, 'the new skill is there');
ok(await g.page.evaluate(() => window.ENG.ITEMS.length) === N.items + 1, 'the new question is there');
ok(await g.page.evaluate(() => window.CHAPTERS[0].title) === 'What Actually Happens When You Ask',
   'the retitled chapter is there');

console.log('\n— the reading asks questions, and they count —');
const r0 = await newDevice(true, 'chapterreader');   // its own account: the section below asserts a clean one
await boot(r0.page, '#/ch/ch1');
await r0.page.waitForSelector('.chead');
/* Chapter 1 used to carry eight new terms in one sitting and was split at its
   second fact, so it holds fewer checkpoints than it did — but every chapter
   still has to ask as you read rather than saving it all for the end. Both
   halves are checked, so the split cannot quietly cost coverage. */
const cp1 = await r0.page.locator('.cp').count();
ok(cp1 >= 2, 'chapter 1 interleaves checkpoints through the reading', cp1);
await boot(r0.page, '#/ch/ch15b');
await r0.page.waitForSelector('.chead');
const cp15 = await r0.page.locator('.cp').count();
ok(cp15 >= 2, 'and so does the half it was split into', cp15);
ok(cp1 + cp15 >= 5, 'together they ask at least as much as the single chapter did',
   cp1 + ' + ' + cp15);
await boot(r0.page, '#/ch/ch1');
await r0.page.waitForSelector('.chead');
ok(/0 \/ \d+/.test(await text(r0.page, '.cpstrip')), 'and the header counts them',
   await text(r0.page, '.cpstrip'));
const inlineQ = r0.page.locator('.cp .qcard').first();
await inlineQ.scrollIntoViewIfNeeded();
const stem = await inlineQ.locator('.qstem').innerText();
await inlineQ.locator('.opt').first().click();
await inlineQ.locator('.conf').first().click();
await inlineQ.locator('button.primary.big').click();
await r0.page.waitForTimeout(400);
if (await r0.page.locator('.cp .devil.narrow').count()) await r0.page.locator('.cp .devil.narrow button:has-text("Show me the answer")').click();
else if (await r0.page.locator('.cp .devil').count()) await r0.page.locator('.cp .devil button:has-text("Skip")').click();
ok(await r0.page.locator('.cp .verdict').count() >= 1, 'answering one gives a verdict there and then');
ok(await r0.page.locator('.cp .why').count() >= 1, 'with the explanation attached');
ok(await r0.page.evaluate(() => Object.values(window.STORE.S.sk).some(x => x && x.n > 0)),
   'a question answered while reading moves real mastery');
ok(await r0.page.evaluate(() => window.STORE.S.att.length) === 1,
   'and lands in the attempt log like any other answer');
ok(await r0.page.evaluate(() => Object.keys(window.STORE.S.srs).length) === 1,
   'and schedules itself for review');
ok(/1 \/ \d+/.test(await text(r0.page, '.cpstrip')), 'the header count moves as you answer',
   await text(r0.page, '.cpstrip'));

console.log('\n— a checkpoint is not asked twice by accident —');
await revisit(r0.page);
ok(await r0.page.locator('.qdone').count() === 1, 'on the next visit it shows as already answered');
ok((await r0.page.locator('.qdone').innerText()).includes(stem.slice(0, 30)),
   'with the question and its explanation still there');
ok(await r0.page.evaluate(() => window.STORE.S.att.length) === 1,
   'and re-reading did not re-score it');

console.log('\n— predict before you look —');
const pred = r0.page.locator('.cp-pred').first();
await pred.scrollIntoViewIfNeeded();
ok(await pred.locator('.why').count() === 0, 'the answer is hidden until a prediction is committed');
await pred.locator('input, textarea').first().fill('It makes something up');
await pred.locator('button.primary').click();
await r0.page.waitForTimeout(300);
ok(await pred.locator('.why').count() === 1, 'committing reveals what actually happens');
ok((await pred.innerText()).includes('It makes something up'), 'and keeps your prediction beside it');
await revisit(r0.page);
ok((await r0.page.locator('.cp-pred').first().innerText()).includes('It makes something up'),
   'a committed prediction survives a reload');

console.log('\n— your turn —');
/* the write-it-yourself checkpoint travelled to ch1.5 when chapter 1 was split */
await boot(r0.page, '#/ch/ch15b');
await r0.page.waitForSelector('.chead');
const tryb = r0.page.locator('.cp-try').first();
await tryb.scrollIntoViewIfNeeded();
const reveal = tryb.getByText('Compare with a strong answer');
ok(await reveal.isDisabled(), 'the model answer is locked until you write your own');
await tryb.locator('textarea').first().fill('It forgets everything between messages, so we resend the whole conversation each time and pay for it.');
await r0.page.waitForTimeout(700);
ok(!(await reveal.isDisabled()), 'writing something unlocks it');
await reveal.click();
ok(await tryb.locator('.why').count() === 1, 'and it appears');
await revisit(r0.page);
ok((await r0.page.locator('.cp-try').first().locator('textarea').first().inputValue()).length > 20,
   'what you wrote is still there next time');
ok(/1 \/ \d+/.test(await text(r0.page, '.cpstrip')),
   'the written answer counts towards its own chapter', await text(r0.page, '.cpstrip'));
await boot(r0.page, '#/ch/ch1');
await r0.page.waitForSelector('.chead');
ok(/2 \/ \d+/.test(await text(r0.page, '.cpstrip')),
   'and the question and the prediction count towards theirs — all three kinds counted',
   await text(r0.page, '.cpstrip'));

console.log('\n— you cannot silently lose the thread —');
const n1 = await newDevice(false);
await boot(n1.page, '#/ch/ch13');
ok(await n1.page.locator('.needs').count() === 1, 'a later chapter says what it stands on');
ok(await n1.page.locator('.needlist li').count() >= 3, 'naming each idea it depends on',
   await n1.page.locator('.needlist li').count());
const nd = await text(n1.page, '.needs');
ok(/review them first/.test(nd), 'and says going back is the fast route, not an admission', nd.slice(0, 100));
ok(await n1.page.locator('.needs a[href="#/ch/ch2"]').count() === 1,
   'with a link straight to the chapter it came from');
ok((await n1.page.locator('.needs').evaluate(e => {
  const story = document.querySelector('#story');
  return e.compareDocumentPosition(story) & Node.DOCUMENT_POSITION_FOLLOWING; })) > 0,
  'placed before the reading starts, not after it');
ok(await n1.page.locator('.alsoref a').count() >= 1,
   'every other chapter it leans on is surfaced and linked too',
   await n1.page.locator('.alsoref a').count());
ok(/open them in another tab/.test(await text(n1.page, '.alsoref')),
   'with the instruction to go and look rather than push through');
/* derived from the prose, so it cannot drift from what the chapter says */
ok(await n1.page.evaluate(() => {
  const nums = [...document.querySelectorAll('.alsoref a')].map(a => +a.textContent.match(/\d+/)[0]);
  const body = document.querySelector('#main').textContent;
  return nums.length > 0 && nums.every(n => new RegExp('Chapters?\\s*\\.?\\s*(\\d+[^.]{0,12})?\\b' + n + '\\b').test(body));
}), 'and each one is a chapter the prose genuinely names');
await boot(n1.page, '#/ch/ch0');
ok(await n1.page.locator('.needs').count() === 0, 'the ground-floor chapter stands on nothing');

console.log('\n— the app makes it hard to quit —');
const q1 = await newDevice(true, 'quitter');
await boot(q1.page, '#/');
await fullHome(q1.page);
await q1.page.waitForSelector('.resume');
const fresh = await text(q1.page, '.resume');
ok(/~\d+ min/.test(fresh), 'the next step is named with a time on it', fresh.slice(0, 90));
ok(/Not tonight/i.test(fresh), 'and there is a smaller version for a bad evening');
ok(/Two minutes/i.test(fresh), 'which is two minutes, not a chapter');
ok((await q1.page.evaluate(() => {
  const r = document.querySelector('.resume'), s = document.querySelector('.stats');
  return r.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_FOLLOWING; })) > 0,
  'what to do next comes before how you are doing');

console.log('\n— being stuck has somewhere to go —');
await boot(q1.page, '#/ch/ch1');
const slot = q1.page.locator('.qslot').first();
await slot.scrollIntoViewIfNeeded();
ok(await slot.locator('.stuck').count() === 1, 'every checkpoint question offers a way out');
await slot.getByText('Show me the answer').click();
await q1.page.waitForTimeout(300);
ok((await slot.innerText()).includes('not scored'), 'showing the answer says it was not scored');
ok(await q1.page.evaluate(() => Object.keys(window.STORE.S.sk).length) === 0,
   'and mastery is genuinely untouched by it');
ok(await q1.page.evaluate(() => Object.keys(window.STORE.S.srs).length) === 1,
   'while the question is scheduled to come back');
await revisit(q1.page);
ok(/answer shown/i.test(await q1.page.locator('.qslot').first().innerText()),
   'the shown state survives a reload');
ok(/1 \/ \d+/.test(await text(q1.page, '.cpstrip')), 'and it counts as progress through the chapter',
   await text(q1.page, '.cpstrip'));
await q1.page.locator('.qslot').first().getByText('Try it properly now').click();
await q1.page.waitForTimeout(250);
ok(await q1.page.locator('.qslot').first().locator('.opt').count() > 0,
   'and you can still choose to answer it properly');

console.log('\n— parking is not failing —');
const slot2 = q1.page.locator('.qslot').first();
await slot2.getByText('Park it and move on').click();
await q1.page.waitForTimeout(250);
ok(/parked for later/i.test(await slot2.innerText()), 'a parked question says so');
ok((await slot2.innerText()).includes('not a gap in your record'), 'and says it is not held against you');

console.log('\n— coming back after a month —');
await q1.page.evaluate(() => {
  const ago = Date.now() - 30 * 86400000;
  window.STORE.S.att = [{ t: ago, i: 'I001', sk: 'S01', k: 1, c: 0.75, ms: 900, d: 1 }];
  window.STORE.S.sk = { S01: { m: 40, n: 1, ok: 1, last: ago, hist: [], peak: 40 } };
  window.STORE.S.cp = {}; window.STORE.S.sess = []; window.STORE.S.sittings = [];
  window.STORE.flush();
});
await boot(q1.page, '#/');
await q1.page.waitForSelector('.resume');
const back = await text(q1.page, '.resume');
ok(/Welcome back/.test(back), 'a long gap is met with a welcome, not a scolding', back.slice(0, 80));
ok(/Nothing is lost/.test(back), 'it says explicitly that nothing was lost');
ok(/do not restart/i.test(back), 'and that nothing has to be started again');
ok(/~\d+ min/.test(back), 'and still names one concrete step with a time on it');

console.log('\n— a streak that survives one bad day —');
ok(await q1.page.evaluate(() => {
  const DAY = 86400000, t = Date.now();
  /* active today, yesterday, nothing the day before, then two more */
  window.STORE.S.att = [0, 1, 3, 4].map(d => ({ t: t - d * DAY, i: 'I001', sk: 'S01', k: 1, c: 0.75, ms: 9, d: 1 }));
  return window.ENG.streakDetail(window.STORE.S).days;
}) === 4, 'one missed day does not reset the streak');
ok(await q1.page.evaluate(() => window.ENG.streakDetail(window.STORE.S).rest) === 1,
   'and the rest day is reported rather than hidden');
ok(await q1.page.evaluate(() => {
  const DAY = 86400000, t = Date.now();
  window.STORE.S.att = [0, 1, 4, 5].map(d => ({ t: t - d * DAY, i: 'I001', sk: 'S01', k: 1, c: 0.75, ms: 9, d: 1 }));
  return window.ENG.streakDetail(window.STORE.S).days;
}) === 2, 'two missed days do end it — the number stays honest');

console.log('\n— reading the app does not write to it —');
/* Its own account, so nothing above can move the version underneath it. */
const r1 = await newDevice(true, 'reader');
const srvVersion = p => p.evaluate(async () =>
  (await (await fetch('/api/state', { headers: { 'x-aifz': '1' } })).json()).version);
await boot(r1.page);
await r1.page.waitForFunction(() => ['ok', 'pulled'].includes(window.ACCOUNT.state), null, { timeout: 20000 });
for (const hash of ['#/skills', '#/analytics', '#/practice', '#/library', '#/']) await boot(r1.page, hash);
await r1.page.waitForTimeout(3500);          // longer than the 2.5s push debounce
ok(await srvVersion(r1.page) === 0, 'browsing five pages saved nothing to the server',
   await srvVersion(r1.page));
ok(await r1.page.evaluate(() => Object.keys(window.STORE.S.sk).length) === 0,
   'and wrote no skill records for skills that were only looked at',
   await r1.page.evaluate(() => Object.keys(window.STORE.S.sk).length));
await r1.page.evaluate(async () => {
  window.dispatchEvent(new Event('online'));
  await new Promise(r => setTimeout(r, 1200));
});
ok(await srvVersion(r1.page) === 0, 'and coming back online with nothing to send pushes nothing',
   await srvVersion(r1.page));
/* But a real change still goes up, so the guard is not simply switching pushing off. */
await r1.page.evaluate(async () => {
  window.STORE.S.done = Object.assign({}, window.STORE.S.done, { chReal: Date.now() });
  window.STORE.flush();
  window.ACCOUNT.onChange(true);
  await new Promise(r => setTimeout(r, 2000));
});
ok(await srvVersion(r1.page) === 1, 'while actual work is still pushed', await srvVersion(r1.page));

/* And the record a real answer is supposed to create still gets created. */
await boot(r1.page, '#/practice/mixed');
await r1.page.waitForSelector('.qstem');
const askedSkill = await r1.page.evaluate(() => window.STORE.S.sk);
ok(Object.keys(askedSkill).length === 0, 'opening a drill has still written nothing');
/* the drill is drawn at random, so answer whichever kind of question came up */
if (await r1.page.locator('.qbody .opt').count()) await r1.page.locator('.qbody .opt').first().click();
else await r1.page.locator('.qbody input, .qbody textarea').first().fill('12345678901');
await r1.page.locator('.confrow .conf').first().click();
await r1.page.locator('button.primary.big').first().click();
if (await r1.page.locator('.selfscore button').count()) await r1.page.locator('.selfscore button').first().click();
await r1.page.waitForTimeout(400);
const measured = await r1.page.evaluate(() => window.STORE.S.sk);
ok(Object.values(measured).some(x => x && x.n > 0),
   'answering one question does record mastery against its skill',
   JSON.stringify(measured).slice(0, 160));
await r1.page.waitForTimeout(3500);
ok(await srvVersion(r1.page) === 2, 'and that answer reaches the server on its own',
   await srvVersion(r1.page));

console.log('\n— progress still syncs across devices —');
/* A fresh pair, because b and d have deliberately diverged above. */
const settled = () => ['ok', 'pulled'].includes(window.ACCOUNT.state);
const h1 = await newDevice(true);
await boot(h1.page, '#/practice');
await h1.page.waitForFunction(settled, null, { timeout: 20000 });
await h1.page.evaluate(async () => {
  window.STORE.S.done = Object.assign({}, window.STORE.S.done, { chSync: Date.now() });
  window.STORE.flush();            // write now rather than on the 250ms debounce
  window.ACCOUNT.onChange(true);   // and push it rather than 2.5s later
  await new Promise(r => setTimeout(r, 2000));
});
ok(await h1.page.evaluate(settled), 'the push left the account in sync',
   await h1.page.evaluate(async () => {
     const srv = await (await fetch('/api/state', { headers: { 'x-aifz': '1' } })).json();
     return JSON.stringify({ state: window.ACCOUNT.state, detail: window.ACCOUNT.detail,
       meta: window.REMOTE.meta(), serverVersion: srv.version, serverDevice: srv.device,
       serverDone: srv.data && Object.keys(srv.data.done || {}) }); }));
const e = await newDevice(true);
await boot(e.page);
await e.page.waitForFunction(() => window.STORE.S.done && window.STORE.S.done.chSync,
  null, { timeout: 20000 });
ok(await e.page.evaluate(() => !!window.STORE.S.done.chSync),
   'a chapter marked done on one device shows up on another');
ok(await e.page.evaluate(() => window.ENG.ITEMS.length) === N.items + 1,
   'and that device has the edited curriculum too — one account, both halves');

console.log('\n— telling the truth about a half-configured deployment —');
const noDb = await newDevice(false);
await noDb.ctx.route('**/api/health', r => r.fulfill({ status: 200,
  contentType: 'application/json',
  body: JSON.stringify({ ok: true, database: false, dbReady: false, dbError: null, signIn: false }) }));
await boot(noDb.page, '#/data');
await noDb.page.waitForTimeout(600);
ok(/No database is attached/.test(await mainText(noDb.page)),
   'a deployment with no DATABASE_URL says so, and says what to do',
   (await mainText(noDb.page)).slice(0, 120));
const noAuth = await newDevice(false);
await noAuth.ctx.route('**/api/health', r => r.fulfill({ status: 200,
  contentType: 'application/json',
  body: JSON.stringify({ ok: true, database: true, dbReady: true, dbError: null, signIn: false }) }));
await boot(noAuth.page, '#/data');
await noAuth.page.waitForTimeout(600);
const t = await mainText(noAuth.page);
ok(/no GitHub OAuth app is set/.test(t), 'a deployment with no OAuth app says so');
ok(/\/api\/auth\/callback/.test(t), 'and quotes the callback URL to paste in', t.slice(0, 200));
ok(!/wrangler|npx /.test(t), 'without telling anyone to run a command-line tool');

console.log('\n— falling back when the database is unreachable —');
const f = await newDevice(false);
await f.ctx.route('**/api/content*', r => r.abort());
await f.page.goto(B + '/app/');
await f.page.waitForFunction(() => window.CONTENT && window.CHAPTERS);
ok(await f.page.evaluate(() => window.CHAPTERS.length) === N.chapters, 'the app still opens with a full curriculum');
ok(['built-in', 'cache'].includes(await f.page.evaluate(() => window.CONTENT.source)), 'and says where the content came from');

console.log('\n— the playbook lives at /app/, and old links to the site root still work —');
{
  const o = await newDevice(false);
  await o.page.goto(B + '/#/ch/ch1');
  await o.page.waitForURL(/\/app\/#\/ch\/ch1$/, { timeout: 10000 }).catch(() => {});
  await o.page.waitForSelector('.chead h1', { timeout: 10000 }).catch(() => {});
  ok(/\/app\/#\/ch\/ch1$/.test(o.page.url()) && /Your first API call/.test(await text(o.page, '.chead h1')),
     'an old address like /#/ch/ch1 opens the same chapter at /app/', o.page.url());
  await o.ctx.close();
}

console.log('\n— reading it in Hinglish —');
const hi = await newDevice(false, 'hindireader');
await boot(hi.page, '#/ch/ch1');
const enTitle = await text(hi.page, '.chead h1');
ok(/Your first API call/.test(enTitle), 'a chapter opens in English by default', enTitle);
await hi.page.locator('#langbtn').click();
await hi.page.waitForTimeout(400);
const hiTitle = await text(hi.page, '.chead h1');
ok(hiTitle !== enTitle && /pehli API call/.test(hiTitle), 'switching reads the same chapter in Hinglish', hiTitle);
const hiBody = await mainText(hi.page);
ok(/tokens/.test(hiBody), 'and the industry terms are still in English inside it');
await hi.page.goto(B + '/app/#/ch/ch15b');
await hi.page.waitForSelector('.chead');
ok(/context window/.test(await mainText(hi.page)),
   'including in the half chapter 1 was split into');
/* The whole design rests on this: an untranslated line is shown in English
   rather than being blank, so partial coverage is never a hole in the page. */
await boot(hi.page, '#/ch/ch14');
const mixed = await mainText(hi.page);
ok(mixed.length > 500 && /grade|judge|quality/i.test(mixed),
   'a chapter with no translation yet still reads, in English');
await boot(hi.page, '#/language');
/* Completeness is asserted against the built-in content in content-check, not
   here: earlier tests in this file publish edits, and an edited English line
   correctly orphans its translation. */
ok(/%/.test(await mainText(hi.page)), 'the language page reports coverage per part');
/* The bug this guards: a device reading content the translations were not
   written against showed every line in English, and looked exactly like the
   switch doing nothing. */
await boot(hi.page, '#/ch/ch2');
await hi.page.evaluate(() => { window.HING = {}; location.hash = '#/ch/ch3'; });
await hi.page.waitForTimeout(400);
ok(/nothing here is translated/.test(await mainText(hi.page)),
   'Hinglish with no matching translations says so instead of silently reading English');
ok(/#\/language/.test(await hi.page.content()), 'and points at the page that explains why');
await hi.page.evaluate(() => { location.hash = '#/ch/ch1'; });
await hi.page.waitForTimeout(400);
const both = await hi.page.evaluate(() =>
  [...document.querySelectorAll('#langbtn .lgo')].map(x => x.textContent).join(''));
ok(both === 'ENHI', 'the toggle shows both languages rather than only the other one', both);
await revisit(hi.page);
ok(/aapka app|Hinglish/.test(await mainText(hi.page)) ||
   await hi.page.evaluate(() => window.STORE.S.lang) === 'hi', 'the choice survives a reload');

console.log('\n— theory and hands-on are one sequence —');
const il = await newDevice(false, 'interleaved');
await boot(il.page, '#/ch/ch1');
const shape = await il.page.evaluate(() => {
  const main = document.querySelector('#main');
  /* Where the hands-on beats sit relative to the prose is the whole point:
     interleaved, not gathered into a section at the end. */
  const nodes = [...main.querySelectorAll('.prose > p, .dostep, #capstone')];
  const kinds = nodes.map(n => n.classList.contains('dostep') ? 'do'
    : n.id === 'capstone' ? 'capstone' : 'read');
  const firstDo = kinds.indexOf('do'), lastDo = kinds.lastIndexOf('do');
  return { total: kinds.length, dos: kinds.filter(k => k === 'do').length,
    firstDo, lastDo, readsAfterFirstDo: kinds.slice(firstDo, lastDo).filter(k => k === 'read').length,
    hasCapstone: kinds.includes('capstone'),
    hasOldSection: !!main.querySelector('#handson') };
});
ok(shape.dos >= 3, `the chapter has ${shape.dos} hands-on beats in the reading`);
ok(!shape.hasOldSection, 'and no separate hands-on section');
ok(shape.firstDo > 0 && shape.firstDo < shape.total / 3,
   'the first one arrives early, not after all the theory', 'at ' + shape.firstDo);
ok(shape.readsAfterFirstDo >= 2,
   'and reading continues between the beats rather than ending at them',
   shape.readsAfterFirstDo);
ok(shape.hasCapstone, 'the chapter ends with a capstone');
const capText = await il.page.evaluate(() =>
  document.querySelector('#capstone')?.textContent || '');
ok(/The situation/.test(capText) && /Your task/.test(capText),
   'which opens with the situation and then the task');
ok(/What to hand in/.test(capText), 'and says exactly what to hand in');
ok(/Where you do this/.test(capText), 'and where the work happens');
const capLink = await il.page.evaluate(() =>
  document.querySelector('#capstone .projfoot a')?.getAttribute('href') || '');
ok(capLink === '#/project#stage-s2', 'and links to its stage of the project', capLink);
const headLink = await il.page.evaluate(() => {
  const a = document.querySelector('#main a.projline');
  return a ? { href: a.getAttribute('href'), text: a.textContent } : null;
});
ok(headLink && headLink.href === '#/project#stage-s2',
   'the chapter header points at the same stage', headLink && headLink.href);
ok(headLink && /Stage 2\/13/.test(headLink.text), 'and says which stage of thirteen', headLink && headLink.text);
const gate = await mainText(il.page);
ok(/Before you start/.test(gate) && /runs right here in the page/.test(gate),
   'and the chapter opens by saying its code runs right here, in the page');

console.log('\n— the project is a section of the portal —');
await il.page.evaluate(() => { location.hash = '#/project'; });
await il.page.waitForTimeout(500);
const proj = await il.page.evaluate(() => {
  const m = document.querySelector('#main');
  return { text: m.textContent,
    stages: m.querySelectorAll('.stagebox').length,
    samples: m.querySelectorAll('#samples tbody tr').length,
    answerKey: !!m.querySelector('#answer-key'),
    chips: m.querySelectorAll('.stagebox a.chip[href^="#/ch/"]').length };
});
ok(/Bharat Privacy Guard/.test(proj.text), 'the project page names the project');
ok(proj.stages === 13, 'it lists the thirteen stages', proj.stages);
ok(proj.samples === 10, 'it carries the ten starter sentences', proj.samples);
ok(proj.answerKey, 'and explains the answer key');
ok(/not a .DPDP compliance engine./i.test(proj.text), 'and says what the project is not');
ok(proj.chips >= 60, 'every stage links to its chapters', proj.chips);
const rail = await il.page.evaluate(() =>
  [...document.querySelectorAll('#rail a, nav a')].some(a => a.getAttribute('href') === '#/project'));
ok(rail, 'the project is in the navigation');
await il.page.evaluate(() => { location.hash = '#/project#stage-s4'; });
await il.page.waitForTimeout(500);
ok(await il.page.evaluate(() => !!document.getElementById('stage-s4')),
   'a stage can be linked to directly');
await boot(hi.page, '#/project');
const hiProj = await mainText(hi.page);
ok(/Aapka project/.test(hiProj) && !/Why this project, and why not just use Rampart/.test(hiProj),
   'the project page reads in Hinglish too');

console.log('\n— installing it on a phone or tablet —');
const inst = await newDevice(false);
await boot(inst.page, '#/install');
const it = await mainText(inst.page);
ok(/Add to Home Screen/.test(it), 'the iPad route is spelled out');
ok(/Safari/.test(it), 'and names the browser that can do it');
ok(/Progress & Backup|Progress &amp; Backup/.test(it),
   'and warns that an installed app needs signing in again');
ok(/The book and the plan are apps too/.test(it) && /already installed/.test(it),
   'and says the book and the plan install as apps of their own, with the fix for an older whole-site install');
const man = await (await fetch(B + '/manifest.webmanifest')).json();
ok(man.display === 'standalone', 'the manifest asks for a standalone window');
ok(man.icons.some(i => i.type === 'image/png' && i.sizes === '192x192'),
   'a 192px PNG icon is declared');
ok(man.icons.some(i => i.purpose === 'maskable'), 'and a maskable one for Android');
const apple = await fetch(B + '/icon-180.png');
ok(apple.ok && apple.headers.get('content-type') === 'image/png',
   'the Apple touch icon is a real PNG, which is the only kind iOS reads');
const html = await (await fetch(B + '/app/')).text();
ok(/apple-touch-icon" sizes="180x180" href="\.\.\/icon-180.png"/.test(html),
   'and the page points at it');
ok(/apple-mobile-web-app-capable/.test(html), 'iOS is told the page is app-capable');

console.log('\n— setup is reachable without hunting for it —');
const nav = await newDevice(false);
await boot(nav.page);
/* The app's own places in the sidebar, visible without opening "More". The
   book, the worksheet and the plan are other formats of the same course and
   sit in their own quiet group (Dec 2026 UX audit). */
const railLinks = async page => page.evaluate(() =>
  [...document.querySelectorAll('#rail .railsec:not(.railformats) a')].map(a => a.getAttribute('href')));
const top = await railLinks(nav.page);
ok(top.includes('#/setup'), 'the setup page is in the main nav, not the drawer', top.join(' | '));
ok(['#/', '#/start', '#/project', '#/practice', '#/skills'].every(h => top.includes(h)),
   'the daily places are in the main nav', top.join(' '));
ok(top.includes('#/aigp') && top.length >= 6 && top.length <= 9, 'the main nav stays short, with the exam module in it', String(top.length));
ok(top.length === new Set(top).size, 'no page is listed twice in the sidebar');
ok(!top.includes('#/glossary'), 'the drawer is closed until asked for');
{
  const fm = await nav.page.evaluate(() => [...document.querySelectorAll('#rail .railformats a')].map(a => a.getAttribute('href')));
  ok(fm.includes('/worksheet/') && fm.includes('/plan/') && fm.some(h => /\/book\//.test(h)),
     'the book, the worksheet and the plan sit together as other formats', fm.join(' | '));
}

console.log('\n— the sidebar is grouped by what you are doing —');
{
  const order = await nav.page.evaluate(() => [...document.querySelectorAll('#rail .railsec > .railh')].map(h => h.textContent.trim()));
  ok(order.join(' | ') === 'Learn | Practise | Other formats', 'three short groups: learn, practise, other formats', order.join(' | '));
  /* Dec 2026 UX audit: the chapter list lives on the course page, not in a second copy in the sidebar */
  ok(await nav.page.evaluate(() => !document.querySelector('#rail .railchs') && !document.querySelector('#rail .railpart') && !document.querySelector('#rail button.railall')),
     'the sidebar carries no second copy of the chapter list');
  ok(await nav.page.evaluate(() => !!document.querySelector('#rail .railfoot #themebtn') && !document.querySelector('.tbar #themebtn')),
     'the theme switch lives at the foot of the sidebar, not in the top bar');
  await nav.page.evaluate(() => { location.hash = '#/library'; });
  await nav.page.waitForTimeout(400);
  ok(await nav.page.evaluate(() => /#\/start$/.test(document.querySelector('#rail a.on').getAttribute('href'))),
     'every view of the course lights up the one "The course" entry');
  await nav.page.evaluate(() => { location.hash = '#/'; });
  await nav.page.waitForTimeout(300);
}

console.log('\n— one next step, not three —');
{
  /* the floating bar duplicated the home card and the lesson's own Continue button */
  for (const r of ['#/glossary', '#/', '#/ch/ch0']) {
    await nav.page.evaluate(h => { location.hash = h; }, r);
    await nav.page.waitForTimeout(500);
    ok(await nav.page.evaluate(() => { const b = document.getElementById('nextbar'); return (!b || b.hidden || !b.checkVisibility()) && !document.body.classList.contains('hasnext'); }),
       'no floating next-step bar on ' + r);
  }
  await nav.page.evaluate(() => { location.hash = '#/'; });
  await nav.page.waitForTimeout(300);
}

console.log('\n— the More drawer —');
await nav.page.evaluate(() => { document.querySelector('#rail .railtog').click(); });
const drawer = await railLinks(nav.page);
ok(drawer.includes('#/glossary') && drawer.includes('#/notebook') && drawer.includes('#/data'),
   'More opens the drawer');
ok(['#/install', '#/later', '#/library', '#/workbench', '#/playground', '#/sheets'].every(h => drawer.includes(h)),
   'every page that left the main nav is still in the drawer', drawer.join(' '));
ok(await nav.page.evaluate(() => document.querySelectorAll('#rail .railgrp').length) === 5,
   'grouped under five headings, not one long list');
ok(drawer.length === new Set(drawer).size, 'and still nothing is listed twice');
await nav.page.evaluate(() => { document.querySelector('#rail .railtog').click(); });

/* The on-ramp. Chapter 0 was ten gentle minutes with no code, then Setup was
   forty-five minutes of plumbing with nothing to show for it, then Chapter 1
   opened with real code and eight new terms. People quit at the plumbing. This
   chapter has to give a real result before anything is installed, or it is not
   doing its job. */
console.log('\n— the on-ramp asks for nothing before it gives something —');
const ramp = await newDevice(false);
await boot(ramp.page);
await boot(ramp.page, '#/ch/ch05');
const rampText = await ramp.page.evaluate(() => document.body.innerText);
ok(/Try it in the browser/.test(rampText), 'it is reachable and titled plainly');
ok(/no account, no API key, no download/.test(rampText),
   'and it says up front that it costs nothing to start');
const rampBeats = await ramp.page.$$eval('.dostep h4', ns => ns.map(n => n.textContent));
ok(rampBeats.length >= 3, 'it has hands-on work of its own, not just reassurance',
   rampBeats.join(' | '));
const rampLabs = await ramp.page.$$eval('.dostep .lab', ns => ns.length);
ok(rampLabs >= 3, 'and every beat runs inside the page, needing no notebook', rampLabs);
ok(!/#\/setup/.test(await ramp.page.$eval('.dostep', e => e.innerHTML)),
   'the first beat does not send you to setup before you have done anything');
ok(/capstone/i.test(rampText), 'and it still ends with a capstone');

/* A lab used inside a beat was also being listed again under "Try it
   yourself", so the same widget rendered twice on one page. */
const dupes = await ramp.page.evaluate(() => {
  const keys = [...document.querySelectorAll('[data-lab]')].map(n => n.dataset.lab);
  return keys.filter((k, i) => keys.indexOf(k) !== i);
});
ok(dupes.length === 0, 'no interactive tool is rendered twice on the same page', dupes.join(','));

/* Being stuck with a red error and no idea whether you broke something is
   where a beginner stops for good. */
console.log('\n— every code beat says what to do when it breaks —');
await boot(ramp.page, '#/ch/ch1');
const snags = await ramp.page.$$eval('details.snag', ns => ns.length);
const codeBeats = await ramp.page.$$eval('.dostep', ns =>
  ns.filter(n => n.querySelector('pre')).length);
ok(snags === codeBeats && snags > 0,
   'each beat that runs code carries a recovery panel', snags + ' of ' + codeBeats);
const shut = await ramp.page.$$eval('details.snag', ns => ns.every(n => !n.open));
ok(shut, 'closed by default, so it is there without being noise');
/* textContent, not innerText: a closed <details> renders nothing, so innerText
   would only ever return the summary. */
ok(/happens to everybody|not a mistake/.test(
     await ramp.page.$$eval('details.snag', ns => ns.map(n => n.textContent).join(' '))),
   'and it tells the reader the failure is normal, not their fault');

/* Reset cleared localStorage and reloaded — and the reload's own beforeunload
   handler wrote the still-populated in-memory state straight back. Nothing
   was reset, and nothing reported an error. */
console.log('\n— resetting progress actually resets it —');
const rst = await newDevice(false);
await boot(rst.page);
await boot(rst.page, '#/ch/ch0');
/* leave real state behind: an answered checkpoint and a note */
await rst.page.evaluate(() => {
  const S = window.STORE.S;
  S.notes['ch0:close'] = 'a note that must not survive a reset';
  S.att = (S.att || []).concat([{ id: 'I013', ok: 1, at: Date.now() }]);
  window.STORE.flush();
});
const hadState = await rst.page.evaluate(() =>
  (localStorage.getItem(window.STORE.KEY) || '').includes('must not survive'));
ok(hadState, 'progress is on the device to begin with');

await boot(rst.page, '#/progress');
ok(await rst.page.locator('a[href="#/data#reset"]').count() === 1, 'the progress page points to Start the course again');
await guardedReset(rst.page);
await rst.page.waitForTimeout(1200);
const wiped = await rst.page.evaluate(() => ({
  stored: (localStorage.getItem(window.STORE.KEY) || ''),
  notes: Object.keys(window.STORE.S.notes || {}).length,
  att: (window.STORE.S.att || []).length
}));
ok(!wiped.stored.includes('must not survive'),
   'the note is gone from storage after the reload', wiped.stored.slice(0, 80));
ok(wiped.notes === 0 && wiped.att === 0,
   'and the live state is empty too', 'notes=' + wiped.notes + ' att=' + wiped.att);

/* The reset test above runs signed out, which is why it passed while reset was
   still broken for a real user. Progress lives in three places and the account
   on the server is the one that matters: reconcile() on the next boot sees an
   empty device against a full server row, correctly reads that as a new
   device, and pulls everything back. */
console.log('\n— and resets the signed-in account, not just the device —');
const ra = await newDevice(true, 'resetter');
await boot(ra.page);
await ra.page.evaluate(async () => {
  const S = window.STORE.S;
  S.notes['ch1:close'] = 'server-side note that must not survive';
  S.att = (S.att || []).concat([{ id: 'I013', ok: 1, at: Date.now() }]);
  window.STORE.flush();
  await window.ACCOUNT.flush();          // get it onto the server
});
await ra.page.waitForTimeout(600);
const onServer = await ra.page.evaluate(async () => {
  const r = await window.REMOTE.pull();
  return JSON.stringify(r.data || {}).includes('must not survive');
});
ok(onServer, 'the note reached the server to begin with');

await guardedReset(ra.page);
await ra.page.waitForTimeout(2000);
const afterReset = await ra.page.evaluate(async () => {
  const r = await window.REMOTE.pull();
  return {
    server: JSON.stringify(r.data || {}).includes('must not survive'),
    local: Object.keys(window.STORE.S.notes || {}).length,
    att: (window.STORE.S.att || []).length
  };
});
ok(!afterReset.server, 'the server copy is emptied by the reset');
ok(afterReset.local === 0 && afterReset.att === 0,
   'and the device is empty after the reload',
   'notes=' + afterReset.local + ' att=' + afterReset.att);
/* the real regression: a second load must not bring it back */
await boot(ra.page);
await ra.page.waitForTimeout(1200);
const nextLoad = await ra.page.evaluate(() => ({
  notes: Object.keys(window.STORE.S.notes || {}).length,
  att: (window.STORE.S.att || []).length
}));
ok(nextLoad.notes === 0 && nextLoad.att === 0,
   'and it is still empty on the load after that, which is where it came back before',
   'notes=' + nextLoad.notes + ' att=' + nextLoad.att);

/* There were TWO reset buttons, and the tests above only ever pressed one.
   "Reset everything" lives on #/progress; the red "Erase all progress" under
   the heading "Reset" on #/data is the one a user actually finds — and it was
   still running the original localStorage.removeItem + reload, which the
   account restores on the next boot. Fixing one button and testing that same
   button is how this survived two rounds of "it is still broken". */
console.log('\n— the Reset button on the data page resets just as hard —');
const rd = await newDevice(true, 'eraser');
await boot(rd.page);
await rd.page.evaluate(async () => {
  const S = window.STORE.S;
  S.notes['ch2:close'] = 'erased from the data page, must not survive';
  S.att = (S.att || []).concat([{ id: 'I013', ok: 1, at: Date.now() }]);
  window.STORE.flush();
  await window.ACCOUNT.flush();
});
await rd.page.waitForTimeout(600);
ok(await rd.page.evaluate(async () => {
     const r = await window.REMOTE.pull();
     return JSON.stringify(r.data || {}).includes('must not survive');
   }), 'the note reached the server to begin with');

/* Start the course again is guarded (the learner's own ask): folded shut,
   then a backup (or "I do not need one") and a typed word before it works. */
await rd.page.evaluate(() => { window.confirm = () => { throw new Error('the guarded reset must not need a dialog'); };
  localStorage.setItem('aifz-worksheet-v1', JSON.stringify({ topics: { t3: { can: true, note: 'old', u: 1 } }, ticks: {} })); });
await boot(rd.page, '#/data');
ok(await rd.page.locator('details#reset:not([open])').count() === 1, 'the data page offers Start the course again, folded shut');
await rd.page.locator('details#reset > summary').click();
const rsOff = async () => rd.page.evaluate(() => document.querySelector('#reset button.rsgo').disabled);
ok(await rsOff(), 'its red button starts switched off');
await rd.page.fill('#reset input.rsword', 'RESTART');
ok(await rsOff(), 'typing the word alone does not switch it on: a backup comes first');
await rd.page.fill('#reset input.rsword', '');
await rd.page.check('#reset input.rsnone');
ok(await rsOff(), 'and saying no backup is needed does not either, without the word');
await rd.page.fill('#reset input.rsword', 'restar');
ok(await rsOff(), 'a wrong word keeps it off');
await rd.page.fill('#reset input.rsword', 'RESTART');
ok(!(await rsOff()), 'both together switch it on');
await rd.page.locator('#reset button.rsgo').click();
await rd.page.waitForTimeout(2000);
const erased = await rd.page.evaluate(async () => {
  const r = await window.REMOTE.pull();
  return {
    server: JSON.stringify(r.data || {}).includes('must not survive'),
    notes: Object.keys(window.STORE.S.notes || {}).length
  };
});
ok(!erased.server, 'the server copy is emptied by the data-page reset too');
ok(await rd.page.evaluate(() => localStorage.getItem('aifz-worksheet-v1') === null), 'and the worksheet notes on this device are gone too');
ok(erased.notes === 0, 'and the device is empty after the reload',
   'notes=' + erased.notes);
/* the actual user-visible bug: it all came back on the next load */
await boot(rd.page);
await rd.page.waitForTimeout(1200);
const rdNext = await rd.page.evaluate(() => ({
  notes: Object.keys(window.STORE.S.notes || {}).length,
  att: (window.STORE.S.att || []).length
}));
ok(rdNext.notes === 0 && rdNext.att === 0,
   'and it is still empty on the load after that',
   'notes=' + rdNext.notes + ' att=' + rdNext.att);

/* v4.1 of the workbook: the lab-first plan on every rewritten chapter, the
   applied track appended as Part V, and the appendices. Content this large
   arriving at once is exactly the case where "it built, so it works" has
   already been wrong twice in this repo. */
console.log('\n— the lab-first plan opens a chapter —');
const v4 = await newDevice(false);
await boot(v4.page, '#/ch/ch3');
const planCh3 = await v4.page.evaluate(() => ({
  labels: [...document.querySelectorAll('.planlist dt')].map(n => n.textContent),
  first: (document.querySelector('.planlist dd') || {}).textContent || '',
  beforeNeeds: (() => {
    const pl = document.querySelector('.plan'), nd = document.querySelector('.needs');
    return !!(pl && nd) && !!(pl.compareDocumentPosition(nd) & Node.DOCUMENT_POSITION_FOLLOWING);
  })()
}));
ok(planCh3.labels.join('|') === 'Lab first|Build|Break|Artifact|Exit gate',
   'all five lab-first rows render, in order', planCh3.labels.join('|'));
ok(/Pick a document/.test(planCh3.first),
   'and the first row is the instruction to open the notebook', planCh3.first.slice(0, 50));
ok(planCh3.beforeNeeds,
   'it sits above the prerequisites, because it is what you do first');

console.log('\n— Part V is reachable and complete —');
const partV = await v4.page.evaluate(() =>
  window.CHAPTERS.filter(c => c.part === 5).map(c => c.id));
/* fourteen from the v4.1 workbook, three depth chapters from scratch (Dec 2026): 21.5, 22.5 and 26.5,
   and 26.8 on what people see while an agent works */
ok(partV.length === 18 && ['ch9t', 'ch9g', 'ch13s', 'ch13u'].every(id => partV.includes(id)), 'all eighteen applied-track chapters are present, the three from-scratch ones and agent UX among them', String(partV.length));
let missingPlan = 0, missingCap = 0, missingWords = 0;
for (const id of ['ch8f', 'ch9g', 'ch13a', 'ch13s', 'ch13u', 'ch18s', 'ch21cap']) {
  await boot(v4.page, '#/ch/' + id);
  const r = await v4.page.evaluate(() => ({
    plan: document.querySelectorAll('.planlist dt').length,
    cap: /capstone/i.test(document.body.innerText),
    words: document.querySelectorAll('.words .word').length,
    /* a chapter link that resolves nowhere renders as a chip to the map */
    dead: [...document.querySelectorAll('.needs a.chip, .alsoref a')]
            .filter(a => a.getAttribute('href') === '#/map').length,
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
  }));
  if (r.plan !== 5) missingPlan++;
  if (!r.cap) missingCap++;
  if (!r.words) missingWords++;
  ok(r.dead === 0, id + ' has no chapter link that goes nowhere', 'dead=' + r.dead);
}
ok(!missingPlan, 'every sampled applied chapter carries its lab-first plan');
ok(!missingCap, 'and a capstone — the thing a split dropped silently last time');
ok(!missingWords, 'and the words it hands you');

console.log('\n— the appendices —');
await boot(v4.page, '#/appendix');
const appx = await v4.page.evaluate(() => ({
  rows: document.querySelectorAll('.cmptable tbody tr').length,
  boxes: document.querySelectorAll('.cmptable input[type=checkbox]').length,
  /* Two question lists now: the short list for a live review, and the full
     bank folded into a <details> behind it. Counted separately so that losing
     one of them cannot be hidden by the other. */
  shortlist: [...document.querySelectorAll('.part ol.num li')].filter(li => !li.closest('.qa')).length,
  bank: document.querySelectorAll('.qa ol.num li').length,
  sources: document.querySelectorAll('.marks .mark').length,
  doors: [...document.querySelectorAll('.card.door')].map(a => a.getAttribute('href'))
}));
ok(appx.rows === 23 && appx.boxes === 92,
   'the competency worksheet is twenty-three rows (four of them Track C) by four columns',
   'rows=' + appx.rows + ' boxes=' + appx.boxes);
ok(appx.shortlist === 15, 'the fifteen design-review questions are there', String(appx.shortlist));
ok(appx.bank === 31, 'and the full question bank behind them', String(appx.bank));
ok(appx.sources === 32, 'and the research basis is listed', String(appx.sources));
ok(appx.doors.join() === '#/evidence,#/templates',
   'with the two instruments one tap away', appx.doors.join());
await v4.page.click('.cmptable tbody tr:first-child input[type=checkbox]');
await v4.page.waitForTimeout(350);
await revisit(v4.page);
ok(await v4.page.$eval('.cmptable tbody tr:first-child input[type=checkbox]', e => e.checked),
   'a ticked row survives a reload, because a worksheet that forgets is not one');

console.log('\n— English-only is stated, not left to look broken —');
/* The applied track has since been fully translated (content-check requires
   100% Hinglish coverage), so no chapter is English-only any more — this
   now asserts the notice's absence everywhere, not its presence somewhere. */
await v4.page.evaluate(() => { window.STORE.S.lang = 'hi'; window.STORE.flush(); });
await boot(v4.page, '#/ch/ch13a');
ok(!(await mainText(v4.page)).includes('English-only for now'),
   'an applied chapter no longer needs the notice, now that translation is complete');
await boot(v4.page, '#/ch/ch3');
const ch3hi = await mainText(v4.page);
ok(!ch3hi.includes('English-only for now'),
   'a translated chapter does not claim it');
ok(/Shuru|kar|hai/.test(ch3hi), 'and still reads in Hinglish');
await v4.page.evaluate(() => { window.STORE.S.lang = null; window.STORE.flush(); });
await boot(v4.page, '#/ch/ch13a');
ok(!(await mainText(v4.page)).includes('English-only for now'),
   'and the notice is absent when English is the chosen language');

/* Every part has to be reachable from the page people actually land on, in
   the order they are read. The dashboard lists the parts as one path; it does
   not sort the course into tiers a reader has to decode. */
console.log('\n— the course is one path, reachable from the landing page —');
const navp = await newDevice(false);
await boot(navp.page);
await fullHome(navp.page);
const rows = await navp.page.evaluate(() =>
  [...document.querySelectorAll('.partrows .partrow')].map(a => ({
    label: (a.querySelector('h3') || {}).textContent,
    href: a.getAttribute('href')
  })));
ok(rows.filter(r => /^(Part|Track) /.test(r.label)).length === 8, 'all eight parts are on the dashboard',
   rows.map(r => r.label).join(' | '));
ok(/^Track A/.test(rows.find(r => /^(Part|Track) /.test(r.label)).label), 'in reading order, Track A first');
ok(rows.every(r => /^#\/(ch\/|project)/.test(r.href || '')), 'and each one opens a chapter or the project, not nowhere');
ok(!(await mainText(navp.page)).match(/Core track|Selective|Reference/), 'with no tier labels to decode');

console.log('\n— one route: the playbook, the book and the plan agree —');
{
  const gs = await newDevice(false);
  await boot(gs.page);
  await fullHome(gs.page);
  const lead = await gs.page.evaluate(() => {
    const r = document.querySelector('.resumelead');
    return r ? { lbl: r.querySelector('.cplbl').textContent, h: r.querySelector('a.btnlink').getAttribute('href') } : null;
  });
  ok(lead && /Your route · Week 1 · step 1 \/ 6/.test(lead.lbl) && lead.h === '#/ch/ch0', 'a new visitor’s Next is the route’s first step, Start here', JSON.stringify(lead));
  await boot(gs.page, '#/start');
  const pg = await gs.page.evaluate(() => ({
    /* the core route; Track C's optional weeks (.gopt) are tested with Track C */
    steps: document.querySelectorAll('.gweek:not(.gopt) .gday').length, all: window.ROUTE.STEPS.length,
    weeks: document.querySelectorAll('.gweek:not(.gopt)').length, open: [...document.querySelectorAll('.gweek[open]')].map(d => d.id),
    next: (document.querySelector('.gday.today') || {}).id,
    w: document.documentElement.scrollWidth <= innerWidth
  }));
  ok(pg.steps === pg.all && pg.weeks === 28 && pg.next === 'step-c_ch0' && pg.open.includes('week-1') && pg.w,
     'the route page lists all 28 weeks and every step, with week 1 open and Start here next', JSON.stringify(pg));
  /* finish Start here the way a reader does, then the next step is the preface */
  await gs.page.evaluate(() => { window.STORE.S.done.ch0 = 1; window.STORE.flush(); });
  await gs.page.reload();
  await gs.page.waitForFunction(() => window.CONTENT && document.querySelector('.gday'));
  const n2 = await gs.page.evaluate(() => { const li = document.querySelector('.gday.today'); return { id: li.id, href: li.querySelector('a').getAttribute('href') }; });
  ok(n2.id === 'step-b_preface_html' && n2.href === '/book/preface.html', 'marking a chapter complete moves the route on, to the book', JSON.stringify(n2));
  await gs.page.click('#step-t_review-1 input[type=checkbox]');
  await gs.page.waitForTimeout(300);
  ok(await gs.page.evaluate(() => !!window.STORE.S.steps['t:review-1']), 'a look back ticked on the route page is saved');

  /* the book ticks the same record */
  const bookReady = () => gs.page.waitForFunction(() => window.AIFZ_PROGRESS && document.querySelector('.to-top'));
  await gs.page.goto(B + '/book/01-the-number-in-the-chat.html');
  await bookReady();
  const box = await gs.page.textContent('.routebox');
  ok(/On your route: Week 1/.test(box), 'each book chapter says where it sits on the route', box);
  /* the book scrolls smoothly; jump instead, as a long read would end up */
  await gs.page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await gs.page.waitForTimeout(400);
  const read1 = await gs.page.evaluate(() => JSON.parse(localStorage.getItem('aifz2027')).read || {});
  ok(!!read1['01-the-number-in-the-chat.html'], 'reading a book chapter to its end ticks it in the shared record', JSON.stringify(read1));
  await gs.page.goto(B + '/book/08-what-the-machine-is.html');
  await bookReady();
  await gs.page.evaluate(() => document.getElementById('s-8-4').scrollIntoView({ behavior: 'instant' }));
  await gs.page.waitForTimeout(400);
  const half = await gs.page.evaluate(() => JSON.parse(localStorage.getItem('aifz2027')).steps || {});
  ok(!!half['b:08-what-the-machine-is.html#1'], 'reaching the second half of a split chapter ticks its first half', JSON.stringify(half));
  await gs.page.goto(B + '/book/');
  await bookReady();
  const toc = await gs.page.evaluate(() => [...document.querySelectorAll('li.read')].map(li => li.getAttribute('data-file') || (li.querySelector('[data-file]') || {}).getAttribute && li.querySelector('[data-file]').getAttribute('data-file')));
  ok(toc.some(f => /01-the-number/.test(f || '')), 'the book’s contents show it as read', JSON.stringify(toc));

  /* the plan shows the same ticks, and its own ticks reach the playbook */
  await gs.page.goto(B + '/plan/');
  await gs.page.waitForSelector('li.st');
  await gs.page.waitForTimeout(300);
  const plan = await gs.page.evaluate(() => ({
    ch0: document.querySelector('li[data-step="c:ch0"]').classList.contains('done'),
    b1: document.querySelector('li[data-step="b:01-the-number-in-the-chat.html"]').classList.contains('done'),
    rev: document.querySelector('li[data-step="t:review-1"] input').checked,
    next: (document.querySelector('li.st.next') || {}).getAttribute && document.querySelector('li.st.next').getAttribute('data-step'),
    steps: document.querySelectorAll('li.st').length, all: 0
  }));
  ok(plan.ch0 && plan.b1 && plan.rev, 'the plan shows the chapter, the book chapter and the look back as done', JSON.stringify(plan));
  ok(plan.next === 'b:preface.html', 'and names the same next step as the playbook', plan.next);
  await gs.page.click('li[data-step="t:review-2"] input');
  await gs.page.waitForTimeout(300);
  await gs.page.goto(B + '/app/');
  await gs.page.waitForFunction(() => window.CONTENT && window.STORE);
  ok(await gs.page.evaluate(() => !!window.STORE.S.steps['t:review-2'] && !!window.STORE.S.read['01-the-number-in-the-chat.html']),
     'a step ticked on the plan, and a chapter read in the book, are in the playbook too');
  const ch = await gs.page.evaluate(async () => { location.hash = '#/ch/a1'; for (let i = 0; i < 80 && !/first pass/.test((document.querySelector('.routeline') || {}).textContent || ''); i++) await new Promise(r => setTimeout(r, 100)); return document.querySelector('.routeline') && document.querySelector('.routeline').textContent; });
  ok(/Week 1/.test(ch || '') && /first pass/.test(ch || '') && /Why now/.test(ch || ''), 'a long chapter says it is a first pass on the route, in week 1, and why it comes now', ch);
  await gs.ctx.close();
}

console.log('\n— one view: each week links the other views, and notes reach the plan —');
{
  const hv = await newDevice(false);
  await boot(hv.page, '#/start');
  await hv.page.waitForSelector('#week-1');
  const v = await hv.page.evaluate(() => ({
    views: [...document.querySelectorAll('.coursetabs a')].map(a => a.getAttribute('href')),
    fmts: [...document.querySelectorAll('#rail .railformats a')].map(a => a.getAttribute('href')),
    months: document.querySelectorAll('.hubmonth').length, reviews: document.querySelectorAll('.hubreview').length,
    storyChip: [...document.querySelectorAll('#step-c_ch0 .gtwins a')].map(a => a.getAttribute('href')),
    doIt: [...document.querySelectorAll('#step-b_01-the-number-in-the-chat_html .gtwins a')].map(a => a.getAttribute('href')),
    about: !!document.querySelector('#step-b_01-the-number-in-the-chat_html .gabout'),
    planLink: (document.querySelector('#week-1 .hubplan a[href="/plan/#w1"]') || {}).textContent,
    how: !!document.querySelector('#week-5 .hubplan a[href="/plan/#setup"]'),
    further: document.querySelectorAll('#week-5 .hubplan a[target=_blank]').length
  }));
  ok(v.views.join() === '#/start,#/library,#/paths', 'the route page is one course with three tabs: by week, by part, by goal', JSON.stringify(v.views));
  ok(v.fmts.some(h => /\/book\//.test(h)) && v.fmts.includes('/plan/') && v.fmts.includes('/worksheet/'), 'and the book, the plan and the worksheet are one tap away as other formats', JSON.stringify(v.fmts));
  ok(v.months === 6 && v.reviews === 6, 'it shows all six months, each with its monthly review');
  ok(v.storyChip.includes('/book/preface.html') && v.doIt.includes('#/ch/a1') && v.about,
     'a chapter links its story in the book, a book chapter links the chapter to do, with what each covers', JSON.stringify(v));
  ok(!!v.planLink && v.how && v.further >= 1, 'each week links its plan week, its how-to and its optional reading');
  await hv.page.fill('#week-1 .hubfields input[type=text]', 'started with the preface');
  await hv.page.press('#week-1 .hubfields input[type=text]', 'Tab');
  await hv.page.check('#month-1 .hubreview input[type=checkbox]');
  await hv.page.waitForTimeout(200);
  await hv.page.goto(B + '/plan/#w1');
  await hv.page.waitForSelector('#w1 input[data-f="note"]');
  ok((await hv.page.inputValue('#w1 input[data-f="note"]')) === 'started with the preface', 'a note written on the route page is the plan’s note for that week');
  ok(await hv.page.isChecked('div.gate[data-gate="M1"] input[data-f="passed"]'), 'and a monthly review ticked there is ticked in the plan');
  const back = await hv.page.evaluate(() => ({ wk: (document.querySelector('#w1 a[href="../app/#/start#week-1"]') || {}).textContent,
    month: !!document.querySelector('a[href="../app/#/start#month-1"]') }));
  ok(!!back.wk && back.month, 'the plan links each week and each curriculum month back to the one view', JSON.stringify(back));
  await hv.page.goto(B + '/book/05-choosing-what-not-to-do.html');
  const rb = await hv.page.evaluate(() => [...document.querySelectorAll('.routebox a')].map(a => a.getAttribute('href')));
  ok(rb.includes('/app/#/start#week-3') && rb.includes('/plan/#w3'), 'a book chapter links its week in the one view and in the plan', JSON.stringify(rb));
  ok(rb.includes('/app/#/ch/a5'), 'and hands on to the chapter that practises it, the next step on the route', JSON.stringify(rb));
  await boot(hv.page, '#/ch/a5');
  const rl = await hv.page.evaluate(() => [...document.querySelectorAll('.routeline a')].map(a => a.getAttribute('href')));
  ok(rl.includes('#/start#week-3') && rl.includes('/plan/#w3') && rl.some(h => /\/book\/05-/.test(h)), 'a playbook chapter links its week, its book chapter and its plan week', JSON.stringify(rl));
  await hv.ctx.close();
}

console.log('\n— one clear path: the story, then you; every question says what it wants; every answer has one home —');
{
  const d = await newDevice(false); const g = d.page;
  await boot(g, '#/ch/a1'); await g.waitForSelector('.bridge');
  const br = await text(g, '.bridge');
  ok(/Where you are: /.test(br) && /What you do now: You score your skills/.test(br) && /In the story: Anaya/.test(br) && await g.locator('.bridge a[href^="/book/01-"]').count() === 1, 'a chapter opens with where you are, what you do now and what the team did', br);
  /* the thread: the line that closes a chapter is the line that opens the next one on the route */
  { const th = await g.evaluate(() => { const T = window.THREAD, R = window.ROUTE.STEPS.filter(x => x.kind === 'chapter' && T.ch[x.ch]).map(x => x.ch), bad = [];
      R.forEach((id, i) => { const e = window.ANSWERS.after(window.CHAPTERS.find(c => c.id === id)), nx = R[i + 1]; if (!nx) { if (e) bad.push(id); return; } if (!e || e.textContent.indexOf(T.ch[nx].from) < 0 || !e.querySelector('a[href="#/ch/' + nx + '"]')) bad.push(id); });
      return { n: R.length, bad }; });
    ok(th.n >= 70 && !th.bad.length, 'every chapter ends with the question that opens the next one', JSON.stringify(th));
    await boot(g, '#/ch/ch0'); const w0 = await g.locator('.worldbox').count(); await boot(g, '#/project'); const w1 = await text(g, '.worldbox');
    ok(w0 === 1 && /help assistant/.test(w1) && /Bharat Privacy Guard/.test(w1) && /Theme Finder/.test(w1), 'the one company and its three tools are on the first chapter and the project page', w0 + ' ' + w1.slice(0, 120));
    const pol = await g.evaluate(async () => { const r = await fetch('/data/sahaj-policy.html'); return r.ok ? r.text() : 'HTTP ' + r.status; });
    ok(/late fee of ₹150/.test(pol) && /<h1>/.test(pol), 'the policy the retrieval chapters use is there to print', pol.slice(0, 80)); }
  const shape = await g.evaluate(async () => { const bad = []; let n = 0; const host = document.createElement('div'); document.body.appendChild(host);
    const walk = (b, c) => { if (!Array.isArray(b)) return; if (b[0] === 'try') { n++; const e = window.ANSWERS.ask(b[1]); host.appendChild(e);
      const labels = [...e.querySelectorAll('.wrl .wrn')].map(x => x.textContent);
      if (!e.querySelector('.askwho') || !e.querySelector('.askbg') || labels.length !== b[1].f.length || labels.some(x => !x) || !e.querySelector('.askgo a')) bad.push(c + ':' + b[1].id); }
      else b.forEach(x => walk(x, c)); };
    window.CHAPTERS.forEach(c => { (c.story || []).forEach(b => walk(b, c.id)); }); host.remove(); return { n, bad }; });
  ok(shape.n >= 77 && !shape.bad.length, 'every writing box says who it is about, gives the background, labels each field and says where the answer goes', JSON.stringify(shape));
  /* an answer from before the fields existed is not lost */
  await g.evaluate(() => { window.STORE.S.cp['a1-owned'] = { v: 'My old answer, in one block', at: Date.now() }; window.STORE.flush(); });
  await boot(g, '#/ch/a1#ask-a1-owned'); await g.waitForSelector('#ask-a1-owned', { state: 'visible' });
  const box = g.locator('#ask-a1-owned');
  ok(await box.locator('textarea').first().inputValue() === 'My old answer, in one block', 'an answer written before the fields existed is still there');
  await box.locator('textarea').nth(0).fill('The payment step had failed two tests.'); await box.locator('textarea').nth(1).fill('I held the launch for two weeks.'); await box.locator('textarea').nth(2).fill('People would have paid twice.');
  await g.waitForFunction(() => /People would have paid twice/.test((window.STORE.S.cp['a1-owned'] || {}).v || ''));
  await box.locator('.askgo a[href="#/decisions"]').click(); await g.waitForSelector('.decgroup');
  ok(/Decisions I owned before this course/.test(await text(g, '.decgroup h2')) && /I held the launch for two weeks/.test(await text(g, '.decentry summary')), 'a decision typed in a chapter is in the Decision log at once, under its heading', await text(g, '.decgroup'));
  await g.locator('.decentry summary').first().click(); await g.locator('.decentry textarea').nth(1).fill('I held the launch for three weeks.');
  await g.waitForFunction(() => /three weeks/.test(window.STORE.S.cp['a1-owned'].v));
  await g.locator('.decnew summary').click(); await g.locator('.decnew textarea').nth(0).fill('We will start with chat messages only.'); await g.locator('.decnew button').click();
  ok(await g.locator('.decentry').count() === 2 && /start with chat messages/.test(await text(g, 'main')), 'and a decision can be added on the page itself');
  const [dl] = await Promise.all([g.waitForEvent('download'), g.getByText('Download decision-log.md').click()]);
  const md = readFileSync(await dl.path(), 'utf8');
  ok(dl.suggestedFilename() === 'decision-log.md' && /## Decisions I owned before this course/.test(md) && /\*\*What I decided:\*\* I held the launch for three weeks\./.test(md) && /start with chat messages/.test(md), 'the file for the repository holds the same entries', md.slice(0, 400));
  await boot(g, '#/ch/a1#ask-a1-owned'); await g.waitForSelector('#ask-a1-owned', { state: 'visible' });
  ok(await g.locator('#ask-a1-owned textarea').nth(1).inputValue() === 'I held the launch for three weeks.', 'an edit in the log is an edit in the chapter: one record');
  await boot(g, '#/start#step-t_review-1'); await g.waitForSelector('#step-t_review-1 textarea', { state: 'visible' });
  await g.locator('#step-t_review-1 textarea').first().fill('Counting before deciding.'); await g.waitForFunction(() => /Counting/.test((window.STORE.S.cp['t:review-1'] || {}).v || ''));
  await g.locator('#step-t_review-1').getByText('Done: tick this step').click(); await g.waitForFunction(() => !!window.STORE.S.steps['t:review-1']);
  await boot(g, '#/notebook'); const mine = await text(g, 'main');
  ok(/Look back . Week 1/.test(mine) && /Describe one decision at work/.test(mine) && /2 answers saved/.test(mine), 'My answers lists what you wrote, chapters and weeks alike', mine.slice(0, 500));
  await g.evaluate(() => { window.STORE.S.lang = 'hi'; window.STORE.flush(); }); await boot(g, '#/ch/a1'); await g.waitForSelector('.bridge');
  ok(/Kahani mein/.test(await text(g, '.bridge')) && /Ab aap/.test(await text(g, '.bridge')), 'the same bridge in Hinglish');
  await d.ctx.close();
}

console.log('\n— listen, hands-free: the route as one playlist —');
{
  const wavOf = sec => { const rate = 8000, n = rate * sec, b = Buffer.alloc(44 + n * 2);
    b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVE', 8); b.write('fmt ', 12); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20);
    b.writeUInt16LE(1, 22); b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40); return b; };
  const route = (await import('../src/data/route.mjs')).STEPS;
  const books = route.filter(x => x.kind === 'read').map(x => x.book), firstBook = books[0], second = books.find(x => x !== firstBook), ch = route.find(x => x.kind === 'chapter').ch;
  const stub = async page => {
    await page.route('**/audio/en/index.json', r => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ chapters: { [firstBook]: { dur: 1 }, [second]: { dur: 1 } } }) }));
    await page.route('**/audio/app/index.json', r => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ chapters: { [ch + '.html']: { dur: 1 } } }) }));
    await page.route('**/*.webm', r => r.fulfill({ contentType: 'audio/wav', body: wavOf(1) }));
  };
  const d = await newDevice(false); const g = d.page; await stub(g);
  await boot(g, '#/listen'); await g.waitForSelector('.qbig');
  const order = await g.locator('.qrow:not(.off)').allInnerTexts();
  ok(order.length === 3 && /not recorded yet/.test(await text(g, '.qlist')), 'only recorded parts can be played, and the rest say so', order.join(' | '));
  await g.click('.qbig');
  await g.waitForSelector('.lbar');
  const t0 = await text(g, '.qtitle2');
  await g.waitForFunction(first => { const e = document.querySelector('.qtitle2'); return e && e.textContent !== first; }, t0, { timeout: 8000 }).catch(() => {});
  ok(await text(g, '.qtitle2') !== t0, 'one press plays the route: when a part ends the next one starts by itself', t0 + ' -> ' + await text(g, '.qtitle2'));
  await g.waitForFunction(b => !!window.STORE.S.read[b], firstBook, { timeout: 8000 }).catch(() => {});
  ok(await g.evaluate(b => !!window.STORE.S.read[b], firstBook), 'a story heard to the end counts as read');
  await boot(g, '#/start'); ok(await g.locator('.lbar').count() === 1, 'the player stays while you move about the app');
  await g.click('.lbar [aria-label="Stop and close"]'); ok(await g.locator('.lbar').count() === 0, 'and closes');
  await boot(g, '#/ch/' + ch); await g.waitForSelector('.qhear', { state: 'visible', timeout: 8000 });
  ok(true, 'a recorded chapter has its own Listen button');
  await d.ctx.close();
  /* in the Android app the phone plays it, so it carries on with the screen off */
  const a = await newDevice(false); const q = a.page; await stub(q);
  await q.addInitScript(() => { window.__calls = []; window.__AIFZ_TOKEN = 't';
    window.AIFZAndroid = { version: () => '1', play: (...x) => window.__calls.push(['play', ...x]), audio: (t, w) => window.__calls.push([w]), audioState: () => '{"index":-1}', download: (t, j) => window.__calls.push(['download', j]),
      focus() {}, focusOff() {}, focusShown: () => false, notifyState: () => 'off', askNotify() {}, saveFile() {}, print() {} }; });
  await boot(q, '#/listen?at=' + second); await q.waitForSelector('.lbar', { timeout: 8000 });
  const call = await q.evaluate(() => window.__calls.find(c => c[0] === 'play'));
  const list = call && JSON.parse(call[2]);
  ok(list && list.length === 3 && list[call[3]].id === second && list.every(x => /\/audio\/(en|app)\/[^/]+\.webm$/.test(x.url) && x.name && x.title), 'the app hands the phone the whole playlist, starting at the part asked for', JSON.stringify(call).slice(0, 300));
  await q.click('.lbar [aria-label="Previous"]');
  await q.getByText(/Download week/).click();
  const calls = await q.evaluate(() => window.__calls.map(c => c[0]));
  ok(calls.includes('prev') && calls.includes('download'), 'the buttons drive the phone’s player, and a week can be kept for offline', calls.join());
  await q.evaluate(() => { let at = ''; window.AIFZAndroid.reminder = (t, h, m) => { window.__calls.push(['reminder', h, m]); at = h < 0 ? '' : String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0'); };
    window.AIFZAndroid.reminderState = () => at; });
  await boot(q, '#/focus');
  await q.getByRole('button', { name: 'Remind me daily' }).click();
  await q.waitForTimeout(600);
  ok(await q.evaluate(() => window.__calls.some(c => c[0] === 'reminder' && c[1] === 12 && c[2] === 0)) && /every day at 12:00/.test(await text(q, '.fremind')), 'a daily reminder is set from the Focus page, at noon unless changed', await text(q, '.fremind'));
  const damaged = await q.evaluate(() => { try { window.SYNC.importText(JSON.stringify({ done: null, sk: [1] })); return 'taken'; } catch (e) { return e.message; } });
  ok(/damaged/.test(damaged), 'a damaged backup is refused', damaged);
  await q.evaluate(() => localStorage.setItem('aifz2027', JSON.stringify({ att: 'x', cp: null, done: null, sheets: { a: null } })));
  await a.ctx.addInitScript(() => {});
  await boot(q, '#/ch/a1');
  ok((await q.evaluate(() => document.querySelector('#main').innerText.length)) > 500, 'a damaged stored record does not blank the page');
  await a.ctx.close();
}

console.log('\n— the book’s cover on a phone: the menu, the buttons, an app already installed —');
{
  const ctx = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 }, colorScheme: 'dark' });
  await ctx.route('**/*', r => r.request().url().startsWith(B) ? r.continue() : r.abort());
  await ctx.addInitScript(() => { navigator.getInstalledRelatedApps = () => Promise.resolve([{ platform: 'webapp' }]); });
  const page = await ctx.newPage();
  page.on('pageerror', e => { fail++; console.log('  FAIL [page error]', e.message); });
  await page.goto(B + '/book/');
  await page.waitForFunction(() => document.querySelector('.to-top'));
  await page.click('#menu');
  await page.waitForTimeout(300);
  ok(await page.evaluate(() => !!document.querySelector('#toc.open')), 'the Contents button on the cover opens the contents drawer');
  await page.keyboard.press('Escape');
  const ghost = await page.evaluate(() => { const b = document.getElementById('offline'); const c = getComputedStyle(b).color;
    return { c, bg: getComputedStyle(document.body).backgroundColor }; });
  ok(ghost.c !== 'rgb(26, 18, 12)', 'outlined buttons keep readable text in the dark theme', JSON.stringify(ghost));
  await page.waitForTimeout(200);
  /* Dec 2026: installing, offline and listening wait in one fold on the cover */
  ok(await page.evaluate(() => { const a = document.querySelector('details.appbox'); return !!a && !a.open; }), 'the cover keeps install, offline and listening in one closed fold');
  await page.click('details.appbox > summary');
  const btn = await page.evaluate(() => document.querySelector('.appbox [data-install]').textContent);
  ok(/Installed/.test(btn), 'with the app already on the phone, the button says so', btn);
  await page.click('.appbox [data-install]');
  ok(/already installed/.test(await page.textContent('#aifz-install')), 'and explains how to open the app instead of offering to install it again');
  ok(/Uninstall/.test(await page.textContent('#aifz-install .ai-old')), 'and how to clear an older install of the playbook that claimed the whole site');
  const man = await (await page.request.get(B + '/book/manifest.webmanifest')).json();
  ok(man.related_applications && man.related_applications[0].url.endsWith('/book/manifest.webmanifest'), 'the manifest names itself, so a tab can tell the app is installed');
  await ctx.close();
}

console.log('\n— the app, the book, the plan and the worksheet install as apps, and read offline —');
{
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aifz-pwa-'));
  const pc = await chromium.launchPersistentContext(dir, fs.existsSync(HERE) ? { executablePath: HERE } : {});
  await pc.route('**/*', r => r.request().url().startsWith(B) ? r.continue() : r.abort());
  const pg = pc.pages()[0] || await pc.newPage();
  const cdp = await pc.newCDPSession(pg);
  const apps = {};
  for (const [u, want] of [['/app/', '/app/'], ['/book/', '/book/'], ['/book/hi/', '/book/'], ['/plan/', '/plan/'], ['/worksheet/', '/worksheet/'], ['/worksheet/hi/', '/worksheet/']]) {
    await pg.goto(B + u); await pg.waitForTimeout(1200); await pg.reload(); await pg.waitForTimeout(600);
    const m = await cdp.send('Page.getAppManifest');
    const man = JSON.parse(m.data || '{}');
    const errs = (await cdp.send('Page.getInstallabilityErrors')).installabilityErrors;
    const sc = man.scope ? new URL(man.scope, B).pathname : '', st = man.start_url ? new URL(man.start_url, B).pathname : '';
    apps[want] = { sc, id: man.id ? new URL(man.id, B).pathname : st };
    ok(sc === want && st === want && man.icons.some(i => i.sizes === '512x512') && !errs.length,
       u + ' is installable as its own app, scoped to ' + want, JSON.stringify({ errs, scope: man.scope, start: man.start_url }));
  }
  /* An installed app owns every address under its scope. If one scope held
     another, a phone with the outer app installed would refuse to install the
     inner one ("This app is already installed"). */
  const scopes = Object.values(apps).map(a => a.sc);
  ok(scopes.every(a => scopes.every(b => a === b || !b.startsWith(a))) && !scopes.includes('/'),
     'no app’s scope contains another’s, so all four install side by side', JSON.stringify(scopes));
  ok(new Set(Object.values(apps).map(a => a.id)).size === 4 && apps['/app/'].id === '/',
     'four different app ids, and the playbook keeps the id it had at the site root', JSON.stringify(apps));
  ok(await pg.evaluate(() => !!navigator.serviceWorker.controller), 'the site’s service worker looks after the plan and the book');
  /* the installed worksheet opens without internet once it has been opened */
  await pg.goto(B + '/worksheet/'); await pg.waitForTimeout(1200); await pg.reload(); await pg.waitForTimeout(800);
  await pc.setOffline(true);
  await pg.goto(B + '/worksheet/').catch(() => {});
  ok(/worksheet/i.test(await pg.title()) && await pg.locator('#ov-next').count() === 1, 'the worksheet opens without internet after it has been visited', await pg.title());
  await pc.setOffline(false);
  await pg.goto(B + '/book/'); await pg.waitForTimeout(800);
  await pg.click('details.appbox > summary');
  await pg.click('#offline');
  await pg.waitForFunction(() => /pages saved/.test(document.querySelector('#offmsg').textContent), null, { timeout: 15000 }).catch(() => {});
  ok(/pages saved/.test(await pg.textContent('#offmsg')), 'Save the whole book offline keeps every page', await pg.textContent('#offmsg'));
  await pc.setOffline(true);
  await pg.goto(B + '/book/42-shipping-the-whole-thing.html').catch(() => {});
  ok(/Shipping the Whole Thing/i.test(await pg.title()), 'and a chapter never opened before reads without internet', await pg.title());
  await pc.close();
}

console.log('\n— the same route on a second device, through the account —');
{
  const A = await newDevice(true, 'routesync');
  await boot(A.page);
  await A.page.evaluate(() => { window.STORE.S.done.ch0 = 1; window.STORE.flush(); });
  await A.page.waitForTimeout(2500);
  await A.page.goto(B + '/book/preface.html');
  await A.page.waitForFunction(() => window.AIFZ_PROGRESS && document.querySelector('.to-top'));
  /* a real click scrolls to the end of the page, where the story ticks itself and hides the button */
  await A.page.locator('.routebox .rbmark').evaluate(b => b.click());
  await A.page.waitForTimeout(800);
  const D = await newDevice(true, 'routesync');
  await D.page.goto(B + '/plan/');
  await D.page.waitForSelector('li.st');
  await D.page.waitForTimeout(1200);
  const seen = await D.page.evaluate(() => ({
    ch0: document.querySelector('li[data-step="c:ch0"]').classList.contains('done'),
    pre: document.querySelector('li[data-step="b:preface.html"]').classList.contains('done') }));
  ok(seen.ch0 && seen.pre, 'a device that never opened the playbook sees the chapter and the book page done', JSON.stringify(seen));
  const r = await D.page.evaluate(() => fetch('/api/nudge?today=1').then(r => r.json()));
  ok(/The Number in the Chat/.test(r.body) && r.url === '/book/01-the-number-in-the-chat.html', 'and the 12:00 reminder names the same next step', JSON.stringify(r));
  await A.ctx.close(); await D.ctx.close();
}

console.log('\n— restart the calendar: week 1 from any day —');
{
  const rs = await newDevice(false);
  await boot(rs.page, '#/start');
  const today = new Date(Date.now() + 19800000).toISOString().slice(0, 10);
  const short = new Date(today + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  const before = await rs.page.evaluate(() => ({ w1: document.querySelector('#week-1 .gwd').textContent, state: document.querySelector('.gstate').textContent }));
  await rs.page.evaluate(() => { window.STORE.S.done.ch0 = 1; window.STORE.flush(); });
  await boot(rs.page, '#/start');
  rs.page.once('dialog', d => d.accept());
  await rs.page.evaluate(() => { document.getElementById('restart').open = true; });
  await rs.page.fill('#restart input[type=date]', today);
  await rs.page.click('#restart button.primary');
  await rs.page.waitForFunction(() => !!window.STORE.S.routeStart);
  await rs.page.waitForSelector('#week-1 .gwd');
  const after = await rs.page.evaluate(() => ({ start: window.STORE.S.routeStart, ch0: !!window.STORE.S.done.ch0,
    w1: document.querySelector('#week-1 .gwd').textContent, state: document.querySelector('.gstate').textContent,
    sum: document.querySelector('#restart summary').textContent }));
  ok(after.start === today && after.w1.startsWith(short) && /on schedule/.test(after.state) && /week 1 started on/.test(after.sum),
     'restarting from today makes this calendar week 1 and moves the dates', JSON.stringify({ before, after }));
  ok(after.ch0, 'and the ticks are untouched');
  /* the plan reads the same record and counts from the same day */
  await rs.page.evaluate(() => window.STORE.flush());
  await rs.page.goto(B + '/plan/');
  await rs.page.waitForSelector('#status .stat .v');
  await rs.page.waitForTimeout(300);
  const plan = await rs.page.evaluate(() => ({ head: document.querySelector('#status .stat .v').textContent,
    w1: document.querySelector('#w1 .dates').textContent, undo: !document.getElementById('rs-undo').hidden }));
  ok(/^Week 1 of 28/.test(plan.head) && plan.w1.startsWith(short) && plan.undo, 'the plan counts the weeks from the same day', JSON.stringify(plan));
  /* back to the original dates, from the plan */
  await rs.page.evaluate(() => { document.getElementById('restart').open = true; });
  await rs.page.click('#rs-undo');
  await rs.page.waitForFunction(() => !(JSON.parse(localStorage.getItem('aifz2027') || '{}').routeStart));
  const orig = await rs.page.evaluate(() => document.querySelector('#w1 .dates').textContent);
  ok(orig === '19 Oct – 25 Oct', 'and Back to the original dates puts them back', orig);
  await boot(rs.page, '#/start');
  ok((await rs.page.evaluate(() => document.querySelector('#week-1 .gwd').textContent)).startsWith('19 Oct'), 'in the playbook too');
  await rs.ctx.close();
}

console.log('\n— the worksheet: the whole course by topic, with notes that follow you —');
{
  const ws = await newDevice(true, 'worksheet');
  await boot(ws.page, '#/start');
  await ws.page.evaluate(() => { const S = window.STORE.S; S.done.ch0 = 1; S.done.a1 = 1; S.read = S.read || {}; S.read['preface.html'] = Date.now(); S.read['01-the-number-in-the-chat.html'] = Date.now(); window.STORE.flush(); });
  await ws.page.waitForTimeout(400);
  await ws.page.goto(B + '/worksheet/');
  await ws.page.waitForFunction(() => /steps done/.test(document.getElementById('ov-steps').textContent));
  const w = await ws.page.evaluate(() => ({
    topics: document.querySelectorAll('section.topic').length,
    apps: new Set([...document.querySelectorAll('[data-ch]')].map(e => e.getAttribute('data-ch'))).size,
    books: document.querySelectorAll('[data-book]').length,
    before: document.querySelectorAll('[data-tick^="pre-"]').length,
    t0: document.querySelector('#t0 .thead .tc').textContent,
    a1: document.querySelector('[data-ch="a1"]').classList.contains('done'),
    a2: document.querySelector('[data-ch="a2"]').classList.contains('done'),
    next: document.getElementById('ov-next').textContent,
    a1g: !!document.querySelector('#t1 [data-ch="a1g"]'), a4s: !!document.querySelector('#t1 [data-ch="a4s"]'), chpy: !!document.querySelector('#t2 [data-ch="chpy"]'),
    project: document.querySelectorAll('#t3 .proj [data-tick]').length,
    reading: document.querySelectorAll('#t1 ul.rd li').length, words: document.querySelectorAll('#t1 dl.words dt').length,
    weekLink: !!document.querySelector('#t1 a[href$="plan/#w3"]')
  }));
  /* The delivery chapters on the main route count with the core topics; the two
     optional ones (Track C, part 8) sit in their own section, outside this count. */
  const onRoute = new Set((await import('../src/data/route.mjs')).STEPS.filter(x => x.kind === 'chapter').map(x => x.ch));
  const wsChapters = EXPECT.chapters.filter(c => c.part !== 8 || onRoute.has(c.id)).length;
  ok(w.topics === 14 && w.apps === wsChapters && w.books === 52 && w.before >= 8,
     `one page holds before-you-start, ${wsChapters} app chapters and the 52 pieces of the book, in 14 topics`, JSON.stringify(w));
  ok(w.a1 && !w.a2 && /All done/.test(w.t0) && /A1\.5/.test(w.next), 'its ticks come from the shared progress, and it names the next step', JSON.stringify(w));
  ok(w.a1g && w.a4s && w.chpy, 'the short skills chapters sit in the topic that needs them');
  ok(w.project > 0 && w.reading > 0 && w.words > 0 && w.weekLink, 'each topic carries its project step, reading, words and plan weeks', JSON.stringify(w));
  {
    const ws = fs.readFileSync('dist/site/worksheet/index.html', 'utf8'), wsHi = fs.readFileSync('dist/site/worksheet/hi/index.html', 'utf8');
    ok(/<span class="tag">Hands-on<\/span>/.test(ws) && /<span class="tag">Haath se<\/span>/.test(wsHi), 'its reading tags the free hands-on lessons apart from cases and papers, in both languages');
  }
  /* Dec 2026: the worksheet opens on this week as a trail; the topics are one button away */
  const tr = await ws.page.evaluate(() => ({ full: document.body.classList.contains('ws-full'), vis: getComputedStyle(document.getElementById('ws-full')).display,
    stops: document.querySelectorAll('#ws-week .tr-stop').length, now: (document.querySelector('#ws-week .tr-stop.now') || {}).getAttribute?.('data-stop') }));
  ok(!tr.full && tr.vis === 'none' && tr.stops >= 2 && tr.now, 'it opens on this week as a trail, with the whole course folded away', JSON.stringify(tr));
  await ws.page.click('#ws-full-on');
  ok(await ws.page.evaluate(() => getComputedStyle(document.getElementById('ws-map')).display !== 'none' && getComputedStyle(document.getElementById('ws-now')).display === 'none'), 'one button opens every topic');
  /* your marks: saved here and to the account (one tap on the map opens topic 3) */
  const put = ws.page.waitForResponse(r => r.url().endsWith('/api/plan') && r.request().method() === 'PUT');
  await ws.page.click('#ws-map a[data-t="t3"]');
  await ws.page.evaluate(() => { document.querySelector('#t3 details.finish').open = true; });
  await ws.page.check('[data-can="t3"]');
  await ws.page.fill('[data-note="t3"]', 'An answer key before trusting it');
  await ws.page.click('#overview h1');
  await put;
  await ws.page.waitForFunction(() => /account/.test(document.getElementById('ws-saved').textContent));
  ok(await ws.page.evaluate(() => !document.querySelector('#t3 .tcan').hidden && /1 of 14/.test(document.getElementById('ov-can').textContent)),
     'I can explain this is ticked and counted');
  const other = await newDevice(true, 'worksheet');
  await other.page.goto(B + '/worksheet/#t3');
  await other.page.waitForFunction(() => document.querySelector('[data-note="t3"]').value !== '');
  ok(await other.page.inputValue('[data-note="t3"]') === 'An answer key before trusting it' && await other.page.isChecked('[data-can="t3"]'),
     'the note and the tick reach a second device through the account');
  /* Hinglish */
  await other.page.goto(B + '/worksheet/hi/');
  await other.page.waitForFunction(() => /steps ho gaye/.test(document.getElementById('ov-steps').textContent));
  const h = await other.page.evaluate(() => ({ h1: document.querySelector('#overview h1').textContent, t1: document.querySelector('#t1 .tt').textContent,
    book: document.querySelector('[data-book="04-who-else-is-standing-here.html"] a').getAttribute('href'),
    note: document.querySelector('[data-note="t3"]').value }));
  ok(h.h1 === 'Worksheet' && /neev/.test(h.t1) && h.book.endsWith('book/hi/04-who-else-is-standing-here.html') && h.note === 'An answer key before trusting it',
     'the Hinglish worksheet reads in Hinglish, opens the Hinglish book, and shows the same notes', JSON.stringify(h));
  /* reachable from the other three */
  await other.page.goto(B + '/plan/');
  ok(await other.page.locator('header.bar a[href="../worksheet/"]').count() === 1, 'the plan links to it');
  await other.page.goto(B + '/book/');
  ok(await other.page.locator('a[href="/worksheet/"]').count() >= 1, 'the book links to it');
  await boot(other.page, '#/start');
  ok(await other.page.locator('#rail .railformats a[href="/worksheet/"]').count() === 1,
     'the playbook links to it once, from the sidebar\u2019s other formats');
  await ws.ctx.close(); await other.ctx.close();
}

console.log('\n— figures: every portal draws its diagrams, and they answer to touch —');
{
  const fg = await newDevice(false);
  const pg = fg.page;
  /* a chapter: the figure sits in the text, and its calculator recomputes */
  await boot(pg, '#/ch/a4');
  await pg.locator('[data-fig="market-size"]').scrollIntoViewIfNeeded();
  await pg.waitForSelector('[data-fx="market-size"] .fx-svg');
  const before = await pg.evaluate(() => document.querySelector('[data-fx="market-size"] .fx-out.big .fx-val').textContent);
  await pg.evaluate(() => { const i = document.querySelector('[data-fx="market-size"] input[data-k="win"]'); i.value = 10; i.dispatchEvent(new Event('input', { bubbles: true })); });
  const after = await pg.evaluate(() => document.querySelector('[data-fx="market-size"] .fx-out.big .fx-val').textContent);
  ok(before !== after && /crore|lakh/.test(after), 'a chapter shows its figure, and moving a slider recomputes it', before + ' → ' + after);
  /* a step-through figure: Next moves the highlight and the explanation */
  await pg.locator('[data-fig="opp-tree"]').scrollIntoViewIfNeeded();
  await pg.waitForSelector('[data-fx="opp-tree"] .fx-svg');
  const d0 = await pg.evaluate(() => document.querySelector('[data-fx="opp-tree"] .fx-detail').textContent);
  await pg.click('[data-fx="opp-tree"] [data-a="next"]');
  const d1 = await pg.evaluate(() => ({ t: document.querySelector('[data-fx="opp-tree"] .fx-detail').textContent, on: document.querySelectorAll('[data-fx="opp-tree"] .fx-node.on').length }));
  ok(d0 && d1.t && d0 !== d1.t && d1.on === 2, 'Next walks the picture: a new part lights up, with its path, and the text follows', JSON.stringify([d0, d1]));
  /* every chapter has at least one */
  const placed = await pg.evaluate(() => window.CHAPTERS.filter(c => window.withFigs(c).some(b => b[0] === 'fig')).length);
  ok(placed === N.chapters, `all ${N.chapters} chapters carry a figure`, placed);
  /* the home page: the 28 weeks as one strip, on the whole-course view (the focused home is one step only) */
  await boot(pg, '#/');
  ok(await pg.locator('.weekstrip').count() === 0, 'the focused home leaves the strip out');
  await fullHome(pg);
  ok(await pg.locator('.weekstrip .fx-wk').count() === 28, 'the whole-course home shows the 28 weeks as one strip');
  await boot(pg, '#/project');
  ok(await pg.locator('.pagevis .fx-jn').count() === 13, 'the project page shows its 13 stages as one path');
  await boot(pg, '#/setup');
  await pg.waitForSelector('.pagevis [data-fx="api-call"] .fx-svg, .pagevis.fx .fx-svg');
  ok(true, 'the setup page shows how a model call travels');
  /* Hinglish */
  await pg.evaluate(() => { window.STORE.S.lang = 'hi'; window.STORE.flush(); });
  await boot(pg, '#/ch/ch7');
  await pg.locator('[data-fig="rag-flow"]').scrollIntoViewIfNeeded();
  await pg.waitForSelector('[data-fx="rag-flow"] .fx-svg');
  ok(/Sawaal/.test(await pg.evaluate(() => document.querySelector('[data-fx="rag-flow"]').textContent)), 'in Hinglish the figure speaks Hinglish');
  await pg.evaluate(() => { window.STORE.S.lang = 'en'; window.STORE.flush(); });
  /* the book */
  await pg.goto(B + '/book/07-writing-it-down.html');
  await pg.locator('.bookfig').first().scrollIntoViewIfNeeded();
  await pg.waitForSelector('.bookfig .fx-svg, .bookfig .fx-cmp');
  ok(/^Figure 7\.1/.test(await pg.evaluate(() => document.querySelector('.bookfig .fx-head').textContent)), 'a book chapter draws its numbered figure');
  /* the plan: each week opens its idea */
  await pg.goto(B + '/plan/#w12');
  await pg.waitForSelector('#w12 details.idea');
  await pg.evaluate(() => { const d = document.querySelector('#w12 details.idea'); d.open = true; d.scrollIntoView(); });
  await pg.waitForSelector('#w12 .ideafig .fx-svg');
  ok(await pg.locator('details.idea').count() === 28, 'every plan week has a picture of its idea, drawn when opened');
  /* the worksheet */
  await pg.goto(B + '/worksheet/');
  await pg.click('#ws-full-on');
  await pg.waitForSelector('#ws-map a.tile');
  ok(await pg.locator('#ws-map a.tile').count() === 14, 'the worksheet shows its 14 topics on one map');
  await pg.click('#ws-map a[data-t="t5"]');
  await pg.locator('#t5 .wsfig').first().scrollIntoViewIfNeeded();
  await pg.waitForSelector('#t5.cur .wsfig .fx-svg');
  ok(true, 'tapping a topic on the map opens it, with its pictures');
  /* the second round: pictures for the newer ideas, a caption on every figure, motion that stays out of the way */
  await boot(pg, '#/ch/ch9');
  await pg.locator('[data-fig="traj-eval"]').scrollIntoViewIfNeeded();
  await pg.waitForSelector('[data-fx="traj-eval"] .fx-cmp');
  ok(/Run B/.test(await pg.evaluate(() => document.querySelector('[data-fx="traj-eval"]').textContent)), 'Chapter 9 shows one answer reached by two different tool paths');
  const noCap = await pg.evaluate(() => Object.entries(window.FIGS.data).filter(([, d]) => !(d.cap && d.cap[0] && d.cap[1])).map(([k]) => k));
  ok(!noCap.length, 'every figure carries a caption in both languages', noCap.join());
  await pg.waitForTimeout(1300);
  ok(await pg.evaluate(() => { const e = document.querySelector('[data-fx="traj-eval"]'); return !e.classList.contains('fx-pre') && !e.classList.contains('fx-in') && getComputedStyle(e.querySelector('.fx-ch')).opacity === '1'; }),
     'a figure draws in when it scrolls into view, then rests with everything showing');
  await boot(pg, '#/ch/ch16e');
  await pg.locator('[data-fig="release-gate"]').scrollIntoViewIfNeeded();
  await pg.waitForSelector('[data-fx="release-gate"] .fx-svg');
  await pg.waitForTimeout(1300);
  const popped = await pg.evaluate(() => { document.querySelector('[data-fx="release-gate"] [data-a="next"]').click(); const e = document.querySelector('[data-fx="release-gate"]'); return e.querySelectorAll('.fx-node.pop').length + e.querySelectorAll('.fx-ln.pop').length; });
  ok(popped >= 2, 'stepping on a figure animates the change: the chosen box and its arrow respond', popped);
  /* reduced motion: nothing is hidden, nothing animates, the content is the same */
  await pg.emulateMedia({ reducedMotion: 'reduce' });
  await boot(pg, '#/ch/ch23');
  await pg.locator('[data-fig="model-or-not"]').scrollIntoViewIfNeeded();
  await pg.waitForSelector('[data-fx="model-or-not"] .fx-svg');
  const calm = await pg.evaluate(() => { const e = document.querySelector('[data-fx="model-or-not"]'); e.querySelector('[data-a="next"]').click(); return { pre: e.classList.contains('fx-pre'), pop: e.querySelectorAll('.pop').length, anim: getComputedStyle(e.querySelector('.fx-node')).animationName }; });
  ok(!calm.pre && !calm.pop && calm.anim === 'none', 'with reduced motion a figure does not hide, pop or animate', JSON.stringify(calm));
  await pg.emulateMedia({ reducedMotion: 'no-preference' });
  await fg.ctx.close();
}

console.log('\n— the worksheet leads with one next step —');
{
  const nx = await newDevice(false);
  const pg = nx.page;
  await pg.goto(B + '/worksheet/');
  /* Dec 2026: the home is this week as a trail of stops, each worked in place */
  await pg.waitForSelector('#ws-week .tr-stop.now');
  /* Dec 2026 ("make it welcoming"): the same shape as the app's Today page: a welcome,
     how far you are in chips, one Up next card in the chapter's own words, the months ahead */
  const t = await pg.evaluate(() => ({
    h1: (document.querySelector('#ws-hello h1.sh-title') || {}).textContent, kicker: (document.querySelector('#ws-hello .sh-kick') || {}).textContent, faces: document.querySelectorAll('#ws-hello .sh-face svg').length,
    cast: [...document.querySelectorAll('#ws-cast .sc-p .sc-n')].map(c => c.textContent), cta: (document.querySelector('#ws-hello a.sh-cta') || {}).getAttribute?.('href') || '',
    kick: document.querySelector('#ws-week .tr-kick').textContent, now: document.querySelector('#ws-week .tr-stop.now').getAttribute('data-stop'),
    strip: !!document.querySelector('#ws-week.tr-week.compact .tr-map.tr-strip'), lead: (document.querySelector('#ws-week .tr-lead') || {}).textContent,
    title: document.querySelector('#ws-week .tr-card .tr-ct').textContent, what: (document.querySelector('#ws-week .tr-card .tr-what') || {}).textContent || '',
    goals: document.querySelectorAll('#ws-week .tr-goal').length, go: document.querySelector('#ws-week .tr-go').getAttribute('href'),
    segs: document.querySelectorAll('#ws-journey button.sm-node').length, rnow: (document.querySelector('#ws-journey .sm-lab.now') || {}).textContent,
    road: !!document.querySelector('#ws-journey svg path.sm-road'), end: (document.querySelector('#ws-journey .sm-lab.fin') || {}).textContent || '',
    map: document.getElementById('ws-map').offsetParent ? 'shown' : 'none', topics: [...document.querySelectorAll('section.topic')].filter(x => x.offsetParent).length }));
  ok(/Aadhaar numbers into a chatbot/.test(t.h1) && /14 topics/.test(t.kicker) && t.faces === 5 && /app\/#\/ch\/ch0$/.test(t.cta),
     'a new learner opens on the story: the case in one line, the five people in it, one button to begin', JSON.stringify(t));
  ok(t.cast.length === 5 && t.cast[0] === 'Anaya Deshmukh', 'and meets the cast, as on a film poster', JSON.stringify(t.cast));
  ok(/Week 1/.test(t.kick) && t.strip && t.now === 'c:ch0' && t.lead === 'Up next' && /Start here/.test(t.title), 'this week is one strip of stops and one Up next card on the first stop', JSON.stringify(t));
  ok(/ten minutes/.test(t.what) && t.goals === 0 && /app\/#\/ch\/ch0$/.test(t.go), 'the card speaks in the chapter\u2019s own words, with one button to the lesson', JSON.stringify(t));
  ok(t.segs === 14 && t.road && t.rnow === 'Before you start' && /Ship it, and get the job/.test(t.end),
     'the topics are one winding story map, yours lit, ending in the job', JSON.stringify(t));
  /* a tap on a stop tells what happens there; its button opens that topic */
  await pg.locator('#ws-journey button.sm-node').nth(1).click();
  ok(/identity numbers/.test(await text(pg, '#ws-journey .sm-card .sm-ch')), 'a tap on a stop tells its line of the story', await text(pg, '#ws-journey .sm-card'));
  await pg.locator('#ws-journey button.sm-node').nth(2).click();
  await pg.locator('#ws-journey .sm-card .sm-open').click();
  await pg.waitForTimeout(300);
  ok(await pg.evaluate(() => document.body.classList.contains('ws-full') && document.getElementById('t2').classList.contains('cur')), 'a tap on a stop of the story opens that topic');
  ok(await pg.evaluate(() => /In the story/.test((document.querySelector('#t2 .thook') || {}).textContent || '') && /Next in the story:.*Topic 3/.test((document.querySelector('#t2 .tnextstory') || {}).textContent || '')),
     'and the topic opens on its line of the story and ends on what comes next in it');
  await pg.click('#ws-map a[data-t="t0"]');
  await pg.click('#ws-full-off');
  ok(t.map === 'none' && t.topics === 0, 'no topic map and no topic lists until asked for', JSON.stringify(t));
  await pg.locator('#ws-week .tr-stop').nth(3).click();
  await pg.waitForFunction(() => /A1\./.test(document.querySelector('#ws-week .tr-card .tr-ct').textContent));
  await pg.locator('#ws-week details.tr-warm > summary').click();
  await pg.locator('#ws-week .tr-opt').first().click();
  ok(await pg.evaluate(() => !!document.querySelector('#ws-week .tr-fb.ok, #ws-week .tr-fb.no') && !!document.querySelector('#ws-week .tr-opt.right')), 'another stop opens in place, with a warm-up question that answers back');
  await pg.locator('#ws-week .tr-stop').nth(0).click();
  await pg.locator('#ws-week button.tr-done').click();
  await pg.waitForFunction(() => document.querySelector('#ws-week .tr-stop.now') && document.querySelector('#ws-week .tr-stop.now').getAttribute('data-stop') !== 'c:ch0');
  ok(await pg.evaluate(() => document.querySelector('#ws-week .tr-stop[data-stop="c:ch0"]').classList.contains('done') && /Marked as done/.test(document.querySelector('#ws-week .tr-undo').textContent)),
     'I\u2019ve done it ticks the stop, walks the pin on, and offers Undo');
  await pg.locator('#ws-week .tr-undob').click();
  await pg.waitForFunction(() => document.querySelector('#ws-week .tr-stop.now').getAttribute('data-stop') === 'c:ch0');
  ok(true, 'Undo puts the pin back');
  await pg.click('#ws-full-on');
  await pg.waitForSelector('#ov-next a.nc-go');
  const n = await pg.evaluate(() => ({
    title: document.querySelector('#ov-next .nc-title').textContent,
    marked: document.querySelectorAll('.it.now').length,
    open: [...document.querySelectorAll('section.topic')].filter(x => getComputedStyle(x).display !== 'none').map(x => x.id).join(),
    numbered: document.querySelectorAll('#t1 ol.path > li.it').length > 5 && document.querySelectorAll('#t1 .kind').length > 5,
    cols: document.querySelectorAll('.cols').length
  }));
  ok(/Start here/.test(n.title) && n.marked === 1 && n.open === 't0', 'the whole course shows one big next step, marked in its own topic, and only that topic open', JSON.stringify(n));
  ok(n.numbered && n.cols === 0, 'each topic is one numbered list in the order to do it, every step labelled Read, Do, Try or Check');
  await pg.click('#ov-next a.nc-go');
  await pg.waitForFunction(() => !document.getElementById('ws-reader').hidden && /\/app\/#\/ch\/ch0$/.test(document.querySelector('#ws-reader .rd-frame').src));
  ok(await pg.evaluate(() => /Start here/.test(document.querySelector('#ws-reader .rd-title').textContent)), 'the big button opens the step beside the page, named');
  await nx.ctx.close();
}

console.log('\n— the worksheet opens the app, the book and the plan beside itself —');
{
  const rd = await newDevice(false);
  const pg = rd.page;
  await pg.goto(B + '/worksheet/#t1');
  /* the weeks of a topic are folds (Dec 2026): open the one A3 is in */
  await pg.waitForSelector('#t1 [data-ch="a3"]', { state: 'attached' });
  await pg.evaluate(() => { let n = document.querySelector('#t1 [data-ch="a3"]'); while (n && !n.classList.contains('wkh')) n = n.previousElementSibling; if (n && !n.classList.contains('open')) n.querySelector('.wkt').click(); });
  await pg.waitForSelector('#t1 [data-ch="a3"] a');
  const url0 = pg.url();
  await pg.click('#t1 [data-ch="a3"] a');
  await pg.waitForFunction(() => !document.getElementById('ws-reader').hidden && /\/app\/#\/ch\/a3$/.test(document.querySelector('#ws-reader .rd-frame').src));
  ok(pg.url() === url0 && await pg.evaluate(() => /\/app\/#\/ch\/a3$/.test(document.querySelector('#ws-reader .rd-new').href)),
     'a chapter link opens beside the worksheet, which stays where it was, with a way to a new tab');
  const fr = await appFrame(pg);
  await fr.waitForFunction(() => window.STORE && document.querySelector('#main'));
  await fr.evaluate(() => { window.STORE.S.done.a3 = Date.now(); window.STORE.flush(); });
  await pg.waitForFunction(() => document.querySelector('#t1 [data-ch="a3"]').classList.contains('done'));
  ok(true, 'marking the chapter complete in the panel ticks it on the worksheet at once');
  await pg.keyboard.press('Escape');
  await pg.waitForFunction(() => document.getElementById('ws-reader').hidden);
  ok(pg.url() === url0, 'Esc closes the panel and leaves you on the worksheet');
  await pg.click('#t1 [data-book="03-asking-about-yesterday.html"] a');
  await pg.waitForFunction(() => !document.getElementById('ws-reader').hidden);
  await pg.goBack();
  await pg.waitForFunction(() => document.getElementById('ws-reader').hidden);
  ok(/\/worksheet\/(#t1)?$/.test(pg.url()), 'Back closes the panel instead of leaving the worksheet');
  await rd.ctx.close();
}

console.log('\n— the worksheet and the app agree about who you are —');
{
  const si = await newDevice(true, 'wssignin');
  const pg = si.page;
  await pg.goto(B + '/worksheet/#t1');
  await pg.waitForFunction(() => { const a = document.getElementById('ws-acct'); return a && !a.hidden && /wssignin/.test(a.textContent); });
  ok(true, 'the worksheet says who is signed in');
  await pg.evaluate(() => { let n = document.querySelector('#t1 [data-ch="a3"]'); while (n && !n.classList.contains('wkh')) n = n.previousElementSibling; if (n && !n.classList.contains('open')) n.querySelector('.wkt').click(); });
  await pg.waitForSelector('#t1 [data-ch="a3"] a');
  await pg.click('#t1 [data-ch="a3"] a');
  await pg.waitForFunction(() => !document.getElementById('ws-reader').hidden && /\/app\//.test(document.querySelector('#ws-reader .rd-frame').src));
  const fr = await appFrame(pg);
  await fr.waitForFunction(() => window.REMOTE && window.CONTENT && document.querySelector('#main'));
  await pg.waitForTimeout(1500);
  ok(await fr.evaluate(async () => { const u = await window.REMOTE.me(); return !!u && u.login === 'wssignin'; }),
     'the app inside the reading panel is signed in as the same person');
  /* GitHub refuses to load inside a frame, so a sign-in link in the panel must leave it */
  await fr.evaluate(() => { const a = document.createElement('a'); a.id = 'tsi'; a.href = '/api/auth/login'; a.textContent = 'sign in'; document.body.prepend(a); });
  await Promise.all([pg.waitForURL(/\/api\/auth\/login\?next=\/worksheet\//), fr.click('#tsi')]);
  ok(true, 'a sign-in link in the panel signs in with the whole window, and comes back to the worksheet');
  await si.ctx.close();
}

console.log('\n— the course map shows where you are —');
await boot(navp.page, '#/library');
const map = await navp.page.evaluate(() => ({
  parts: document.querySelectorAll('details.cpart').length,
  open: document.querySelectorAll('details.cpart[open]').length,
  rows: document.querySelectorAll('.crow').length,
  next: document.querySelectorAll('.crow.next').length,
  here: /By part/.test((document.querySelector('.coursetabs .ctab.on') || {}).textContent || ''),
  sep: !!document.querySelector('.tracksep')
}));
ok(map.parts === 8, 'the map has eight parts', String(map.parts));
ok(map.open === 1, 'with only the current one open', String(map.open));
ok(map.rows === N.chapters, 'every chapter is a row', String(map.rows));
ok(map.next === 1 && map.here, 'one chapter is marked next, under the course tabs with "By part" chosen');
ok(!map.sep, 'and there is no "separate track" to puzzle over');
await navp.page.evaluate(() => { location.hash = '#/library#part-5'; });
await navp.page.waitForTimeout(400);
ok(await navp.page.evaluate(() => document.getElementById('part-5').open),
   'a link to a part opens that part');
await boot(navp.page, '#/ch/ch2');
const trail = await navp.page.evaluate(() => {
  const t = document.querySelector('.chtrail');
  return t ? { text: t.textContent, links: [...t.querySelectorAll('a')].map(a => a.getAttribute('href')) } : null;
});
ok(trail && /chapter 5 of 15/.test(trail.text), 'a chapter says where it sits in its part', trail && trail.text);
ok(trail && trail.links.includes('#/library') && trail.links.includes('#/ch/ch15b') && trail.links.includes('#/ch/ch21'),
   'with a way back to the map and to the chapters either side', trail && trail.links.join(' '));

/* The v4.2 appendices are instruments, not pages: the artifact index is a
   tracker and the nine templates are forms. Both write to the same store
   everything else does, so both have to survive a reload — which is the part
   that silently did not work the first time a "persisted" form was added. */
console.log('\n— the workbench keeps what you type —');
const wb = await newDevice(false);
await boot(wb.page, '#/templates/exp');
ok(await wb.page.locator('#t-exp').count() === 1, 'a single template opens on its own URL');
ok(await wb.page.locator('#t-exp .tplpeek li').count() > 5,
   'and lists what it asks for before you commit to filling it');
await wb.page.click('#t-exp .tplbar button.primary');
await wb.page.waitForTimeout(200);
ok(await wb.page.locator('#t-exp details.tplcopy[open]').count() === 1,
   'starting a copy opens it straight away');
await wb.page.fill('#t-exp details.tplcopy input >> nth=0', 'exp-001 · chunk size');
await wb.page.fill('#t-exp details.tplcopy textarea >> nth=0', 'Smaller chunks will win.');
await wb.page.waitForTimeout(400);
ok((await text(wb.page, '#t-exp details.tplcopy summary span')).includes('exp-001'),
   'the copy retitles itself as you type, without waiting for a reload');
/* boot() to the hash the page is already on is a same-document navigation and
   re-renders nothing, so a persistence test has to be a real reload. */
await revisit(wb.page);
ok((await text(wb.page, '#t-exp details.tplcopy summary span')).includes('exp-001'),
   'and after a reload it is still there, titled by its first field');
await wb.page.click('#t-exp details.tplcopy summary');
await wb.page.waitForTimeout(200);
ok(await wb.page.locator('#t-exp details.tplcopy textarea').first().inputValue()
   === 'Smaller chunks will win.', 'with every field still filled in');
ok((await text(wb.page, '#t-exp details.tplcopy summary .pill')).startsWith('2 /'),
   'and the counter reports what is filled, not what exists');

console.log('\n— the artifact index is a tracker, not a list —');
await boot(wb.page, '#/evidence');
const arts = await wb.page.locator('.art').count();
ok(arts === 29, 'all twenty-nine artifacts are listed', String(arts));
ok(await wb.page.locator('.art .chiprow a[href^="#/ch/"]').count() === 29,
   'each one links to the chapter that produces it');
ok(await wb.page.locator('.art .chiprow a[href^="#/templates/"]').count() === 29,
   'and to the template that shapes it');
ok(await wb.page.locator('.smaprow').count() === 10, 'the sixteen-week map has all ten blocks');
ok(await wb.page.locator('.xtest li').count() === 13, 'and the exit test has thirteen capabilities');
const deadLinks = await wb.page.evaluate(() =>
  [...document.querySelectorAll('a[href^="#/ch/"], a[href^="#/templates/"]')]
    .map(a => a.getAttribute('href'))
    .filter(href => href.startsWith('#/ch/')
      ? !window.CHAPTERS.some(c => c.id === href.slice(5))
      : href.length > 12 && !(window.APPENDIX.templates || [])
          .some(t => t.key === href.slice(12))));
ok(!deadLinks.length, 'and not one chip on the page goes nowhere', deadLinks.join(','));
await wb.page.locator('.art').first().locator('.artstate').click();
await wb.page.locator('.art').first().locator('.artwhere').fill('repo/notebooks/');
await wb.page.locator('.xtest input[type=checkbox]').first().check();
await wb.page.locator('.smaprow input[type=checkbox]').first().check();
await wb.page.waitForTimeout(400);
await boot(wb.page, '#/evidence');
ok((await wb.page.locator('.art').first().getAttribute('class')).includes('s1'),
   'a status survives a reload');
ok(await wb.page.locator('.art').first().locator('.artwhere').inputValue() === 'repo/notebooks/',
   'so does where the artifact lives');
ok(await wb.page.locator('.xtest input[type=checkbox]').first().isChecked(),
   'so does the exit-test tick');
ok(await wb.page.locator('.smaprow input[type=checkbox]').first().isChecked(),
   'so does the study-map block');

/* The point of all of it: the artifact index is worth nothing at the back of a
   book. It has to appear inside the chapter that produces the thing. */
console.log('\n— the evidence appears inside the chapter that produces it —');
await boot(wb.page, '#/ch/ch1');
ok((await wb.page.locator('#evidence .art').first().getAttribute('class')).includes('s1'),
   'a status set on the tracker page shows through in the chapter that owes it');
await boot(wb.page, '#/ch/ch11r');
ok(await wb.page.locator('#evidence .art').count() === 4,
   'chapter 24 shows the four artifacts it owes the pack');
await wb.page.locator('#evidence .art').first().locator('.artstate').click();
await wb.page.waitForTimeout(400);
await boot(wb.page, '#/evidence');
ok((await wb.page.locator('.art').nth(1).getAttribute('class')).includes('s1'),
   'and a status set in the chapter shows through on the tracker');
await boot(wb.page, '#/ch/ch8f');
ok(await wb.page.locator('#evidence .chiprow a[href^="#/templates/"]').count() > 0,
   'a chapter that hands you a template links to it');

console.log('\n— the reference page routes to both instruments —');
await boot(wb.page, '#/appendix');
ok(await wb.page.locator('.card.door[href="#/evidence"]').count() === 1,
   'the appendix page opens the evidence pack');
ok(await wb.page.locator('.card.door[href="#/templates"]').count() === 1,
   'and the workbench');

console.log('\n— the applied track reads in Hinglish —');
await navp.page.evaluate(() => { window.STORE.S.lang = 'hi'; window.STORE.flush(); });
await boot(navp.page, '#/ch/ch13a');
const hiCh = await navp.page.evaluate(() => ({
  labels: [...document.querySelectorAll('.planlist dt')].map(n => n.textContent).join(' '),
  plan: (document.querySelector('.planlist dd') || {}).textContent || '',
  /* .prose > p (direct child) skips the "Before you start" callout's own
     nested <p>, which is a short logistics line that may contain no "hai"
     at all, and reaches the first real prose paragraph instead. */
  /* English first (Dec 2026): a rewritten paragraph waits for its Hinglish in
     tools/hing-pending.json, so read the ones that have a translation. */
  body: [...document.querySelectorAll('.prose > p')].map(p => p.textContent).filter(t => /\b(hai|hain|kijiye|aapne)\b/.test(t)).join(' '),
  notice: document.body.innerText.includes('English-only for now')
}));
ok(/Pehle lab/.test(hiCh.labels),
   'the lab-first plan labels are translated', hiCh.labels.slice(0, 40));
ok(/banaiye|kijiye|karo/.test(hiCh.plan),
   'and so is the plan itself, which used to stay English', hiCh.plan.slice(0, 50));
ok(hiCh.body.length > 400, 'the chapter body reads in Hinglish wherever a line has its translation', String(hiCh.body.length));
ok(!hiCh.notice, 'and the English-only notice is gone, because it is no longer true');
await boot(navp.page, '#/appendix');
const hiAp = await navp.page.evaluate(() => ({
  fallback: document.body.innerText.includes('NOTHING HERE IS TRANSLATED'),
  head: (document.querySelector('.phead h1') || {}).textContent || ''
}));
ok(!hiAp.fallback, 'the appendices no longer fall back to English wholesale');
ok(!/back of the book/.test(hiAp.head) && hiAp.head.length > 8,
   'their heading is translated too', hiAp.head);
await navp.page.evaluate(() => { window.STORE.S.lang = null; window.STORE.flush(); });
await boot(navp.page, '#/ch/ch13a');
ok((await navp.page.evaluate(() =>
     [...document.querySelectorAll('.planlist dt')].map(n => n.textContent).join(' ')))
   .includes('Lab first'),
   'and English still reads in English');

/* Dec 2026 audit: a lighter first load, a script policy, and a reminder in browsers too. */
console.log('\n— what loads first, what may run, and the reminder —');
{
  const cx = await browser.newContext({ serviceWorkers: 'block' });
  await cx.route('**/*', r => r.request().url().startsWith(B) ? r.continue() : r.abort());
  const p = await cx.newPage(), asked = [];
  p.on('request', r => asked.push(new URL(r.url()).pathname));
  await p.goto(B + '/app/'); await p.waitForFunction(() => window.STORE && document.querySelector('#main h1, #main h2'));
  ok(asked.includes('/app/app.js') && !asked.includes('/app/hing.js'), 'an English reader does not download the Hinglish dictionary');
  await p.evaluate(() => { window.STORE.S.lang = 'hi'; window.STORE.flush(); });
  await p.reload(); await p.waitForFunction(() => window.CONTENT && window.CONTENT.hingReady(), null, { timeout: 10000 });
  ok(asked.includes('/app/hing.js') && await p.evaluate(() => Object.keys(window.HING).length > 10000), 'a Hinglish reader gets it, before the page is drawn');
  await p.evaluate(() => { const d = document.createElement('div'); d.innerHTML = '<img src="x" onerror="window.__ran=1">'; document.body.appendChild(d); });
  await p.waitForTimeout(400);
  ok(await p.evaluate(() => !window.__ran), 'a script slipped into the page does not run');
  await p.evaluate(() => { window.STORE.S.lang = null; window.STORE.flush(); });
  await p.goto(B + '/app/#/focus'); await p.reload();
  await p.waitForFunction(() => /Sign in first|Reminders need|cannot show reminders/.test((document.querySelector('.fremind, .focuspage') || {}).textContent || ''), null, { timeout: 10000 });
  ok(true, 'the Focus page offers the reminder in a browser too, after sign-in');
  // signed in, but with no service worker (blocked here): the box must still settle
  await p.route('**/api/nudge*', r => r.fulfill({ json: { signedIn: true, known: false, key: 'AAAA' } }));
  await p.reload();
  await p.waitForFunction(() => /Reminders need|cannot show reminders/.test((document.querySelector('.fremind, .focuspage') || {}).textContent || ''), null, { timeout: 10000 });
  ok(true, 'and says so, rather than checking for ever, where it cannot be set up');
  await cx.close();
}

console.log('\n— AIGP exam preparation —');
{
  const cx = await browser.newContext({ serviceWorkers: 'block' });
  await cx.route('**/*', r => r.request().url().startsWith(B) ? r.continue() : r.abort());
  const p = await cx.newPage(), asked = [], errors = [];
  p.on('request', r => asked.push(new URL(r.url()).pathname)); p.on('pageerror', e => errors.push(e.message));
  await p.goto(B + '/app/'); await p.waitForFunction(() => window.STORE && document.querySelector('#main h1, #main h2'));
  ok(!asked.includes('/app/aigp.js'), 'the question bank is not downloaded until it is wanted');
  await p.goto(B + '/app/#/aigp'); await p.waitForSelector('.aigpdom');
  ok(await p.locator('.aigpls a').count() === 13, 'the four domains list their thirteen competencies');
  const bank = await p.evaluate(() => ({ n: window.AIGP.domains.map(d => d.qs.length), bad: window.AIGP.domains.flatMap(d => d.qs.filter(q => q.length !== 7 || new Set(q.slice(2, 6)).size !== 4 || !d.lessons.some(l => l.id === q[0]))).length }));
  ok(bank.bad === 0 && bank.n.every((n, i) => n >= [21, 25, 27, 27][i]), 'every question is complete and there are enough for a weighted mock', JSON.stringify(bank));
  await p.goto(B + '/app/#/aigp/II.C'); await p.waitForSelector('.aigpbody');
  ok(/2 December 2027/.test(await p.textContent('.aigp')), 'the AI Act lesson carries the current high-risk date');
  await p.click('.aigpbtns .btnlink'); await p.waitForSelector('.aigpopt');
  const right = await p.evaluate(() => { const q = document.querySelector('.aigpq').textContent; return window.AIGP.domains.flatMap(d => d.qs).find(x => x[1] === q)[2]; });
  await p.locator('.aigpopt', { hasText: right }).first().click();
  ok((await p.textContent('.aigpfb')).startsWith('Correct.') && await p.evaluate(() => window.STORE.S.aigp.read['II.C'] === 1 && Object.values(window.STORE.S.aigp.q).includes(1)), 'a right answer is explained and remembered');
  await p.goto(B + '/app/#/aigp/mock'); await p.click('.aigp button.primary'); await p.waitForSelector('.aigpclock');
  const mock = await p.evaluate(() => { const r = window.STORE.S.aigp.run, d = window.AIGP.domains; const of = id => d.find(x => x.qs.some(q => id.startsWith(q[0] + '.'))).id; return r.ids.reduce((m, id) => { m[of(id)] = (m[of(id)] || 0) + 1; return m; }, { n: r.ids.length, u: new Set(r.ids).size }); });
  ok(mock.n === 100 && mock.u === 100 && mock.I === 21 && mock.II === 25 && mock.III === 27 && mock.IV === 27, 'the mock is 100 different questions, weighted by domain', JSON.stringify(mock));
  await p.locator('.aigpopt').first().click(); await p.reload(); await p.waitForSelector('.aigpclock');
  ok(await p.locator('.aigpopt.chosen').count() === 1 && /Answered 1 \/ 100/.test(await p.textContent('.aigp')), 'a reload keeps the mock and its answers');
  const fin = p.locator('.aigpbtns button', { hasText: 'Finish' }); await fin.click(); await fin.click();
  ok(/\/ 100 \(\d+%\)/.test(await p.textContent('.aigp')) && await p.evaluate(() => !window.STORE.S.aigp.run && window.STORE.S.aigp.mocks.length === 1), 'finishing scores it by domain and keeps the result');
  ok(errors.length === 0, 'no page errors on the AIGP pages', errors[0]);
  await cx.close();
}

/* The daily reminder was switched off (10 Nov 2026): no page offers the bell. */
console.log('\n— no reminder bell on any page —');
{
  const ctx = await browser.newContext({ serviceWorkers: 'block' });
  await ctx.route('**/*', r => r.request().url().startsWith(B) ? r.continue() : r.abort());
  const page = await ctx.newPage();
  const seen = {};
  for (const u of ['/app/', '/book/', '/book/01-the-number-in-the-chat.html', '/plan/']) {
    await page.goto(B + u);
    await page.waitForTimeout(600);
    seen[u] = await page.evaluate(() => ({ script: !!document.querySelector('script[src$="reminder.js"]'), bell: !!document.querySelector('#aifz-rem') }));
  }
  ok(Object.values(seen).every(x => !x.script && !x.bell), 'the app, the book and the plan load no reminder and show no bell', JSON.stringify(seen));
  await ctx.close();
}

/* Phase 1 of the audit plan (Nov 2026): one route, made-up data, worked sheets. */
console.log('\n— one route, made-up data only, worked starter sheets —');
{
  const d = await newDevice(false);
  await boot(d.page, '#/ch/b8');
  await d.page.waitForTimeout(400);
  ok(await d.page.evaluate(() => location.hash) === '#/ch/ch21cap', 'an old link to B8 opens Chapter 34');
  ok(await d.page.evaluate(() => !window.CHAPTERS.some(c => c.id === 'b8')), 'B8 is in no chapter list');
  ok(/Answer that question for Bharat Privacy Guard/.test(await mainText(d.page)), 'and its one exercise now lives in Chapter 34');
  const st = await d.page.evaluate(() => { const R = window.ROUTE; return { start: window.STORE.S.routeStart, monday: R.mondayOf(R.todayIST()) }; });
  ok(st.start === st.monday, 'a first visit starts week 1 on the Monday of this week', JSON.stringify(st));
  await boot(d.page, '#/ch/ch1');
  ok(/Use made-up data only/.test(await mainText(d.page)), 'Chapter 1, the first call to an outside model, warns: made-up data only');
  await boot(d.page, '#/project');
  ok(/Use made-up data only/.test(await mainText(d.page)), 'so does the project page');
  const csv = await d.page.evaluate(async () => (await fetch('../data/synthetic-indian-pii.csv')).text());
  ok(/^id,message,what_should_be_found/.test(csv) && csv.trim().split('\n').length === 26, 'the made-up Indian data downloads, 25 rows');
  await d.page.evaluate(() => { window.STORE.S.lang = 'hi'; window.STORE.flush(); });
  await boot(d.page, '#/ch/ch1');
  ok(/Sirf banawati data use kijiye/.test(await mainText(d.page)), 'and the warning reads in Hinglish');
  await d.page.evaluate(() => { window.STORE.S.lang = null; window.STORE.flush(); });
  await boot(d.page, '#/sheets');
  ok(await d.page.locator('button.shstarter').count() === 4, 'the Sheets page never opens empty: four worked starters');
  await d.page.locator('button.shstarter').first().click();
  await d.page.waitForTimeout(400);
  const cost = await d.page.evaluate(() => { const id = location.hash.split('/')[2]; const sh = window.STORE.S.sheets[id];
    const ev = window.SHEETS.evaluate(sh.rows); return { routed: window.SHEETS.show(ev(23, 1)), big: window.SHEETS.show(ev(27, 1)), saving: window.SHEETS.show(ev(28, 1)) }; });
  ok(cost.big === '0.00684', 'the cost model works out the cost per successful answer on the big model', JSON.stringify(cost));
  /* the audit: routing to a small model, calls per task and a monthly cap */
  ok(cost.routed === '0.002577' && cost.saving === '62', 'and with 70% routed to a small model it is about a third of that', JSON.stringify(cost));
  ok(/Sign in to keep your work on every device/.test(await text(d.page, '#syncpill')), 'a signed-out learner is told how to keep their work on every device');
  await d.ctx.close();
}

/* Phase 2 of the audit plan (Nov 2026): dated facts, and the Delivery & Governance terms. */
console.log('\n— dated facts and the Delivery & Governance glossary —');
{
  const d = await newDevice(false);
  for (const [id, words] of [['ch115', /TTFT \(time to first token\)/], ['ch14', /pass\^k/], ['ch15', /cost per successful answer/],
    ['ch165', /DPDP Rules 2025/], ['ch17', /2 December 2027/], ['ch16e', /eval saturation/], ['ch18s', /CERT-In 6-hour rule/]]) {
    await boot(d.page, '#/ch/' + id);
    const t = await mainText(d.page);
    ok(words.test(t) && /Last verified: November 2026/.test(t), `${id} teaches its 2026 update and says when it was last checked`);
  }
  await boot(d.page, '#/glossary');
  /* the table shows one letter at a time: go through them all */
  const letters = async () => { const out = []; const n = await d.page.locator('.gletters button').count();
    for (let i = 0; i < n; i++) { await d.page.locator('.gletters button').nth(i).click(); out.push(...await d.page.$$eval('.gtable tbody tr', t => t.map(x => x.textContent))); } return out; };
  const all = (await letters()).length;
  await d.page.locator('button.dgonly').click();
  await d.page.waitForTimeout(200);
  const dgText = await letters(), dgRows = dgText.length;
  const dgN = await d.page.evaluate(() => window.GLOSSARY.filter(g => g[3] === 'dg').length);
  ok(dgRows === dgN && dgRows >= 20 && dgRows < all, 'the glossary filters to the Delivery & Governance terms', dgRows + ' of ' + all);
  ok(/OWASP Agentic Top 10/.test(dgText.join()) && !/Mastery gate/.test(dgText.join()), 'and shows only those terms');
  await boot(d.page, '#/appendix');
  ok(/Last verified: November 2026/.test(await mainText(d.page)), 'Appendix E dates its sources');
  await d.ctx.close();
}

/* Phase 3a of the audit plan (Nov 2026): Check yourself on the basics chapters. */
console.log('\n— Check yourself: pass to mark a basics chapter known —');
{
  const d = await newDevice(false);
  const answer = async (id, right) => {
    await boot(d.page, '#/ch/' + id);
    await d.page.locator('details.selfcheck > summary').click();
    const items = await d.page.evaluate(i => window.CHAPTERS.find(c => c.id === i).selfcheck.items.map(x => x.a), id);
    for (let i = 0; i < items.length; i++) {
      const j = right(i) ? items[i] : (items[i] + 1) % 4;
      await d.page.locator(`#sc-${id}-${i}-${j}`).check();
    }
    await d.page.locator('button.sccheck').click();
    await d.page.waitForTimeout(150);
    return items.length;
  };
  await boot(d.page, '#/ch/a1g');
  for (const id of ['a1g', 'a4s', 'chpy', 'ch8f']) {
    const n = await d.page.evaluate(i => { const c = window.CHAPTERS.find(x => x.id === i); return c && c.selfcheck ? c.selfcheck.items.length : 0; }, id);
    ok(n >= 5 && n <= 8, `${id} has a Check yourself quiz of 5 to 8 questions`, String(n));
  }
  /* all right: pass, then mark known, which also marks the chapter done */
  await answer('a1g', () => true);
  ok(/You passed/.test(await mainText(d.page)), 'all answers right: the check says you passed');
  await d.page.locator('button.scknown').click();
  await d.page.waitForTimeout(200);
  const st = await d.page.evaluate(() => ({ k: !!window.STORE.S.known.a1g, d: !!window.STORE.S.done.a1g }));
  ok(st.k && st.d, 'marking it known also marks the chapter done, so progress counts it', JSON.stringify(st));
  ok(/Known: you passed the check/.test(await mainText(d.page)), 'and the chapter says it is known');
  /* two wrong out of seven is 71%: below the pass mark, with parts to read */
  const n = await answer('chpy', i => i >= 2);
  ok(!/You passed/.test(await mainText(d.page)) && /Not yet\. Read these parts/.test(await mainText(d.page)), `two wrong of ${n}: not passed`);
  const see = await d.page.locator('ul.scsee button').allTextContents();
  ok(see.includes('A name for a value') && see.includes('A list: several things in order'), 'and it names the sections behind the misses', see.join(' | '));
  ok(await d.page.evaluate(() => !window.STORE.S.done.chpy && !(window.STORE.S.known || {}).chpy), 'a failed check marks nothing done');
  ok(await d.page.locator('button.scknown').count() === 0, 'and offers no way to mark it known');
  /* six of seven is 86%: a pass */
  await d.page.locator('button.scagain').click();
  await d.page.waitForTimeout(100);
  await answer('a4s', i => i !== 3);
  ok(/You passed/.test(await mainText(d.page)), 'six right of seven (86%) passes');
  await d.page.evaluate(() => { window.STORE.S.lang = 'hi'; window.STORE.flush(); });
  await boot(d.page, '#/ch/ch8f');
  ok(/Pehle se aata hai\? Khud jaanchiye/.test(await mainText(d.page)), 'and the check reads in Hinglish');
  await d.page.evaluate(() => { window.STORE.S.lang = null; window.STORE.flush(); });
  await d.ctx.close();
}

/* Phase 3b of the audit plan (Nov 2026): refreshers for Tracks A and B. */
console.log('\n— Refresher: a pass opens the chapter on one page, with what changes when AI is involved —');
{
  const d = await newDevice(false);
  await boot(d.page, '#/ch/a5');
  const ids = await d.page.evaluate(() => window.CHAPTERS.filter(c => /^[ab]\d+$/.test(c.id) && c.selfcheck && c.selfcheck.kind === 'refresher').map(c => c.id));
  ok(ids.length === 15, 'every Track A and B product chapter has a refresher', ids.join(','));
  const go = async (id, wrong) => {
    await boot(d.page, '#/ch/' + id);
    await d.page.locator('details.selfcheck > summary').click();
    const a = await d.page.evaluate(i => window.CHAPTERS.find(c => c.id === i).selfcheck.items.map(x => x.a), id);
    for (let i = 0; i < a.length; i++) await d.page.locator(`#sc-${id}-${i}-${wrong.includes(i) ? (a[i] + 1) % 4 : a[i]}`).check();
    await d.page.locator('button.sccheck').click();
    await d.page.waitForTimeout(150);
  };
  await go('a5', []);
  ok(await d.page.locator('details.selfcheck .scaitag').count() >= 2, 'the quiz flags its questions on what changes with AI');
  const t = await mainText(d.page);
  ok(/This chapter on one page/.test(t) && /What changes when AI is involved/.test(t), 'a pass opens the one-page summary with its AI section');
  await d.page.locator('button.scknown').click();
  await d.page.waitForTimeout(150);
  ok(await d.page.evaluate(() => !!window.STORE.S.done.a5 && !!window.STORE.S.known.a5), 'and the chapter can be marked known');
  ok(/What changes when AI is involved/.test(await mainText(d.page)), 'the summary stays after marking it known');
  await go('b3', [0, 1]);
  const t2 = await mainText(d.page);
  ok(!/This chapter on one page/.test(t2) && /Not yet\. Read these parts/.test(t2), 'four of six (67%) fails, with no summary');
  await d.ctx.close();
}

/* Phase 3c and 3.4 of the audit plan (Nov 2026): the starting check and the two routes. */
console.log('\n— Which route fits you: the starting check, switching, and hours a week —');
{
  const d = await newDevice(false);
  await boot(d.page, '#/');
  await fullHome(d.page);
  const home = await mainText(d.page);
  ok(/Full route: 28 weeks, about \d+(\.5)? hours a week/.test(home) && /Experienced route: 16 weeks, about \d+(\.5)? hours a week/.test(home),
    'the home page shows both routes with their hours a week');
  const exp = await d.page.evaluate(() => { const R = window.ROUTE; return { n: R.EXP_WEEKS.length, h: R.COUNTS.routes.experienced.hours, f: R.COUNTS.routes.full.hours }; });
  ok(exp.n === 16 && exp.h.avg > 0 && exp.f.avg > 0, 'the Experienced route is 16 weeks, and both routes carry their hours', JSON.stringify(exp));
  /* tick something first, so switching can be seen to keep it */
  await d.page.evaluate(() => { const S = window.STORE.S; S.done.ch1 = true; S.steps['t:setup'] = Date.now(); window.STORE.flush(); });
  await boot(d.page, '#/');
  await d.page.locator('details.startcheck > summary').click();
  const items = await d.page.evaluate(() => {
    const L = [['a2',1],['a3',0],['a5',0],['a6',1],['a7',1],['b1',0],['b3',1],['a1g',2],['a4s',2],['chpy',1],['ch8f',1],['ch8f',3]];
    return L.map(([id, i]) => window.CHAPTERS.find(c => c.id === id).selfcheck.items[i].a);
  });
  ok(items.length === 12, 'the starting check has twelve questions');
  for (let i = 0; i < items.length; i++) await d.page.locator(`#stc-${i}-${i < 3 ? (items[i] + 1) % 4 : items[i]}`).check();
  await d.page.locator('button.stcheck').click();
  await d.page.waitForTimeout(150);
  ok(/We suggest the Full route/.test(await mainText(d.page)), '9 of 12 suggests the Full route');
  await d.page.locator('details.startcheck button.scagain').click();
  await d.page.waitForTimeout(100);
  for (let i = 0; i < items.length; i++) await d.page.locator(`#stc-${i}-${i < 2 ? (items[i] + 1) % 4 : items[i]}`).check();
  await d.page.locator('button.stcheck').click();
  await d.page.waitForTimeout(150);
  ok(/We suggest the Experienced route/.test(await mainText(d.page)), '10 of 12 (the 80% pass mark) suggests the Experienced route');
  await d.page.locator('button.rpuse-experienced').click();
  await d.page.waitForTimeout(300);
  const st = await d.page.evaluate(() => ({ route: window.STORE.S.route, weeks: window.ROUTE.WEEKS.length, ch1: !!window.STORE.S.done.ch1, setup: !!window.STORE.S.steps['t:setup'] }));
  ok(st.route === 'experienced' && st.weeks === 16, 'choosing it puts the learner on the 16-week route', JSON.stringify(st));
  ok(st.ch1 && st.setup, 'and every tick stays where it was');
  await boot(d.page, '#/start');
  const rt = await mainText(d.page);
  ok(/Experienced route: 16 weeks/.test(rt) && /Capstone, part 2, and the business side in brief/.test(rt), 'the route page shows the Experienced weeks');
  const nx = await d.page.evaluate(() => { const n = window.ROUTE.nextStep(window.STORE.S); return n && n.id; });
  ok(nx === 'c:ch0', 'and the next step comes from that route', String(nx));
  /* a chapter marked known counts on this route too */
  await d.page.evaluate(() => { const S = window.STORE.S; S.done.ch0 = true; S.known = S.known || {}; S.known.a1 = { at: Date.now(), score: 6 }; S.done.a1 = true; window.STORE.flush(); });
  await boot(d.page, '#/');
  const nx2 = await d.page.evaluate(() => window.ROUTE.nextStep(window.STORE.S).id);
  ok(nx2 === 'c:a1g', 'a known chapter counts as done on the route', nx2);
  await d.page.locator('button.rpuse-full').click();
  await d.page.waitForTimeout(300);
  const back = await d.page.evaluate(() => ({ route: window.STORE.S.route || 'full', weeks: window.ROUTE.WEEKS.length, a1: !!window.STORE.S.done.a1, ch1: !!window.STORE.S.done.ch1 }));
  ok(back.route === 'full' && back.weeks === 28 && back.a1 && back.ch1, 'switching back keeps everything too', JSON.stringify(back));
  await d.ctx.close();
}

/* Phase 4 of the audit plan (Nov 2026): Track C, chapters C1–C8. */
console.log('\n— Track C: AI project and delivery, C1 to C8 —');
{
  const d = await newDevice(false);
  await boot(d.page, '#/library');
  ok(/AI project and delivery/.test(await mainText(d.page)), 'the course map lists Track C');
  for (const [id, words] of [['c1', /AI RACI/], ['c2', /kill criterion/], ['c3', /Shadow mode/], ['c4', /classical ML|Classical ML/],
    ['c5', /SLA clauses/], ['c6', /review queue/], ['c7', /GIGW 3\.0/], ['c8', /delivery plan/]]) {
    await boot(d.page, '#/ch/' + id);
    await d.page.waitForTimeout(300);
    const t = await mainText(d.page);
    const fig = await d.page.locator('.chfig').count();
    const quiz = await d.page.locator('details.selfcheck').count();
    ok(words.test(t) && fig >= 1 && quiz === 1, `${id} teaches its topic, with a figure and a Check yourself quiz`, `fig ${fig} quiz ${quiz}`);
  }
  const tpl = await d.page.evaluate(() => (window.APPENDIX.templates || []).filter(x => /^c[1-8]$/.test(x.ch)).map(x => x.key).join(','));
  ok(tpl === 'raci,spike,rollout,toolchoice,clauses,hitl,golive,datagate,adoption,delivery', 'each chapter has its template (C2 and C6 also have the audit\u2019s data gate and adoption plan)', tpl);
  const exp = await d.page.evaluate(() => ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'].every(id => window.ROUTE.EXP_STEPS.some(s => s.ch === id)));
  ok(exp, 'the Experienced route includes all of Track C, and stays 16 weeks', String(exp));
  /* the full route: 28 core weeks, Track C as optional weeks in place and as one block */
  const tc = await d.page.evaluate(() => ({ n: window.ROUTE.TRACKC_WEEKS.length, withC: window.ROUTE.COUNTS.routes.full.withTrackCWeeks,
    core: window.ROUTE.STEPS.filter(s => /^c\d$/.test(s.ch || '')).map(s => s.ch).join() }));
  ok(tc.n === 2 && tc.withC === 30 && tc.core === 'c1,c2,c5,c3,c6,c7', 'six delivery chapters are core steps of the 28 weeks, and two stay optional (30 in all)', JSON.stringify(tc));
  await boot(d.page, '#/start');
  ok(await d.page.locator('details.gweek.gopt').count() === 2 && /Two optional delivery chapters/.test(await mainText(d.page)),
    'the route page shows the two optional chapters in place, and listed together');
  await d.page.goto(B + '/worksheet/');
  await d.page.waitForTimeout(500);
  ok(await d.page.locator('#trackc a[data-tc]').count() === 2 && await d.page.locator('#trackc a[data-tc="c8"]').count() === 1 && await d.page.locator('a[href*="#/ch/c1"]').count() > 0, 'the worksheet has the delivery chapters in its topics, and C4 and C8 as optional');
  await boot(d.page, '#/');
  await d.page.evaluate(() => { window.STORE.S.lang = 'hi'; window.STORE.flush(); });
  await boot(d.page, '#/ch/c3');
  ok(/Surakshit kadamon mein rollout/.test(await mainText(d.page)), 'and Track C reads in Hinglish');
  await d.page.evaluate(() => { window.STORE.S.lang = null; window.STORE.flush(); });
  await d.ctx.close();
}

/* Phase 4 batch 2b (Nov 2026): competencies, brownfield callouts, the Portfolio Pack. */
console.log('\n— Track C competencies, brownfield callouts, and the Portfolio Pack —');
{
  const d = await newDevice(false);
  await boot(d.page, '#/appendix');
  const cmp = await d.page.locator('a.cmpch').allTextContents();
  ok(cmp.join(',') === 'C1,C3,C5,C6', 'the competency worksheet links its four Track C rows to their chapters', cmp.join(','));
  await boot(d.page, '#/ch/ch9');
  ok(/Adding this to an existing product\?/.test(await mainText(d.page)) && await d.page.locator('a[href="#/ch/c3"]').count() >= 1,
    'a core chapter says how to add it to an existing product, and points to C3');
  /* something to pack: a decision, a delivery plan and a sheet */
  await d.page.evaluate(() => { const S = window.STORE.S; S.tpl = S.tpl || {};
    S.tpl['adr:1'] = { v: { 0: 'We chose rules first for Aadhaar numbers' }, at: Date.now(), done: 0 };
    S.tpl['delivery:1'] = { v: { 0: 'State grievance portal, 95% on the golden dataset' }, at: Date.now(), done: 0 };
    S.sheets = S.sheets || {}; S.sheets['s-cost'] = { name: 'Cost model', rows: [['tokens in', '800'], ['cost', '=B1*2']], at: Date.now() };
    window.STORE.flush(); });
  await boot(d.page, '#/templates');
  const [dl] = await Promise.all([d.page.waitForEvent('download'), d.page.locator('button.packbtn').click()]);
  const zipPath = await dl.path();
  const { execFileSync } = await import('node:child_process');
  const list = execFileSync('unzip', ['-Z1', zipPath]).toString().trim().split('\n');
  ok(dl.suggestedFilename() === 'ai-from-zero-portfolio-pack.zip', 'the Workbench exports one Portfolio Pack', dl.suggestedFilename());
  ok(['README.md', 'templates/adr-1.md', 'templates/delivery-1.md', 'decision-log.md', 'failure-log.md', 'track-c/delivery-plan.md', 'sheets/cost-model.csv'].every(f => list.includes(f)),
    'it holds the filled templates, both logs, the Track C plan and the sheets as CSV', list.join(' | '));
  const csv = execFileSync('unzip', ['-p', zipPath, 'sheets/cost-model.csv']).toString();
  const plan = execFileSync('unzip', ['-p', zipPath, 'track-c/delivery-plan.md']).toString();
  ok(/tokens in,800/.test(csv) && /cost,1600/.test(csv) && /State grievance portal/.test(plan), 'and the files open, with the sheet worked out', csv.replace(/\n/g, ' / '));
  await boot(d.page, '#/evidence');
  ok(await d.page.locator('button.packbtn').count() === 1, 'the Artifact Vault offers the same export');
  await d.ctx.close();
}

/* Phase 5 of the audit plan (Nov 2026): one learner home with one progress bar
   across the app, the book and the worksheet; a shorter sidebar; a signpost
   at the top of each surface. */
console.log('\n— Phase 5: one home, one progress bar, a signpost on every surface —');
{
  const d = await newDevice(false);
  await boot(d.page, '#/');
  await fullHome(d.page);
  ok(await d.page.locator('p.signpost.home').count() === 1, 'the home says in one line what it is for');
  const total = await d.page.evaluate(() => window.ROUTE.STEPS.length);
  ok(await text(d.page, '.homeprog .hpn') === '0 of ' + total + ' steps done', 'the home has one progress bar, counting the route’s steps', await text(d.page, '.homeprog .hpn'));
  /* one app chapter, one book chapter and one task, each done somewhere else */
  await d.page.evaluate(() => { const R = window.ROUTE, S = window.STORE.S;
    const ch = R.STEPS.find(s => s.kind === 'chapter'), bk = R.STEPS.find(s => s.kind === 'read'), tk = R.STEPS.find(s => s.kind === 'try' || s.kind === 'look');
    S.done[ch.ch] = Date.now(); S.read = S.read || {}; S.read[bk.book] = Date.now(); S.steps = S.steps || {}; S.steps[tk.id] = Date.now();
    window.STORE.flush(); });
  await revisit(d.page);
  const want = '3 of ' + total + ' steps done';
  ok(await text(d.page, '.homeprog .hpn') === want, 'a chapter finished, a book chapter read and a task ticked all move the one bar', await text(d.page, '.homeprog .hpn'));
  const parts = await d.page.evaluate(() => [...document.querySelectorAll('.homeprog .hpart b')].map(b => b.textContent));
  ok(parts.length === 3 && parts.every(x => /^1 \/ \d+$/.test(x)), 'and it says how much of each kind is done', parts.join(' | '));
  for (const [path, label] of [['/book/', 'the book'], ['/plan/', 'the plan'], ['/worksheet/', 'the worksheet']]) {
    await d.page.goto(B + path);
    await d.page.waitForFunction(() => document.querySelector('[data-signpost] a.sp-prog'));
    const sp = await d.page.evaluate(() => { const e = document.querySelector('[data-signpost]'); return { what: e.querySelector('.sp-what').textContent, n: (e.querySelector('.sp-n') || {}).textContent, home: e.querySelector('a.sp-prog').getAttribute('href') }; });
    /* the worksheet shows the number in its own overview just below, so its signpost keeps only the link */
    ok(sp.what.length > 30 && (path === '/worksheet/' ? sp.n === undefined : sp.n === want) && /app\/#\/$/.test(sp.home), label + ' opens with a signpost line and the same progress, linked to the home', JSON.stringify(sp));
  }
  await d.page.waitForFunction(() => /steps done/.test(document.getElementById('ov-steps').textContent));
  ok(await text(d.page, '#ov-steps') === want, 'the worksheet’s own overall number is the same one', await text(d.page, '#ov-steps'));
  await d.page.goto(B + '/book/hi/');
  await d.page.waitForFunction(() => document.querySelector('[data-signpost] .sp-n'));
  ok(await text(d.page, '[data-signpost] .sp-n') === total + ' mein se 3 steps ho gaye', 'and in Hinglish', await text(d.page, '[data-signpost] .sp-n'));
  /* the Experienced route counts its own steps, everywhere */
  await boot(d.page, '#/');
  await d.page.evaluate(() => { window.STORE.S.route = 'experienced'; window.STORE.flush(); });
  await revisit(d.page);
  const xt = await d.page.evaluate(() => window.ROUTE.STEPS.length);
  ok(/ of \d+ steps done$/.test(await text(d.page, '.homeprog .hpn')) && (await text(d.page, '.homeprog .hpn')).endsWith(' of ' + xt + ' steps done'), 'on the Experienced route the bar counts that route', await text(d.page, '.homeprog .hpn'));
  ok(await d.page.locator('.homeprog .hp-book').count() === 0, 'and leaves out the book, which that route does not use');
  await d.page.goto(B + '/book/');
  await d.page.waitForFunction(() => document.querySelector('[data-signpost] .sp-n'));
  ok((await text(d.page, '[data-signpost] .sp-n')).endsWith(' of ' + xt + ' steps done'), 'the book shows the same route’s number', await text(d.page, '[data-signpost] .sp-n'));
  /* old links keep working after the sidebar was trimmed */
  for (const [hash, head] of [['#/later', 'Not yet'], ['#/install', 'home screen'], ['#/library', 'course map'], ['#/workbench', 'Workbench']]) {
    await boot(d.page, hash);
    ok(new RegExp(head, 'i').test(await mainText(d.page)), 'the old address ' + hash + ' still opens its page');
  }
  await d.ctx.close();
}

/* The learner's own ask (Nov 2026): the home and the worksheet, one step at a time. */
console.log('\n— one step at a time: the home and the worksheet —');
{
  const d = await newDevice(false);
  await boot(d.page, '#/');
  const first = await d.page.evaluate(() => ({ focus: document.querySelectorAll('#main .rj-home').length, parts: document.querySelectorAll('#main .partrows').length,
    lbl: (document.querySelector('.hm-week b') || {}).textContent, title: (document.querySelector('.hm-stop h2') || {}).textContent,
    now: (document.querySelector('.hm-dot.is-now') || {}).getAttribute?.('data-stop'), stops: document.querySelectorAll('.hm-dot').length,
    open: (document.querySelector('.rj-home a.fopen') || {}).getAttribute && document.querySelector('.rj-home a.fopen').getAttribute('href'), filled: document.querySelectorAll('.rj-home .rj-btn--primary').length,
    bar: !document.getElementById('nextbar') || document.getElementById('nextbar').hidden }));
  ok(first.focus === 1 && first.parts === 0, 'the home shows this week and nothing else', JSON.stringify(first));
  ok(first.filled === 1 && /^Week 1:/.test(first.lbl) && first.stops >= 2 && first.now === 'c:ch0' && /Start here/.test(first.title) && first.open === '#/ch/ch0',
     'it is week 1 as a trail, the pin on the first step, with one filled button on the screen, which opens it', JSON.stringify(first));
  ok(first.bar, 'and the bar at the bottom is not repeated on it');
  await d.page.locator('.rj-home button.fdone').click();
  await d.page.waitForTimeout(300);
  const after = await d.page.evaluate(() => ({ now: document.querySelector('.hm-dot.is-now').getAttribute('data-stop'), undo: (document.querySelector('.hm-undo') || {}).textContent || '', done: !!window.STORE.S.done.ch0 }));
  ok(after.done && after.now !== 'c:ch0', 'I’ve done it marks the step done and walks the pin to the next', JSON.stringify(after));
  ok(/Marked as done:.*Start here/.test(after.undo), 'and says what was marked, with an Undo', after.undo);
  ok(await d.page.evaluate(() => document.activeElement.closest('.hm-undo') !== null), 'the keyboard stays there, on Undo');
  await d.page.locator('.hm-undo button').click();
  await d.page.waitForTimeout(300);
  ok(await d.page.evaluate(() => !window.STORE.S.done.ch0 && document.querySelector('.hm-dot.is-now').getAttribute('data-stop') === 'c:ch0'), 'Undo puts it back');
  await d.page.locator('.hm-more a:has-text("See the whole course")').click();
  await d.page.waitForTimeout(400);
  ok(await d.page.evaluate(() => !!document.querySelector('#main .partrows') && !!document.querySelector('#main .routepick') && !document.querySelector('#main .rj-home') && document.body.classList.contains('rj-base')), 'See the whole course opens the full home');
  await revisit(d.page);
  ok(await d.page.locator('#main .partrows').count() === 1, 'and the choice is kept');
  await d.page.locator('#main button.onestep').click();
  await d.page.waitForTimeout(400);
  ok(await d.page.locator('#main .rj-home').count() === 1, 'one click goes back to one step at a time');
  /* the worksheet: the next step, its own "I've done it", and the topics behind one button */
  await d.page.goto(B + '/worksheet/');
  await d.page.click('#ws-full-on');
  await d.page.waitForFunction(() => document.querySelector('#ov-next .nc-title'));
  const ws = await d.page.evaluate(() => ({ title: document.querySelector('#ov-next .nc-title').textContent,
    shown: [...document.querySelectorAll('section.topic')].filter(x => getComputedStyle(x).display !== 'none').map(x => x.id).join(),
    here: (document.querySelector('#ws-map a.tile.here') || {}).dataset?.t, hello: document.getElementById('ws-hello').textContent }));
  ok(/Start here/.test(ws.title) && ws.shown === 't0' && ws.here === 't0' && /Aadhaar/.test(ws.hello),
     'its whole-course view has a welcome, the next step, a map of all topics and only the topic you are in', JSON.stringify(ws));
  await d.page.locator('#ov-next button.nc-done').click();
  await d.page.waitForFunction(() => !/Start here/.test(document.querySelector('#ov-next .nc-title').textContent));
  ok(/Marked as done:/.test(await text(d.page, '#ov-next .nc-undo')), 'its I’ve done it moves on too, with an Undo');
  ok(await d.page.evaluate(() => JSON.parse(localStorage.getItem('aifz2027')).done.ch0 === true), 'and it is the same tick the app reads');
  await d.page.locator('#ov-next .nc-undo button').click();
  await d.page.waitForFunction(() => /Start here/.test(document.querySelector('#ov-next .nc-title').textContent));
  ok(await d.page.evaluate(() => !(JSON.parse(localStorage.getItem('aifz2027')).done || {}).ch0), 'Undo works there as well');
  const shown = () => d.page.evaluate(() => [...document.querySelectorAll('section.topic')].filter(x => getComputedStyle(x).display !== 'none').map(x => x.id).join());
  await d.page.click('#ws-map a[data-t="t6"]');
  await d.page.waitForFunction(() => document.getElementById('t6').classList.contains('cur')).catch(() => {});
  ok(await shown() === 't6' && await d.page.evaluate(() => document.querySelector('#ws-map a[data-t="t6"]').getAttribute('aria-current') === 'true'),
     'one tap on the map moves to another topic', await shown());
  await d.page.click('#t6 .tnav a.tnext');
  await d.page.waitForFunction(() => document.getElementById('t7').classList.contains('cur')).catch(() => {});
  ok(await shown() === 't7', 'and each topic ends with a button to the next one', await shown());
  await d.page.goto(B + '/worksheet/#t3'); await d.page.reload();
  await d.page.waitForTimeout(500);
  ok(await shown() === 't3', 'and a link to a topic always shows it', await shown());
  /* finishing a topic is celebrated, and the open topic follows you to the next */
  await d.page.goto(B + '/worksheet/'); await d.page.waitForSelector('#ov-next button.nc-done');
  while (await d.page.evaluate(() => document.querySelector('#ws-map a.tile.here').dataset.t === 't0')) {
    await d.page.locator('#ov-next button.nc-done').click(); await d.page.waitForTimeout(150);
  }
  await d.page.waitForFunction(() => !document.getElementById('ws-cheer').hidden);
  ok(/Topic 0 complete/.test(await text(d.page, '#ws-cheer')) && await shown() === 't1' && /Topic 0 is done/.test(await text(d.page, '#ws-hello')),
     'finishing topic 0 says so, and topic 1 opens by itself', await shown());
  await d.ctx.close();
}

/* The audit: search skipped the glossary of every term. */
console.log('\n— search finds the glossary —');
{
  const d = await newDevice(false);
  await boot(d.page, '#/glossary');
  await d.page.keyboard.press('Control+k');
  await d.page.evaluate(() => { const i = document.getElementById('palinput'); if (!document.getElementById('pal').classList.contains('open')) document.querySelector('.tbar button[title^="Search"]').click(); });
  await d.page.fill('#palinput', 'STQC');
  await d.page.waitForTimeout(200);
  const hit = await d.page.evaluate(() => [...document.querySelectorAll('#palres a')].map(a => ({ k: a.querySelector('.pk').textContent, h: a.getAttribute('href') })).find(x => x.k === 'glossary'));
  ok(hit && /^#\/glossary#q=STQC$/.test(hit.h), 'a glossary term turns up in search', JSON.stringify(hit));
  await d.page.goto(B + '/app/#/glossary#q=STQC'); await d.page.reload();
  await d.page.waitForFunction(() => window.CONTENT && document.querySelector('#main'));
  await d.page.waitForTimeout(400);
  ok(/STQC/.test(await mainText(d.page)) && await d.page.evaluate(() => document.querySelector('#main input').value === 'STQC'), 'and opens the glossary filtered to it');
  await d.ctx.close();
}

/* The audit's delivery gaps (Nov 2026). */
console.log('\n— the audit: routing, A2A, OpenTelemetry, data readiness, adoption, the integrator —');
{
  const d = await newDevice(false);
  for (const [id, words] of [['ch15', /Send easy work to a smaller model[\s\S]*AI gateway/], ['ch14p', /MCP and A2A: two different plugs[\s\S]*Agent2Agent/],
    ['ch17o', /OpenTelemetry[\s\S]*gen_ai\.operation\.name/], ['c2', /Is the data ready\?[\s\S]*inter-annotator agreement/], ['c6', /Adoption is a delivery number[\s\S]*Override rate/],
    ['c7', /When a system integrator builds it[\s\S]*The department owns/]]) {
    await boot(d.page, '#/ch/' + id);
    ok(words.test(await mainText(d.page)), id + ' teaches its new section');
  }
  await boot(d.page, '#/skills');
  const sk = await d.page.evaluate(() => ({ dom: window.DOMAINS.map(x => x.id), del: window.SKILLS.filter(s => s.d === 'del').map(s => s.id),
    items: window.SKILLS.filter(s => s.d === 'del').map(s => (window.ENG.bySkill[s.id] || []).length), text: document.querySelector('#main').textContent }));
  ok(sk.dom.includes('del') && sk.del.join() === 'S44,S45,S46,S47' && /Delivery & Operations/.test(sk.text), 'the skill tracker has a Delivery & Operations group with four Track C skills', JSON.stringify(sk.del));
  ok(sk.items.every(n => n >= 2), 'each with questions to drill', JSON.stringify(sk.items));
  ok(/Model Mechanics/.test(sk.text) && /Retrieval/.test(sk.text), 'and Model Mechanics and Retrieval are still there');
  await boot(d.page, '#/skill/S46');
  ok(await d.page.locator('#main a[href="#/ch/c5"]').count() === 1, 'a Track C skill links to its chapters');
  await boot(d.page, '#/templates');
  ok(/Data readiness gate/.test(await mainText(d.page)) && /Adoption plan/.test(await mainText(d.page)), 'two new templates: the data readiness gate and the adoption plan');
  const g = await d.page.evaluate(() => ['A2A (Agent2Agent)', 'OpenTelemetry', 'AI gateway', 'Inter-annotator agreement', 'Override rate', 'System integrator'].filter(t => window.GLOSSARY.some(x => x[0] === t && x[3] === 'dg')).length);
  ok(g === 6, 'and six new Delivery & Governance terms', String(g));
  await d.ctx.close();
}

/* Every surface fits a phone, in both languages (the Hinglish signpost once pushed the book's cover wider). */
console.log('\n— every surface fits a phone, in both languages —');
{
  const ctx = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 } });
  await ctx.route('**/*', r => r.request().url().startsWith(B) ? r.continue() : r.abort());
  const pg = await ctx.newPage();
  for (const u of ['/book/', '/book/hi/', '/plan/', '/worksheet/', '/worksheet/hi/']) {
    await pg.goto(B + u);
    await pg.waitForFunction(() => document.querySelector('[data-signpost] a.sp-prog'));
    const w = await pg.evaluate(() => document.documentElement.scrollWidth);
    ok(w <= 391, u + ' fits a 390-pixel screen with its signpost', String(w));
  }
  await ctx.close();
}

/* The fresh audit's missing topics (Dec 2026). */
console.log('\n— the fresh audit: synthetic data, computer use, labelling and copyright, distillation —');
{
  const d = await newDevice(false);
  for (const [id, words] of [['ch16e', /synthetic data[\s\S]*Never let the model you are testing write its own test cases/], ['ch13a', /Agents that use a screen[\s\S]*computer use/],
    ['ch17', /IT Amendment Rules, 2026[\s\S]*Content Credentials/], ['ch185', /distillation[\s\S]*terms/]]) {
    await boot(d.page, '#/ch/' + id);
    ok(words.test(await mainText(d.page)), id + ' teaches its new section');
  }
  const g = await d.page.evaluate(() => ['Synthetic data', 'Computer use', 'Content Credentials', 'Distillation'].filter(t => window.GLOSSARY.some(x => x[0] === t && x[3] === 'dg')).length);
  ok(g === 4, 'with four new glossary terms', String(g));
  const q = await d.page.evaluate(() => ['I632', 'I633', 'I634', 'I635'].filter(i => window.ENG.ITEMS.some(x => x.id === i)).length);
  ok(q === 4, 'and a question for each', String(q));
  await d.ctx.close();
}

/* The learner's ask (Dec 2026): chapters one part at a time, with progress and a reward at the end. */
console.log('\n— lesson mode: a chapter one part at a time —');
{
  const d = await newDevice(false);
  await boot(d.page, '#/ch/a2', { lesson: true });
  const s1 = await d.page.evaluate(() => ({ on: document.querySelectorAll('.lpart.on').length, n: document.querySelectorAll('.lpart').length,
    pos: (document.querySelector('.lessonbar .lpos') || {}).textContent, info: !!document.querySelector('details.chinfo:not([open]) .routeline'),
    title: !!document.querySelector('.lpart.on .chead h1'), bar: !document.getElementById('nextbar') || document.getElementById('nextbar').hidden }));
  ok(s1.on === 1 && s1.n >= 4, 'a chapter shows one part at a time', JSON.stringify(s1));
  ok(/^Part 1 of \d+ · about .+ left$/.test(s1.pos || ''), 'with the part and the time left at the top', s1.pos);
  ok(s1.info && s1.title, 'the chapter info is folded into one line, and the title opens the first part');
  ok(s1.bar, 'and nothing else competes with Continue');
  await d.page.locator('.lpart.on .lnext').click();
  await d.page.waitForTimeout(300);
  ok(/^Part 2 of/.test(await text(d.page, '.lessonbar .lpos')), 'Continue opens the next part');
  await revisit(d.page);
  ok(/^Part 2 of/.test(await text(d.page, '.lessonbar .lpos')), 'and your place is kept');
  await d.page.locator('.lpart.on .lback').click();
  await d.page.waitForTimeout(300);
  ok(/^Part 1 of/.test(await text(d.page, '.lessonbar .lpos')), 'Back goes back');
  await d.page.goto(B + '/app/#/ch/a2#capstone'); await d.page.reload();
  await d.page.waitForFunction(() => window.CONTENT && document.querySelector('.lessonbar'));
  await d.page.waitForTimeout(500);
  ok(await d.page.evaluate(() => { const c = document.getElementById('capstone'); return !!c && !!c.closest('.lpart.on'); }), 'a link into a later part opens that part');
  await d.page.locator('.lessonbar .lsall').click();
  await d.page.waitForTimeout(400);
  ok(await d.page.evaluate(() => !document.querySelector('.lpart') && !!document.querySelector('#story') && !!document.querySelector('button.lsone')), 'Whole chapter shows it all on one page');
  await d.page.locator('button.lsone').click();
  await d.page.waitForTimeout(400);
  ok(await d.page.locator('.lpart.on').count() === 1, 'and one click goes back to one part at a time');
  const n = await d.page.evaluate(() => document.querySelectorAll('.lpart').length);
  await d.page.evaluate(n => window.scrollTo(0, 0), n);
  for (let i = 0; i < n; i++) { if (await d.page.locator('.lpart.on .lnext').count()) { await d.page.locator('.lpart.on .lnext').click(); await d.page.waitForTimeout(120); } }
  await d.page.locator('.lpart.on .lfinish').click();
  await d.page.waitForTimeout(600);
  const dn = await d.page.evaluate(() => ({ done: !!window.STORE.S.done.a2, shown: !document.querySelector('.lessondone').hidden,
    t: document.querySelector('.lessondone').textContent, next: !!document.querySelector('.lessondone a.ldnext') }));
  ok(dn.done && dn.shown && /Chapter A2 done/.test(dn.t), 'Finish marks the chapter complete and says so', JSON.stringify({ done: dn.done, shown: dn.shown }));
  ok(/You can now/.test(dn.t) && /steps done on your route/.test(dn.t) && /in a row/.test(dn.t) && dn.next, 'with what you can now do, your progress, your streak and the next step');
  await d.page.evaluate(() => { window.STORE.S.lang = 'hi'; window.STORE.flush(); });
  await boot(d.page, '#/ch/a3', { lesson: true });
  ok(/mein se hissa 1/.test(await text(d.page, '.lessonbar .lpos')), 'in Hinglish too', await text(d.page, '.lessonbar .lpos'));
  await d.ctx.close();
  const m = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 } });
  await m.route('**/*', r => r.request().url().startsWith(B) ? r.continue() : r.abort());
  const mp = await m.newPage();
  for (const id of ['a2', 'ch5', 'c2']) {
    await mp.goto(B + '/app/#/ch/' + id); await mp.waitForFunction(() => window.CONTENT && document.querySelector('.lessonbar')); await mp.waitForTimeout(400);
    const w = await mp.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight]);
    ok(w[0] <= 391 && w[1] < 6000, id + ' fits a phone, and a part is a few screens, not twenty', JSON.stringify(w));
  }
  await mp.goto(B + '/app/#/'); await mp.waitForFunction(() => document.querySelector('.rj-home')); await mp.waitForTimeout(300);
  ok(/streak/i.test(await mp.locator('.rj-home').textContent()), 'the home counts the days in a row, or invites the first one');
  await m.close();
}

/* The audit's hiring proof (Dec 2026): a sanitised case study and interview practice. */
console.log('\n— the hiring proof: case study template and interview practice —');
{
  const d = await newDevice(false);
  await boot(d.page, '#/interview');
  const iv = await d.page.evaluate(() => ({ q: document.querySelectorAll('details.ivq').length, open: document.querySelectorAll('details.ivq[open]').length,
    groups: [...document.querySelectorAll('#main h2.sec')].map(h => h.textContent), rail: !!document.querySelector('#rail a[href="#/interview"]'),
    cs: !!document.querySelector('a[href="#/templates/casestudy"]') }));
  ok(iv.q === 12 && iv.open === 1, 'twelve questions, one open at a time', JSON.stringify(iv));
  ok(iv.groups.length === 4 && iv.rail && iv.cs, 'in four groups, in the sidebar, pointing to the case study template');
  await d.page.fill('details.ivq[open] textarea.ivans', 'Our state GST notice queue took 21 days; rules caught GSTIN formats, a model sorted the free text; the golden set went from 71% to 92%.');
  await d.page.check('details.ivq[open] .ivcov input >> nth=0');
  await d.page.check('details.ivq[open] .ivcov input >> nth=2');
  ok(await text(d.page, 'details.ivq[open] .ivcnt') === '2 / 4', 'ticking what the answer covers counts it');
  ok(/1 of 12 questions drafted/.test(await mainText(d.page)) && /2 of 48 points covered/.test(await mainText(d.page)), 'and the totals move');
  await d.page.locator('details.ivq[open] button.ivtimer').click();
  await d.page.waitForTimeout(1200);
  ok(/^1:5\d$/.test(await text(d.page, 'details.ivq[open] .ivtime')), 'a two-minute timer counts down', await text(d.page, 'details.ivq[open] .ivtime'));
  await d.page.locator('details.ivq[open] button.ivtimer').click();
  await revisit(d.page);
  ok(await d.page.evaluate(() => (window.STORE.S.iv.cs1 || {}).a.includes('golden set')), 'the draft is kept');
  const [dl] = await Promise.all([d.page.waitForEvent('download'), d.page.locator('button.packbtn').click()]);
  const { execFileSync } = await import('node:child_process');
  const md = execFileSync('unzip', ['-p', await dl.path(), 'interview-practice.md']).toString();
  ok(/golden set went from 71% to 92%/.test(md) && /- \[x\] The problem, with a number/.test(md), 'the Portfolio Pack carries the drafts and the ticks');
  await boot(d.page, '#/templates/casestudy');
  ok(/GovTech case study \(sanitised\)/.test(await mainText(d.page)) && /Sanitise check/.test(await mainText(d.page)), 'the case study template asks for numbers and a sanitise check');
  await boot(d.page, '#/ch/b7');
  ok(await d.page.locator('#main a[href="#/interview"]').count() >= 1, 'chapter B7 points to both');
  await d.page.evaluate(() => { window.STORE.S.lang = 'hi'; window.STORE.flush(); });
  await boot(d.page, '#/interview');
  ok(/Interview practice/.test(await mainText(d.page)) && /Achha jawaab yeh batata hai/.test(await mainText(d.page)), 'in Hinglish too');
  await d.ctx.close();
}

/* The other long pages, one thing at a time (Dec 2026). */
console.log('\n— the route, project, skills and practice pages lead with what you need now —');
{
  const d = await newDevice(false);
  await boot(d.page, '#/start', { focus: true });
  const r = await d.page.evaluate(() => ({ months: [...document.querySelectorAll('section.hubmonth')].filter(m => m.checkVisibility()).length,
    fold: (document.querySelector('details.routerest:not([open]) > summary') || {}).textContent || '', h: document.documentElement.scrollHeight }));
  ok(r.months === 1 && /See all 28 weeks/.test(r.fold), 'the route shows this month, with the rest folded into one line', JSON.stringify(r));
  await d.page.locator('details.routerest > summary').click();
  /* the fold remembers itself on its toggle event, which comes just after the click */
  await d.page.waitForFunction(() => window.STORE && window.STORE.S.routeAll === true).catch(() => {});
  await revisit(d.page);
  ok(await d.page.evaluate(() => !document.querySelector('details.routerest') && document.querySelectorAll('section.hubmonth').length === 6 && !!document.querySelector('button.routeone')), 'opening it once keeps the whole route open, with a way back');
  await boot(d.page, '#/project', { focus: true });
  const pj = await d.page.evaluate(() => ({ stages: document.querySelectorAll('details.stagefold').length, open: document.querySelectorAll('details.stagefold[open]').length,
    now: !!document.querySelector('details.stagefold.now[open]'), about: document.querySelectorAll('details.aboutfold:not([open])').length }));
  ok(pj.stages === 13 && pj.open === 1 && pj.now && pj.about >= 6, 'the project page opens your stage, and folds the other twelve and the background', JSON.stringify(pj));
  await d.page.goto(B + '/app/#/project#samples'); await d.page.reload();
  await d.page.waitForFunction(() => window.CONTENT && document.querySelector('#main')); await d.page.waitForTimeout(500);
  ok(await d.page.evaluate(() => { const e = document.getElementById('samples'); return !!e && e.checkVisibility(); }), 'a link into a fold opens it');
  await boot(d.page, '#/skills', { focus: true });
  const sk = await d.page.evaluate(() => ({ n: document.querySelectorAll('details.domfold').length, open: document.querySelectorAll('details.domfold[open]').length, eb: document.querySelector('.phead .eyebrow').textContent, real: window.SKILLS.length }));
  ok(sk.n === 8 && sk.open === 1, 'the skills page folds each group to one line, the first open', JSON.stringify(sk));
  ok(sk.eb.trim() === sk.real + ' tracked skills' && sk.real >= 47, 'and counts the skills it really has', sk.eb);
  await boot(d.page, '#/practice');
  ok(await d.page.evaluate(() => document.querySelectorAll('.card.startpick').length === 1 && /Skills baseline/.test(document.querySelector('.card.startpick').textContent)), 'practice marks one session to start with: the skills baseline');
  await d.ctx.close();
}

/* The visual-learning brief, PR 1 (Dec 2026): the course atlas, the Transformer
   Explainer one tap away on either route, "Play first" openers and PM view. */
console.log('\n— the course atlas, the explainer card, play-first openers and PM view —');
{
  const d = await newDevice(false);
  /* every chapter has a place: an era (or the wrapper) and a hop */
  await boot(d.page, '#/library');
  /* the big picture is one fold on the course map, not a wall above the chapters */
  ok(await d.page.evaluate(() => { const f = document.querySelector('details.atfold'); return !!f && !f.open && !!f.querySelector('#atlas'); }),
     'the atlas is folded on the course map until asked for');
  await d.page.evaluate(() => { document.querySelector('details.atfold').open = true; });
  const placed = await d.page.evaluate(() => window.CHAPTERS.filter(c => !window.ATLAS.chapters[c.id]).map(c => c.id));
  ok(!placed.length, 'every one of the 75 chapters has a place on the atlas', placed.join());
  const at = await d.page.evaluate(() => ({ tabs: document.querySelectorAll('#atlas .attabbtn').length, eras: document.querySelectorAll('#atlas .era').length,
    broke: [...document.querySelectorAll('#atlas .erabroke')].every(e => e.textContent.length > 20) }));
  ok(at.tabs === 2 && at.eras === 4 && at.broke, 'the course map shows four eras, each saying what broke', JSON.stringify(at));
  await d.page.click('#atlas .era[data-era="e4"]');
  ok(await d.page.evaluate(() => [...document.querySelectorAll('#atlas .atdetail a.atch')].some(a => a.getAttribute('href') === '#/ch/ch13a')),
     'clicking an era lights up its chapters, with a jump link to each (era 4 lists chapter 26, Agents)');
  await d.page.click('#atlas .attabbtn[data-tab="hops"]');
  const hp = await d.page.evaluate(() => ({ hops: document.querySelectorAll('#atlas .hop').length }));
  await d.page.click('#atlas .hop[data-hop="rag"]');
  const rg = await d.page.evaluate(() => ({ ch12: !!document.querySelector('#atlas .atdetail a.atch[href="#/ch/ch12"]'),
    passes: document.querySelectorAll('#atlas .atdetail .atprow:not(.empty)').length, lab: !!document.querySelector('#atlas .atdetail a[href="#/labs#lab-fusion"]') }));
  ok(hp.hops === 7 && rg.ch12 && rg.passes >= 3 && rg.lab, 'the request map has seven hops; retrieval lists its chapters across the passes and links its lab', JSON.stringify({ ...hp, ...rg }));
  /* the chapter header says where you are in the machine */
  await boot(d.page, '#/ch/ch12');
  const pl = await d.page.evaluate(() => ({ hop: (document.querySelector('.atlasline .atpill') || {}).textContent, pass: (document.querySelector('.atlasline .atbadge') || {}).textContent,
    why: (document.querySelector('.atlasline .atwhy') || {}).textContent, href: (document.querySelector('.atlasline .atpill') || {}).getAttribute?.('href'),
    folded: !!document.querySelector('details.chinfo .atlasline') }));
  ok(/Retrieval/.test(pl.hop) && pl.pass === 'Pass 2 of 4' && /^Built because/.test(pl.why) && pl.href === '#/library#hop-rag',
     'chapter 12 names its hop, its pass and why its idea exists', JSON.stringify(pl));
  ok(pl.folded, 'in the chapter\u2019s "More about this chapter" fold, not the title block');
  await d.page.click('.atlasline .atpill');
  await d.page.waitForSelector('#atlas .hop.on');
  ok(await d.page.evaluate(() => document.querySelector('#atlas .hop.on').dataset.hop === 'rag'), 'and the pill opens the request map on that hop');
  /* play first: a picture in the first screen of every chapter, before the long prose */
  await d.page.evaluate(() => { delete window.STORE.S.lessonAll; window.STORE.flush(); });
  for (const id of ['ch10c', 'ch12', 'ch13a', 'c1', 'ch185']) {
    await d.page.goto(B + '/app/#/ch/' + id); await d.page.waitForFunction(() => document.querySelector('#main .chead'));
    await d.page.waitForTimeout(300);
    /* Dec 2026: the title and goals say why, then the picture to play with, then the story */
    const op = await d.page.evaluate(() => { const o = document.querySelector('.opener'); if (!o) return null; const part = o.closest('.lpart');
      return { first: !!part && part === document.querySelector('.lpart') && part.classList.contains('on'), fig: !!o.querySelector('.chfig, .lab, [data-fig]'),
        top: Math.round(o.getBoundingClientRect().top + scrollY), label: (o.querySelector('.lbl, .oplbl') || o).textContent.slice(0, 40) }; });
    ok(op && op.first && op.fig && op.top < 1000, 'chapter ' + id + ' puts its picture or tool in the first part, right after its goals (Try it)', JSON.stringify(op));
  }
  /* the explainer: one place for it, the interactive tools page (Dec 2026: the route page is just the route) */
  await d.page.evaluate(() => { window.STORE.S.route = 'experienced'; delete window.STORE.S.view; window.STORE.flush(); });
  await boot(d.page, '#/start', { focus: true });
  ok(await d.page.evaluate(() => !document.getElementById('explainer-card') && !document.querySelector('#main .arcade')),
     'the route page carries the route and nothing else: no explainer card, no arcade');
  await boot(d.page, '#/labs');
  ok(await d.page.evaluate(() => { const x = document.getElementById('explainer'); return !!x && /transformer-explainer/.test(x.querySelector('iframe').src) && x.getBoundingClientRect().top < 400; }),
     'and the labs page opens with it');
  /* PM view: the default on the Experienced route; code folds into input, what happens, output */
  await boot(d.page, '#/ch/ch12');
  const pm = await d.page.evaluate(() => ({ mode: window.VIEWMODE(), traces: document.querySelectorAll('.trace').length,
    openCode: [...document.querySelectorAll('.pycode')].filter(e => e.checkVisibility()).length, btn: document.querySelector('#viewbtn .vgo.on').textContent }));
  ok(pm.mode === 'pm' && pm.traces >= 5 && pm.openCode === 0 && pm.btn === 'PM view', 'in PM view chapter 12 shows five trace cards and no open Python', JSON.stringify(pm));
  await d.page.locator('.trace details.pmfold > summary').first().click();
  ok(await d.page.evaluate(() => [...document.querySelectorAll('.pycode')].filter(e => e.checkVisibility()).length === 1), 'one click opens the real code under a card');
  await d.page.click('#viewbtn');
  await d.page.waitForFunction(() => !document.querySelector('.trace'));
  const cv = await d.page.evaluate(() => ({ mode: window.VIEWMODE(), open: [...document.querySelectorAll('.pycode')].filter(e => e.checkVisibility()).length, kept: window.STORE.S.view }));
  ok(cv.mode === 'code' && cv.open >= 5 && cv.kept === 'code', 'Code view brings every runnable cell back at once, and the choice is kept', JSON.stringify(cv));
  await d.page.evaluate(() => { window.STORE.S.route = 'full'; delete window.STORE.S.view; window.STORE.flush(); });
  await revisit(d.page);
  ok(await d.page.evaluate(() => window.VIEWMODE() === 'code'), 'the full route starts in Code view');
  await d.ctx.close();
}

/* The visual-learning brief, PR 2: simulators and decision tools, offline, and
   Part V's units as four steps. */
console.log('\n— simulators and decision tools, and no chapter without a visual —');
{
  const d = await newDevice(false);
  const NEW = ['ttftrace', 'routesim', 'packetflow', 'ctxbudget', 'aclpipe', 'mcpa2a', 'oteltree', 'raci', 'spikegates', 'archtree', 'incidentclock', 'tco', 'escalator', 'confui'];
  const errs = []; d.page.on('pageerror', e => errs.push(e.message));
  await boot(d.page, '#/labs');
  const labs = await d.page.evaluate(k => k.filter(x => { const b = document.getElementById('lab-' + x); return !b || !b.querySelector('.labbody').children.length; }), NEW);
  ok(!labs.length && !errs.length, 'the labs page shows all fourteen new tools, each working, with no key and no network', JSON.stringify({ labs, errs }));
  /* the costly ones in Part V open with their tool, above the fold */
  await d.page.evaluate(() => { delete window.STORE.S.lessonAll; window.STORE.flush(); });
  for (const [id, k] of [['ch10c', 'ctxbudget'], ['ch11r', 'aclpipe'], ['ch14p', 'mcpa2a'], ['ch17o', 'oteltree'], ['ch115', 'ttftrace'], ['c6', 'incidentclock'], ['ch185', 'tco']]) {
    await d.page.goto(B + '/app/#/ch/' + id); await d.page.waitForFunction(() => document.querySelector('#main .chead')); await d.page.waitForTimeout(300);
    const top = await d.page.evaluate(k => { const b = document.querySelector('.opener .lab[data-lab="' + k + '"]'); return b && b.checkVisibility() ? Math.round(b.getBoundingClientRect().top + scrollY) : null; }, k);
    ok(top !== null && top < 1000, id + ' opens with its tool (' + k + ') in the first screen', String(top));
  }
  /* no chapter in Parts IV, V or Track C without a picture or a tool */
  await d.page.evaluate(() => { window.STORE.S.lessonAll = true; window.STORE.flush(); });
  const bare = [];
  for (const id of await d.page.evaluate(() => window.CHAPTERS.filter(c => [4, 5, 8].includes(c.part)).map(c => c.id))) {
    await d.page.goto(B + '/app/#/ch/' + id); await d.page.waitForFunction(() => document.querySelector('#main .chead'));
    if (!await d.page.evaluate(() => document.querySelectorAll('#main [data-fig], #main .lab').length)) bare.push(id);
  }
  ok(!bare.length, 'every chapter in Parts IV, V and Track C has at least one visual', bare.join());
  /* the routing simulator moves the bill */
  await boot(d.page, '#/ch/ch15');
  const before = await text(d.page, '.lab[data-lab="routesim"] .stat .v');
  await d.page.locator('.lab[data-lab="routesim"] input[type=range]').first().fill('90');
  const after = await text(d.page, '.lab[data-lab="routesim"] .stat .v');
  ok(before !== after && /\$/.test(after), 'more traffic to the small model lowers the monthly bill at once', before + ' -> ' + after);
  /* the packet travels all seven hops */
  await boot(d.page, '#/ch/ch13a');
  for (let i = 0; i < 7; i++) await d.page.click('.lab[data-lab="packetflow"] .l2btns button:nth-child(2)');
  const pf = await d.page.evaluate(() => ({ head: document.querySelector('.lab[data-lab="packetflow"] .l2payh').textContent, meters: document.querySelector('.lab[data-lab="packetflow"] .l2meters').textContent }));
  ok(/OTel trace/.test(pf.head) && /2,610/.test(pf.meters) && /902 ms/.test(pf.meters), 'the packet reaches the trace with its tokens, time and cost added up', JSON.stringify(pf));
  /* the streaming race finishes and explains */
  await boot(d.page, '#/ch/ch115');
  await d.page.click('.lab[data-lab="ttftrace"] .l2btns button.primary');
  await d.page.waitForFunction(() => document.querySelector('.lab[data-lab="ttftrace"] .l2verdict').textContent.length > 20, null, { timeout: 15000 });
  ok(/first token|words after/.test(await text(d.page, '.lab[data-lab="ttftrace"] .l2verdict')), 'the streaming race runs to the end and says what it showed');
  /* Part V's units: four steps, one at a time */
  await boot(d.page, '#/ch/ch10c');
  const u = await d.page.evaluate(() => { const s = document.querySelector('section.unit'); return { tabs: s.querySelectorAll('.utab').length, shown: [...s.querySelectorAll('.upanel')].filter(p => !p.hidden).length, idea: s.querySelector('.upanel:not([hidden])').textContent.includes('contract') }; });
  ok(u.tabs === 4 && u.shown === 1 && u.idea, 'a Part V unit shows four steps, one at a time, starting with the idea', JSON.stringify(u));
  await d.page.locator('section.unit').first().locator('.utab').nth(3).click();
  ok(await d.page.evaluate(() => /Which requirement/.test(document.querySelector('section.unit .upanel:not([hidden])').textContent)), 'and the last step is the check');
  await d.ctx.close();
}

/* The visual-learning brief, PR 3: boss levels, glossary families, the map
   before and after the guardrail, flash cards, the arcade and part recaps. */
console.log('\n— boss levels, glossary families, the guardrail map, flash cards, the arcade and part recaps —');
{
  const d = await newDevice(false);
  /* a boss level plays through, moves its meters, and awards a badge */
  await boot(d.page, '#/practice');
  ok(await d.page.locator('a.bossentry[href="#/scenarios"]').count() === 1, 'practice offers the boss levels');
  await boot(d.page, '#/scenarios');
  ok(await d.page.locator('a.bosscard').count() === 8, 'there are eight boss levels, one for each part of the course');
  await boot(d.page, '#/scenarios/incident');
  const m0 = await d.page.evaluate(() => [...document.querySelectorAll('.boss .bmv')].map(e => e.textContent).join('|'));
  let steps = 0;
  while (await d.page.locator('.boss button.bossopt:not(:disabled)').count()) {
    await d.page.locator('.boss button.bossopt:not(:disabled)').first().click();
    steps++;
    await d.page.locator('.boss > button.primary').click();
  }
  const pm = await d.page.evaluate(() => ({ meters: [...document.querySelectorAll('.boss .bmv')].map(e => e.textContent).join('|'), log: document.querySelectorAll('.bosslog li').length,
    badge: (document.querySelector('.bossbadge') || {}).textContent || '', saved: (window.STORE.S.boss || {}).incident }));
  ok(steps >= 5 && steps <= 7 && pm.meters !== m0 && pm.log === steps && /Firefighter/.test(pm.badge) && pm.saved && pm.saved.best === steps,
     'the 2 a.m. incident plays five to seven decisions, moves all four meters, ends in a post-mortem and a badge', JSON.stringify({ steps, ...pm, m0 }));
  /* the arcade lives with the tools it lists (Dec 2026: the route page is just the route) */
  await boot(d.page, '#/labs');
  ok(await d.page.evaluate(() => !!document.querySelector('.arcade a.bdg.won[href="#/scenarios/incident"]')), 'the badge shows on the interactive tools page');
  /* the arcade: every lab one tap away, ticked once played */
  const ar = await d.page.evaluate(() => ({ tiles: document.querySelectorAll('.arcade a.artile').length, labs: Object.keys(window.LABS).length }));
  ok(ar.tiles === ar.labs && ar.labs >= 30, 'the tools page shows every lab as a tile', JSON.stringify(ar));
  await d.page.locator('#lab-escalator input[type=range]').first().fill('0');
  await boot(d.page, '#/glossary');
  await boot(d.page, '#/labs');
  ok(await d.page.evaluate(() => !!document.querySelector('.arcade a.artile.won[href="#/labs#lab-escalator"]')), 'and a lab you touched is ticked as played');
  /* glossary families */
  await boot(d.page, '#/glossary#clusters');
  const cl = await d.page.evaluate(() => ({ n: document.querySelectorAll('details.cluster').length, lat: !!document.querySelector('#cluster-latency') }));
  ok(cl.n === 11 && cl.lat, 'the glossary groups terms into eleven families', JSON.stringify(cl));
  await d.page.locator('#cluster-latency > summary').click();
  ok(await d.page.evaluate(() => document.querySelectorAll('#cluster-latency .clcard').length === 3 && !!document.querySelector('#cluster-latency a[href="#/labs#lab-ttftrace"]')),
     'opening the latency trio shows TTFT, TPOT and throughput side by side, with the streaming race');
  /* the failure map: before and after the guardrail */
  await boot(d.page, '#/map');
  const before = await d.page.evaluate(() => ({ broke: document.querySelectorAll('.gmap li.gmn.broke').length, say: document.querySelector('.gmap .gmsay').className }));
  await d.page.locator('.gmap .gmhead .l2seg button').nth(1).click();
  const after = await d.page.evaluate(() => ({ fixed: document.querySelectorAll('.gmap li.gmn.fixed').length, say: document.querySelector('.gmap .gmsay').textContent }));
  ok(before.broke === 1 && /bad/.test(before.say) && after.fixed === 1 && after.say.length > 40, 'a failure lights its stage red, and After shows the guardrail that stops it', JSON.stringify({ before, after }));
  /* flash cards in interview practice */
  await boot(d.page, '#/interview');
  await d.page.locator('.ivmode button').nth(1).click();
  await d.page.locator('button.flcard').click();
  ok(await d.page.evaluate(() => document.querySelector('.interview').classList.contains('flashmode') && document.querySelector('button.flcard').classList.contains('flipped') && document.querySelectorAll('button.flcard .back li').length === 4),
     'interview practice has flash cards that flip to the four points a strong answer covers');
  /* the end of a part: its page on one sheet, and its boss level */
  await boot(d.page, '#/ch/ch21cap');
  await d.page.waitForTimeout(300);
  ok(await d.page.evaluate(() => !!document.querySelector('.partend a.bossmile[href="#/scenarios/incident"]') && document.querySelectorAll('.partend .cheatmodels li').length === 5 && !!document.querySelector('.partend .cheat [data-fig]')),
     'the last chapter of Part V ends with its five mental models, its core picture and its boss level');
  await d.ctx.close();
}

/* Every part ends with a boss level; the route says its hours are the course itself. */
console.log('\n— a boss level for every part, and honest hours —');
{
  const d = await newDevice(false);
  await boot(d.page, '#/library');
  const parts = await d.page.evaluate(() => { const by = {}; window.CHAPTERS.forEach(c => { by[c.part] = c.id; }); return by; });
  const want = { 6: 'discovery', 1: 'arch', 2: 'ragfix', 3: 'evalcost', 4: 'buildbuy', 5: 'incident', 7: 'launch', 8: 'golive' };
  const missing = [];
  for (const [part, id] of Object.entries(want)) {
    await d.page.goto(B + '/app/#/ch/' + parts[part]); await d.page.waitForFunction(() => document.querySelector('#main .chead'));
    if (!await d.page.evaluate(id => !!document.querySelector('a.bossmile[href="#/scenarios/' + id + '"]') && document.querySelectorAll('.cheat .cheatmodels li').length === 5, id)) missing.push(part + ':' + id);
  }
  ok(!missing.length, 'the last chapter of every part offers its boss level and its one-page recap', missing.join());
  await boot(d.page, '#/scenarios/buildbuy');
  let n = 0;
  while (await d.page.locator('.boss button.bossopt:not(:disabled)').count()) { await d.page.locator('.boss button.bossopt:not(:disabled)').nth(1).click(); n++; await d.page.locator('.boss > button.primary').click(); }
  ok(n === 5 && /Decider/.test(await text(d.page, '.bossbadge')) && /Best:/.test(await text(d.page, '.bosslog')), 'a weaker path still earns the badge, and the post-mortem shows the best calls', String(n));
  await boot(d.page, '#/start', { focus: true });
  ok(/about 3\.5 hours a week \(the busiest week is about 5\.5\)/.test(await text(d.page, '.routewhich')) && /That is the course itself/.test(await text(d.page, '.routewhich')), 'the route gives the honest hours, and says practice is on top', await text(d.page, '.routewhich'));
  await d.ctx.close();
}

/* Every section opens with a picture, in the app, the book and the worksheet (Dec 2026). */
console.log('\n— every section opens with a picture —');
{
  const d = await newDevice(false);
  const bare = [];
  await boot(d.page, '#/library');
  await d.page.evaluate(() => { window.STORE.S.lessonAll = true; window.STORE.flush(); });
  for (const id of await d.page.evaluate(() => window.CHAPTERS.map(c => c.id))) {
    await d.page.goto(B + '/app/#/ch/' + id); await d.page.waitForFunction(() => document.querySelector('#main .chead'));
    const r = await d.page.evaluate(() => ({ s: document.querySelectorAll('#story h3.sh').length, c: [...document.querySelectorAll('#story h3.sh')].filter(h => h.nextElementSibling && h.nextElementSibling.classList.contains('sc-card') && h.nextElementSibling.querySelector('svg path')).length }));
    if (r.c < r.s) bare.push(id + ' ' + r.c + '/' + r.s);
  }
  ok(!bare.length, 'every section of all 75 app chapters opens with a drawing and its picture-word or key line', bare.join(', '));
  await boot(d.page, '#/ch/ch5');
  const pic = await d.page.evaluate(() => [...document.querySelectorAll('.sc-card.pic .sc-line')].map(e => e.textContent).find(t => /^embeddings?: /i.test(t)) || '');
  ok(pic.length > 20, 'a section that teaches a word opens with that word in plain words', pic);
  for (const f of ['03-asking-about-yesterday.html', 'hi/03-asking-about-yesterday.html']) {
    await d.page.goto(B + '/book/' + f); await d.page.waitForSelector('.sc-card');
    const r = await d.page.evaluate(() => ({ s: document.querySelectorAll('.prose > h2[id]').length, c: document.querySelectorAll('.prose > .sc-card').length, lists: document.querySelectorAll('ol.sc-steps, ul.sc-cards').length }));
    ok(r.s >= 5 && r.c === r.s && r.lists >= 2, 'the book chapter ' + f + ' opens every section with a picture, and its lists are steps and cards', JSON.stringify(r));
  }
  await d.page.goto(B + '/worksheet/#t4'); await d.page.waitForSelector('#t4 .tic svg');
  const w = await d.page.evaluate(() => ({ figFirst: !!document.querySelector('#t4 .tbody > .wsfigs + h3'), hidden: [...document.querySelectorAll('#t4 .path .it .sw')].filter(e => e.checkVisibility()).length, fin: document.querySelector('#t4 details.finish').open }));
  /* Tap the row's time, not its middle: with wider fonts the middle is the link, which opens the reader instead. */
  await d.page.locator('#t4 .path .it').nth(1).locator('.sm').click();
  /* A chapter row has more than one detail line, so check that the tapped row shows all of its own and no other row shows any. */
  const w2 = await d.page.evaluate(() => { const its = [...document.querySelectorAll('#t4 .path .it')], seen = it => [...it.querySelectorAll('.sw')].filter(e => e.checkVisibility()).length;
    return { all: seen(its[1]) > 0 && seen(its[1]) === its[1].querySelectorAll('.sw').length, others: its.filter((it, i) => i !== 1 && seen(it)).length }; });
  ok(w.figFirst && w.hidden === 0 && !w.fin && w2.all && w2.others === 0, 'a worksheet topic shows its drawing and picture first, one line per step, details on a tap, the finish block folded', JSON.stringify({ ...w, w2 }));
  await d.ctx.close();
}

console.log('\n— what to study now: this week as a trail —');
{
  const d = await newDevice(false);
  await d.page.setViewportSize({ width: 390, height: 844 });
  await boot(d.page, '#/');
  await d.page.waitForSelector('.hm-dot');
  /* Dec 2026 ("make it welcoming"): on the Today page the week is one slim strip, and the
     hello, the week and the button to start all fit on the first screen of a phone */
  const ph = await d.page.evaluate(() => { const strip = document.querySelector('.hm-strip'), stops = [...document.querySelectorAll('.hm-dot')];
    return { strip: !!strip, oneRow: new Set(stops.map(b => Math.round(b.getBoundingClientRect().top))).size === 1, wide: document.documentElement.scrollWidth <= 392,
      stops: stops.length, steps: window.ROUTE.WEEKS[0].steps.length, cta: Math.round(document.querySelector('.rj-home a.fopen').getBoundingClientRect().bottom), vh: innerHeight }; });
  ok(ph.strip && ph.oneRow && ph.wide && ph.stops === ph.steps, 'on a phone the week is one row of stops, one per step, with no sideways scroll', JSON.stringify(ph));
  ok(ph.cta <= ph.vh, 'and the button to start is on the first screen', JSON.stringify(ph));
  await d.page.locator('.hm-dot').nth(3).click();
  /* the warm-up is folded, one tap away */
  ok(await d.page.evaluate(() => !!document.querySelector('.rj-home details.hm-warm:not([open])')), 'the warm-up question waits behind one tap');
  await d.page.locator('.rj-home details.hm-warm > summary').click();
  await d.page.waitForSelector('.rj-home .tr-quiz .tr-opt');
  await d.page.locator('.rj-home .tr-opt').nth(1).click();
  /* the order changes by the day: if that was the right one, start again and pick another */
  if (await d.page.locator('.rj-home .tr-opt.wrong').count() === 0) {
    await d.page.evaluate(() => localStorage.removeItem('aifz-trail-v1'));
    await revisit(d.page); await d.page.locator('.hm-dot').nth(3).click();
    await d.page.locator('.rj-home details.hm-warm > summary').click(); await d.page.locator('.rj-home .tr-opt').nth(0).click();
  }
  ok(await d.page.evaluate(() => /Not quite|Right/.test(document.querySelector('.rj-home .tr-fb').textContent) && !!document.querySelector('.rj-home .tr-again')), 'the app\u2019s stops answer back too, with a way to try again');
  await revisit(d.page);
  await d.page.locator('.hm-dot').nth(3).click();
  ok(await d.page.evaluate(() => !!document.querySelector('.rj-home .tr-opt.wrong')), 'and a warm-up answer is remembered on this device');
  await d.page.setViewportSize({ width: 1280, height: 900 });
  await boot(d.page, '#/ch/a1');
  ok(await d.page.evaluate(() => document.querySelectorAll('.learn ul.sc-cards li .sc-li svg').length >= 3), 'a chapter\u2019s \u201cIn this chapter\u201d list is drawn as picture cards');
  await d.page.goto(B + '/worksheet/hi/'); await d.page.waitForSelector('#ws-week .tr-stop.now');
  const hi = await d.page.evaluate(() => ({ kick: document.querySelector('#ws-week .tr-kick').textContent, done: document.querySelector('#ws-week .tr-done').textContent, see: document.getElementById('ws-full-on').textContent }));
  ok(/Is hafte/.test(hi.kick) && /agla stop/.test(hi.done) && /poora course/.test(hi.see), 'the Hinglish worksheet speaks Hinglish on the trail too', JSON.stringify(hi));
  await d.page.goto(B + '/worksheet/#t2'); await d.page.waitForSelector('#t2.cur');
  ok(await d.page.evaluate(() => document.body.classList.contains('ws-full') && !!document.getElementById('t2').offsetParent), 'a link to a topic opens the whole course at that topic');
  await d.page.click('#ws-full-off');
  ok(await d.page.evaluate(() => !document.body.classList.contains('ws-full') && !!document.querySelector('#ws-week .tr-stop').offsetParent), 'and one button goes back to this week');
  await d.ctx.close();
}

console.log('\n— the outside audit, Dec 2026: current MCP, three labs, questions for your team, paths and placement —');
{
  const d = await newDevice(false);
  await boot(d.page, '#/');
  await d.page.evaluate(() => { window.STORE.S.lessonAll = true; window.STORE.flush(); });
  /* MCP chapter speaks the July 2026 version */
  await boot(d.page, '#/ch/ch14p');
  const mcp = await d.page.evaluate(() => ({ code: [...document.querySelectorAll('#story pre, #story textarea, #story .cm-content')].map(e => e.textContent || e.value).join(' '),
    heads: [...document.querySelectorAll('#story h3.sh')].map(h => h.textContent).join(' | ') }));
  ok(/server\/discover/.test(mcp.code) && /2026-07-28/.test(mcp.code) && !/"initialize"/.test(mcp.code), 'the MCP chapter shows the stateless July 2026 version, not the old handshake');
  ok(/July 2026/.test(mcp.heads) && /Four attacks/.test(mcp.heads) && /Agent Skills/.test(mcp.heads), 'and teaches what changed, four attacks to ask about, and Agent Skills', mcp.heads);
  /* what you keep, and three questions to ask your team */
  const keep = await d.page.evaluate(() => (document.querySelector('.keepline') || {}).textContent || '');
  ok(/You keep/.test(keep), 'a chapter says what you keep from it', keep);
  const asks = await d.page.locator('.askteam .askq').count();
  ok(asks === 3, 'and ends with three questions to ask your team', String(asks));
  ok(await d.page.evaluate(() => !!document.querySelector('details.further .askteam')), 'kept in the one "Take it further" fold at the end');
  await d.page.locator('.askteam .askq').first().click();
  ok(await d.page.evaluate(() => (window.STORE.S.asked || {}).ch14p && window.STORE.S.asked.ch14p.includes(0)), 'a question ticks when you have asked it');
  const all = await d.page.evaluate(() => window.CHAPTERS.filter(c => !(c.ask && c.ask.length === 3)).map(c => c.id));
  ok(!all.length, 'every chapter has its three questions', all.join(','));
  /* the release check */
  await boot(d.page, '#/ch/ch16e');
  await d.page.waitForSelector('.l3rows');
  ok(await d.page.evaluate(() => /Release blocked/.test(document.querySelector('.l3sum').textContent)), 'the release check blocks a release when a must-pass question drops, though the average rose');
  await d.page.evaluate(() => { const r = [...document.querySelectorAll('.l3row')].find(x => x.classList.contains('fail')); r.querySelector('input').click(); });
  ok(await d.page.evaluate(() => /Release passes/.test(document.querySelector('.l3sum').textContent)), 'and passes once that question is no longer must-pass');
  /* approve, edit or reject */
  await boot(d.page, '#/ch/ch13a');
  await d.page.waitForSelector('.l3plan');
  const steps = d.page.locator('.l3step');
  for (const i of [2, 3]) await steps.nth(i).locator('button', { hasText: 'Edit' }).click();
  await d.page.locator('.l3plan ~ .l2btns button', { hasText: 'Run the plan' }).click();
  ok(await d.page.evaluate(() => /Both mistakes caught/.test(document.querySelector('.l3plan ~ .l2verdict').textContent)), 'the review lab rewards editing the wrong refund and the wrong name');
  /* ten briefs */
  await boot(d.page, '#/ch/c4');
  await d.page.waitForSelector('.l3brief');
  await d.page.locator('.l3opts button', { hasText: 'Rules' }).click();
  ok(await d.page.evaluate(() => /^Right/.test(document.querySelector('.l3brief ~ .l2verdict').textContent)), 'the ten-brief game answers back with the reason');
  /* allow, ask or deny, and launch day (Dec 2026) */
  await boot(d.page, '#/ch/ch18s');
  await d.page.waitForSelector('#lab-permmodes .l3step');
  const pm = d.page.locator('#lab-permmodes .l3step');
  const modes = ['Ask', 'Allow', 'Deny', 'Allow', 'Deny', 'Ask', 'Ask', 'Deny', 'Ask'];
  for (let i = 0; i < modes.length; i++) await pm.nth(i).getByRole('button', { name: modes[i], exact: true }).click();
  await d.page.locator('#lab-permmodes .l2btns button', { hasText: 'Check my answers' }).click();
  ok(await d.page.evaluate(() => /^9 of 9 match/.test(document.querySelector('#lab-permmodes .l2verdict').textContent)), 'the permissions lab scores nine of nine when secrets, customers and the live system are denied');
  await boot(d.page, '#/ch/ch20d');
  await d.page.waitForSelector('#lab-launchday .l2verdict');
  const lv = () => d.page.evaluate(() => document.querySelector('#lab-launchday .l2verdict').textContent);
  ok(/= 80 in flight[\s\S]*3 servers, plus one spare[\s\S]*Goodput: 100%/.test(await lv()), 'the launch-day lab sizes the chapter’s peak: 80 in flight, 3 servers and a spare', await lv());
  await d.page.locator('#lab-launchday input[type=range]').nth(4).fill('2');
  ok(/Goodput: 20%/.test(await lv()) && await d.page.locator('#lab-launchday .qd').count() > 0, 'and twice the crowd leaves a queue and drops goodput to 20%', await lv());
  /* the Socratic-tutor ideas (Dec 2026): a skill map, a challenge to a confident right answer, a readable summary */
  await boot(d.page, '#/skills');
  await d.page.waitForSelector('.skmap');
  ok(await d.page.evaluate(() => document.querySelector('.skmap').textContent.trim().split('\n').length === window.DOMAINS.length), 'My skills opens with a text skill map, one row for each area');
  /* a question card: a clue and a second try before the answer, a colleague before the explanation */
  const card = async (pick, conf, devil) => { await d.page.evaluate(dv => { let h = document.getElementById('tst'); if (!h) { h = document.createElement('div'); h.id = 'tst'; document.body.appendChild(h); } h.innerHTML = ''; h.appendChild(window.VIEWS.questionCard(window.__it, { inline: true, devil: dv })); }, devil);
    await d.page.locator('#tst .opt[data-i="' + await d.page.evaluate(p => (window.__it.ans + p) % window.__it.opts.length, pick) + '"]').click(); await d.page.locator('#tst .conf').nth(conf).click(); await d.page.locator('#tst .primary.big').click(); };
  const n = q => d.page.locator('#tst ' + q).count();
  await d.page.evaluate(() => { window.__it = window.ENG.bySkill[window.SKILLS[0].id].find(i => i.type === 'mcq'); });
  await card(0, 3, true);
  ok(await n('.devil') === 1 && await n('.why') === 0, 'a right, confident answer is challenged before the explanation is on the page');
  await d.page.fill('#tst .devil textarea', 'Because you multiply the words, you do not divide.'); await d.page.locator('#tst .devil button.primary').click();
  ok(await n('.why') === 1 && await d.page.evaluate(() => window.STORE.S.why.some(x => x.x === 'd' && /multiply/.test(x.v))), 'then the Why opens beside your own sentence, which is kept');
  await d.page.locator('#tst button:has-text("Mine misses it")').click();
  ok(await d.page.evaluate(() => window.STORE.S.why.slice(-1)[0].ok === false && window.STORE.S.srs[window.__it.id].due <= Date.now() + 864e5), 'and a weak defence brings the question back tomorrow');
  await card(0, 0, true);
  ok(await n('.devil') === 0 && await n('.why') === 1, 'an unsure answer is not challenged');
  ok(await d.page.locator('#tst .lvnote.held:has-text("practice and not proof")').count() === 1, 'and a right answer you saw a moment ago says it does not count');
  await card(1, 1, true);
  ok(await n('.why') === 0 && await n('.opt.right') === 0 && await n('.devil.narrow textarea') === 1, 'a wrong answer gives a clue, not the answer');
  await d.page.fill('#tst .devil.narrow textarea', 'I thought it was the other one.');
  await d.page.locator('#tst .opt[data-i="' + await d.page.evaluate(() => window.__it.ans) + '"]').click(); await d.page.locator('#tst .devil.narrow button.primary').click();
  ok(await n('.verdict.bad') === 1 && /second try/.test(await d.page.locator('#tst .verdict').textContent()) && await n('.why') === 1 && await d.page.evaluate(() => window.STORE.S.att.slice(-1)[0].k === 0 && window.STORE.S.why.slice(-1)[0].x === 'w'), 'the second try shows the answer, the first one is what is kept, and so is your reason');
  for (const [type, wrong, right] of [['text', 'parrot', null], ['num', '1', null], ['multi', null, null], ['order', null, null]]) {
    await d.page.evaluate(t => { window.__it = window.ENG.ITEMS.find(i => i.type === t); const h = document.getElementById('tst'); h.innerHTML = ''; h.appendChild(window.VIEWS.questionCard(window.__it, { inline: true })); }, type);
    const answer = async good => { if (type === 'text' || type === 'num') await d.page.fill('#tst .qbody input', good ? String(await d.page.evaluate(() => window.__it.ans[0])) : wrong);
      else for (const i of await d.page.evaluate(g => { const it = window.__it, a = it.ans; return g ? a : it.type === 'order' ? [...a].reverse() : [it.opts.findIndex((_, k) => !a.includes(k))]; }, good)) await d.page.locator('#tst .opt[data-i="' + i + '"]').click(); };
    await answer(false); await d.page.locator('#tst .conf').nth(1).click(); await d.page.locator('#tst .primary.big').click();
    const hid = await n('.why') === 0; await answer(true); await d.page.locator('#tst .devil.narrow button.primary').click();
    ok(hid && /second try/.test(await d.page.locator('#tst .verdict').textContent()), 'a ' + type + ' question gets its second try too');
  }
  ok(await d.page.evaluate(() => { const g = (id, v) => window.ENG.grade(window.ENG.byItem[id], v); return g('I717', 'Pre mortem') && g('I717', 'a premortem') && g('I722', 'commits') && g('I708', 'The principle of least privlege') && !g('I717', 'retro') && !g('I722', 'comet') && !g('I722', ''); }), 'a typed answer forgives capitals, a plural and one slip, and nothing more');
  await d.page.evaluate(() => document.getElementById('tst').remove());
  ok(await d.page.evaluate(() => /^AI From Zero: study summary[\s\S]*Chapters finished: \d+ of \d+/.test(window.VIEWS.studySummary())), 'the study summary is short and readable');
  /* paths and placement */
  await boot(d.page, '#/paths');
  const paths = await d.page.evaluate(() => ({ n: document.querySelectorAll('.pathcard').length, stops: document.querySelectorAll('#path-agents .pathtrail li').length }));
  ok(paths.n === 7 && paths.stops >= 8, 'Paths by goal lists seven paths, each drawn as its chapters', JSON.stringify(paths));
  await boot(d.page, '#/placement');
  for (let i = 0; i < 10; i++) await d.page.locator('.placeopt').nth(i < 3 ? 2 : 1).click();
  const pl = await d.page.evaluate(() => ({ t: document.querySelector('.placebox').textContent, s: window.STORE.S.placement }));
  ok(pl.s && pl.s.route === 'experienced' && /Suggested path/.test(pl.t), 'the placement quiz suggests a route and a path', JSON.stringify(pl.s));
  await d.page.locator('.placebox button.primary').click();
  await d.page.waitForTimeout(300);
  ok(await d.page.evaluate(() => window.STORE.S.route === 'experienced' && !!window.STORE.S.path), 'and one button takes them');
  await boot(d.page, '#/');
  ok(await d.page.evaluate(() => /Your path/.test((document.querySelector('.hm-more') || {}).textContent || '')), 'the home names your path in one line');
  /* the book and the worksheet */
  await d.page.goto(B + '/book/37-workflows-agents-and-the-standard-plug.html');
  ok(await d.page.locator('.askbox li').count() === 3, 'a book chapter ends with the three questions of the app chapter it retells');
  await d.page.goto(B + '/book/hi/');
  ok(await d.page.locator('.bygoal li').count() >= 5, 'the Hinglish book cover offers reading by goal');
  await d.page.goto(B + '/worksheet/'); await d.page.waitForSelector('#ws-week .tr-stop');
  await d.page.evaluate(() => { const b = [...document.querySelectorAll('#ws-week .tr-stop')].find(x => x.classList.contains('k-chapter') && !x.classList.contains('sel')) || document.querySelector('#ws-week .tr-stop.k-chapter'); b.click(); });
  const ws = await d.page.evaluate(() => ({ keep: !!document.querySelector('#ws-week .tr-keep'), ask: document.querySelectorAll('#ws-week .tr-ask li').length }));
  ok(ws.keep && ws.ask === 3, 'a lesson stop on the worksheet trail shows what you keep and the three questions', JSON.stringify(ws));
  await d.ctx.close();
}

console.log('\n— phones and tablets: nothing wider than the screen, controls a thumb can hit —');
{
  const wide = [];
  for (const [w, h, mob] of [[390, 844, true], [768, 1024, false], [1180, 820, false]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: mob, hasTouch: true, serviceWorkers: 'block' });
    await ctx.route('**/*', r => r.request().url().startsWith(B) ? r.continue() : r.abort());
    const pg = await ctx.newPage();
    await pg.goto(B + '/app/'); await pg.waitForFunction(() => window.STORE);
    await pg.evaluate(() => { window.STORE.S.lessonAll = true; window.STORE.flush(); });
    for (const u of ['/app/', '/app/#/ch/ch14p', '/app/#/ch/a3', '/app/#/paths', '/app/#/offline', '/app/#/labs', '/worksheet/', '/book/37-workflows-agents-and-the-standard-plug.html', '/plan/']) {
      await pg.goto(B + u); if (u.includes('#')) await pg.reload(); await pg.waitForTimeout(700);
      const sw = await pg.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (sw > 1) wide.push(w + ' ' + u + ' +' + sw);
    }
    if (w === 390) {
      await pg.goto(B + '/app/#/ch/ch14p'); await pg.waitForTimeout(600);
      const bar = await pg.evaluate(() => ({ h: document.querySelector('.tbar').getBoundingClientRect().height,
        small: [...document.querySelectorAll('.tbar button, .tbar a.syncpill')].filter(b => b.offsetParent && b.getBoundingClientRect().height < 40).length }));
      ok(bar.h <= 64 && bar.small === 0, 'on a phone the top bar is one row of thumb-sized controls', JSON.stringify(bar));
      /* the sidebar slides over the page; it once stayed open after a tap on the page */
      const railOpen = () => pg.evaluate(() => document.getElementById('rail').classList.contains('open'));
      await pg.tap('.railtoggle'); await pg.waitForTimeout(300);
      const opened = await railOpen(), h0 = await pg.evaluate(() => location.hash);
      await pg.touchscreen.tap(360, 420); await pg.waitForTimeout(300);
      const tapped = !(await railOpen()) && (await pg.evaluate(() => location.hash)) === h0;
      await pg.tap('.railtoggle'); await pg.waitForTimeout(300); await pg.keyboard.press('Escape'); await pg.waitForTimeout(200);
      const esc = !(await railOpen());
      await pg.tap('.railtoggle'); await pg.waitForTimeout(300);
      const back = (await pg.evaluate(() => window.__aifzPageBack())) === true && !(await railOpen());
      ok(opened && tapped && esc && back, 'on a phone the sidebar closes on a tap anywhere outside it, without opening what was under the tap, and on Escape and Back',
        JSON.stringify({ opened, tapped, esc, back }));
    }
    await ctx.close();
  }
  ok(!wide.length, 'no page scrolls sideways on a phone, a tablet held upright or a tablet held sideways', wide.join(', '));
}

console.log('\n— tutoring by questions: earned levels, a narrower question, a question from earlier, and the AI tutor —');
{
  const ctx = await browser.newContext({ viewport: { width: 1100, height: 900 }, serviceWorkers: 'block' });
  /* a model that plays the tutor: it asks, then reports levels, trying to jump straight to 5 */
  let calls = [];
  await ctx.route('https://generativelanguage.googleapis.com/**', async r => {
    const body = JSON.parse(r.request().postData() || '{}'); calls.push(body);
    const last = body.messages[body.messages.length - 1].content;
    const reply = /quick answer/i.test(body.messages[0].content) ? 'A token is a small piece of text.' : (say => say(body))(globalThis.__tutor || (() => 'What is a token?\nSTATE: {"last":"right","goal":1,"kind":"teach","told":false,"note":"","levels":[5,5,5]}'));
    r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ choices: [{ message: { content: reply } }] }) });
  });
  /* the final test: nothing marked until the end, kept across a reload, a wrong one named, and a pass recorded */
  const finalTest = async pg => {
    await boot(pg, '#/practice/exam'); await pg.locator('button:has-text("Start the final test")').click(); await pg.waitForSelector('.finaltest .qcard');
    const ft = await pg.evaluate(() => { const r = window.STORE.S.ft.run, its = r.ids.map(i => window.ENG.byItem[i]); return { n: its.length, sk: new Set(its.filter(i => !i.also).map(i => i.sk)).size, mix: its.filter(i => i.also).length, judge: its.filter(i => i.type === 'judge').length, conf: document.querySelectorAll('.finaltest .conf').length, all: window.SKILLS.filter(s => (window.ENG.bySkill[s.id] || []).length).length }; });
    ok(ft.n >= 50 && ft.all >= 47 && ft.sk === ft.all && ft.mix === 6 && !ft.judge && !ft.conf, 'the final test asks one question on every skill and six that mix skills', JSON.stringify(ft));
    await pg.locator('button:has-text("I do not know this one")').click(); await pg.waitForFunction(() => /^1 \//.test(document.querySelector('.qcount').textContent));
    ok(await pg.locator('.finaltest .why, .finaltest .verdict').count() === 0, 'and marks nothing on the way');
    await pg.evaluate(() => { const r = window.STORE.S.ft.run; r.ids.slice(1).forEach(i => { r.ans[i] = window.ENG.byItem[i].ans; const it = window.ENG.byItem[i]; if (it.type === 'num' || it.type === 'text') r.ans[i] = String(it.ans[0]); }); window.STORE.save(); window.STORE.flush(); });
    await revisit(pg); await pg.locator('button:has-text("See my result")').click(); await pg.waitForSelector('.ftres');
    const end = await pg.evaluate(() => ({ l: window.STORE.S.ft.last, ok: window.CERT_STATUS(window.STORE.S, window.ROUTE).test.ok, miss: document.querySelectorAll('.ftmiss').length, again: [...document.querySelectorAll('.finaltest button')].some(b => /new test/.test(b.textContent)) }));
    ok(end.l.right === end.l.of - 1 && end.l.pass && end.ok && end.miss === 1 && !end.again, 'the result counts for the certificate, shows what was missed, and a new test waits a day', JSON.stringify({ r: end.l.right, of: end.l.of, ok: end.ok, miss: end.miss }));
    await boot(pg, '#/certificate'); await pg.waitForSelector('.certev');
  };
  await ctx.route('**/*', r => { const u = r.request().url(); return u.startsWith(B) || u.startsWith('https://generativelanguage.googleapis.com') ? r.fallback() : r.abort(); });
  const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(B + '/app/#/skills'); await pg.waitForFunction(() => window.STORE && window.ENG);
  /* earned levels: a high score alone is not a level */
  const lv = await pg.evaluate(() => {
    const E = window.ENG, st = window.STORE.S, id = window.SKILLS[0].id, items = E.bySkill[id].filter(i => i.type === 'mcq');
    const out = {}; const day = 86400000;
    const rec = (it, ago) => { st.att.push({ t: Date.now() - ago, i: it.id, sk: id, k: 1, c: .75, ms: 1000, d: it.diff }); };
    st.sk[id] = { m: 90, n: 4, ok: 4, last: Date.now(), hist: [], peak: 90 };
    out.none = E.earned(st, id).level;
    rec(items[0], 0); out.one = E.earned(st, id).level;
    rec(items[1], 0); out.two = E.earned(st, id).level;
    rec(items[0], 2 * day); st.att.sort((a, b) => a.t - b.t); rec(items[0], 0);   // the first item again, after a gap
    out.spaced = E.earned(st, id).level; out.why = E.earned(st, id).why; out.raw = E.earned(st, id).raw;
    return out;
  });
  const strict = await pg.evaluate(() => {
    const E = window.ENG, id = window.SKILLS[1].id, its = E.bySkill[id], day = 86400000, rd = Date.now, out = {}; let t = rd() - 40 * day; Date.now = () => t;
    const S = { sk: {}, srs: {}, att: [], cal: [] }, good = i => E.submit(S, i, i.type === 'judge' ? 'x' : i.ans, .95, 1, 3), bad = i => E.submit(S, i, i.type === 'judge' ? 'x' : null, .95, 1, 0);
    try {
      const q = its.filter(i => i.type === 'mcq').slice(0, 2); q.forEach(i => { bad(i); t += 5000; good(i); t += 5000; });
      out.peek = E.earned(S, id).checks; out.cert = window.CERT_SKILLS(S).n;
      for (let d = 0; d < 9; d++) { t += day; its.forEach(good); }
      out.top = E.earned(S, id).level; t += day; bad(its[0]); out.slip = E.earned(S, id).level; t += 5000; good(its[0]); out.same = E.earned(S, id).level;
      t += day; good(its[0]); out.back = E.earned(S, id).level;
      t += 30 * day; out.month = E.earned(S, id).level; t += 90 * day; out.season = E.earned(S, id).level; t += 900 * day; out.years = E.earned(S, id).level;
    } finally { Date.now = rd; } return out; });
  ok(strict.peek === 0 && strict.cert === 0, 'an answer you have just been shown proves nothing, for a level or for the certificate', JSON.stringify(strict));
  ok(strict.top === 4 && strict.slip === 3 && strict.same === 3 && strict.back === 4, 'missing an old question costs a level at once, and only another day wins it back', JSON.stringify(strict));
  ok(strict.month < 4 && strict.season < 3 && strict.years === 2, 'and a skill left alone drifts down', JSON.stringify(strict));
  ok(lv.none === 0 && lv.one === 1 && lv.two === 2 && lv.spaced === 3 && lv.raw === 4 && /Authoritative/.test(lv.why || ''), 'a level is earned: held at Aware, Working, then Proficient until the evidence is there', JSON.stringify(lv));
  /* the narrower question */
  await boot(pg, '#/ch/ch13a'); { const a = await pg.$('.lsall'); if (a) { await a.click(); await pg.waitForTimeout(500); } }
  await pg.evaluate(() => window.CHAPTERS.find(c => c.id === 'ch26-replan') || 0);
  const lad = await pg.evaluate(() => { const c = window.CHAPTERS.find(x => x.id === 'ch13a'); const b = (c.story || []).find(x => Array.isArray(x) && x[0] === 'pred' && x[1].id === 'ch26-replan'); return b && b[1].ladder ? b[1].ladder.length : 0; });
  ok(lad >= 2, 'a prediction carries a series of narrower questions', String(lad));
  ok(await pg.evaluate(() => window.CHAPTERS.every(c => (c.follow || []).length >= 2 || JSON.stringify(c.story).includes('"ladder"'))), 'and every chapter has one');
  await pg.locator('.cp-pred input, .cp-pred textarea').first().fill('replan'); await pg.locator('.cp-pred button.primary').first().click();
  await pg.waitForSelector('.ladder');
  ok(await pg.locator('.ladder button:has-text("Show a strong answer")').isDisabled(), 'the answer waits until you have tried');
  await pg.fill('.ladder textarea', 'It wastes calls and acts on a false fact.'); await pg.locator('.ladder button:has-text("Show a strong answer")').click();
  ok(await pg.locator('.ladder .why').count() === 1, 'and then shows a strong answer');
  /* a question from earlier: once a day, never from the chapter you are in */
  const pop = await pg.evaluate(() => { const E = window.ENG, st = window.STORE.S;
    const sk = window.SKILLS.find(s => !(s.ch || []).some(x => String(x) === '1' || String(x) === '1.5') && E.bySkill[s.id].some(i => i.type === 'mcq'));
    const it = E.bySkill[sk.id].find(i => i.type === 'mcq'); E.submit(st, it, it.ans, 0.75, 1000, null); delete st.pop; window.STORE.save(); return { sk: sk.id, id: it.id }; });
  await boot(pg, '#/ch/ch1'); { const a = await pg.$('.lsall'); if (a) { await a.click(); await pg.waitForTimeout(500); } }
  await pg.waitForSelector('.popquiz', { timeout: 8000 });
  ok(await pg.locator('.popquiz').count() === 1 && /earlier/i.test(await pg.locator('.popquiz .cplbl').textContent()), 'a question from an earlier chapter turns up at the end of a lesson, with no warning');
  await pg.locator('.popquiz .opt').first().click(); await pg.locator('.popquiz .conf').nth(1).click(); await pg.locator('.popquiz .primary.big').click();
  await pg.waitForFunction(() => window.STORE.S.pop && window.STORE.S.pop.day); await pg.evaluate(() => window.STORE.flush());   // a page leaving does this on its own
  await revisit(pg); { const a = await pg.$('.lsall'); if (a) { await a.click(); await pg.waitForTimeout(500); } }   // a real reload: going to the same address again would leave the page as it was
  ok(await pg.locator('.popquiz').count() === 0, 'and only one a day');
  /* the tutor: guard first, then a model that overreaches */
  await pg.evaluate(() => localStorage.setItem('aifz.llm', JSON.stringify({ provider: 'gemini', keys: { gemini: 'k' }, route: 'direct' })));
  await boot(pg, '#/ch/ch1'); { const a = await pg.$('.lsall'); if (a) { await a.click(); await pg.waitForTimeout(500); } }
  await pg.locator('details.tutorfold > summary').click();
  ok(await pg.locator('.tutor button:has-text("Quick answer")').count() === 1 && await pg.locator('.tutor button:has-text("Teach me properly")').count() === 1, 'the tutor asks whether you want a quick answer or to be taught before it starts');
  ok(calls.length === 0, 'and spends nothing until you choose');
  await pg.locator('.tutor button:has-text("Teach me properly")').click();
  ok(await pg.locator('.tutor button:has-text("New to it")').count() === 1 && await pg.locator('.tutor button:has-text("Used it")').count() === 1 && calls.length === 0, 'before the first question it asks where you are with the chapter');
  await pg.locator('.tutor button:has-text("Used it")').click();
  await pg.waitForSelector('.tutor .tmsg.a', { timeout: 10000 });
  ok(calls.length === 1 && /ONE question at a time/.test(calls[0].messages[0].content) && /STATE:/.test(calls[0].messages[0].content), 'teaching mode sends the Socratic rules and the chapter’s goals');
  ok(/someone who has used it/.test(calls[0].messages[0].content), 'and where the learner says they are, so the first question starts there');
  const sys0 = calls[0].messages[0].content;
  ok(/What this chapter teaches/.test(sys0) && sys0.length > 3000, 'the tutor is given the chapter’s own text, not just a one-line summary', String(sys0.length));
  ok(/Right answer:/.test(sys0) && /Why:/.test(sys0), 'and the course’s own questions on it, with the right answers and the reasons');
  ok((calls[0].max_tokens || 0) >= 1000, 'and room to answer in, so a model that thinks first is not cut off', String(calls[0].max_tokens));
  ok(!/STATE:/.test(await pg.locator('.tutor .tmsg.a').first().textContent()), 'the level report is taken off the message and not shown');
  const lvl = await pg.evaluate(() => { const s = window.STORE.S.tutor.ch1; return s.lv.slice(); });
  ok(lvl.every(v => v === 0), 'no answer yet, so no level, however much the model claims', JSON.stringify(lvl));
  await pg.fill('.tutor textarea', 'A token is a piece of text.'); await pg.click('.tutor button.primary');
  await pg.waitForFunction(() => document.querySelectorAll('.tutor .tmsg').length >= 3, null, { timeout: 10000 });
  ok(await pg.evaluate(() => window.STORE.S.tutor.ch1.msgs.length >= 3), 'the session is kept in your progress, so it follows you to other devices');
  ok(await pg.locator('.tutor pre.tmap').isVisible(), 'a skill map shows where you stand');
  /* the app keeps the evidence: a generous model cannot give levels away */
  const say = async t => { const n = await pg.locator('.tutor .tmsg.a').count(); await pg.fill('.tutor textarea', t); await pg.click('.tutor .trow button.primary'); await pg.waitForFunction(n => document.querySelectorAll('.tutor .tmsg.a').length > n, n, { timeout: 10000 }); };
  const tt = f => pg.evaluate(f => { const s = window.STORE.S.tutor.ch1; return JSON.parse(JSON.stringify(f ? s[f] : s)); }, f || '');
  await say('I do not know'); await say('pata nahi');
  ok(await pg.locator('.tchoice button').count() === (await pg.evaluate(() => window.CHAPTERS.find(c => c.id === 'ch1').takeaway.length)) && await pg.locator('.tutor .tmap').isVisible(), 'after three questions the map opens and you choose where to start');
  { const n = await pg.locator('.tutor .tmsg.a').count(); await pg.locator('.tchoice button').nth(1).click(); await pg.waitForFunction(n => window.STORE.S.tutor.ch1.picked >= 0 && !document.querySelector('.tchoice button') && document.querySelectorAll('.tutor .tmsg.a').length > n, n); }
  for (let i = 0; i < 9; i++) await say('I don\u2019t know');
  ok((await tt('lv')).every(v => v === 0), 'a dozen “I do not know” answers leave every level at 0', JSON.stringify(await tt('lv')));
  globalThis.__tutor = body => { const ins = body.messages[body.messages.length - 1].content, g = /go back without warning to goal (\d)/.exec(ins); return 'Next question?\nSTATE: {"last":"' + (/mixed up/.test(ins) ? 'wrong' : 'right') + '","goal":' + (g ? g[1] : 1) + ',"kind":"why","told":false,"note":"' + (/mixed up/.test(ins) ? 'Thinks a token is a word' : '') + '"}'; };
  await say('I mixed up tokens and words'); await say('You pay for input and output tokens'); const noted = calls[calls.length - 1].messages[0].content;
  ok(/Thinks a token is a word/.test(noted) && await pg.locator('.tnotes li').count() === 1, 'a misunderstanding is noted, shown to you and sent with every later question');
  for (let i = 0; i < 9; i++) await say('A real answer, number ' + i);
  const grown = await tt('lv'); ok(grown[0] >= 3 && grown[0] < 5, 'right answers raise a level step by step, and never to 5 without a hard case and a clear explanation', JSON.stringify(grown));
  /* the final check: every question is asked with its instruction, and it ends with a result */
  let asked = []; globalThis.__tutor = body => { const ins = body.messages[body.messages.length - 1].content; asked.push((/Final check, question (\d+ of \d+)/.exec(ins) || [])[1] || 'end'); return 'Check question?\nSTATE: {"last":"' + (asked.length === 2 ? 'wrong' : 'right') + '","goal":1,"kind":"apply","told":false,"note":""}'; };
  const goalsN = await pg.evaluate(() => window.CHAPTERS.find(c => c.id === 'ch1').takeaway.length); { const n = await pg.locator('.tutor .tmsg.a').count(); await pg.locator('.tutor button:has-text("Final check")').click(); await pg.waitForFunction(n => document.querySelectorAll('.tutor .tmsg.a').length > n, n); }
  for (let i = 0; i <= goalsN; i++) await say('My answer ' + i);
  const fin = await tt('last'); ok(asked.join() === [...Array.from({ length: goalsN + 1 }, (_, i) => (i + 1) + ' of ' + (goalsN + 1)), 'end'].join() && fin.of === goalsN + 1 && fin.right === goalsN && fin.weak.join() === '0' && await pg.locator('.tfinal .pill').count() === 1, 'the final check asks about every goal and one that joins them, then gives a result and what to go back to', JSON.stringify([asked, fin]));
  globalThis.__tutor = null;
  /* made visible: the tutor's own page and sidebar entry, Today, and a note on every answer */
  await boot(pg, '#/tutor/ch2');
  ok(await pg.locator('.tutorpage select').inputValue() === 'ch2' && await pg.locator('.tutorpage .tutor').count() === 1, 'the AI tutor has its own page, opened on the chapter you pick');
  ok(await pg.locator('.tutorpage .tguide li').count() === 6, 'and a short guide to how learning by questions works here, with where each part lives');
  ok(await pg.locator('#rail a[href="#/tutor"]').count() === 1, 'and its own place in the sidebar');
  await pg.evaluate(() => localStorage.setItem('aifz.llm', JSON.stringify({ provider: 'gemini', keys: {}, route: 'direct' })));
  await revisit(pg); await pg.waitForSelector('.tnomodel', { timeout: 8000 });
  ok(await pg.locator('.tnomodel a[href="#/setup"]').count() === 1, 'with no model connected it says so and points to where to connect one');
  await boot(pg, '#/ch/ch1'); { const a = await pg.$('.lsall'); if (a) { await a.click(); await pg.waitForTimeout(500); } }
  ok(await pg.locator('a.tutorchip[href="#/tutor/ch1"]').count() === 1, 'every chapter opens with a link to the tutor');
  await pg.evaluate(() => { const st = window.STORE.S; delete st.seen; delete st.pop; window.STORE.save(); window.STORE.flush(); });
  await boot(pg, '#/'); await pg.waitForSelector('.rj-home', { timeout: 8000 });
  /* the four views under the step: arrow keys move between them, one shows at a time */
  await pg.locator('#home-t-story').focus(); await pg.keyboard.press('ArrowRight');
  if (await pg.locator('#home-t-team').count()) await pg.keyboard.press('ArrowRight');
  ok(await pg.evaluate(() => document.activeElement.id === 'home-t-practise' && document.querySelectorAll('.rj-home > .rj-tabs > [role=tabpanel]:not([hidden])').length === 1), 'Today keeps the rest in tabs that work from the keyboard, one open at a time');
  ok(await pg.locator('.hm-note').isVisible(), 'Today shows what is new');
  ok(await pg.locator('.rj-home .popquiz .opt').count() >= 2, 'and the question from earlier, ready to answer');
  ok(await pg.locator('#home-p-tutor a[href="#/tutor"]').count() >= 1 && await pg.locator('.hm-levels .rj-meter').count() === 5, 'and the tutor, and your skills by level');
  ok(await pg.locator('.hm-map .skmap').count() === 1 && await pg.locator('.rj-home button:has-text("Copy my study state")').count() === 1, 'with the skill map and a way to copy your study state');
  await pg.locator('.hm-note button').click();
  ok(await pg.locator('.hm-note').count() === 0 && await pg.evaluate(() => !!window.STORE.S.seen.socratic), '“Got it” puts the note away for good');
  await pg.locator('.rj-home .popquiz .opt').first().click(); await pg.locator('.rj-home .popquiz .conf').nth(1).click(); await pg.locator('.rj-home .popquiz .primary.big').click();
  await pg.waitForFunction(() => window.STORE.S.pop && window.STORE.S.pop.day); await pg.evaluate(() => window.STORE.flush());
  await revisit(pg); await pg.waitForSelector('.rj-home', { timeout: 8000 });
  ok(await pg.locator('.rj-home .popquiz').count() === 0 && /done/i.test(await pg.locator('.hm-quiz').textContent()), 'once answered, Today says it is done until tomorrow');
  const note = await pg.evaluate(() => { const E = window.ENG, st = window.STORE.S;
    const sk = window.SKILLS.find(s => !(st.att || []).some(a => a.sk === s.id) && E.bySkill[s.id].some(i => i.type === 'mcq'));
    const it = E.bySkill[sk.id].find(i => i.type === 'mcq'); st.sk[sk.id] = { m: 90, n: 4, ok: 4, last: Date.now(), hist: [], peak: 90 };   // a high score with no evidence behind it yet
    const c = window.VIEWS.questionCard(it, { inline: true }); c.id = 'lvtest'; document.body.appendChild(c); return it.ans; });
  await pg.locator(`#lvtest .opt[data-i="${note}"]`).click();   /* options are shuffled: find the answer by its own number, not its place */
  await pg.locator('#lvtest .conf').nth(1).click(); await pg.locator('#lvtest .primary.big').click();
  await pg.waitForSelector('#lvtest .lvnote', { timeout: 5000 });
  ok(/\u2192/.test(await pg.locator('#lvtest .lvnote.up').textContent()) && await pg.locator('#lvtest .lvnote.up').count() === 1, 'after a right answer it says the level moved, from one level to the next');
  await pg.locator('#rail').first().isVisible().catch(() => {});
  /* what is new (Dec 2026): marked in the chapter, one tap from Today, a page of its own, a tutor that starts there, and the worksheet */
  await boot(pg, '#/ch/a3'); { const a = await pg.$('.lsall'); if (a) { await a.click(); await pg.waitForTimeout(500); } }
  ok(await pg.locator('.newhere a').count() === 2, 'a chapter with new sections says so at the top, and links to each');
  ok(await pg.locator('h3.sh.isnew').count() === 2 && await pg.locator('h3.sh.isnew').first().getAttribute('data-new') === 'New', 'each new section carries a New tag');
  ok(await pg.locator('.newbar').count() === 2 && await pg.locator('.newbar a[href^="#/tutor/a3?topic="]').count() === 2 && await pg.locator('.newbar a[href="#/practice/skill/S34"]').count() === 2,
     'with something to try, a way to ask the tutor about it, and a way to practise it');
  await pg.locator('.newbar a[href="#/practice/skill/S34"]').first().click(); await pg.waitForSelector('.qcard', { timeout: 8000 });
  ok(await pg.locator('.qcard').count() >= 1, '“Practise this” opens questions on that skill straight away');
  await pg.evaluate(() => { location.hash = '#/ch/b3#sec-before-you-trust-a-result-four-checks'; });
  await pg.waitForFunction(() => { const e = document.getElementById('sec-before-you-trust-a-result-four-checks'); if (!e || !e.offsetParent) return false; const r = e.getBoundingClientRect(); return r.top >= 0 && r.top < window.innerHeight * 0.6; }, null, { timeout: 8000 });
  ok(true, 'a link to a new section opens the right part and lands on its heading');
  await pg.evaluate(() => { delete window.STORE.S.seen; window.STORE.save(); window.STORE.flush(); });
  await boot(pg, '#/'); await pg.waitForSelector('.hm-news', { timeout: 8000 });
  ok(await pg.locator('.hm-news li a').count() === 6 && await pg.evaluate(() => { const t = document.querySelector('.hm-news'), f = document.querySelector('.hm-now'); return !!(f.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_FOLLOWING); }), 'Today says what is new, right under the step, with six links into the chapters');
  await pg.locator('.hm-news > summary').click(); await pg.locator('.hm-news a[href="#/new"]').click(); await pg.waitForSelector('.newpage');
  ok(await pg.locator('.nwlist li').count() === 24 && await pg.locator('.nwlist .nbact a').count() === 72 && await pg.locator('.nwtools .lhcard').count() === 15, 'the What’s new page lists all twenty-four sections, each with three ways to act, and the study tools');
  ok(await pg.locator('#rail a.railnewpill[href="#/new"]').count() === 1, 'and it is one tap from anywhere, in the sidebar header');
  await boot(pg, '#/'); await pg.waitForSelector('.hm-news'); await pg.locator('.hm-news > summary').click(); await pg.locator('.hm-news button').click();
  ok(await pg.locator('.hm-news').count() === 0 && await pg.evaluate(() => !!window.STORE.S.seen.pm1), '“Got it” puts the banner away for good');
  await pg.evaluate(() => localStorage.setItem('aifz.llm', JSON.stringify({ provider: 'gemini', keys: { gemini: 'k' }, route: 'direct' })));
  const topic = 'Before you trust a result: four checks';
  await boot(pg, '#/tutor/b3?topic=' + encodeURIComponent(topic));
  await pg.waitForSelector('.tfocus', { timeout: 8000 });
  ok((await pg.locator('.tfocus').textContent()).includes(topic), 'the tutor opens on the part you came from');
  const before = calls.length;
  await pg.locator('.tutor button:has-text("Teach me properly")').click(); await pg.locator('.tutor button:has-text("New to it")').click();
  await pg.waitForSelector('.tutor .tmsg.a', { timeout: 10000 });
  ok(calls.length === before + 1 && calls[calls.length - 1].messages[0].content.includes('"' + topic + '"'), 'and tells the model to start there');
  { const wsEn = await (await fetch(B + '/worksheet/')).text(), wsHi = await (await fetch(B + '/worksheet/hi/')).text();
    ok(/class="wsfresh"/.test(wsEn) && (wsEn.match(/class="wsni"/g) || []).length === 23 && (wsEn.match(/class="newpill"/g) || []).length >= 3, 'the worksheet shows the same new sections, at the top and under each topic');
    ok(/Course mein naya/.test(wsHi) && /Is chapter mein naya/.test(wsHi), 'and in Hinglish'); }
  /* focus (Dec 2026): five minutes, a cue, a note for next time, a streak that counts starts, and kindness after a gap */
  await boot(pg, '#/focus'); await pg.waitForSelector('.focuspage');
  ok(await pg.locator('.focuspage .fstart button').count() === 1 && await pg.locator('.focuspage .fchips button').count() === 4, 'the Focus page has one start button and cue suggestions');
  await pg.locator('.focuspage .fchips button').first().click();
  ok(await pg.evaluate(() => window.STORE.S.focus.cue === 'After my morning tea'), 'a cue is one tap');
  ok(/browser/.test(await pg.locator('.focuspage').textContent()), 'in a browser it says the notification card is in the app');
  await pg.locator('.focuspage .fstart button').click(); await pg.waitForSelector('#focusbar');
  ok(await pg.evaluate(() => window.FOCUS.streak() === 1 && !/focus/.test(location.hash)), 'one tap records a start and opens the next step, with the timer on screen');
  await pg.evaluate(() => { window.STORE.S.focus.run.until = Date.now() - 1; window.STORE.save(); window.STORE.flush(); });
  await revisit(pg); await pg.waitForSelector('#focusbar.done', { timeout: 8000 });
  await pg.fill('#focusbar input', 'Write the F and H labels for interview 3'); await pg.locator('#focusbar .primary').click();
  ok(await pg.evaluate(() => window.STORE.S.focus.note === 'Write the F and H labels for interview 3' && !document.getElementById('focusbar')), 'after five minutes it asks where to start next time, and keeps the answer');
  const moods = await pg.evaluate(() => { const f = window.STORE.S.focus, keep = f.starts, d = n => { const x = new Date(); x.setDate(x.getDate() - n); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
    const out = {}; f.starts = { [d(2)]: 1 }; out.two = window.FOCUS.mood(); f.starts = { [d(9)]: 1 }; out.long = window.FOCUS.mood(); f.starts = { [d(1)]: 1, [d(2)]: 1 }; out.one = window.FOCUS.mood(); f.starts = keep; return out; });
  ok(/never|not miss twice/i.test(moods.two) && /Welcome back/.test(moods.long) && /2-day streak/.test(moods.one), 'it is firm about the second missed day and kind after a long gap', JSON.stringify(moods));
  await boot(pg, '#/'); await pg.waitForSelector('.hm-five', { timeout: 8000 });
  ok(/Start with/.test(await pg.locator('.hm-stop').textContent()) && await pg.locator('#rail a.railfocus[href="#/focus"]').count() === 1, 'Today opens with the five-minute start and the note, and the sidebar has it too');
  /* achievements and the certificate (Dec 2026) */
  await boot(pg, '#/rewards'); await pg.waitForSelector('.rewards .rwhero');
  { const xp = await pg.evaluate(() => { const R = window.REWARDS, f = R.facts(); return { x: R.xpOf(f).total, b: R.badges(f).length, won: R.badges(f).filter(b => b.won).map(b => b.id) }; });
    ok(xp.x > 0 && xp.won.length >= 1 && !xp.won.includes('cert') && xp.b >= 20, 'XP and badges come from the work done', JSON.stringify(xp)); }
  ok(await pg.locator('.rwbadge').count() >= 20 && await pg.locator('.rwcert .rwcrow').count() === 5 && await pg.locator('#rail a.railrw[href="#/rewards"]').count() === 1,
    'the Achievements page shows the level, every badge, the five parts of the certificate, and the sidebar links to it');
  await boot(pg, '#/'); await pg.waitForSelector('.hm-facts');
  ok(/Level \d/.test(await pg.locator('#home-p-skills').textContent()) && /Certificate\s*\d+%/.test(await pg.locator('.hm-facts').textContent()), 'Today shows the level and how close the certificate is');
  await boot(pg, '#/certificate'); await pg.waitForSelector('.certsheet.sample');
  ok(await pg.locator('.certpage .rwcert').count() === 1 && /SPECIMEN/.test(await pg.locator('.certsheet').textContent()), 'before it is earned, the certificate is a specimen with what is left');
  await pg.evaluate(() => { const S = window.STORE.S, R = window.ROUTE; R.routeOf(S).STEPS.forEach(st => { if (st.kind === 'chapter') S.done[st.ch] = 1; else if (st.kind === 'read') S.read[st.book] = 1; else S.steps[st.id] = 1; });
    for (let i = 0; i < window.CERT.exitN; i++) S.exit[i] = 1; S.done[window.CERT.capstone] = 1; window.STORE.save(); window.STORE.flush(); });
  await revisit(pg); await pg.waitForSelector('.certev');
  ok(await pg.locator('.certclaim').count() === 0 && await pg.locator('.rwcrow.ok').count() === 2, 'ticking every box does not earn it: skills and a published capstone are still missing');
  await pg.fill('[data-k=url]', 'https://localhost/x'); await pg.fill('[data-k=caught]', '94'); await pg.fill('[data-k=alarms]', '6'); await pg.fill('[data-k=cost]', '0.12'); await pg.locator('.certev button').click();
  ok(/starts with https/.test(await pg.locator('.certev [role=status]').textContent()), 'a link nobody else can open is refused');
  await pg.fill('[data-k=url]', 'https://example.github.io/guard'); await pg.locator('.certev button').click(); await pg.waitForFunction(() => document.querySelectorAll('.rwcrow.ok').length === 3);
  await finalTest(pg);
  await pg.evaluate(() => { const S = window.STORE.S, by = {}; window.ENG.ITEMS.forEach(i => (by[i.sk] = by[i.sk] || []).push(i.id)); Object.keys(by).forEach(k => by[k].slice(0, 2).forEach(i => S.att.push({ t: Date.now() - 90 * 864e5, i, sk: k, k: 1, c: .7, d: 2 }))); window.STORE.save(); window.STORE.flush(); });
  await revisit(pg); await pg.waitForSelector('.certclaim');
  await pg.fill('.certname', 'Asha Rao'); await pg.locator('.certclaim button').click(); await pg.waitForSelector('.certsheet:not(.sample)', { timeout: 8000 });
  ok(await pg.locator('.certsheet svg.qr').count() === 0 && /Not registered yet/.test(await pg.locator('.certsheet').textContent()) && await pg.locator('.certacts a[href*="linkedin"]').count() === 0, 'signed out, it has no ID, no QR code and no LinkedIn button, and says why');
  /* signed in: registered, with an ID and a QR code that opens the check page */
  /* bypassCSP: this block adds a QR reader to the page, which the page's own policy rightly refuses */
  { const cx = await browser.newContext({ viewport: { width: 1200, height: 900 }, serviceWorkers: 'block', bypassCSP: true }); await cx.route('**/*', r => r.request().url().startsWith(B) ? r.continue() : r.abort());
    const p2 = await cx.newPage(); await p2.goto(B + '/api/dev/login?login=certui'); const st = await pg.evaluate(() => { const c = JSON.parse(JSON.stringify(window.STORE.S)); delete c.cert; delete c.certName; return c; });
    const v = await p2.evaluate(async data => { const h = { 'content-type': 'application/json', 'x-aifz': '1' }, cur = await (await fetch('/api/state', { headers: h })).json(); return (await fetch('/api/state', { method: 'PUT', headers: h, body: JSON.stringify({ baseVersion: cur.version, data, device: 'test' }) })).status; }, st);
    await p2.evaluate(() => localStorage.clear()); await p2.goto(B + '/app/#/certificate'); await p2.waitForSelector('.certclaim', { timeout: 15000 }).catch(async () => { await p2.reload(); await p2.waitForSelector('.certclaim', { timeout: 15000 }); });
    const early = await p2.evaluate(async () => { const o = window.REMOTE.pull; window.REMOTE.pull = async () => { const r = await o.call(window.REMOTE); window.STORE.S.certName = 'Typed Early'; window.STORE.save(); return r; };
      await window.ACCOUNT.boot(); window.REMOTE.pull = o; return window.STORE.S.certName; });
    ok(early === 'Typed Early', 'what you type while the account copy is loading is kept', String(early));
    await p2.fill('.certname', 'Asha Rao'); await p2.locator('.certclaim button').click(); await p2.waitForSelector('.certsheet svg.qr', { timeout: 10000 });
    const c = await p2.evaluate(() => window.STORE.S.cert), t = await p2.locator('.certsheet').textContent();
    ok(v === 200 && /^NVI-AGP-\d{4}-/.test(c.id) && ['Asha Rao', 'Applied Generative AI for Product Leaders', 'Norvane Institute', 'Bharat Privacy Guard', '94% of details caught', c.id].every(x => t.includes(x)) && /not a degree/.test(t) && !/Director|Chair/.test(t),
      'signed in, it carries the typed name, the title, the holder\u2019s results and an ID, says what it is not, and has no invented signatures', JSON.stringify(c));
    const png = await p2.locator('.certsheet svg.qr').screenshot({ scale: 'css' }); await p2.addScriptTag({ path: 'node_modules/jsqr/dist/jsQR.js' });
    const read = await p2.evaluate(async b64 => { const i = new Image(); i.src = 'data:image/png;base64,' + b64; await i.decode(); const k = 4, c = document.createElement('canvas'); c.width = i.width * k; c.height = i.height * k; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(i, 0, 0, c.width, c.height); const d = x.getImageData(0, 0, c.width, c.height), r = window.jsQR(d.data, d.width, d.height); return r && r.data; }, png.toString('base64'));
    ok(read === 'https://ai.itsrj.in/app/#/verify/' + c.id, 'a scanner reads its QR code as the check page for this ID', String(read));
    ok(await p2.locator('.certacts a[href^="https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME"]').count() === 1 && await p2.locator('.certacts button:has-text("Save as PDF")').count() === 1, 'it can be saved as a PDF and added to LinkedIn');
    await p2.locator('.certfix summary').click(); await p2.fill('.certfix .certname', 'Asha R. Rao'); await p2.locator('.certfix button').click(); await p2.waitForFunction(id => window.STORE.S.cert.name === 'Asha R. Rao' && window.STORE.S.cert.id === id, c.id, { timeout: 8000 });
    await boot(pg, '#/verify/' + c.id); await pg.waitForSelector('.vcard.good', { timeout: 8000 }); const vt = await pg.locator('.vcard').textContent();
    ok(/Asha R\. Rao/.test(vt) && /Valid credential/.test(vt) && await pg.locator('.vcard a[href="https://example.github.io/guard"][rel*="noopener"]').count() === 1, 'an employer sees the corrected name, the dates and the published work');
    await cx.close(); }
  await boot(pg, '#/verify/NVI-AGP-2026-0000-0000'); await pg.waitForSelector('.vcard.bad', { timeout: 8000 });
  ok(true, 'checking an id that was never issued says so');
  /* the end of the route leads somewhere, and every lab can be reached from the Labs page */
  await boot(pg, '#/'); ok(await pg.locator('#main a[href="#/certificate"]').count() >= 1, 'after the last step, Today leads to the certificate');
  await boot(pg, '#/labs'); { const miss = await pg.evaluate(() => [...document.querySelectorAll('a[href^="#/labs#lab-"]')].map(a => a.getAttribute('href').slice(7)).filter(id => !document.getElementById(id))); ok(!miss.length && await pg.evaluate(() => Object.keys(window.LABS).every(k => document.getElementById('lab-' + k))), 'every lab tile opens its lab', miss.join()); }
  ok(!errs.length, 'no page errors while tutoring', errs.join(' | '));
  await ctx.close();
}

console.log('\n— the Android app signs in with a code and syncs with the website —');
{
  /* The app's own address has no server, so its account calls go to the real site (src/apishim.js).
     Here that site is the test server, reached through a route, and the app is a browser that says it is the app. */
  const SITE = 'https://ai.itsrj.in';
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: 'block',
    userAgent: 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36 AIFZApp/1.0' });
  await ctx.route('**/*', async r => {
    const u = new URL(r.request().url());
    if (u.origin === SITE) {
      const cors = { 'access-control-allow-origin': B, 'access-control-allow-headers': 'authorization, content-type, x-aifz', 'access-control-allow-methods': 'GET, POST, PUT, OPTIONS' };
      if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
      const res = await r.fetch({ url: B + u.pathname + u.search });
      return r.fulfill({ response: res, headers: Object.assign({}, res.headers(), cors) });
    }
    return u.href.startsWith(B) ? r.continue() : r.abort();
  });
  const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(B + '/app/#/data'); await pg.waitForFunction(() => window.STORE && window.AIFZ_API);
  ok(await pg.evaluate(() => window.AIFZ_API.base === 'https://ai.itsrj.in'), 'in the app, account calls are pointed at the real site');
  ok(await pg.evaluate(async () => { const a = await window.REMOTE.probe(); return a && a.llm === null; }), 'but the model relay is not used from the app, which calls providers directly');
  await pg.waitForSelector('button:has-text("Sign in with GitHub")', { timeout: 15000 });
  ok(true, 'the data page offers GitHub sign-in in the app');
  await pg.click('button:has-text("Sign in with GitHub")');
  await pg.waitForFunction(() => /ABCD-1234/.test(document.body.innerText), null, { timeout: 15000 });
  ok(await pg.evaluate(() => !!document.querySelector('a[href="https://github.com/login/device"]')), 'it shows the code and a link to enter it on GitHub');
  await pg.waitForFunction(() => !!localStorage.getItem('aifz.token'), null, { timeout: 30000 });
  ok(true, 'once the code is approved the app keeps a session token');
  await pg.waitForFunction(() => window.ACCOUNT && window.ACCOUNT.user && window.ACCOUNT.user.login === 'devflow' && /@devflow/.test(document.body.textContent), null, { timeout: 20000 });
  ok(true, 'and the account page knows who is signed in');
  const token = await pg.evaluate(() => localStorage.getItem('aifz.token'));
  await pg.evaluate(() => { window.STORE.S.done = Object.assign({}, window.STORE.S.done, { ch1: true }); window.STORE.S.updatedAt = Date.now(); window.STORE.save(); window.STORE.flush && window.STORE.flush(); });
  let srv = null;
  for (let i = 0; i < 20 && !(srv && srv.data && srv.data.done && srv.data.done.ch1); i++) {
    await new Promise(r => setTimeout(r, 700));
    srv = await (await fetch(B + '/api/state', { headers: { authorization: 'Bearer ' + token, 'x-aifz': '1' } })).json().catch(() => null);
  }
  ok(!!(srv && srv.data && srv.data.done && srv.data.done.ch1), 'progress made in the app reaches the account, ready for any other device', JSON.stringify(srv).slice(0, 120));
  ok(!errs.length, 'no page errors while signing in', errs.join(' | '));
  await ctx.close();
}

console.log('\n— the app says what is wrong when it cannot sign in —');
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: 'block',
    userAgent: 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36 AIFZApp/1.0' });
  await ctx.route('**/*', r => r.request().url().startsWith(B) ? r.continue() : r.abort());   // the site cannot be reached
  const pg = await ctx.newPage();
  await pg.goto(B + '/app/#/data'); await pg.waitForFunction(() => window.STORE && window.AIFZ_API);
  await pg.waitForSelector('button:has-text("Try again")', { timeout: 15000 });
  const t = await pg.locator('#main').textContent();
  ok(/could not reach the site at https:\/\/ai\.itsrj\.in/.test(t), 'when the site cannot be reached, the app names the address it tried', t.slice(0, 120));
  ok(await pg.locator('button:has-text("Try again")').count() === 1, 'and offers to try again');
  await ctx.close();
}

console.log('\n— the whole course in airplane mode —');
{
  /* this one needs the service worker, which the other devices block */
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await ctx.route('**/*', r => r.request().url().startsWith(B) ? r.continue() : r.abort());
  const pg = await ctx.newPage();
  await pg.goto(B + '/app/');
  await pg.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, null, { timeout: 20000 }).catch(() => {});
  await pg.goto(B + '/app/#/offline'); await pg.waitForSelector('.offbox button.primary');
  await pg.evaluate(() => { document.getElementById('offpy').checked = false; });
  await pg.click('.offbox button.primary');
  await pg.waitForFunction(() => /Every file is on this device|did not download/.test((document.querySelector('.offmsg') || {}).textContent || ''), null, { timeout: 120000 });
  const msg = await pg.textContent('.offmsg');
  ok(/Every file is on this device: (\d+) \/ \1/.test(msg), 'one button downloads every file of the course to the device', msg);
  ok(await pg.evaluate(() => { const a = document.querySelector('#android-app a.apkget'); return !!a && /releases\/latest\/download\/ai-from-zero\.apk$/.test(a.href); }),
     'the offline page also offers the Android app, the newest release');
  await ctx.setOffline(true);
  const bad = [];
  for (const [u, sel] of [['/app/', '#main .rj-home'], ['/app/#/ch/ch14p', '#main .chead'], ['/app/#/labs', '.lab'], ['/book/', '.cards'],
    ['/book/hi/12-knowing-whether-it-works.html', '.prose'], ['/worksheet/', '#ws-week .tr-stop'], ['/worksheet/hi/', '#ws-week .tr-stop'], ['/plan/', 'main']]) {
    try { await pg.goto(B + u, { timeout: 15000 }); await pg.waitForSelector(sel, { timeout: 8000 }); } catch (e) { bad.push(u); }
  }
  ok(!bad.length, 'in airplane mode the app, the book in both languages, the worksheet and the plan all open', bad.join(', '));
  /* the fonts are the site's own files now (assets/fonts), so they are in the download too */
  await pg.goto(B + '/book/'); await pg.waitForSelector('.cards');
  ok(await pg.evaluate(async () => { await document.fonts.ready; return document.fonts.check('16px Newsreader') && document.fonts.check('16px Inter'); }), 'and the fonts come from the device, not from Google');
  await pg.goto(B + '/app/'); await pg.waitForTimeout(500);
  ok(await pg.evaluate(() => { const b = document.getElementById('offbar'); return !!b && !b.hidden && /Offline/.test(b.textContent); }), 'and the app says it is offline, and what still needs the internet');
  await ctx.setOffline(false);
  await ctx.close();
}

/* The Dec 2026 UX audit: one course, one lesson template, one next step,
   one numbering scheme. These are the promises the redesign makes. */
console.log('\n— one course, one lesson template, one numbering scheme —');
{
  const d = await newDevice(false);
  await boot(d.page, '#/');
  ok(await d.page.evaluate(() => /^Today$/.test((document.querySelector('.tbar .crumb, #crumb') || {}).textContent || '')), 'the home is called Today, as in the sidebar');
  ok(await d.page.evaluate(() => { const v = document.getElementById('viewbtn'); return !v || !v.checkVisibility(); }), 'the PM/Code switch is not in the top bar away from code');
  ok(await d.page.evaluate(() => /\bquiet\b/.test(document.getElementById('syncpill').className)), 'the sign-in pill is quiet, not a call to action');
  /* the paths page is the third tab of the same course */
  await boot(d.page, '#/paths');
  ok(await d.page.evaluate(() => /By goal/.test((document.querySelector('.coursetabs .ctab.on') || {}).textContent || '')), 'paths by goal are the course’s third tab');
  /* a lesson opens on its title, its goals and what you keep; the rest is one fold */
  await boot(d.page, '#/ch/ch3', { lesson: true });
  const top = await d.page.evaluate(() => {
    const part = document.querySelector('.lpart.on'); const story = part && part.querySelector('#story, .lseg, .unitbox');
    const kids = [...part.children]; const pre = []; for (const k of kids) { if (k.matches('#story') || k.querySelector('#story') || k.matches('h3.sh, .lseg')) break; pre.push(k); }
    return { pre: pre.map(k => k.className.split(' ')[0] || k.tagName), info: !!part.querySelector('details.chinfo:not([open])'),
      head: !part.querySelector('.chead .atpill'), viewbtn: (() => { const v = document.getElementById('viewbtn'); return !!v && v.checkVisibility(); })() };
  });
  ok(top.info && top.head, 'a lesson keeps its background in one closed fold, and the title block holds the title', JSON.stringify(top));
  ok(top.viewbtn, 'and the PM/Code switch is back on a page with code');
  /* the end: one Continue or Mark complete, and one "Take it further" fold */
  while (await d.page.locator('.lpart.on .lnext').count()) { await d.page.locator('.lpart.on .lnext').click(); await d.page.waitForTimeout(120); }
  const end = await d.page.evaluate(() => ({ fin: (document.querySelector('.lpart.on .lfinish') || {}).textContent || '', further: !!document.querySelector('details.further:not([open])'),
    done: (() => { const e = document.getElementById('chdone'); return !!e && e.checkVisibility(); })() }));
  ok(/Mark chapter complete/.test(end.fin) && end.further && !end.done, 'the last part ends with one Mark chapter complete button and one closed "Take it further" fold', JSON.stringify(end));
  /* units are numbered by their chapter: chapter 27 has units 27.1 to 27.5 */
  await boot(d.page, '#/ch/ch14p');
  const secs = await d.page.evaluate(() => [...document.querySelectorAll('[data-sec]')].map(e => e.getAttribute('data-sec')).filter(x => /^\d+\.\d+$/.test(x)));
  ok(secs.length >= 3 && secs.every(x => x.startsWith('27.')), 'chapter 27’s units are numbered 27.1, 27.2 and on', secs.join(' '));
  const stale = await d.page.evaluate(() => window.CHAPTERS.filter(c => c.part === 5 && c.num >= 21).filter(c => JSON.stringify(c).match(new RegExp('"(?:id|see)":"(?!' + c.num + '\\.)(?:[89]|1\\d|20)\\.\\d+"'))).map(c => c.id));
  ok(!stale.length, 'no Part V unit keeps its old number', stale.join(','));
  /* a rating saved under the old unit number moves to the new one, once */
  await d.page.evaluate(() => { const S = window.STORE.S; S.mastery = { ...(S.mastery || {}), '14.3': 2 }; delete S.unitsRenumbered; window.STORE.flush(); });
  await revisit(d.page);
  const mg = await d.page.evaluate(() => ({ m: window.STORE.S.mastery['27.3'], old: window.STORE.S.mastery['14.3'], flag: window.STORE.S.unitsRenumbered }));
  ok(mg.m === 2 && mg.old === undefined && mg.flag, 'a unit rating saved as 14.3 is carried to 27.3', JSON.stringify(mg));
  /* the book's chapters are Stories, so "chapter" means one thing: a lesson in the app */
  await boot(d.page, '#/start');
  const st = await d.page.evaluate(() => ({ b1: (document.querySelector('#step-b_01-the-number-in-the-chat_html') || {}).innerText || '', a1: (document.querySelector('#step-c_a1 .gtwins') || {}).innerText || '' }));
  ok(/^Story/.test(st.b1) && /Read the story/.test(st.b1) && !/Read the chapter/.test(st.b1), 'a book step on the route is a Story, read as a story', st.b1.slice(0, 80));
  ok(/Story 1\./.test(st.a1) && !/Book 1/.test(st.a1), 'and a lesson names its story as Story 1, not Book 1', st.a1);
  await d.ctx.close();
  const bk = await (await fetch(B + '/book/01-the-number-in-the-chat.html')).text();
  const bh = await (await fetch(B + '/book/hi/01-the-number-in-the-chat.html')).text();
  ok(/<title>[^<]*· Story 1 ·/.test(bk) && /<title>[^<]*· Kahani 1 ·/.test(bh) && /class="eyebrow"><span class="num">1<\/span><span>Story 1/.test(bk), 'the book calls its chapters Stories, in both languages');
  const wsh = await (await fetch(B + '/worksheet/')).text();
  ok(/Story book/.test(wsh) || /Story \d/.test(wsh), 'and so does the worksheet');
}

/* Dec 2026, "it still looks cluttered and not motivating": the Today page says
   hello, shows progress as wins, puts one Up next card in front, and says where
   the course leads. Finishing a short lesson never tells you to go away. */
console.log('\n— a welcoming Today page, and a finish that cheers —');
{
  const d = await newDevice(false);
  await boot(d.page, '#/');
  const t = await d.page.evaluate(() => ({ h1: (document.querySelector('.hm-head h1') || {}).textContent, sub: (document.querySelector('.hm-lead') || {}).textContent || '',
    kicker: (document.querySelector('.hm-kick') || {}).textContent || '', cast: document.querySelectorAll('#story-cast .rj-person').length,
    streak: (document.querySelector('.hm-stop') || {}).textContent, segs: document.querySelectorAll('.hm-track details').length,
    now: [...document.querySelectorAll('.hm-track li')].findIndex(x => x.getAttribute('aria-current') === 'step'), end: (document.querySelector('.hm-goal') || {}).textContent || '',
    hook: (document.querySelector('.hm-track details[open] p') || {}).textContent || '',
    lead: (document.querySelector('.hm-tag .rj-status') || {}).textContent, meta: (document.querySelector('.hm-meta') || {}).textContent || '',
    what: (document.querySelector('.hm-what') || {}).textContent || '', hint: !!document.querySelector('#main .signpost.home'),
    icons: document.querySelectorAll('#rail .navlist .nnum svg').length, glyphs: [...document.querySelectorAll('#rail .navlist .nnum')].filter(n => /[◉▸◈▶◇▦⚙❝▤]/.test(n.textContent)).length }));
  ok(/Aadhaar numbers into a chatbot/.test(t.h1) && /Anaya/.test(t.sub) && /one small step at a time/.test(t.sub) && /7 parts .* 28 weeks .* 10 minutes/.test(t.kicker),
     'a first visit opens on the story: the case, the person in it, and how small the first step is', JSON.stringify(t));
  ok(t.cast === 5 && /Start your streak today/.test(t.streak), 'it introduces the five people in the story, and invites a streak', t.streak);
  ok(t.segs === 7 && t.now === 0 && /Anaya notices something odd/.test(t.hook) && /By week \d+: Ship it, and get the job/.test(t.end), 'and the story map: seven parts on one road, this one lit and told, ending in the job', JSON.stringify(t));
  ok(t.lead === 'Up next' && !/Stop \d/.test(t.meta) && /ten minutes/.test(t.what) && !/Read the chapter and answer the boxes/.test(t.what),
     'one Up next card that invites, in the chapter’s own words, not instructions', JSON.stringify(t));
  ok(!t.hint, 'no "This is your home" explainer in front of it');
  ok(t.icons >= 10 && t.glyphs === 0, 'the menu uses line icons, not text symbols', JSON.stringify(t));
  /* after a step, the hello becomes a greeting */
  await d.page.locator('.rj-home button.fdone').click();
  await d.page.waitForTimeout(300);
  ok(await d.page.evaluate(() => /^Good (morning|afternoon|evening) · Part 1 of 7$/.test(document.querySelector('.hm-kick').textContent) && /problem worth solving/i.test(document.querySelector('.hm-head h1').textContent)
     && /Streak\s*1/.test(document.querySelector('.hm-facts').textContent) && !document.querySelector('#story-cast')),
     'once you have started, it greets you, names the part of the story you are in, and counts your streak');
  /* a short lesson finished: a cheer, and no "the rule says stop" under the Next button */
  await d.page.evaluate(() => { delete window.STORE.S.done.ch0; window.STORE.S.sittings = []; window.STORE.flush(); });
  await boot(d.page, '#/ch/ch0', { lesson: true });
  while (await d.page.locator('.lpart.on .lnext').count()) { await d.page.locator('.lpart.on .lnext').click(); await d.page.waitForTimeout(120); }
  await d.page.locator('.lpart.on .lfinish').click();
  await d.page.waitForTimeout(400);
  const fin = await d.page.evaluate(() => ({ cheer: (document.querySelector('.ldcheer') || {}).textContent || '', guard: (document.querySelector('.ldguard') || {}).textContent || '', next: !!document.querySelector('.ldnext') }));
  ok(/\w/.test(fin.cheer) && fin.next && !/stop/i.test(fin.guard), 'finishing a ten-minute lesson cheers and points to the next step, with no stop sign', JSON.stringify(fin));
  await d.ctx.close();
}

/* Dec 2026, "update the book and worksheet as well": the book's cover opens with one
   way in, the parts fold with the one you are in open, and a story ends warmly with
   the next step and its extras in one fold. */
console.log('\n— the book, welcoming too —');
{
  const d = await newDevice(false);
  const pg = d.page;
  await pg.goto(B + '/book/'); await pg.waitForSelector('details.group');
  const c = await pg.evaluate(() => ({ groups: document.querySelectorAll('details.group').length, open: [...document.querySelectorAll('details.group')].map((g, i) => g.open ? i : -1).filter(i => i >= 0),
    gn: (document.querySelector('details.group .gn') || {}).textContent, meta: (document.querySelector('.hero .meta') || {}).textContent || '', tag: !!document.querySelector('.hero .tag'),
    goal: (() => { const g = document.querySelector('details.bygoal'); return !!g && !g.open; })(), begin: (document.getElementById('begin') || {}).textContent }));
  ok(c.groups >= 7 && c.open.length === 1 && c.open[0] === 0 && /^\d+ stories$/.test(c.gn), 'the cover folds the parts, with only the one you are in open', JSON.stringify(c));
  ok(/50 stories/.test(c.meta) && /min each/.test(c.meta) && !/k words/.test(c.meta) && !c.tag, 'it counts stories and minutes, not thousands of words, and says what it is once', JSON.stringify(c));
  ok(c.goal && /Begin reading/.test(c.begin), 'reading by goal is one fold, and there is one button to begin', JSON.stringify(c));
  await pg.fill('#q2', 'retrieval');
  await pg.waitForTimeout(200);
  ok(await pg.evaluate(() => [...document.querySelectorAll('details.group')].filter(g => !g.hidden && g.open).length >= 1 && [...document.querySelectorAll('details.group')].every(g => g.hidden || g.open)),
     'a search opens every part it finds a story in');
  await pg.fill('#q2', '');
  /* the first part read: it says so, and the next part is the open one */
  await pg.evaluate(async () => { for (const f of ['01-the-number-in-the-chat.html', '02-four-questions-before-building.html', '03-asking-about-yesterday.html', '04-who-else-is-standing-here.html', '05-choosing-what-not-to-do.html', '06-a-plan-others-can-believe.html', '07-writing-it-down.html']) await window.AIFZ_PROGRESS.markRead(f); });
  await pg.reload(); await pg.waitForSelector('details.group');
  await pg.waitForTimeout(300);
  const r = await pg.evaluate(() => ({ gn: document.querySelector('details.group .gn').textContent, open: [...document.querySelectorAll('details.group')].map((g, i) => g.open ? i : -1).filter(i => i >= 0) }));
  ok(/^7 of 7 read$/.test(r.gn) && r.open.length === 1 && r.open[0] === 1, 'a finished part says so, and the next part opens', JSON.stringify(r));
  /* a story */
  await pg.goto(B + '/book/03-asking-about-yesterday.html'); await pg.waitForSelector('.storyend');
  const st = await pg.evaluate(() => ({ goals: (document.querySelector('.goals h2') || {}).textContent, end: (document.querySelector('.storyend .sehd') || {}).textContent || '',
    go: (document.querySelector('.storyend a.rbgo') || {}).getAttribute?.('href'), inapp: document.querySelectorAll('.inapp').length,
    fold: (() => { const f = document.querySelector('details.further'); return !!f && !f.open && !!f.querySelector('.wordsbox') && !!f.querySelector('.askbox'); })(),
    eyebrow: getComputedStyle(document.querySelector('.eyebrow')).textTransform }));
  ok(st.goals === 'In this story' && st.eyebrow === 'none', 'a story says "In this story", in sentence case', JSON.stringify(st));
  ok(/end of Story 3/.test(st.end) && /#\/ch\/a3$/.test(st.go || '') && st.inapp === 0, 'it ends warmly, with one button to the next step and no second link to the same lesson', JSON.stringify(st));
  ok(st.fold, 'the key terms and the team questions wait in one closed fold', JSON.stringify(st));
  await pg.goto(B + '/book/hi/03-asking-about-yesterday.html');
  ok(await pg.evaluate(() => (document.querySelector('.goals h2') || {}).textContent === 'Is kahani mein'), 'and in Hinglish');
  await d.ctx.close();
}

/* Dec 2026, "the worksheet is still not up to the mark": the topic sheets speak plainly
   (a word and an icon per kind of step, sentence case, a Next you can read), each week
   is a fold with the week you are on open, and finished weeks and topics say so. */
console.log('\n— the worksheet, encouraging —');
{
  const d = await newDevice(false);
  const pg = d.page;
  await pg.goto(B + '/worksheet/'); await pg.waitForSelector('#ws-week .tr-stop');
  await pg.click('#ws-full-on');
  await pg.click('#ws-map a[data-t="t1"]'); await pg.waitForTimeout(300);
  const a = await pg.evaluate(() => {
    const heads = [...document.querySelectorAll('#t1 .wkh')], k = document.querySelector('#t1 .kind'), cs = getComputedStyle(k);
    const vis = [...document.querySelectorAll('#t1 .path .it')].filter(r => r.checkVisibility()).length;
    return { heads: heads.length, open: heads.filter(h => h.classList.contains('open')).map(h => heads.indexOf(h)), count: (heads[0].querySelector('.wkc') || {}).textContent,
      vis, all: document.querySelectorAll('#t1 .path .it').length, tag: k.textContent, tt: cs.textTransform, mono: /mono/i.test(cs.fontFamily),
      h3: getComputedStyle(document.querySelector('#t1 .tbody h3')).textTransform, plan: !!document.querySelector('#t1 a[href$="plan/#w3"]'),
      next: getComputedStyle(document.querySelector('#t1 .tnav a.tnext')).backgroundColor };
  });
  ok(a.heads >= 4 && a.open.length === 1 && a.open[0] === 0 && /^0 of \d+ done$/.test(a.count) && a.vis < a.all, 'each week in a topic is a fold, with the week you are on open and its count', JSON.stringify(a));
  ok(/^(Read|Do|Try|Check)$/.test(a.tag) && a.tt === 'none' && !a.mono && a.h3 === 'none', 'steps say Read, Do, Try or Check in plain words, and headings are in sentence case', JSON.stringify(a));
  ok(a.plan && a.next === 'rgb(168, 49, 111)', 'each week still links its plan week, and the next topic is the one filled button', JSON.stringify(a));
  await pg.click('#t1 .wkh:nth-of-type(2) .wkt').catch(async () => { await pg.locator('#t1 .wkt').nth(1).click(); });
  ok(await pg.evaluate(() => document.querySelectorAll('#t1 .wkh.open').length === 2), 'one tap opens another week');
  /* the Next tag is readable: white on orange */
  await pg.click('#ws-map a[data-t="t0"]'); await pg.waitForTimeout(200);
  ok(await pg.evaluate(() => { const r = document.querySelector('.it.now .ib'); return !!r && getComputedStyle(r, '::after').color === 'rgb(255, 255, 255)'; }), 'the Next tag on your next step is white on orange');
  /* finishing: topic 0 is the start lesson and the preface */
  await pg.evaluate(async () => { await window.AIFZ_PROGRESS.markDone('ch0'); await window.AIFZ_PROGRESS.markRead('preface.html'); });
  await pg.reload(); await pg.waitForSelector('#ws-map a[data-t="t0"]', { state: 'attached' });
  /* the page remembers the whole-course view across a reload */
  await pg.evaluate(() => { if (!document.body.classList.contains('ws-full')) document.getElementById('ws-full-on').click(); });
  await pg.click('#ws-map a[data-t="t0"]'); await pg.waitForTimeout(300);
  const f = await pg.evaluate(() => ({ complete: document.getElementById('t0').classList.contains('complete'), tc: document.querySelector('#t0 .thead .tc').textContent,
    week: (document.querySelector('#t0 .wkh') || {}).className || '', wc: ((document.querySelector('#t0 .wkh .wkc') || {}).textContent || '') }));
  ok(f.complete && /All done/.test(f.tc) && /done/.test(f.week) && /^2 of 2 done$/.test(f.wc), 'a finished week gets its tick, and a finished topic says All done', JSON.stringify(f));
  await d.ctx.close();
}

console.log('\n— long pages, one part at a time —');
{
  const ctx = await browser.newContext({ closedFolds: true, viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  await ctx.route('**/*', r => r.request().url().startsWith(B) ? r.continue() : r.abort());
  const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const go = async h => { await pg.goto('about:blank'); await pg.goto(B + '/app/' + h); await pg.waitForSelector('#main h1'); await pg.waitForTimeout(250); };
  await go('#/exercises');
  const ex = () => pg.evaluate(() => [document.querySelectorAll('.excard').length, document.querySelectorAll('.excard details.sfold[open]').length]);
  let n = await ex();
  ok(n[0] === N.exercises && n[1] === 0, 'the exercises are a list you can see at once, all closed', JSON.stringify(n));
  await pg.click('#E01 summary h3');
  ok((await ex())[1] === 1 && await pg.locator('#E01 textarea').isVisible(), 'a tap opens one where it stands');
  await pg.evaluate(() => window.dispatchEvent(new HashChangeEvent('hashchange'))); await pg.waitForTimeout(250);
  ok((await ex())[1] === 1, 'and it stays open when the page draws itself again');
  await pg.evaluate(() => { document.querySelector('#E02 summary h3').click(); window.dispatchEvent(new HashChangeEvent('hashchange')); }); await pg.waitForTimeout(250);
  ok((await ex())[1] === 2, 'even when that happens in the same moment as the tap');
  await go('#/exercises#E05');
  ok(await pg.locator('#E05 textarea').isVisible(), 'a link to one opens it');
  await go('#/glossary');
  const g = await pg.evaluate(() => [document.querySelectorAll('.gtable tbody tr').length, [...document.querySelectorAll('.gtable tbody strong')].every(x => /^A/i.test(x.textContent)), document.querySelectorAll('.gletters button').length]);
  ok(g[0] > 3 && g[1] && g[2] > 15, 'the glossary opens on one letter', JSON.stringify(g));
  await pg.click('.gletters button:text-is("R")');
  ok(await pg.evaluate(() => [...document.querySelectorAll('.gtable tbody strong')].every(x => /^R/i.test(x.textContent))), 'a letter shows its own terms');
  await pg.fill('.ctl input', 'token'); await pg.waitForTimeout(100);
  ok(await pg.evaluate(() => new Set([...document.querySelectorAll('.gtable tbody strong')].map(x => x.textContent[0].toUpperCase())).size > 2 && !document.querySelector('.gletters')), 'and a search looks through every letter');
  ok(await pg.evaluate(() => { const b = window.rjTheme('dark'); return b === 'dark' && getComputedStyle(document.body).backgroundColor === 'rgb(36, 27, 43)'; }), 'dark is one switch');
  await pg.goto(B + '/plan/'); const pd = await pg.evaluate(() => document.documentElement.getAttribute('data-theme'));
  await pg.goto(B + '/book/'); const bd = await pg.evaluate(() => document.documentElement.getAttribute('data-theme'));
  await pg.goto(B + '/worksheet/'); const wd = await pg.evaluate(() => document.documentElement.getAttribute('data-theme'));
  ok(pd === 'dark' && bd === 'dark' && wd === 'dark', 'and the plan, the book and the worksheet follow it', [pd, bd, wd].join());
  /* the look: chosen once, kept on the device, used by every module */
  await pg.evaluate(() => window.rjTheme('light')); await go('#/look');
  const seen = () => pg.evaluate(() => { const c = getComputedStyle(document.documentElement), d = document.documentElement.dataset; return { accent: c.getPropertyValue('--rj-accent').trim(), t: c.getPropertyValue('--rj-t-m').trim(), s: c.getPropertyValue('--rj-s4').trim(), d: [d.colour, d.text, d.space, d.theme].join() }; });
  let v = await seen();
  ok(v.accent === '#A8316F' && v.t === '1rem' && v.s === '12px', 'it starts plum, medium and compact', JSON.stringify(v));
  for (const l of ['Teal', 'Extra large', 'Roomy']) await pg.click('.rj-options label:text-is("' + l + '")');
  v = await seen();
  ok(v.accent === '#07736B' && v.t === '1.25rem' && v.s === '16px', 'colour, text size and spacing change at once', JSON.stringify(v));
  const others = [];
  for (const u of ['/app/#/glossary', '/plan/', '/worksheet/', '/book/']) { await pg.goto('about:blank'); await pg.goto(B + u); others.push((await seen()).d); }
  ok(others.every(x => x === 'teal,xlarge,roomy,light'), 'and every module uses them from its first paint', others.join(' | '));
  await pg.click('#size-up'); ok((await seen()).t === '1.25rem', 'the book’s A+ stops at the largest size');
  await pg.evaluate(() => document.getElementById('size-down').click()); ok((await seen()).d.startsWith('teal,large,'), 'and A− is the same choice, one step down', (await seen()).d);
  await go('#/look');
  ok(await pg.locator('.rj-options label:text-is("Large") input').isChecked(), 'the Look page shows what the book chose');
  await pg.click('.lookreset'); v = await seen();
  ok(v.d === ',,,light' && v.accent === '#A8316F', 'one button brings the usual look back', JSON.stringify(v));
  ok(!errs.length, 'without a page error', errs.join(' | '));
  await ctx.close();
}

await browser.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed\n');
process.exit(fail ? 1 : 0);
