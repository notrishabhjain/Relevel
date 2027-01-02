#!/usr/bin/env node
/* Structural checks on the curriculum itself.

   The block grammar is hand-authored data, and its failures are silent: a
   checkpoint pointing at a deleted question simply stops asking, two
   checkpoints sharing an id quietly overwrite each other's answers, and a
   missing comma between two block literals turns both into one hole that
   renders as nothing at all. None of that throws. This does.

   `node tools/content-check.mjs` — run by the test suite and by CI. */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { APP_FILES } from './app-files.mjs';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const file = path.join(ROOT, 'content/defaults.json');
if (!fs.existsSync(file)) { console.error('content/defaults.json missing — run the build first'); process.exit(1); }
const C = JSON.parse(fs.readFileSync(file, 'utf8'));

const problems = [];
const fail = m => problems.push(m);

const itemIds = new Set(C.items.map(i => i[0]));
const skillIds = new Set(C.skills.map(s => s.id));
const labIds = new Set(Object.keys(C.reference.LABKEYS || {}).length
  ? Object.keys(C.reference.LABKEYS)
  : ['tokenizer','receipt','temperature','chunker','meaningmap','prdial','schema','agentloop',
     'contextrot','cache','reasoning','fusion','injection','trifecta','judge','costmodel',
     'systemcard','prd','redmap','regress','approve','brief10','launchday','permmodes']);

const blocksOf = c => [
  ...(c.story || []),
  ...(c.story || []).filter(b => Array.isArray(b) && b[0] === 'do').flatMap(b => b[2] || []),
  ...(c.handson || []).flatMap(s => s.b || [])
];

/* A missing comma between two block literals does not throw. Between two
   top-level blocks it leaves a hole, which is caught below; inside a hands-on
   beat it parses as an index into the previous block instead, and the block
   simply disappears from the page. That has happened three times. */
for (const c of C.chapters)
  for (const b of c.story || [])
    if (Array.isArray(b) && b[0] === 'do')
      (b[2] || []).forEach((x, i) => {
        if (x == null)
          fail(`${c.id}: beat "${b[1]}" has an empty block at ${i}` +
               ` — a missing comma after the block before it`);
      });

/* A chapter must not go back to having a hands-on section bolted on the end.
   The whole content rule is that doing is interleaved with reading. */
for (const c of C.chapters) {
  if ((c.handson || []).length && (c.story || []).some(b => Array.isArray(b) && b[0] === 'do'))
    fail(`${c.id} has both inline hands-on beats and a separate hands-on section`);
}

/* The course used to carry an optional "same thing in real code" section, and
   the text that sold it as skippable outlived the section itself. Doing is not
   an appendix any more, and nothing may tell a reader it is. */
const SKIPPABLE = /\b(optional section|you can ignore it completely|nothing later depends on it|entirely optional|feel free to skip)\b/i;
for (const c of C.chapters)
  for (const b of blocksOf(c)) {
    const m = SKIPPABLE.exec(JSON.stringify(b));
    if (m) fail(`${c.id} still describes the hands-on work as skippable: "${m[0]}"`);
  }

const cpIds = new Map();
const asked = new Set();
let checkpoints = 0;

for (const c of C.chapters) {
  const all = blocksOf(c);
  all.forEach((b, i) => {
    /* A hole is what a missing comma between two block literals leaves behind. */
    if (b == null) return fail(`${c.id} block ${i} is empty — usually a missing comma in the source`);
    if (!Array.isArray(b)) return fail(`${c.id} block ${i} is not a block`);
    const [k] = b;
    if (k === 'q') {
      const ids = b.slice(1).flat();
      if (!ids.length) fail(`${c.id} has a checkpoint that asks nothing`);
      for (const id of ids) {
        checkpoints++;
        asked.add(id);
        if (!itemIds.has(id)) fail(`${c.id} asks ${id}, which is not in the question bank`);
      }
    } else if (k === 'pred' || k === 'try') {
      checkpoints++;
      const o = b[1] || {};
      if (!o.id) return fail(`${c.id} has a ${k} checkpoint with no id`);
      if (cpIds.has(o.id)) fail(`${o.id} is used by both ${cpIds.get(o.id)} and ${c.id}`);
      cpIds.set(o.id, c.id);
      if (k === 'pred') {
        if (!o.ask) fail(`${o.id} asks for no prediction`);
        if (!o.reveal) fail(`${o.id} never reveals the answer`);
      } else {
        if (!o.task) fail(`${o.id} sets no task`);
        if (!o.after) fail(`${o.id} has nothing to compare an answer against`);
        /* One shape for every question, so nobody has to guess what is wanted:
           who it is about, the background, one ask, a labelled field per part. */
        const plain = String(o.task || '').replace(/<[^>]+>/g, ''), WHO = ['project', 'career', 'case', 'known', 'practice', 'course'];
        if (!WHO.includes(o.about)) fail(`${o.id} does not say who it is about (one of ${WHO.join(', ')})`);
        if (!o.bg) fail(`${o.id} gives no background`);
        if (!Array.isArray(o.f) || !o.f.length || o.f.some(x => !x[0])) fail(`${o.id} has no labelled fields`);
        else if (o.f.length > 6) fail(`${o.id} asks for ${o.f.length} things; six is the most`);
        if (plain.length > 170) fail(`${o.id} asks in ${plain.length} characters; move the background into bg`);
        if (/\b(save|write|add)\b[^.]*\b(\.md|notebook of record|notepad)\b/i.test(plain)) fail(`${o.id} sends the reader to a file; the box saves itself`);
      }
    } else if (k === 'lab') {
      if (!labIds.has(b[1])) fail(`${c.id} embeds an unknown lab: ${b[1]}`);
    }
  });
}

for (const it of C.items) if (!skillIds.has(it[1])) fail(`question ${it[0]} names a skill that does not exist: ${it[1]}`);
for (const s of C.skills) if (!C.items.some(i => i[1] === s.id)) fail(`skill ${s.id} has no questions, so it can never be measured`);

/* From the story to the reader: every chapter after the first says what the team
   did and what the reader does now (src/data/bridge.mjs), in both languages. */
{
  const B = await import('../src/data/bridge.mjs');
  for (const c of C.chapters) if (c.id !== 'ch0' && !((B.YOU[c.id] || []).filter(Boolean).length === 2)) fail(`${c.id} has no "Now you" line in src/data/bridge.mjs`);
  for (let n = 1; n <= 50; n++) if (!((B.STORY[n] || []).filter(Boolean).length === 2)) fail(`story ${n} has no line in src/data/bridge.mjs`);
}
/* Every chapter should ask something. A chapter that only tells you things is
   the thing this whole design is meant to stop existing. */
const silent = C.chapters.filter(c => !blocksOf(c).some(b => Array.isArray(b) && ['q','pred','try'].includes(b[0])));

/* Reading order is position, not number: the playbook's A1–A8 come before
   Chapter 1 and B1–B8 after Chapter 34, so "comes later" means "sits later". */
const chapterNums = new Set(C.chapters.map(c => c.num));
const posOfNum = new Map(C.chapters.map((c, i) => [c.num, i]));
/* The first chapters of the core (0, 0.5, 1) and the first of Track A stand on
   nothing; every other chapter has to say what it builds on. */
const standsOnNothing = c => (typeof c.num === 'number' && c.num < 2) || c.num === 'A1';
C.chapters.forEach((c, pos) => {
  if (standsOnNothing(c)) return;
  if (!(c.needs || []).length) fail(`${c.id} does not say what it stands on`);
  for (const [what, why, ch] of c.needs || []) {
    if (!what || !why) fail(`${c.id} has an incomplete prerequisite`);
    if (ch === 'setup') continue;              // the environment, not a chapter
    if (!chapterNums.has(ch)) fail(`${c.id} points back to chapter ${ch}, which does not exist`);
    else if (posOfNum.get(ch) >= pos) fail(`${c.id} says it stands on chapter ${ch}, which comes later`);
  }
});
for (const s of C.skills)
  for (const n of s.ch || [])
    if (!chapterNums.has(n)) fail(`skill ${s.id} cites chapter ${n}, which does not exist`);

/* The Hinglish layer is keyed on the English line. Edit that line in English
   and the translation silently stops applying — the page still reads correctly,
   just in the wrong language, which is exactly the kind of failure nobody
   notices. So every key has to still exist somewhere in the content. */
/* Step size. The methodology caps a chapter at four new terms: a chapter that
   needs eight is two chapters.

   "New term" has to mean a term the chapter TEACHES, not one it mentions in
   passing. Counting mentions put ch7, ch8 and ch18 permanently over the cap
   on terms each named exactly once — ch18 was charged for Deploy, Rollback,
   Staged rollout, Model pinning and Unit economics while actually dwelling on
   two of them. Splitting those chapters would have been obeying a broken
   ruler. So a term counts against the chapter only when the chapter returns
   to it: two or more mentions. A single mention is a reference, and the
   glossary is there for exactly that.

   A term is retired from the pool as soon as any chapter mentions it, so the
   chapter that first dwells on a term already referenced earlier is not
   charged twice. */
{
  const seen = new Set();
  const terms = [...new Set((C.reference.GLOSSARY || []).map(g => g[0]))];
  const word = t => new RegExp('\\b' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'gi');
  let worst = 0;
  for (const c of C.chapters) {
    const text = JSON.stringify(c);
    const taught = terms.filter(t =>
      !seen.has(t) && (text.match(word(t)) || []).length >= 2);
    terms.forEach(t => { if (word(t).test(text)) seen.add(t); });
    /* The playbook chapters (Tracks A and B) run ten hours or more over
       several sittings, split by ['h'] headings into one idea per section.
       There the step is the section, not the chapter: each term is charged
       to the section that first mentions it, and each section gets the cap. */
    const heads = (c.story || []).filter(b => Array.isArray(b) && b[0] === 'h');
    if (c.minutes >= 120 && heads.length) {
      const sections = [[]];
      (c.story || []).forEach(b => { if (Array.isArray(b) && b[0] === 'h') sections.push([]); sections[sections.length - 1].push(b); });
      const load = sections.map(() => []);
      taught.forEach(t => {
        const i = sections.findIndex(sec => word(t).test(JSON.stringify(sec)));
        load[i < 0 ? 0 : i].push(t);
      });
      load.forEach((ts, i) => {
        worst = Math.max(worst, ts.length);
        if (ts.length > 4)
          fail(`${c.id} section ${i} teaches ${ts.length} new terms` +
               ` — the cap is four, so this is two sections: ${ts.join(', ')}`);
      });
      continue;
    }
    worst = Math.max(worst, taught.length);
    if (taught.length > 4)
      fail(`${c.id} teaches ${taught.length} new terms in one chapter` +
           ` — the cap is four, so this is two chapters: ${taught.join(', ')}`);
  }
  console.log(`steepest chapter introduces ${worst} new terms · cap is 4`);
}

const hing = C.hinglish || {};

/* The other half: every line the reader can be shown needs a Hinglish version,
   or the page mixes the two languages. This walks the same shapes app.js does,
   so the two cannot disagree about what counts as translatable. */
/* Part V and the lab-first plan blocks arrived in English and have since been
   translated, so nothing is exempt any more: every line of the course is
   walked and must carry a Hinglish line.

   The machinery below is kept rather than deleted because the next tranche of
   new content will land the same way — English first, translated after. Set
   ENGLISH_ONLY_FROM_PART to the first untranslated part number and the walk
   skips it while still protecting everything before it; set it past the last
   part, as now, and the guard covers the whole course. A part left exempt
   prints its outstanding line count on every run, so the debt cannot go
   quiet. */
const ENGLISH_ONLY_FROM_PART = 99;
const englishOnlyChapter = c => c.part >= ENGLISH_ONLY_FROM_PART;
/* Which questions belong to the English-only track. An item row carries a
   difficulty, not a chapter — a chapter claims its questions through the
   ['q', ...] blocks in its own story — so this is derived from the claims
   rather than from anything on the item itself. */
const englishOnlyItems = new Set();
{
  const claim = b => {
    if (!Array.isArray(b)) return;
    if (b[0] === 'q') b.slice(1).flat().forEach(id => englishOnlyItems.add(id));
    else if (b[0] === 'do') (b[2] || []).forEach(claim);
  };
  C.chapters.filter(englishOnlyChapter).forEach(c => (c.story || []).forEach(claim));
  /* An item asked by a translated chapter too must stay translated. */
  const elsewhere = new Set();
  const claim2 = b => {
    if (!Array.isArray(b)) return;
    if (b[0] === 'q') b.slice(1).flat().forEach(id => elsewhere.add(id));
    else if (b[0] === 'do') (b[2] || []).forEach(claim2);
  };
  C.chapters.filter(c => !englishOnlyChapter(c)).forEach(c => (c.story || []).forEach(claim2));
  elsewhere.forEach(id => englishOnlyItems.delete(id));
}
let awaiting = 0;
const countAwaiting = v => { if (typeof v === 'string' && v.trim()) awaiting++; };
const walkAwaiting = v => {
  if (typeof v === 'string') return countAwaiting(v);
  if (Array.isArray(v)) return v.forEach(walkAwaiting);
  if (v && typeof v === 'object') Object.keys(v).forEach(k => walkAwaiting(v[k]));
};

const need = new Set();
const wantAdd = v => { if (typeof v === 'string' && v.trim()) need.add(v.trim()); };
const wantWalk = v => {
  if (typeof v === 'string') return wantAdd(v);
  if (Array.isArray(v)) return v.forEach(wantWalk);
  if (v && typeof v === 'object')
    Object.keys(v).forEach(k => { if (k !== 'id' && k !== 'about') wantWalk(v[k]); });
};
const prose = b => { if (!Array.isArray(b)) return;
  if (['code', 'lab', 'q', 'embed'].includes(b[0])) return;
  /* a hands-on beat is a label plus its own blocks — the code inside stays code */
  if (b[0] === 'do') { wantAdd(b[1]); (b[2] || []).forEach(prose); return; }
  /* a v4.2 unit is ['unit', number, title, {eight rows}]. The number is an
     identifier, not prose, so it is not walked; everything else is. */
  if (b[0] === 'unit') { wantAdd(b[2]); wantWalk(b[3]); return; }
  wantWalk(b.slice(1)); };
(C.reference.PARTS || []).forEach(p => {
  if (p.n >= ENGLISH_ONLY_FROM_PART) { walkAwaiting([p.title, p.blurb]); return; }
  wantAdd(p.title); wantAdd(p.blurb);
});
C.chapters.forEach(c => {
  if (c.plan) { if (englishOnlyChapter(c)) walkAwaiting(c.plan); else wantWalk(c.plan); }
  if (englishOnlyChapter(c)) { walkAwaiting({ ...c, plan: undefined }); return; }
  (c.words || []).forEach(([t, d]) => { wantAdd(t); wantAdd(d); });
  wantAdd(c.title); wantAdd(c.concept); wantWalk(c.takeaway);
  /* three questions to ask your team (src/data/ask.js) */
  wantWalk(c.ask);
  /* the smaller questions at the end of a chapter (src/data/follow.js) */
  wantWalk(c.follow);
  { const lads = blocksOf(c).filter(b => Array.isArray(b) && b[0] === 'pred' && (b[1].ladder || []).length).map(b => b[1].ladder.length);
    if (Math.max(0, (c.follow || []).length, ...lads) < 2) fail(`${c.id} has no series of smaller questions (src/data/follow.js)`); }
  /* the capstone renders through the same translator the story does */
  if (c.capstone) { wantAdd(c.capstone.title); wantAdd(c.capstone.brief); wantAdd(c.capstone.where);
    wantWalk(c.capstone.steps); wantWalk(c.capstone.done); }
  (c.needs || []).forEach(n => { wantAdd(n[0]); wantAdd(n[1]); });
  (c.story || []).forEach(prose);
  (c.handson || []).forEach(st => { wantAdd(st.h); (st.b || []).forEach(prose); });
  /* the Check yourself quiz (Phase 3a) renders through T() too */
  if (c.selfcheck) (c.selfcheck.items || []).forEach(it => { wantAdd(it.q); wantAdd(it.why); (it.opts || []).forEach(wantAdd); });
  if (c.selfcheck && c.selfcheck.summary) wantWalk(c.selfcheck.summary);
});
C.items.forEach(([id, , , type, stem, opts, ans, why]) => {
  if (englishOnlyItems.has(id)) {
    walkAwaiting([stem, why, type === 'judge' ? ans : opts]); return;
  }
  wantAdd(stem); wantAdd(why);
  if (type === 'judge') wantAdd(ans);
  else if (type !== 'num') wantWalk(opts);
});
const SU = C.reference.SETUP || {};
wantAdd(SU.title); wantAdd(SU.blurb); wantAdd(SU.oneline);
(SU.sections || []).forEach(x => { wantAdd(x.h); (x.b || []).forEach(prose); });
wantWalk(SU.trouble);
(C.reference.DOMAINS || []).forEach(d => wantAdd(d.blurb));
C.skills.forEach(x => { wantAdd(x.core); wantWalk(x.L); });
(C.reference.LEVEL_NAMES || []).forEach(wantAdd);
/* learning paths and the placement quiz (src/data/paths.js) */
(C.reference.PATHS || []).forEach(p => { wantAdd(p.title); wantAdd(p.who); });
(C.reference.PLACEMENT || []).forEach(x => { wantAdd(x.q); wantWalk(x.o); });
/* Labs live in code rather than in the content rows. */
/* One reset path, and only one.

   Reset was reported broken three times. Twice the report was right and I was
   fixing the wrong thing: there were TWO reset buttons — "Reset everything" on
   #/progress and the red "Erase all progress" under the heading "Reset" on
   #/data — and the second one cleared localStorage and reloaded, which the
   signed-in account then restored on the next boot. Fixing one and testing
   that same one is how it survived two rounds.

   So: anything that offers to reset routes through RESET_EVERYTHING, and
   nothing outside the store itself deletes the progress key. */
{
  const srcs = fs.readdirSync(path.join(ROOT, 'src'))
    .filter(f => f.endsWith('.js'))
    .map(f => [f, fs.readFileSync(path.join(ROOT, 'src', f), 'utf8')]);
  for (const [name, src] of srcs) {
    if (/removeItem\s*\(\s*(window\.)?STORE\.KEY/.test(src))
      fail(`src/${name} deletes the progress key directly — progress also lives` +
           ' in the account and the gist, so clearing one store is the bug that' +
           ' made reset look broken. Call window.RESET_EVERYTHING() instead.');
  }
  /* Every button that says it resets must actually call the shared reset. */
  for (const [name, src] of srcs) {
    const re = /h\('button'[\s\S]{0,400}?'((?:Erase|Reset)[^']*)'\)/g;
    let m;
    while ((m = re.exec(src))) {
      const decl = m[0];
      if (/Reset order/.test(decl)) continue;           // re-ordering a drill, not progress
      if (!/RESET_EVERYTHING|resetEverything/.test(decl))
        fail(`src/${name}: the "${m[1]}" button does not call the shared reset` +
             ' — a second reset path is what left the real button broken twice.');
    }
  }
}

const labsSrc = fs.readFileSync(path.join(ROOT, 'src/labs.js'), 'utf8') + fs.readFileSync(path.join(ROOT, 'src/labs2.js'), 'utf8');
for (const m of labsSrc.matchAll(/\b(?:title|note):\s*'((?:[^'\\]|\\.)*)'/g))
  wantAdd(m[1].replace(/\\(['\\])/g, '$1'));
(C.reference.GLOSSARY || []).forEach(x => wantAdd(x[1]));
/* Interview practice (src/data/interview.js): its groups, questions and points render through T(). */
{
  const W = {}; new Function('window', fs.readFileSync(path.join(ROOT, 'src/data/interview.js'), 'utf8'))(W);
  (W.INTERVIEW.groups || []).forEach(g => wantAdd(g[1]));
  (W.INTERVIEW.questions || []).forEach(q => { wantAdd(q.q); (q.covers || []).forEach(wantAdd); });
}
/* The course atlas (src/data/atlas.js): eras, passes, hops and the why-lines render through T(),
   and every chapter needs a place on it. */
{
  const W = {}; new Function('window', fs.readFileSync(path.join(ROOT, 'src/data/atlas.js'), 'utf8'))(W);
  const AT = W.ATLAS;
  AT.eras.forEach(e => ['when', 'name', 'what', 'broke', 'led'].forEach(k => wantAdd(e[k])));
  wantAdd(AT.wrap.name); wantAdd(AT.wrap.what);
  AT.passes.forEach(p => { wantAdd(p.name); wantAdd(p.what); });
  AT.hops.forEach(x => { wantAdd(x.name); wantAdd(x.what); });
  Object.values(AT.why).forEach(wantAdd); Object.values(AT.labels).forEach(wantAdd);
  const hops = new Set(AT.hops.map(x => x.id)), eras = new Set(AT.eras.map(e => e.id).concat('w'));
  C.chapters.forEach(c => {
    const pl = AT.chapters[c.id];
    if (!pl) fail(`chapter ${c.id} has no place on the course atlas (src/data/atlas.js)`);
    else if (!eras.has(pl[0]) || !hops.has(pl[1])) fail(`chapter ${c.id}: atlas place ${pl} names an unknown era or hop`);
  });
  Object.keys(AT.chapters).forEach(id => { if (!C.chapters.some(c => c.id === id)) fail(`atlas names chapter ${id}, which does not exist`); });
}
/* The boss levels and the glossary families and cheat sheets (src/data/scenarios.js, src/data/play.js). */
{
  const W = {}; new Function('window', fs.readFileSync(path.join(ROOT, 'src/data/scenarios.js'), 'utf8'))(W);
  new Function('window', fs.readFileSync(path.join(ROOT, 'src/data/play.js'), 'utf8'))(W);
  W.SCENARIOS.forEach(sc => { wantAdd(sc.title); wantAdd(sc.badge); wantAdd(sc.brief);
    sc.steps.forEach(st => { wantAdd(st.q); st.opts.forEach(o => { wantAdd(o.t); wantAdd(o.why); }); });
    if (sc.steps.filter(st => st.opts.filter(o => o.best).length !== 1).length) fail(`boss level ${sc.id}: every decision needs exactly one best choice`);
    if (sc.steps.length < 5 || sc.steps.length > 7) fail(`boss level ${sc.id}: five to seven decisions, not ${sc.steps.length}`); });
  Object.values(W.SCENARIO_UI.meters).forEach(wantAdd);
  const terms = new Set((C.reference.GLOSSARY || []).map(g => g[0]));
  W.PLAY.clusters.forEach(c => { wantAdd(c.name); c.terms.forEach(([t, line, pic]) => { if (!terms.has(t)) fail(`glossary family ${c.id}: "${t}" is not a glossary term`); wantAdd(line); wantAdd(pic); }); });
  Object.values(W.PLAY.cheats).forEach(c => { c.models.forEach(wantAdd); c.ask.forEach(wantAdd); });
  Object.values(W.PLAY.ui).forEach(wantAdd); Object.values(W.PLAY.guards || {}).forEach(wantAdd);
}
/* The appendices and the parking-lot page render through the same translator
   the chapters do. They were rendering in English with Hinglish on, which
   looked exactly like the language switch being broken. */
const AP = C.reference.APPENDIX || {};
(AP.competency || []).forEach(wantAdd);
(AP.review || []).forEach(wantAdd);
(AP.columns || []).forEach(col => (Array.isArray(col) ? col.forEach(wantAdd) : wantAdd(col)));
(AP.sources || []).forEach(([who, what]) => { wantAdd(who); wantAdd(what); });
/* The v4.2 appendices: a study map, a 22-row artifact tracker, nine fillable
   templates, a question bank and the exit test. Every one of these renders
   through T(), including the placeholder inside each template field — a form
   whose labels translate and whose hints do not is worse than one that does
   neither, because it looks finished. */
(AP.studymap || []).forEach(b => { wantAdd(b.when); wantAdd(b.focus); wantAdd(b.evidence); });
(AP.artifacts || []).forEach(([, title, detail]) => { wantAdd(title); wantAdd(detail); });
(AP.templates || []).forEach(t => {
  wantAdd(t.name); wantAdd(t.why);
  (t.fields || []).forEach(([label, hint]) => { wantAdd(label); if (hint) wantAdd(hint); });
});
(AP.questions || []).forEach(wantAdd);
(AP.exit || []).forEach(wantAdd);
if (AP.exitNote) wantAdd(AP.exitNote);

/* Every artifact must name a chapter that exists and a template that exists,
   and every template must name a chapter. A chip pointing at a chapter id that
   was renamed renders as a link that silently goes nowhere. */
{
  const chIds = new Set(C.chapters.map(c => c.id));
  const tplKeys = new Set((AP.templates || []).map(t => t.key));
  for (const b of AP.studymap || [])
    for (const id of b.chs || [])
      if (!chIds.has(id)) fail(`study map block "${b.when}" points at unknown chapter ${id}`);
  for (const a of AP.artifacts || []) {
    if (!chIds.has(a[3])) fail(`artifact ${a[0]} ("${a[1]}") points at unknown chapter ${a[3]}`);
    if (!tplKeys.has(a[4])) fail(`artifact ${a[0]} ("${a[1]}") points at unknown template ${a[4]}`);
  }
  for (const t of AP.templates || [])
    if (!chIds.has(t.ch)) fail(`template ${t.key} points at unknown chapter ${t.ch}`);
  /* A template has to be reachable from the reading, not only from the index
     of templates — otherwise it is a form nobody is ever sent to. Two routes
     count: an artifact names it, or the chapter it belongs to offers it. The
     vendor scorecard has no artifact row in the book's own index and is
     reached the second way, which is why this is reachability rather than
     "every template shapes an artifact". */
  const used = new Set((AP.artifacts || []).map(a => a[4]));
  const offered = new Set((AP.templates || []).filter(t => chIds.has(t.ch)).map(t => t.key));
  for (const t of AP.templates || [])
    if (!used.has(t.key) && !offered.has(t.key))
      fail(`template ${t.key} ("${t.name}") is unreachable — no artifact names it` +
           ' and no chapter offers it');
}
(C.reference.LATER || []).forEach(l => { wantAdd(l.t); wantAdd(l.note); });

/* The project page. Every sentence is prose and must translate, except what is
   data on purpose: the starter sentences (some are in Devanagari and the Hindi
   one has to stay Hindi), the made-up ID examples, and the chapter lists. */
{
  const P = C.reference.PROJECT;
  if (!P || !Array.isArray(P.stages) || !P.stages.length) {
    fail('the project page has no stages — C.reference.PROJECT is missing or empty');
  } else {
    wantAdd(P.eyebrow); wantAdd(P.title); wantWalk(P.lead);
    wantAdd(P.why.title); wantWalk(P.why.paras);
    wantAdd(P.notThis.title); wantWalk(P.notThis.paras);
    wantAdd(P.how.title); wantAdd(P.how.intro); wantWalk(P.how.flow);
    P.how.parts.forEach(x => { wantAdd(x.name); wantAdd(x.tech); wantAdd(x.plain); wantAdd(x.body); });
    ['title', 'intro', 'inTitle', 'designedTitle', 'laterTitle'].forEach(k => wantAdd(P.scope[k]));
    ['inItems', 'designedItems', 'laterItems'].forEach(k => wantWalk(P.scope[k]));
    wantAdd(P.ids.title); wantAdd(P.ids.intro); wantWalk(P.ids.head);
    P.ids.rows.forEach(r => { wantAdd(r[0]); wantAdd(r[2]); });
    wantAdd(P.samples.title); wantAdd(P.samples.intro); wantWalk(P.samples.head);
    P.samples.rows.forEach(r => { wantAdd(r[1]); wantAdd(r[3]); });
    wantAdd(P.answerKey.title); wantWalk(P.answerKey.paras); wantWalk(P.answerKey.versionsHead);
    P.answerKey.versions.forEach(r => { wantAdd(r[2]); wantAdd(r[3]); });
    wantAdd(P.answerKey.trickyTitle); wantWalk(P.answerKey.tricky);
    wantAdd(P.reading.title); wantWalk(P.reading.paras);
    wantAdd(P.stagesTitle); wantAdd(P.stagesIntro);
    P.stages.forEach(st => { wantAdd(st.title); wantAdd(st.plain); wantWalk(st.endWith); });
    wantAdd(P.wordsTitle);
    P.words.forEach(([t, d]) => { wantAdd(t); wantAdd(d); });

    /* The course is one path. Every chapter belongs to a part that exists, and
       a part's chapters sit next to each other in reading order, because the
       sidebar, the course map and the dashboard all list the parts in the order
       they first appear. A chapter filed under a part that is listed elsewhere
       would be read out of sequence, or twice. */
    {
      const partNs = new Set((C.reference.PARTS || []).map(p => p.n));
      const closed = new Set();
      let openPart = null;
      for (const c of C.chapters) {
        if (!partNs.has(c.part)) fail(`chapter ${c.id} is in part ${c.part}, which is not defined`);
        if (c.part !== openPart) {
          if (closed.has(c.part)) fail(`part ${c.part} is split: chapter ${c.id} (${c.num}) returns to it after another part began`);
          if (openPart !== null) closed.add(openPart);
          openPart = c.part;
        }
      }
      for (const p of C.reference.PARTS || [])
        if (!C.chapters.some(c => c.part === p.n)) fail(`part ${p.n} (${p.title}) has no chapters`);
    }

    /* A chapter belongs to exactly one stage, the stages follow reading order,
       and every chapter that ends in a capstone is in one — otherwise the
       capstone cannot say which part of the project it answers. */
    const order = new Map(C.chapters.map((c, i) => [c.id, i]));
    const seen = new Map();
    let last = -1;
    for (const st of P.stages) {
      if (!st.id || !st.title || !st.plain || !(st.endWith || []).length)
        fail(`project stage ${st.id || '?'} is missing an id, title, plain description or hand-in list`);
      for (const id of st.chapters || []) {
        if (!order.has(id)) { fail(`project stage ${st.id} lists unknown chapter ${id}`); continue; }
        if (seen.has(id)) fail(`chapter ${id} is in two project stages (${seen.get(id)} and ${st.id})`);
        seen.set(id, st.id);
        if (order.get(id) < last)
          fail(`project stage ${st.id}: chapter ${id} is out of reading order`);
        last = Math.max(last, order.get(id));
      }
    }
    for (const c of C.chapters)
      if (c.capstone && !seen.has(c.id))
        fail(`chapter ${c.id} has a capstone but is in no project stage`);
  }
}

/* Hinglish is Hindi written in the Roman alphabet. A Devanagari character in
   a translation is always a typing slip — it has happened twice — and it reads
   as a broken glyph mid-word rather than as an error anybody would report. */
const devanagari = Object.entries(hing)
  .filter(([, v]) => /[\u0900-\u097F]/.test(String(v)))
  .map(([, v]) => (String(v).match(/\S*[\u0900-\u097F]\S*/) || [''])[0]);
if (devanagari.length)
  fail(`${devanagari.length} Hinglish line(s) contain Devanagari characters` +
       ` — first: "${devanagari[0]}"`);

/* The course talks to the reader as "aap" (docs/simple-language.md). The
   slip that crept in most during the simple-words rewrite was the "tum" form
   of "think of…", Socho, where the reader is addressed: it is always
   Sochiye. (Other tum forms, like karo, are right inside a quoted
   instruction to a model, so only this one is a rule.) */
const tumForm = Object.entries(hing)
  .filter(([, v]) => /\b[Ss]ocho\b/.test(String(v)))
  .map(([, v]) => (String(v).match(/.{0,30}\b[Ss]ocho\b.{0,20}/) || [''])[0]);
if (tumForm.length)
  fail(`${tumForm.length} Hinglish line(s) say "Socho" to the reader; the course uses "aap": Sochiye` +
       ` — first: "${tumForm[0]}"`);

/* Check yourself (audit plan, Phase 3a). The basics chapters each carry a
   short quiz: 5 to 8 questions, four options, one right answer, a reason,
   and a pointer to the part of the chapter that teaches it. A pointer must
   name a real heading or unit of that chapter, or the "read these parts"
   advice sends the learner nowhere. The right answers must not all sit in
   one position, or the quiz can be passed without reading it. */
{
  const BASICS = ['a1g', 'a4s', 'chpy', 'ch8f'];
  /* Phase 3b: every Track A and B product chapter has a refresher. */
  for (const c of C.chapters.filter(x => /^[ab]\d+$/.test(x.id) && !BASICS.includes(x.id)))
    if (!c.selfcheck || c.selfcheck.kind !== 'refresher') fail(`${c.id}: a Track A or B chapter needs a refresher quiz`);
  const plain = s => String(s).replace(/<[^>]+>/g, '');
  for (const id of BASICS) {
    const c = C.chapters.find(x => x.id === id);
    if (!c || !c.selfcheck) { fail(`${id}: a basics chapter needs a Check yourself quiz (selfcheck)`); continue; }
  }
  for (const c of C.chapters.filter(x => x.selfcheck)) {
    const sc = c.selfcheck, items = sc.items || [];
    if (sc.pass !== 0.8) fail(`${c.id}: the Check yourself pass mark must be 0.8, not ${sc.pass}`);
    if (items.length < 5 || items.length > 8) fail(`${c.id}: the Check yourself quiz has ${items.length} questions; it needs 5 to 8`);
    const secs = new Set();
    (c.story || []).forEach(b => { if (Array.isArray(b) && b[0] === 'h') secs.add(plain(b[1])); if (Array.isArray(b) && b[0] === 'unit') secs.add(b[1]); });
    items.forEach((it, i) => {
      if (!it.q || !it.why || !Array.isArray(it.opts) || it.opts.length !== 4) fail(`${c.id} check ${i + 1}: needs a question, four options and a reason`);
      if (!(Number.isInteger(it.a) && it.a >= 0 && it.a < (it.opts || []).length)) fail(`${c.id} check ${i + 1}: the answer index is out of range`);
      if (new Set(it.opts || []).size !== (it.opts || []).length) fail(`${c.id} check ${i + 1}: two options are the same`);
      if (it.see && !secs.has(it.see)) fail(`${c.id} check ${i + 1}: "${it.see}" is not a heading or unit of the chapter`);
    });
    if (items.length && new Set(items.map(it => it.a)).size < 3) fail(`${c.id}: the right answers sit in fewer than three positions`);
    if (sc.kind === 'refresher') {
      const ai = items.filter(it => it.ai).length;
      if (ai < 2) fail(`${c.id}: a refresher needs at least 2 questions on what changes when AI is involved (has ${ai})`);
      const sum = sc.summary || {};
      if (!(sum.core || []).length) fail(`${c.id}: a refresher needs its one-page summary`);
      if ((sum.ai || []).length < 2) fail(`${c.id}: the summary needs a "What changes when AI is involved" section of at least 2 points`);
    }
  }
}

/* Phase 4 batch 2b. 4.11: the chapters where an AI part usually joins an
   existing product each say so, and point to C3. 4.10: each Track C
   competency on the worksheet links to a real Track C chapter. */
{
  const BROWN = ['ch7', 'ch8', 'ch9', 'ch12', 'ch16', 'ch18', 'ch20'];
  for (const id of BROWN) {
    const c = C.chapters.find(x => x.id === id);
    const box = c && (c.story || []).find(b => Array.isArray(b) && b[0] === 'c' && b[1] === 'Adding this to an existing product?');
    if (!box) fail(`${id}: needs the "Adding this to an existing product?" callout (4.11)`);
    else if (!/#\/ch\/c3/.test(box[2])) fail(`${id}: the brownfield callout must point to C3`);
  }
  const AP2 = C.reference.APPENDIX || {}, links = AP2.competencyCh || {};
  const trackC = new Set(C.chapters.filter(c => c.part === 8).map(c => c.id));
  if (Object.keys(links).length < 4) fail('the competency worksheet needs its four Track C competencies (4.10)');
  for (const [row, id] of Object.entries(links)) {
    if (!(AP2.competency || []).includes(row)) fail(`competency "${row}" is linked but not on the worksheet`);
    if (!trackC.has(id)) fail(`competency "${row}" links to ${id}, which is not a Track C chapter`);
  }
}

/* Fast-moving facts carry a date (audit plan, Phase 2). Each chapter that
   teaches a rule, a standard, a price or a serving number has a callout
   titled "Last verified: <Month> <Year>", and Appendix E gives every dated
   source the same kind of month. A reader can then tell how old a fact is. */
{
  const DATED = ['ch115', 'ch14', 'ch15', 'ch165', 'ch17', 'ch16e', 'ch18s'];
  const STAMP = /^Last verified: (January|February|March|April|May|June|July|August|September|October|November|December) 20\d\d$/;
  for (const id of DATED) {
    const c = C.chapters.find(x => x.id === id);
    if (!c) { fail(`${id}: missing, but it should carry a "Last verified" stamp`); continue; }
    if (!(c.story || []).some(b => Array.isArray(b) && b[0] === 'c' && STAMP.test(b[1])))
      fail(`${id}: no "Last verified: <Month> <Year>" callout on its dated facts`);
  }
  const dated = ((C.reference.APPENDIX || {}).sources || []).filter(s => s.length > 3);
  if (dated.length < 10) fail(`Appendix E has ${dated.length} dated source(s); the Phase 2 facts need theirs`);
  for (const s of dated)
    if (!/^(January|February|March|April|May|June|July|August|September|October|November|December) 20\d\d$/.test(s[3]))
      fail(`Appendix E: "${s[1]}" has a bad date "${s[3]}"`);
}

/* The app's own words: every literal T('…') in the interface code needs its
   Hinglish too. Thirty labels and help texts once showed English inside the
   Hinglish view because nothing checked this side. */
{
  const UI = ['src/player.js', 'src/answers.js', 'src/rewards.js', 'src/finaltest.js', 'src/focus.js', 'src/tutor.js', ...APP_FILES, 'src/atlas.js', 'src/play.js', 'src/views.js', 'src/sheets.js', 'src/labs.js', 'src/studio.js', 'src/engine.js', 'src/playground.js', 'src/install.js', 'src/aigp.js'];
  const missing = [];
  for (const f of UI) {
    if (!fs.existsSync(path.join(ROOT, f))) continue;
    const src = fs.readFileSync(path.join(ROOT, f), 'utf8');
    for (const m of src.matchAll(/\bT\(\s*'((?:[^'\\]|\\.)+)'\s*\)/g)) {
      let k; try { k = Function("return '" + m[1] + "'")(); } catch (e) { continue; }
      if (hing[k.trim()] === undefined) missing.push(f.replace('src/', '') + ': ' + k);
    }
  }
  if (missing.length && process.env.HING_MISSING_OUT) fs.appendFileSync(process.env.HING_MISSING_OUT, missing.map(m => m.replace(/^[^:]+: /, '')).join('\n') + '\n');
  if (missing.length) fail(`${missing.length} interface line(s) have no Hinglish — first: "${missing[0].slice(0, 80)}"`);
}

const untranslated = [...need].filter(k => hing[k] === undefined);
if (untranslated.length && process.env.HING_MISSING_OUT) fs.appendFileSync(process.env.HING_MISSING_OUT, untranslated.join('\n') + '\n');
/* Lines rewritten in English that are waiting for their Hinglish. The owner asked
   for the English course to be put right first (Dec 2026), so these are listed by
   name in tools/hing-pending.json: they show in English on a Hinglish page, the
   count is printed on every run, and no line outside the list may join them.
   `HING_PENDING=write node tools/content-check.mjs` rewrites the list. */
const PENDING_FILE = path.join(ROOT, 'tools/hing-pending.json');
if (process.env.HING_PENDING === 'write') fs.writeFileSync(PENDING_FILE, JSON.stringify(untranslated, null, 1) + '\n');
const pending = new Set(fs.existsSync(PENDING_FILE) ? JSON.parse(fs.readFileSync(PENDING_FILE, 'utf8')) : []);
const unlisted = untranslated.filter(k => !pending.has(k)), waiting = new Set(untranslated), settled = [...pending].filter(k => !waiting.has(k));
if (pending.size) console.log(`${pending.size} rewritten line(s) wait for their Hinglish (tools/hing-pending.json)`);
if (settled.length) fail(`${settled.length} line(s) in tools/hing-pending.json are translated or gone; run HING_PENDING=write node tools/content-check.mjs`);
if (unlisted.length) {
  fail(`${unlisted.length} line(s) of ${need.size} have no Hinglish translation` +
       ` — first: "${unlisted[0].slice(0, 70)}…"`);
}
/* The haystack must not contain the translation map, whose keys are the very
   strings being tested: with C.hinglish in here every key matched itself and
   this check could never fail. */
const { hinglish: _translations, ...contentWithoutTranslations } = C;
/* Stale translations: a key whose English no longer appears anywhere, so the
   lookup can never fire and the page silently falls back to English. That is
   the failure this catches — a small edit to a line of English quietly turns
   off its translation, and nothing else would report it.

   Two things this check got wrong before and must not get wrong again:

   - It searched the whole content bundle, which CONTAINS the translation map,
     so every key matched itself and the check could never fail at all.
   - A substring search over raw source is too blunt: it missed a live line
     whose English is assembled in code, and source writes an em dash as the
     six characters \u2014 while the key holds the character.

   So the content side is tested against `need` — the set this file already
   built by walking the real structures, which is exactly the strings that
   render and ask for translation — and only the chrome, which is literals in
   code, falls back to a text search, with the escapes decoded first. */
const ROUTE_WEEKS = +((fs.readFileSync(path.join(ROOT, 'src/data/route.mjs'), 'utf8').match(/"weeks": (\d+)/) || [])[1] || 0);
const unescapeU = s => s.replace(/\\u([0-9a-fA-F]{4})/g,
  (_, h) => String.fromCharCode(parseInt(h, 16)));
/* views.js wraps T() as TR() and studio.js carries chrome of its own; leaving
   either out reports live translations as dead. */
const chrome = ['src/player.js', 'src/answers.js', 'src/labs.js', 'src/labs2.js', 'src/tutor.js', 'src/finaltest.js', 'src/focus.js', 'src/rewards.js', 'src/data/whatsnew.mjs', ...APP_FILES, 'src/atlas.js', 'src/play.js', 'src/views.js', 'src/studio.js', 'src/engine.js', 'src/pyrun.js', 'src/playground.js', 'src/llm.js', 'src/sheets.js', 'src/recorder.js', 'src/aigp.js', 'src/data/route.mjs', 'src/data/thread.mjs', 'plan/data.mjs', 'plan/ship.md']
  /* the plan's Markdown writes the route length as {{weeks}}; the build fills it in */
  .map(f => unescapeU(fs.readFileSync(path.join(ROOT, f), 'utf8')).replace(/\{\{weeks\}\}/g, String(ROUTE_WEEKS))).join('');
const stale = Object.keys(hing).filter(k => !need.has(k) && !chrome.includes(k));
/* tools/hing-prune.mjs asks for the list, to remove those keys from the source */
if (process.env.HING_STALE_OUT) fs.writeFileSync(process.env.HING_STALE_OUT, JSON.stringify(stale));
if (stale.length) {
  fail(`${stale.length} Hinglish translation(s) key off English that no longer appears in the course` +
       ` — first: "${stale[0].slice(0, 70)}…"`);
}

/* The certificate's areas are the skill domains, its exit test is the page's, and
   every skill can reach the top level (four questions, one of them analysis). */
{
  const { CERT } = await import('../src/data/cert.mjs');
  const area = id => { const n = +id.slice(1); return (CERT.competencies.find(c => n >= c[2] && n <= c[3]) || [])[0]; };
  for (const s of C.skills) if (area(s.id) !== s.d) fail(`${s.id} is in ${s.d} but the certificate counts it in ${area(s.id)}`);
  if (CERT.exitN !== C.reference.APPENDIX.exit.length) fail(`the certificate asks for ${CERT.exitN} exit abilities; the exit test has ${C.reference.APPENDIX.exit.length}`);
  for (const s of C.skills) if (!C.items.some(i => i[1] === s.id && ['num', 'text', 'judge'].includes(i[3]))) fail(`${s.id} has no question the learner answers from memory`);
  for (const i of C.items) for (const x of i[8] || []) if (!skillIds.has(x) || x === i[1]) fail(`mixed question ${i[0]} names a bad extra skill: ${x}`);
  { const mixed = C.items.filter(i => (i[8] || []).length).length, n = C.skills.length + Math.min(6, mixed); if (mixed < 6 || n < CERT.testN) fail(`the final test has ${n} questions, ${mixed} of them mixed; it needs ${CERT.testN}, with six mixed`); }
  for (const s of C.skills) { const q = C.items.filter(i => i[1] === s.id);
    if (q.length < 4 || !q.some(i => i[2] >= 3)) fail(`${s.id} cannot reach the top level: ${q.length} question(s), ${q.filter(i => i[2] >= 3).length} at analysis level`); }
}
console.log(`${C.chapters.length} chapters · ${C.items.length} questions · ${C.skills.length} skills`);
console.log(`${need.size - untranslated.length} of ${need.size} lines carry a Hinglish translation`);
if (awaiting)
  console.log(`${awaiting} line(s) are English-only, awaiting translation`);
console.log(`${checkpoints} checkpoints across the reading · ${asked.size} of the bank asked in a chapter`);
if (silent.length) console.log(`chapters with no checkpoints yet: ${silent.map(c => c.num).join(', ')}`);
if (problems.length) {
  console.error('\n' + problems.length + ' problem(s):');
  problems.forEach(p => console.error('  ' + p));
  process.exit(1);
}
console.log('content is structurally sound');
