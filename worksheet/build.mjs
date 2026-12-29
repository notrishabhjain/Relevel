/* The worksheet: the whole course on one page, arranged by topic, at
   /worksheet/ (English) and /worksheet/hi/ (Hinglish).

   Nothing on it is typed twice. Each topic is one stage of the project
   (src/data/project.js), and gathers from the three portals:
     - the app chapters of that stage, with their hands-on exercises and
       project task (src/data/part*.js)
     - the book chapters whose course list starts with one of them (book/)
     - the plan weeks they fall in, with the look-back and try steps
       (src/data/route.mjs)
     - the stage's own description and deliverables, the further reading,
       the glossary words, and what the topic builds on (each chapter's needs)
   Topic 0, "Before you start", adds the prerequisites checklist from
   worksheet/data.mjs, where the topic headings also live.

   check() fails the build unless every app chapter, every book chapter and
   every step of the route appears on the page exactly once. So a chapter
   added anywhere shows up here, or the build says why it cannot. */
import fs from 'node:fs';
import p from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { MODULE, ICON as BAR_ICON, THEME_HEAD } from '../src/shell.mjs';
import { loadBook } from '../book/build.mjs';
import { WEEKS, STEPS, START, COUNTS, EXP_WEEKS, MONTHS } from '../src/data/route.mjs';
import { TOPICS, TRY_TOPIC, DELIVERY_TOPIC, BEFORE, UI } from './data.mjs';
import { WHATSNEW, sectionsOf, sectionId } from '../src/data/whatsnew.mjs';
import { THREAD } from '../src/data/thread.mjs';
import { CSS as PLAN_CSS } from '../plan/build.mjs';

const HERE = p.dirname(fileURLToPath(import.meta.url));
/* Track C, the optional block (audit plan, 4.13): its chapters in the app and
   its chapters in the book, outside the core topics and their ticks. */
const trackCSection = (M, L, hi, base) => !M.trackC || !M.trackC.chapters.length ? '' :
  `<details class="sub trackc" id="trackc"><summary>${esc(L.trackCTitle)}</summary>
<p class="intro">${esc(L.trackCLead)}</p>
<ul class="rd">${M.trackC.chapters.map(c => `<li><a href="${base}app/#/ch/${c.id}" data-tc="${c.id}">${esc(c.num + '. ' + (hi ? c.titleHi : c.title))}</a></li>`).join('')}</ul>
<ul class="rd">${M.trackC.books.map(b => `<li><a href="${base}book/${hi ? 'hi/' : ''}${b.file}">${esc(L.book + ' ' + b.n + ': ' + (hi ? b.titleHi : b.title))}</a></li>`).join('')}</ul>
</details>`;
/* Hours a week on each route (audit plan, 3.4), from the route's own minutes. */
const hoursLine = L => L.hours.replace('{weeks}', WEEKS.length).replace('{avg}', COUNTS.routes.full.hours.avg)
  .replace('{max}', COUNTS.routes.full.hours.max).replace('{xweeks}', EXP_WEEKS.length).replace('{xavg}', COUNTS.routes.experienced.hours.avg);
const READING = (() => {
  const ctx = { window: {} }; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(p.join(HERE, '../src/data/reading.js'), 'utf8'), ctx);
  return ctx.window.READING || {};
})();

const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/* Course text carries a little inline HTML (<strong>, <code>, <em>). Keep those
   and drop anything else, so a line reads the same here as in the app. */
const rich = s => String(s == null ? '' : s).replace(/<(?!\/?(strong|em|code|b|i)>)[^>]*>/g, '');
const plain = s => String(s == null ? '' : s).replace(/<[^>]+>/g, '');
/* the line of the story a topic opens on: the first sentence of its first story (Dec 2026, "topics follow a storyline") */
const firstLine = t => { const x = plain(t).replace(/\s+/g, ' ').trim(), m = x.match(/^.{12,200}?[.!?](\s|$)/); return m ? m[0].trim() : x; };
const topicHook = (t, hi) => { const b = t.reads.find(r => r.n) || t.reads[0]; return b ? firstLine(hi ? b.summaryHi || b.summary : b.summary) : ''; };
/* the course's figures (src/data/figs-*.js), drawn in the page by /figs.js */
const FIG = (() => {
  const ctx = { window: {} }; vm.createContext(ctx);
  for (const f of ['figs-a.js', 'figs-core.js', 'figs-b.js']) vm.runInContext(fs.readFileSync(p.join(HERE, '../src/data/' + f), 'utf8'), ctx);
  return { data: ctx.window.FIGDATA || {}, place: ctx.window.FIGPLACE || {} };
})();

/* ---------- the model of the page ---------- */
export function model(root, C) {
  const H = C.hinglish || {};
  const stages = C.reference.PROJECT.stages;
  /* Six Track C chapters are core steps and sit in the topic they belong to
     (DELIVERY_TOPIC). The two that stay optional have their own section at the
     end of the page. */
  const core = new Set(STEPS.filter(s => s.kind === 'chapter').map(s => s.ch));
  const trackCIds = new Set(C.chapters.filter(c => !core.has(c.id)).map(c => c.id));
  const chapters = C.chapters.filter(c => core.has(c.id));
  const byId = Object.fromEntries(chapters.map(c => [c.id, c]));
  const byNum = Object.fromEntries(chapters.map(c => [String(c.num), c]));
  if (stages.length !== TOPICS.length - 1) throw new Error(`worksheet: ${TOPICS.length - 1} topics for ${stages.length} project stages`);

  /* app chapter -> topic. A chapter no stage names (a short bridge chapter such
     as 0.8 or A1.5) goes with the next chapter in reading order. */
  const topicOf = { ch0: 't0', ...DELIVERY_TOPIC };
  stages.forEach((s, i) => s.chapters.forEach(id => { topicOf[id] = 't' + (i + 1); }));
  for (let i = chapters.length - 1; i >= 0; i--) {
    const id = chapters[i].id;
    if (topicOf[id]) continue;
    let j = i + 1; while (j < chapters.length && !topicOf[chapters[j].id]) j++;
    if (j >= chapters.length) throw new Error(`worksheet: chapter ${id} has no topic`);
    topicOf[id] = topicOf[chapters[j].id];
  }

  const en = loadBook(p.join(root, 'book'));
  const hiRoot = p.join(root, 'book/hi');
  const hi = fs.existsSync(p.join(hiRoot, 'book.json')) ? loadBook(hiRoot) : null;
  const hiOf = {};
  if (hi) for (const c of [hi.preface, ...hi.chapters, hi.afterword].filter(Boolean)) hiOf[c.file] = c;
  const isTrackCBook = b => (b.course || []).length && b.course.every(id => trackCIds.has(id));
  const trackCBooks = en.chapters.filter(isTrackCBook);
  const books = [en.preface, ...en.chapters.filter(b => !isTrackCBook(b)), en.afterword].filter(Boolean);
  const bookTopic = {};
  for (const b of books) {
    if (b === en.preface) bookTopic[b.file] = 't0';
    else if (b === en.afterword) bookTopic[b.file] = TOPICS[TOPICS.length - 1].id;
    else {
      const first = (b.course || []).find(id => topicOf[id]);
      if (!first) throw new Error(`worksheet: book chapter ${b.file} names no course chapter`);
      bookTopic[b.file] = topicOf[first];
    }
  }

  for (const s of STEPS) if (s.kind === 'try' && !TRY_TOPIC[s.id]) throw new Error(`worksheet: route step ${s.id} has no topic in worksheet/data.mjs TRY_TOPIC`);
  const stepTopic = s => s.kind === 'chapter' ? topicOf[s.ch] : s.kind === 'read' ? bookTopic[s.book] : s.kind === 'try' ? TRY_TOPIC[s.id] : null;
  const order = new Map(STEPS.map((s, i) => [s.id, i]));

  /* each week's look-back belongs to the topic the week ends in */
  const weekOwner = {};
  for (const w of WEEKS) {
    const last = [...w.steps].reverse().find(s => s.kind !== 'look');
    weekOwner[w.n] = last ? stepTopic(last) : null;
  }

  const idx = t => TOPICS.findIndex(x => x.id === t);
  const topics = TOPICS.map((T, ti) => {
    const stage = ti ? stages[ti - 1] : null;
    const apps = chapters.filter(c => topicOf[c.id] === T.id);
    const reads = books.filter(b => bookTopic[b.file] === T.id);
    const tries = STEPS.filter(s => s.kind === 'try' && TRY_TOPIC[s.id] === T.id);
    const weeks = WEEKS.filter(w => w.steps.some(s => stepTopic(s) === T.id) || weekOwner[w.n] === T.id).map(w => ({
      n: w.n, title: w.title, titleHi: H[w.title] || w.title, dates: w.dates, start: w.start,
      look: weekOwner[w.n] === T.id ? w.steps.filter(s => s.kind === 'look') : []
    }));
    /* what it builds on: needs that point to an earlier topic */
    const seen = new Set(), builds = [];
    for (const c of apps) for (const [what, why, num] of c.needs || []) {
      const from = byNum[String(num)];
      if (!from || idx(topicOf[from.id]) >= ti || seen.has(what)) continue;
      seen.add(what);
      builds.push({ what, whatHi: H[what] || what, why, whyHi: H[why] || why, num: String(num), ch: from.id, topic: topicOf[from.id] });
    }
    const nums = new Set(apps.map(c => String(c.num)));
    const words = (C.reference.GLOSSARY || []).filter(r => nums.has(String(r[2])))
      .map(r => ({ term: r[0], def: r[1], defHi: H[r[1]] || r[1] }));
    const urls = new Set(), reading = [];
    for (const c of apps) for (const r of READING[c.id] || []) if (!urls.has(r[3])) { urls.add(r[3]); reading.push(r); }
    const KIND = { case: 0, paper: 1, learn: 2 };
    reading.sort((a, b) => KIND[a[0]] - KIND[b[0]]);
    const figs = ti === 0 ? ['how-course-works'] : [];
    if (ti) for (const c of apps) for (const [id] of FIG.place[c.id] || []) if (!figs.includes(id)) figs.push(id);
    /* the topic's steps in the order the route gives them: read, do, look back */
    const path = [], seenA = new Set(), seenB = new Set(), seenL = new Set();
    for (const s of STEPS) {
      if (s.kind === 'look') {
        if (weekOwner[s.week] !== T.id || seenL.has(s.week)) continue;
        seenL.add(s.week);
        path.push({ k: 'look', week: s.week, ids: STEPS.filter(x => x.kind === 'look' && x.week === s.week).map(x => x.id) });
        continue;
      }
      if (stepTopic(s) !== T.id) continue;
      if (s.kind === 'chapter') { if (!seenA.has(s.ch)) { seenA.add(s.ch); path.push({ k: 'chapter', id: s.ch, week: s.week }); } }
      else if (s.kind === 'read') { if (!seenB.has(s.book)) { seenB.add(s.book); path.push({ k: 'read', id: s.book, week: s.week }); } }
      else if (s.kind === 'try') path.push({ k: 'try', id: s.id, week: s.week });
    }
    /* anything the route does not place still shows, at the end */
    for (const c of apps) if (!seenA.has(c.id)) path.push({ k: 'chapter', id: c.id });
    for (const b of reads) if (!seenB.has(b.file)) path.push({ k: 'read', id: b.file });
    return {
      ...T, n: ti, stage, builds, words, reading, weeks, figs, path,
      apps: apps.map(c => {
        const st = STEPS.filter(s => s.kind === 'chapter' && s.ch === c.id);
        const mins = st.reduce((a, s) => a + (s.mins || 0), 0);
        return { id: c.id, num: String(c.num), title: c.title, titleHi: H[c.title] || c.title, mins, full: c.minutes,
          here: THREAD[c.id] ? THREAD[c.id].here : '', hereHi: THREAD[c.id] ? H[THREAD[c.id].here] || THREAD[c.id].here : '',
          steps: st.map(s => s.id), hands: (c.story || []).filter(b => Array.isArray(b) && b[0] === 'do').length,
          fresh: sectionsOf(c.id).map(s => ({ id: sectionId(s), head: s.head, headHi: H[s.head] || s.head, do: s.do, doHi: H[s.do] || s.do })),
          cap: c.capstone && c.capstone.title ? { en: c.capstone.title, hi: H[c.capstone.title] || c.capstone.title } : null };
      }),
      reads: reads.map(b => {
        const st = STEPS.filter(s => s.kind === 'read' && s.book === b.file);
        const h = hiOf[b.file] || b;
        return { file: b.file, n: b.n, title: b.title, titleHi: h.title, summary: b.summary || '', summaryHi: h.summary || b.summary || '',
          mins: st.reduce((a, s) => a + (s.mins || 0), 0), steps: st.map(s => s.id), parts: st.length };
      }),
      tries: tries.map(s => ({ id: s.id, title: s.title, titleHi: H[s.title] || s.title, what: s.what, whatHi: H[s.what] || s.what, mins: s.mins, app: s.app }))
    };
  });

  /* steps in route order, for "your next step" and the topic counts */
  const steps = STEPS.map(s => ({ id: s.id, k: s.kind, ch: s.ch, book: s.book, t: stepTopic(s) || weekOwner[s.week], w: s.week,
    mins: s.mins || 0,
    title: s.kind === 'chapter' ? s.num + '. ' + s.title : s.title,
    titleHi: s.kind === 'chapter' ? s.num + '. ' + (H[s.title] || s.title) : (s.titleHi || H[s.title] || s.title),
    href: s.kind === 'chapter' ? 'app/#/ch/' + s.ch : s.kind === 'read' ? 'BOOK' + s.book + (s.at ? '#' + s.at : '') : s.app ? 'app/' + s.app : 'plan/#w' + s.week }));
  const trackC = {
    chapters: C.chapters.filter(c => trackCIds.has(c.id)).map(c => ({ id: c.id, num: String(c.num), title: c.title, titleHi: H[c.title] || c.title, mins: c.minutes })),
    books: trackCBooks.map(b => ({ file: b.file, n: b.n, title: b.title, titleHi: (hiOf[b.file] || {}).title || b.title }))
  };
  const items = Object.fromEntries((C.items || []).map(i => [i[0], i]));
  return { topics, steps, order, books, chapters, H, trackC, items };
}

/* ---------- the week trail's data (Dec 2026) ----------
   What each stop of a week shows in place on the worksheet's home (src/trail.js):
   a chapter's "you will be able to" lines, its first figure, one warm-up
   question from its own boxes (or its self-check), and its guess-first prompt;
   a book chapter's summary. Taken from the course, never typed here. */
export function trailData(M, lang) {
  const hi = lang === 'hi', H = M.H, tx = s => s == null ? s : hi ? (H[s] || s) : s;
  const byId = Object.fromEntries(M.chapters.map(c => [c.id, c]));
  const bookBy = Object.fromEntries(M.books.map(b => [b.file, b]));
  const hiBook = Object.fromEntries(M.topics.flatMap(t => t.reads).map(b => [b.file, b]));
  const quizOf = c => {
    const ids = (c.story || []).filter(b => Array.isArray(b) && b[0] === 'q').flatMap(b => b.slice(1).flat());
    const mcq = ids.map(id => M.items[id]).filter(i => i && i[3] === 'mcq' && typeof i[6] === 'number' && Array.isArray(i[5]));
    mcq.sort((a, b) => a[2] - b[2]);
    if (mcq.length) { const i = mcq[0]; return { q: tx(i[4]), opts: i[5].map(tx), a: i[6], why: tx(i[7]) }; }
    const sc = c.selfcheck && (c.selfcheck.items || [])[0];
    if (sc && Array.isArray(sc.opts) && typeof sc.a === 'number') return { q: tx(sc.q), opts: sc.opts.map(tx), a: sc.a, why: tx(sc.why) };
    return null;
  };
  const info = {};
  for (const s of STEPS) {
    const o = {};
    if (s.what) o.w = tx(s.what);
    if (s.kind === 'chapter' && byId[s.ch]) {
      const c = byId[s.ch];
      if (c.concept) o.b = tx(c.concept);
      if ((c.takeaway || []).length) o.g = c.takeaway.slice(0, 4).map(tx);
      { const nw = sectionsOf(c.id); if (nw.length) o.fresh = nw.map(s => ({ h: tx(s.head), d: tx(s.do), href: '/app/#/ch/' + c.id + '#' + sectionId(s) })); }
      const keep = (c.plan && c.plan.artifact) || (c.capstone && c.capstone.title); if (keep) o.k = tx(keep);
      if ((c.ask || []).length) o.a = c.ask.map(tx);
      const f = (FIG.place[c.id] || [])[0]; if (f) o.f = f[0];
      const q = quizOf(c); if (q) o.q = q;
      else { const pb = (c.story || []).find(b => Array.isArray(b) && b[0] === 'pred'); if (pb && pb[1] && pb[1].ask) o.p = { ask: tx(pb[1].ask), reveal: tx(pb[1].reveal) }; }
    } else if (s.kind === 'read' && bookBy[s.book]) {
      const b = hiBook[s.book];
      const sum = b ? (hi ? b.summaryHi : b.summary) : bookBy[s.book].summary;
      if (sum) o.s = sum;
    }
    info[s.id] = o;
  }
  const weeks = WEEKS.map(w => ({ n: w.n, title: tx(w.title), why: tx(w.why || w.job || ''), ship: tx(w.ship || '') }));
  /* where the course is taking you: the months, for the bar under this week */
  const months = MONTHS.map(m => ({ n: m.n, name: tx(m.name), from: m.from, to: m.to }));
  const topics = M.topics.map(t => ({ id: t.id, n: t.n, title: hi ? t.shortHi : t.short, hook: topicHook(t, hi) }));
  return { info, weeks, months, topics };
}

/* ---------- consistency ---------- */
export function check(M, html) {
  const errs = [];
  const count = (attr, v) => (html.match(new RegExp(attr + '="' + v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '"', 'g')) || []).length;
  for (const c of M.chapters) { const n = count('data-ch', c.id); if (n !== 1) errs.push(`app chapter ${c.id} appears ${n} times`); }
  for (const b of M.books) { const n = count('data-book', b.file); if (n !== 1) errs.push(`book chapter ${b.file} appears ${n} times`); }
  const ids = [...html.matchAll(/data-steps="([^"]*)"/g)].flatMap(m => m[1].split(' ').filter(Boolean));
  for (const s of STEPS) { const n = ids.filter(x => x === s.id).length; if (n !== 1) errs.push(`route step ${s.id} appears ${n} times`); }
  for (const w of WEEKS) if (!new RegExp(`data-w="${w.n}"`).test(html)) errs.push(`plan week ${w.n} is on no topic`);
  for (const t of M.topics) if (t.stage) t.stage.endWith.forEach((_, i) => { if (count('data-tick', t.id + '-e' + (i + 1)) !== 1) errs.push(`${t.id}: deliverable ${i + 1} missing`); });
  for (const g of BEFORE) for (const it of g.items) if (count('data-tick', it.id) !== 1) errs.push(`before-you-start ${it.id} missing`);
  const idList = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]), seen = new Set();
  for (const i of idList) { if (seen.has(i)) errs.push(`duplicate id "${i}"`); seen.add(i); }
  if (errs.length) throw new Error('worksheet out of step with the course:\n  - ' + errs.join('\n  - '));
}

/* ---------- rendering ---------- */
function render(M, lang) {
  const L = UI[lang], hi = lang === 'hi';
  const base = hi ? '../../' : '../';
  const bookBase = base + (hi ? 'book/hi/' : 'book/');
  const href = h => (h.startsWith('/') ? base + h.slice(1) : h).replace('next=/worksheet/', hi ? 'next=/worksheet/hi/' : 'next=/worksheet/');
  const pick = (en, h) => hi ? h : en;
  /* The Hinglish book titles are Title Cased word by word ("Search Ko Behtar Banana").
     In a list of steps that reads like shouting, so show them in sentence case,
     keeping acronyms and anything with a digit as they are. */
  const sc = t => !hi ? t : String(t).split(' ').map((w, i) => i === 0 || /^[A-Z0-9]{2,}$/.test(w) || /\d/.test(w) ? w : w.toLowerCase()).join(' ');
  const fill = (x, o) => String(x).replace(/\{(\w+)\}/g, (_, k) => o[k] != null ? o[k] : '');
  const fm = m => !m ? '' : m >= 90 ? (Math.round(m / 30) / 2) + ' ' + L.h : m + ' ' + L.min;
  const ext = u => `href="${esc(u)}" target="_blank" rel="noopener noreferrer"`;
  const status = `<span class="st" aria-hidden="true"></span>`;

  const appRow = c => {
    const meta = ['~' + fm(c.mins)];
    if (c.full >= 120 && c.full > c.mins * 1.5) meta.push(L.inFull.replace('{n}', fm(c.full)));
    const sub = [];
    if (c.hands) sub.push(c.hands === 1 ? L.handsOne : L.handsOn.replace('{n}', c.hands));
    if (c.cap) sub.push(`${L.capstone}: ${esc(pick(c.cap.en, c.cap.hi))}`);
    return `<li class="it k-chapter" data-k="chapter" data-ch="${c.id}" data-steps="${c.steps.join(' ')}">${status}<span class="ib">${chip('chapter')}` +
      `<a href="${base}app/#/ch/${c.id}"><b>${esc(c.num)}</b> ${esc(pick(c.title, c.titleHi))}</a> <span class="sm">${meta.join(' · ')}</span>` +
      (c.here ? `<span class="sw">${esc(plain(pick(c.here, c.hereHi)))}</span>` : '') +
      (sub.length ? `<span class="sw">${sub.join(' · ')}</span>` : '') +
      ((c.fresh || []).length ? `<span class="wsnew"><b class="wsnh">${esc(L.fresh)}</b>` + c.fresh.map(x => `<span class="wsni"><span class="box" aria-hidden="true"></span><a href="${base}app/#/ch/${c.id}#${x.id}"><b>${esc(pick(x.head, x.headHi))}</b></a> ${esc(pick(x.do, x.doHi))}</span>`).join('') + `</span>` : '') + `</span></li>`;
  };
  const readRow = b => `<li class="it k-read" data-k="read" data-book="${esc(b.file)}" data-steps="${b.steps.join(' ')}">${status}<span class="ib">${chip('read')}` +
    `<a href="${bookBase}${esc(b.file)}"><b>${b.n ? (hi ? 'Kahani ' : 'Story ') + b.n : (b.file === 'preface.html' ? (hi ? 'Bhumika' : 'Preface') : (hi ? 'Upsanhaar' : 'Afterword'))}</b> ${esc(pick(b.title, sc(b.titleHi)))}</a>` +
    ` <span class="sm">~${fm(b.mins)}</span>` + (b.summary ? `<span class="sw">${esc(plain(pick(b.summary, b.summaryHi)))}</span>` : '') + `</span></li>`;
  const tryRow = s => `<li class="it k-try" data-k="try" data-steps="${esc(s.id)}">${status}<span class="ib">${chip('try')}` +
    `<a href="${s.f ? base + 'app/#/start#step-' + s.id.replace(/[^\w-]/g, '_') : s.app ? base + 'app/' + esc(s.app) : base + 'plan/' + (hi ? 'hi/' : '')}"><b>Try</b> ${esc(pick(s.title, s.titleHi))}</a> <span class="sm">~${fm(s.mins)}</span>` +
    `<span class="sw">${esc(plain(pick(s.what, s.whatHi)))}</span></span></li>`;
  const chip = k => `<span class="kind k-${k}">${esc(L['v_' + k])}</span>`;
  /* a week is one fold inside its topic: the week you are on opens, a finished week shows its tick (Dec 2026) */
  const weekHead = w => `<li class="wkh"><button type="button" class="wkt" aria-expanded="true"><span class="wkn">${L.week} ${w.n} · ${esc(pick(w.title, w.titleHi))}</span> <span class="sm" data-w="${w.n}">${esc(w.dates)}</span><span class="wkc"></span></button><a class="wkp" href="${base}plan/#w${w.n}">${esc(L.plan)} &rarr;</a></li>`;
  const lookRow = (w, ids) => `<li class="it k-look" data-k="look" data-steps="${ids.join(' ')}">${status}<span class="ib">${chip('look')}` +
    `<a href="${base}app/#/start#step-${(ids.find(x => !/xreview/.test(x)) || ids[0]).replace(/[^\w-]/g, '_')}">${esc(L.lookBack)}: ${L.week} ${w.n}</a> <span class="sm">~5 ${L.min}</span><span class="sw">${esc(L.lookWhat)}</span></span></li>`;

  const before = () => BEFORE.map(g => `<div class="grp"><h4>${esc(pick(g.group, g.groupHi))}</h4><ul class="ticks">` +
    g.items.map(it => `<li><label class="chk"><input type="checkbox" data-tick="${it.id}"><span>${esc(pick(it.text, it.hi))}</span></label>` +
      (it.how ? `<p class="how">${esc(pick(it.how, it.howHi))}</p>` : '') +
      (it.links ? `<p class="lk">${it.links.map(([a, b, u]) => `<a href="${esc(href(u))}">${esc(pick(a, b))} →</a>`).join(' ')}</p>` : '') + '</li>').join('') +
    '</ul></div>').join('');

  const topic = t => {
    const appBy = Object.fromEntries(t.apps.map(c => [c.id, c])), readBy = Object.fromEntries(t.reads.map(b => [b.file, b]));
    const tryBy = Object.fromEntries(t.tries.map(x => [x.id, x])), weekBy = Object.fromEntries(t.weeks.map(w => [w.n, w]));
    const parts = [];
    const hook = topicHook(t, hi);
    if (hook) parts.push(`<p class="thook"><span>${esc(L.inStory)}</span> ${esc(hook)}</p>`);
    parts.push(`<p class="intro">${esc(pick(t.intro, t.introHi))}</p>`);
    /* the topic's picture first, before the list (Dec 2026: every section opens with a picture) */
    if (t.figs.length) parts.push(`<div class="wsfigs"><div class="wsfig" data-fig="${t.figs[0]}"></div></div>`);
    /* 1. the steps, one list, in the order to do them */
    let lastWeek = null;
    const rows = t.path.map(e => {
      let head = '';
      if (e.week != null && e.week !== lastWeek && weekBy[e.week]) { lastWeek = e.week; head = weekHead(weekBy[e.week]); }
      const row = e.k === 'chapter' ? appRow(appBy[e.id]) : e.k === 'read' ? readRow(readBy[e.id]) : e.k === 'try' ? tryRow(tryBy[e.id]) : lookRow(weekBy[e.week], e.ids);
      return head + row;
    }).join('');
    parts.push(`<h3>${L.pathTitle}</h3><ol class="items path">${rows}</ol>`);
    /* 2. finishing the topic: the project step, what you should be able to say, your own words */
    const fin = [];
    if (t.n === 0) fin.push(`<p class="sm">${L.readyLead}</p>` + before());
    else if (t.stage) fin.push(`<div class="proj"><p class="stage"><span class="tag">${L.stageLabel} ${t.n}</span> ${esc(pick(t.stage.title, M.H[t.stage.title] || t.stage.title))}</p>` +
      `<p>${esc(plain(pick(t.stage.plain, M.H[t.stage.plain] || t.stage.plain)))}</p><p class="sm"><b>${L.endWith}</b></p><ul class="ticks">` +
      t.stage.endWith.map((e, i) => `<li><label class="chk"><input type="checkbox" data-tick="${t.id}-e${i + 1}"><span>${esc(plain(pick(e, M.H[e] || e)))}</span></label></li>`).join('') + '</ul></div>');
    fin.push(`<div class="mine"><label class="chk can"><input type="checkbox" data-can="${t.id}"><span>${t.n === 0 ? L.ready : L.can}</span></label>` +
      `<label class="nt"><span>${L.notes}</span><textarea data-note="${t.id}" rows="3" placeholder="${esc(L.notesPh)}"></textarea></label></div>`);
    /* folded, so the steps lead; it opens itself when every step is done */
    parts.push(`<details class="finish"><summary><h3>${t.n === 0 ? L.readyTitle : L.finishTitle}</h3><span class="sm">${esc(L.finishHint)}</span></summary>${fin.join('')}</details>`);
    /* 3. everything else, folded away */
    const extra = [];
    if (t.figs.length > 1) extra.push(`<div class="wsfigs">${t.figs.slice(1).map(id => `<div class="wsfig" data-fig="${id}"></div>`).join('')}</div>`);
    if (t.n > 0) extra.push(`<div class="builds"><h3>${L.builds}</h3>` + (t.builds.length
      ? `<ul>${t.builds.map(b => `<li><b>${rich(pick(b.what, b.whatHi))}</b> <span class="sm">${hi ? '' : 'from '}<a href="${base}app/#/ch/${b.ch}">${esc(b.num)}</a>${hi ? ' se' : ''}, <a href="#${b.topic}">${L.topic} ${b.topic.slice(1)}</a></span> <span class="sw">${esc(plain(pick(b.why, b.whyHi)))}</span></li>`).join('')}</ul>`
      : `<p class="sm">${t.n === 1 ? `<a href="#t0">${esc(pick(TOPICS[0].title, TOPICS[0].hi))}</a>` : L.buildsNone}</p>`) + '</div>');
    if (t.reading.length) extra.push(`<h3>${L.deeper} <span class="sm">(${t.reading.length})</span></h3><ul class="rd">` +
      t.reading.map(r => `<li><span class="tag">${r[0] === 'paper' ? L.paper : r[0] === 'learn' ? L.learn : L.kase}</span> <a ${ext(r[3])}>${esc(r[1])}</a> <span class="sm">${esc(r[2])}</span><span class="sw">${esc(pick(r[4], r[5] || r[4]))}</span></li>`).join('') + '</ul>');
    if (t.words.length) extra.push(`<h3>${L.words} <span class="sm">(${t.words.length})</span></h3><dl class="words">` +
      t.words.map(w => `<dt>${esc(w.term)}</dt><dd>${esc(plain(pick(w.def, w.defHi)))}</dd>`).join('') + '</dl>');
    parts.push(`<details class="sub extras"><summary>${L.extrasTitle}</summary>${extra.join('')}</details>`);
    const last = M.topics.length - 1, prev = M.topics[t.n - 1], next = M.topics[t.n + 1];
    const tnav = `<nav class="tnav">` + (prev ? `<a class="tprev" href="#${prev.id}">&lsaquo; ${esc(fill(L.prevTopic, { n: prev.n }))}</a>` : '<span></span>') +
      (next ? `<a class="tnext" href="#${next.id}">${esc(fill(L.nextTopic, { n: next.n, t: pick(next.short, next.shortHi) }))} &rsaquo;</a>` : '') + `</nav>`;
    return `<section class="topic" id="${t.id}" data-topic="${t.id}"><div class="thead">` +
      `<span class="tn">${t.n}</span><span class="tic" data-ic-for="${esc(pick(t.title, t.hi))}" aria-hidden="true"></span><span class="tof">${esc(fill(L.topicOf, { n: t.n, of: last }))}</span>` +
      `<h2 class="tt">${esc(pick(t.title, t.hi))}</h2>` +
      (t.apps.some(c => (c.fresh || []).length) ? `<span class="newpill">${esc(L.newTag)}</span>` : '') +
      `<span class="tprog"><span class="pbar"><i></i></span><span class="tc"></span></span><span class="tcan" hidden>✓</span></div>` +
      `<div class="tbody">${parts.join('')}</div>` +
      (next && topicHook(next, hi) ? `<p class="tnextstory"><b>${esc(L.nextInStory)}</b> ${esc(L.topic)} ${next.n}, ${esc(pick(next.short, next.shortHi))}: <i>${esc(topicHook(next, hi))}</i></p>` : '') +
      `${tnav}</section>`;
  };

  const steps = M.steps.map(s => [s.id, s.k, s.ch || s.book || '', s.t, pick(s.title, s.k === 'read' ? sc(s.titleHi) : s.titleHi), s.href.replace(/^BOOK/, hi ? 'book/hi/' : 'book/').replace(/^plan\//, hi ? 'plan/hi/' : 'plan/'), s.mins, s.w]);
  const jobs = Object.fromEntries(WEEKS.map(w => [w.n, hi ? (M.H[w.job] || w.job) : w.job]));

  /* what is new, at the top of the worksheet, with links into the app's sections (Dec 2026) */
  const trH = s => hi ? (M.H[s] || s) : s;
  const freshTop = `<section class="wsfresh" aria-label="${esc(L.freshTitle)}"><span class="wsnh">${esc(L.freshTitle)}</span>` +
    `<b class="wsfh">${esc(L.freshHead.replace('{n}', WHATSNEW.sections.length))}</b><ul>` +
    [0, 2, 4, 6, 14, 16].map(i => WHATSNEW.sections[i]).filter(Boolean).map(s => `<li><a href="${base}app/#/ch/${s.ch}#${sectionId(s)}"><b>${esc(trH(s.head))}</b></a> <span>${esc(trH(s.do))}</span></li>`).join('') +
    `</ul><a class="wsfall" href="${base}app/#/new">${esc(L.freshAll)} &rarr;</a></section>`;

  const body = `
<header class="bar">
  <a class="brand" href="./">${esc(L.brand)}</a>
  <nav class="navs" aria-label="${esc(L.brand)}">
  <a class="nav" href="${base}app/#/start">${L.app} &rarr;</a>
  <a class="nav" href="${bookBase}">${L.book} &rarr;</a>
  <a class="nav" href="${base}plan/${hi ? 'hi/' : ''}">${L.plan} &rarr;</a>
  <a class="nav" href="${L.otherHref}" hreflang="${hi ? 'en' : 'hi'}">${L.other}</a>
  <a class="nav" href="${base}app/#/look">Look</a>
  <a class="nav acct" id="ws-acct" href="${base}api/auth/login?next=${hi ? '/worksheet/hi/' : '/worksheet/'}" hidden>${esc(L.signIn)}</a>
  <button type="button" class="nav inst" data-install hidden></button>
  </nav>
  <button id="theme" type="button" aria-label="Switch colour theme">${BAR_ICON.theme}</button>
</header>
<main>
<section id="ws-now" class="wsnow" aria-label="${esc(L.nowLabel)}">
  <header class="shero" id="ws-hello" hidden></header>
  <section class="scast" id="ws-cast" hidden></section>
  <div id="ws-week"></div>
  <section class="smap" id="ws-journey" hidden></section>
  ${freshTop}
  <nav class="wskeep" aria-label="${esc(L.keepTitle)}"><b>${esc(L.keepTitle)}</b>${L.keep.map(([t, h]) => `<a href="${base}app/${h}">${esc(t)}</a>`).join('')}</nav>
  <p class="nowfoot"><button type="button" id="ws-full-on" class="seeall">${esc(L.seeAll)} &rsaquo;</button>
  <a class="seeall" href="${base}app/#/paths">${esc(L.pathsLink)} &rsaquo;</a>
  <a class="seeall" href="${base}app/#/offline">${esc(L.offlineLink)} &rsaquo;</a></p>
</section>
<div id="ws-full">
<p class="backnow"><button type="button" id="ws-full-off" class="seeall">&lsaquo; ${esc(L.backWeek)}</button></p>
<section id="overview" class="hero" aria-live="polite">
  <h1>${esc(L.title)}</h1>
  <div id="ov-next" class="nextcard">${esc(L.loading)}</div>
  <div class="ov"><span class="pbar big"><i></i></span><span id="ov-steps"></span><span id="ov-can"></span></div>
</section>
<nav id="ws-map" class="tmap" aria-label="${esc(L.mapTitle)}">
  <div class="tmh"><h2>${esc(L.mapTitle)}</h2><span class="sm">${esc(L.mapHint)}</span></div>
  <ol>${M.topics.map(t => `<li><a class="tile" href="#${t.id}" data-t="${t.id}"><span class="ring"><b>${t.n}</b></span><span class="tl">${esc(pick(t.short, t.shortHi))}</span><span class="ts"></span></a></li>`).join('')}</ol>
</nav>
<div class="ws-all" id="ws-all">
${M.topics.map(topic).join('\n')}
${trackCSection(M, L, hi, base)}
</div>
</div>
<div id="ws-cheer" class="cheer" role="status" hidden></div>
<details class="tools about"><summary>${esc(L.aboutTitle)}</summary>
  <p class="signpost" data-signpost data-noprog data-lang="${lang}" data-home="${base}app/#/"><span class="sp-what">${esc(L.signpost)}</span></p>
  <p class="lead">${esc(L.lead)}</p>
  <ol class="howl">${L.how.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
  <p class="lead hours">${esc(hoursLine(L))}</p>
  <div class="actions"><button type="button" id="ws-print">${L.print}</button><button type="button" id="ws-csv">${L.csv}</button><button type="button" class="quiet" id="ws-open">${L.expand}</button></div>
  <p id="ws-saved" class="small"></p>
  <p class="small rd-tip">${esc(L.rdHint)}</p>
</details>
<p class="note">${hi
  ? 'Yeh page har baar site banne par course, kitaab aur plan se banta hai, isliye hamesha unse milta hai. Ticks un teeno jagah se aate hain; notes aur “samjha sakta/sakti hoon” yahan save hote hain.'
  : 'This page is built from the course, the book and the plan every time the site is built, so it always matches them. The ticks come from all three; your notes and “I can explain this” ticks save here.'}</p>
<p class="pnote" id="ws-printed" hidden></p>
</main>
<aside id="ws-reader" class="reader" role="dialog" aria-label="${esc(L.rdLabel)}" hidden>
  <div class="rd-bar"><span class="rd-title"></span><a class="rd-new" href="#" target="_blank" rel="noopener">${esc(L.rdNew)} &#8599;</a><button type="button" class="rd-close" aria-label="${esc(L.rdClose)}">&#10005;<span> ${esc(L.rdClose)}</span></button></div>
</aside>`;
  return { body, steps, jobs };
}

/* line icons for the step tags, as CSS masks (the same drawings as the app's, src/figs.js) */
const ICON = { book: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z M4 19V5 M8 7h7', idea: 'M9 18h6 M10 21h4 M12 3a6 6 0 0 0-3.5 10.9c.9.7 1.5 1.6 1.5 2.6V17h4v-.5c0-1 .6-1.9 1.5-2.6A6 6 0 0 0 12 3z',
  bolt: 'M13 2L4 14h7l-1 8 9-12h-7z', loop: 'M4 12a8 8 0 0 1 14-5.3 M20 4v4h-4 M20 12a8 8 0 0 1-14 5.3 M4 20v-4h4', moon: 'M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z' };
const MASK = n => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'><path d='${ICON[n]}'/></svg>`)}")`;

/* the plan's colour tokens, light and dark, so the two pages look like one site */
const TOKENS = PLAN_CSS.split('*{box-sizing:border-box}')[0];
if (!/--accent:/.test(TOKENS) || !/data-theme="dark"/.test(TOKENS)) throw new Error('worksheet: the plan\'s colour tokens moved');
export const CSS = TOKENS + `*{box-sizing:border-box}
/* the home is this week only; the whole course is one button away (Dec 2026) */
html.js #ws-full{display:none}
html.js body.ws-full #ws-full{display:block}
html.js body.ws-full #ws-now{display:none}
html:not(.js) #ws-now{display:none}
/* the hello, this week and where you are headed (Dec 2026, "make it welcoming"): the same shape as the app's Today page */
.wsnow{display:flex;flex-direction:column;gap:var(--rj-s5)}
.wsnow .hello{margin:0;display:block;background:var(--rj-surface);border-radius:var(--rj-r-xl);padding:var(--rj-s6) var(--rj-s8) var(--rj-s6);font:inherit;color:var(--ink)}
.wsnow .hello[hidden]{display:none}
.wsnow .hello h1{margin:0;font:600 var(--rj-t-2xl)/1.1 var(--serif);letter-spacing:-.01em}
.wsnow .hello .hsub{margin:var(--rj-s3) 0 0;max-width:38rem;font:400 var(--rj-t-m)/1.55 var(--sans);color:var(--ink-2)}
.hchips{display:flex;flex-wrap:wrap;gap:var(--rj-s2);margin-top:var(--rj-s4)}
.hchip{display:inline-flex;align-items:center;gap:var(--rj-s2);padding:var(--rj-s2) var(--rj-s3) var(--rj-s2) var(--rj-s2);border-radius:var(--rj-r-pill);background:var(--raised);font:500 var(--rj-t-s)/1 var(--sans);color:var(--ink-2);box-shadow:none}
.hic{display:inline-grid;color:var(--muted)}
.hicsvg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#ws-week .tr-week{margin:0}
.journey{padding:var(--rj-s4) var(--rj-s5) var(--rj-s5);border-radius:var(--rj-r-xl);background:var(--raised);box-shadow:none}
.journey[hidden]{display:none}
.jhead{display:flex;flex-wrap:wrap;justify-content:space-between;gap:var(--rj-s1) var(--rj-s4);align-items:baseline}
.jlbl{font:600 var(--rj-t-s)/1.3 var(--sans);color:var(--ink)}.jnow{font:500 var(--rj-t-s)/1.3 var(--sans);color:var(--muted)}
.jbar{display:flex;gap:var(--rj-s1);margin:var(--rj-s3) 0 var(--rj-s3)}.jseg{flex:1;height:9px;border-radius:var(--rj-r-l);background:var(--sunk)}
.jseg.done{background:var(--good)}.jseg.now{background:var(--rj-accent)}
.jend{display:flex;gap:var(--rj-s2);align-items:center;margin:0;font:400 var(--rj-t-s)/1.45 var(--sans);color:var(--ink-2)}.jend .hic{color:var(--hot)}
.wsnow .nowfoot{justify-content:center;margin:0;font-family:var(--sans)}
.wsnow .nowfoot .seeall{font-size:var(--rj-t-s);color:var(--muted)}
@media (max-width:640px){
  .wsnow{gap:var(--rj-s4)}
  .wsnow .hello{padding:var(--rj-s4) var(--rj-s4) var(--rj-s4);border-radius:var(--rj-r-xl)}
  .wsnow .hello h1{font-size:var(--rj-t-2xl)}
  .wsnow .hello .hsub{margin-top:var(--rj-s2);font-size:var(--rj-t-s);line-height:1.5}
  .hchips{margin-top:var(--rj-s3);gap:var(--rj-s2)}.hchip{font-size:var(--rj-t-s);padding:var(--rj-s1) var(--rj-s3) var(--rj-s1) var(--rj-s2)}
  header.bar{gap:.15rem var(--rj-s4)}
  header.bar .brand{flex-basis:auto}
}
.nowfoot,.backnow{margin:var(--rj-s2) 0 var(--rj-s5)}
.nowfoot{display:flex;flex-wrap:wrap;gap:var(--rj-s1) var(--rj-s6)}
a.seeall{color:var(--ink-2);font-size:var(--rj-t-s);text-underline-offset:3px;padding:var(--rj-s1) 0}
button.seeall{background:none;border:0;padding:var(--rj-s1) 0;color:var(--ink-2);font-size:var(--rj-t-s);text-decoration:underline;text-underline-offset:3px;cursor:pointer}
button.seeall:hover{color:var(--accent)}
:root{--warm-wash:var(--rj-surface-2);--warm-wash-2:var(--rj-surface)}

@media (pointer:coarse){header.bar a.nav,header.bar button,header.bar .brand{min-height:40px;display:inline-flex;align-items:center}input[type=checkbox],.chk input{width:22px;height:22px}.builds a,.sm a{display:inline-block;padding:var(--rj-s1) 0}.ib a{display:inline-block;padding:var(--rj-s1) 0}}
html{scroll-behavior:smooth}
[id]{scroll-margin-top:4.5rem}
body{margin:0;background:var(--paper);color:var(--ink);font:var(--rj-t-m)/1.6 var(--sans);-webkit-text-size-adjust:100%}
a{color:var(--accent);text-underline-offset:2px}
header.bar{position:sticky;top:0;z-index:5;background:var(--raised);border-bottom:1px solid var(--rj-line);display:flex;flex-wrap:wrap;align-items:center;gap:var(--rj-s1) var(--rj-s4);padding:.6rem max(16px,env(safe-area-inset-right)) .6rem max(16px,env(safe-area-inset-left))}
header.bar .brand{font-weight:600;color:var(--ink);text-decoration:none;margin-right:auto}
header.bar a.nav{color:var(--ink-2);text-decoration:none;padding:var(--rj-s1) .1rem}
header.bar a.nav:hover{color:var(--ink)}
button.nav.inst{font:inherit;background:var(--rj-surface-2);border:0;border-radius:var(--rj-r-pill);padding:.15rem var(--rj-s3);cursor:pointer;color:var(--ink)}
button.nav.inst.ready{background:var(--accent);border-color:var(--accent);color:var(--paper)}
header.bar a.nav.acct{border:0;border-radius:var(--rj-r-pill);padding:.15rem var(--rj-s3);color:var(--ink);background:var(--rj-surface)}
header.bar a.nav.acct.on{border-color:var(--good);color:var(--good)}
button{font:inherit;font-size:var(--rj-t-s);background:var(--rj-surface-2);border:0;color:var(--ink);border-radius:var(--rj-r-s);padding:var(--rj-s2) var(--rj-s3);cursor:pointer}
button:hover{border-color:var(--accent)}
button.quiet{background:none;color:var(--ink-2)}
header.bar button{padding:var(--rj-s1) var(--rj-s2);background:none;color:var(--ink-2)}
main{max-width:980px;margin:0 auto;padding:var(--rj-s6) var(--rj-s4) var(--rj-s20)}
h1{font:600 var(--rj-t-2xl)/1.15 var(--serif);margin:var(--rj-s1) 0 var(--rj-s2)}
h2{font:600 var(--rj-t-m)/1.3 var(--serif);margin:0 0 var(--rj-s2)}
h3{font:600 var(--rj-t-s)/1.3 var(--sans);text-transform:none;letter-spacing:0;color:var(--muted);margin:var(--rj-s5) 0 var(--rj-s2)}
h4{font:600 var(--rj-t-s)/1.3 var(--sans);margin:var(--rj-s4) 0 var(--rj-s1)}
.lead{font:var(--rj-t-m)/1.6 var(--serif);color:var(--ink-2);max-width:46rem;margin:0 0 var(--rj-s5)}
.small,.sm{font-size:var(--rj-t-s);color:var(--muted)}
.panel{background:var(--raised);border:0;border-radius:var(--rj-r-s);padding:var(--rj-s4) var(--rj-s4);margin:0 0 var(--rj-s5)}
.ov{display:flex;flex-wrap:wrap;align-items:center;gap:var(--rj-s2) var(--rj-s4);font-weight:600}
.ov #ov-can{font-weight:400;color:var(--ink-2)}
.pbar{display:inline-block;width:5.5rem;height:6px;border-radius:var(--rj-r-s);background:var(--sunk);overflow:hidden;vertical-align:middle}
.pbar.big{width:min(16rem,100%);height:8px}
.pbar i{display:block;height:100%;width:0;background:var(--accent);transition:width .3s}
.actions{display:flex;flex-wrap:wrap;gap:var(--rj-s2);margin:var(--rj-s3) 0 var(--rj-s1)}
.topic{margin:0 0 var(--rj-s3)}
.topic{background:var(--raised);border:0;border-radius:var(--rj-r-l);box-shadow:none}
.thead{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:.15rem var(--rj-s3);padding:var(--rj-s4) var(--rj-s5) var(--rj-s3);border-bottom:1px solid var(--rj-line)}
.thead .tn{grid-row:1/3;width:2.6rem;height:2.6rem;border-radius:50%;display:grid;place-items:center;font:600 var(--rj-t-m) var(--sans);color:var(--raised);background:var(--accent)}
.thead .tof{font-size:var(--rj-t-s);color:var(--muted)}
.thead .tt{grid-column:2;font:600 var(--rj-t-xl)/1.3 var(--serif);margin:0}
.thead .tprog{grid-column:3;grid-row:1/3;display:flex;align-items:center;gap:var(--rj-s2);font-size:var(--rj-t-s);color:var(--ink-2)}
.thead .tcan{position:absolute;opacity:0}
.topic{position:relative}
@media (max-width:560px){.thead{grid-template-columns:auto 1fr}.thead .tprog{grid-column:1/3;grid-row:auto}}
.tbody{padding:var(--rj-s1) var(--rj-s4) var(--rj-s4)}
.intro{font:var(--rj-t-m)/1.6 var(--serif);color:var(--ink-2);margin:var(--rj-s2) 0 var(--rj-s1);max-width:46rem}
@media (max-width:560px){header.bar{position:static}[id]{scroll-margin-top:.5rem}header.bar .brand{flex-basis:100%}}
ol.items,ul.ticks,.builds ul,ul.rd{list-style:none;margin:0;padding:0}
.it,.wk,.builds li,ul.rd li{display:flex;gap:var(--rj-s2);padding:var(--rj-s2) 0;border-top:1px solid var(--rj-line)}
.builds li,ul.rd li{display:block}
.ib{min-width:0;flex:1}
.ib a{text-decoration:none;color:var(--ink)}
.ib a:hover{text-decoration:underline;color:var(--accent)}
.ib a b{font:600 var(--rj-t-s) var(--sans);color:var(--accent);margin-right:var(--rj-s1)}
.sw{display:block;font-size:var(--rj-t-s);color:var(--ink-2);margin-top:.1rem}
.wsnew{display:block;margin:var(--rj-s2) 0 var(--rj-s1);padding:var(--rj-s2) var(--rj-s2);border-left:0;background:var(--accent-wash,rgba(42,71,168,.06));border-radius:var(--rj-r-m);font-size:var(--rj-t-s)}
.wsfresh{margin:0 0 var(--rj-s4);padding:var(--rj-s3) var(--rj-s4);border:0;border-radius:var(--rj-r-l);background:var(--raised)}
.wsfresh .wsfh{display:block;margin:var(--rj-s1) 0 var(--rj-s2);font-size:var(--rj-t-m)}.wsfresh ul{margin:0 0 var(--rj-s2);padding-left:var(--rj-s4);display:grid;gap:var(--rj-s2);font-size:var(--rj-t-s)}.wsfresh a{color:inherit}.wsfall{font-weight:600}
.wsnh{display:block;font-size:var(--rj-t-s);letter-spacing:0;text-transform:none;color:var(--accent)}
.wsni{display:block;margin-top:var(--rj-s1)}.wsni .box{display:inline-block;width:.85em;height:.85em;border:1.5px solid currentColor;border-radius:var(--rj-r-s);margin-right:var(--rj-s2);vertical-align:-.1em}
.newpill{display:inline-block;margin-left:var(--rj-s2);font:700 var(--rj-t-s) var(--sans,sans-serif);letter-spacing:0;text-transform:none;color:var(--rj-accent-ink);background:var(--accent);padding:.18rem var(--rj-s2);border-radius:var(--rj-r-pill);vertical-align:middle}
.path{counter-reset:step}
.it{counter-increment:step;position:relative}
.st{flex:none;width:1.6rem;height:1.6rem;margin-top:.1rem;border:0;border-radius:50%;display:grid;place-items:center;font:600 var(--rj-t-s) var(--sans);color:var(--muted);background:var(--rj-surface)}
.path .st::before{content:counter(step)}
.done>.st::before{content:none}
.wkh{list-style:none;margin:var(--rj-s4) 0 .1rem;font:600 var(--rj-t-s) var(--sans);color:var(--muted)}
.wkh:first-child{margin-top:var(--rj-s1)}
.wkh a{color:var(--muted);text-decoration:none}
.wkh a:hover{color:var(--accent)}
.kind{display:inline-block;font:600 var(--rj-t-s)/1.5 var(--sans);text-transform:none;letter-spacing:0;border-radius:var(--rj-r-s);padding:0 var(--rj-s2);margin-right:var(--rj-s2);vertical-align:.1em;color:var(--ink);background:var(--sunk);border:0}
.k-read .kind,.kind.k-read{background:color-mix(in srgb,var(--accent) 16%,var(--raised));border-color:color-mix(in srgb,var(--accent) 45%,var(--rj-line))}
.k-chapter .kind,.kind.k-chapter{background:color-mix(in srgb,var(--accent) 16%,var(--raised));border-color:color-mix(in srgb,var(--accent) 45%,var(--rj-line))}
.k-try .kind,.kind.k-try{background:color-mix(in srgb,var(--rj-accent) 18%,var(--raised));border-color:color-mix(in srgb,var(--rj-accent) 50%,var(--rj-line))}
.k-look .kind,.kind.k-look{background:color-mix(in srgb,var(--rj-accent) 16%,var(--raised));border-color:color-mix(in srgb,var(--rj-accent) 45%,var(--rj-line))}
.it.now{background:var(--accent-wash);border-radius:var(--rj-r-s);padding-left:var(--rj-s2);padding-right:var(--rj-s2);margin:var(--rj-s1) calc(-1*var(--rj-s2));border-top-color:transparent}
.it.now .st{border-color:var(--accent);color:var(--accent)}
.it.now .ib>a{font-weight:600}
.it.now .ib::after{content:attr(data-next);display:inline-block;margin-left:var(--rj-s2);font:600 var(--rj-t-s)/1.5 var(--sans);text-transform:none;letter-spacing:0;color:var(--raised);background:var(--accent);border-radius:var(--rj-r-s);padding:0 var(--rj-s2)}
.nextcard{display:grid;gap:var(--rj-s1);padding:var(--rj-s1) 0 var(--rj-s4)}
.nc-lbl{font:600 var(--rj-t-s)/1.3 var(--sans);text-transform:none;letter-spacing:0;color:var(--accent)}
.nc-title{font:600 var(--rj-t-xl)/1.25 var(--serif)}
.nc-meta{font-size:var(--rj-t-s);color:var(--muted)}
.nc-how{color:var(--ink-2)}
.nc-job{font-size:var(--rj-t-s);color:var(--ink-2)}.nc-job b{font-weight:600;color:var(--accent)}
.nc-act{display:flex;flex-wrap:wrap;gap:var(--rj-s2) var(--rj-s4);align-items:center;margin-top:var(--rj-s2)}
a.nc-go{display:inline-block;background:var(--accent);color:var(--raised);text-decoration:none;font:600 var(--rj-t-m) var(--sans);padding:var(--rj-s3) var(--rj-s6);border-radius:var(--rj-r-s)}
a.nc-go:hover{filter:brightness(1.1)}
button.nc-done{font:600 var(--rj-t-s) var(--sans);padding:var(--rj-s3) var(--rj-s4);border-radius:var(--rj-r-s);border:1px solid var(--accent);background:var(--raised);color:var(--accent);cursor:pointer}
.nc-undo{display:flex;flex-wrap:wrap;gap:var(--rj-s2);align-items:center;margin:0 0 var(--rj-s3);padding:var(--rj-s2) var(--rj-s3);border-radius:var(--rj-r-s);background:var(--sunk);font-size:var(--rj-t-s)}
.nc-undo button{font:inherit;border:0;background:var(--rj-surface-2);border-radius:var(--rj-r-s);padding:.15rem var(--rj-s2);cursor:pointer}
/* one step at a time: the topics wait behind one button until asked for */
.ws-toggle{margin:var(--rj-s2) 0 var(--rj-s6)}
button.linkish{background:none;border:0;padding:0;font:inherit;color:var(--accent);text-decoration:underline;cursor:pointer}
/* one topic at a time (Dec 2026): the map shows all fourteen, one tap opens one */
html.js .topic{display:none}
html.js .topic.cur,html.js body.ws-every .topic{display:block}
body.ws-every .topic{margin-bottom:var(--rj-s4)}
.hero{background:var(--raised);border:0;border-radius:var(--rj-r-xl);padding:var(--rj-s5) var(--rj-s5) var(--rj-s4);margin:0 0 var(--rj-s5);box-shadow:none}
.hero h1{font:600 var(--rj-t-s)/1.3 var(--sans);color:var(--muted);margin:0 0 var(--rj-s1)}

.tmap{margin:0 0 var(--rj-s5)}
.tmh{display:flex;flex-wrap:wrap;align-items:baseline;gap:var(--rj-s1) var(--rj-s3);margin:0 0 var(--rj-s2)}
.tmh h2{margin:0}
.tmap ol{position:relative;list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:var(--rj-s2)}
a.tile{display:flex;flex-direction:column;align-items:center;gap:var(--rj-s1);text-align:center;text-decoration:none;color:var(--ink);background:var(--raised);border:0;border-radius:var(--rj-r-l);padding:var(--rj-s2) var(--rj-s1) var(--rj-s2);height:100%;transition:transform .15s,border-color .15s}
a.tile:hover{border-color:var(--accent);transform:translateY(-1px)}
a.tile .ring{--p:0;width:2.4rem;height:2.4rem;border-radius:50%;display:grid;place-items:center;background:conic-gradient(var(--good) calc(var(--p)*1%),var(--sunk) 0)}
a.tile .ring b{width:1.85rem;height:1.85rem;border-radius:50%;display:grid;place-items:center;background:var(--raised);font:600 var(--rj-t-s) var(--sans)}
a.tile .tl{font-size:var(--rj-t-s);line-height:1.25}
a.tile .ts{font-size:var(--rj-t-s);color:var(--muted);min-height:1em}
a.tile.done .ring b{background:var(--good);color:var(--raised)}
a.tile.here{border-color:var(--hot);background:var(--hot-wash)}
a.tile.here .ts{color:var(--hot);font-weight:600}
a.tile[aria-current="true"]{border-color:var(--accent);box-shadow:0 0 0 3px var(--accent-wash)}
a.tile[aria-current="true"].here{border-color:var(--hot);box-shadow:0 0 0 3px var(--hot-wash)}
@media (max-width:900px){.tmap ol{grid-template-columns:repeat(5,minmax(0,1fr))}}
@media (max-width:560px){.tmap ol{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;padding:var(--rj-s1) .1rem var(--rj-s2);margin:0 calc(-1*var(--rj-s4));padding-left:var(--rj-s4);padding-right:var(--rj-s4)}.tmap li{flex:0 0 6.6rem;scroll-snap-align:start}}
.tnav{display:flex;justify-content:space-between;flex-wrap:wrap;gap:var(--rj-s2);padding:var(--rj-s4) var(--rj-s5) var(--rj-s4);border-top:1px solid var(--rj-line)}
.tnav a{text-decoration:none;font-weight:600;padding:var(--rj-s2) var(--rj-s4);border-radius:var(--rj-r-l);border:0;background:var(--rj-surface)}
.tnav a.tnext{background:var(--accent);border-color:var(--accent);color:var(--raised)}
.cheer{position:fixed;left:50%;bottom:1.4rem;transform:translateX(-50%);z-index:30;background:var(--good);color:var(--raised);font:600 var(--rj-t-m) var(--sans);padding:var(--rj-s3) var(--rj-s6);border-radius:var(--rj-r-pill);box-shadow:none;animation:cheer 2.8s ease forwards}
@keyframes cheer{0%{opacity:0;transform:translate(-50%,20px) scale(.9)}12%{opacity:1;transform:translate(-50%,0) scale(1.04)}20%{transform:translate(-50%,0) scale(1)}85%{opacity:1}100%{opacity:0}}
@media (max-width:560px){.hero .nc-job{display:none}.hero{padding:var(--rj-s4) var(--rj-s4) var(--rj-s4)}}
@media (prefers-reduced-motion:reduce){.cheer{animation:none}a.tile{transition:none}}
.about .lead{margin:var(--rj-s2) 0}
.about ol.howl{margin:var(--rj-s2) 0 var(--rj-s2);padding-left:var(--rj-s5);color:var(--ink-2)}
.about .signpost{margin:var(--rj-s2) 0 0}
/* warmer look (Dec 2026): softer corners and shadows, sentence-case labels, a saffron "do this now" */
.panel{border-radius:var(--rj-r-l);border-color:var(--rj-line);box-shadow:none}
button,textarea,input{border-radius:var(--rj-r-l)}
a.nc-go{background:var(--hot);border-radius:var(--rj-r-l)}
button.nc-done{border-radius:var(--rj-r-l)}
.it.now{background:var(--hot-wash)}
.it.now .ib::after{background:var(--hot);text-transform:none;letter-spacing:0;border-radius:var(--rj-r-s)}
.tag{text-transform:none;letter-spacing:0;border-radius:var(--rj-r-s)}
.nc-lbl{color:var(--hot)!important;text-transform:none!important;letter-spacing:0!important}
.pbar i{background:var(--hot)!important}
a.nc-go:focus-visible{outline:3px solid var(--accent-wash);outline-offset:2px}
.nc-alldone{font:600 var(--rj-t-l) var(--serif)}
details.how,details.tools{margin:var(--rj-s3) 0 0;border-top:1px solid var(--rj-line);padding-top:var(--rj-s2)}
details.how>summary,details.tools>summary{cursor:pointer;font-size:var(--rj-t-s);color:var(--ink-2)}
details.how ol{margin:var(--rj-s2) 0 0;padding-left:var(--rj-s5);color:var(--ink-2)}
details.tools{margin-top:var(--rj-s8)}
.pathh{margin:var(--rj-s6) 0 var(--rj-s1)}
.finish{margin-top:var(--rj-s6);padding-top:var(--rj-s1);border-top:2px solid var(--rj-line)}
details.extras>summary{font-size:var(--rj-t-s);text-transform:none;letter-spacing:0;font-weight:500}
.done>.st{background:var(--good);border-color:var(--good);position:relative}
.done>.st::after{content:'';position:absolute;left:.52rem;top:.24rem;width:.34rem;height:.68rem;border:solid var(--raised);border-width:0 2px 2px 0;transform:rotate(45deg)}
.half>.st{background:linear-gradient(90deg,var(--good) 50%,transparent 50%);border-color:var(--good);color:var(--ink)}
.done .ib>a{color:var(--muted)}
.tag{display:inline-block;font:600 var(--rj-t-s)/1.4 var(--sans);text-transform:none;letter-spacing:0;color:var(--accent);background:var(--accent-wash);border-radius:var(--rj-r-s);padding:.05rem var(--rj-s2);vertical-align:.1em}
.proj{margin-top:var(--rj-s2)}
.proj .stage{font-weight:600;margin:var(--rj-s1) 0}
ul.ticks li{padding:var(--rj-s1) 0}
label.chk{display:flex;gap:var(--rj-s2);align-items:flex-start;cursor:pointer}
label.chk input{flex:none;width:1.05rem;height:1.05rem;margin:var(--rj-s1) 0 0;accent-color:var(--accent)}
.how{margin:var(--rj-s1) 0 0 var(--rj-s6);font-size:var(--rj-t-s);color:var(--ink-2)}
.lk{margin:var(--rj-s1) 0 0 var(--rj-s6);font-size:var(--rj-t-s);display:flex;flex-wrap:wrap;gap:var(--rj-s1) var(--rj-s4)}
.grp h4{margin-top:var(--rj-s4)}
details.sub{margin:var(--rj-s4) 0 0;border-top:1px solid var(--rj-line);padding-top:var(--rj-s2)}
details.sub>summary{cursor:pointer;font:600 var(--rj-t-s)/1.3 var(--sans);text-transform:none;letter-spacing:0;color:var(--muted)}
dl.words{margin:var(--rj-s2) 0 0;display:grid;grid-template-columns:minmax(7rem,12rem) 1fr;gap:var(--rj-s1) var(--rj-s4);font-size:var(--rj-t-s)}
dl.words dt{font-weight:600}
dl.words dd{margin:0;color:var(--ink-2)}
@media (max-width:560px){dl.words{grid-template-columns:1fr}dl.words dd{margin-bottom:var(--rj-s2)}}
.mine{margin-top:var(--rj-s4);padding:var(--rj-s3) var(--rj-s4);background:var(--sunk);border-radius:var(--rj-r-s)}
.mine .can{font-weight:600}
.mine .nt{display:block;margin-top:var(--rj-s2)}
.mine .nt span{display:block;font:600 var(--rj-t-s)/1.3 var(--sans);text-transform:none;letter-spacing:0;color:var(--muted);margin-bottom:var(--rj-s1)}
textarea{width:100%;font:var(--rj-t-s)/1.5 var(--sans);color:var(--ink);background:var(--raised);border:1px solid var(--rj-field);border-radius:var(--rj-r-s);padding:var(--rj-s2) var(--rj-s2);resize:vertical}
.pnote{white-space:pre-wrap;font-size:var(--rj-t-s);border:0;border-radius:var(--rj-r-s);padding:var(--rj-s2) var(--rj-s2);min-height:2.5rem;background:var(--rj-surface)}
.note{font-size:var(--rj-t-s);color:var(--muted);margin-top:var(--rj-s10);border-top:1px solid var(--rj-line);padding-top:var(--rj-s4)}
.wsfigs .fx,.morefigs .fx{margin:var(--rj-s4) 0}
.wsfig.fx{background:var(--paper)}
.flash{outline:2px solid var(--accent);outline-offset:2px}
/* the reading panel: the page a link points to, beside the worksheet */
.reader{position:fixed;z-index:20;top:0;right:0;bottom:0;width:min(62vw,1100px);display:flex;flex-direction:column;background:var(--raised);border-left:1px solid var(--rj-line);box-shadow:none}
.reader[hidden]{display:none}
.rd-bar{display:flex;align-items:center;gap:var(--rj-s2);padding:var(--rj-s2) var(--rj-s3);border-bottom:1px solid var(--rj-line);background:var(--sunk);font-size:var(--rj-t-s)}
.rd-title{flex:1;min-width:0;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rd-new{white-space:nowrap}
.rd-close{white-space:nowrap}
.rd-frame{flex:1;width:100%;border:0;background:var(--paper)}
body.reading{padding-right:min(62vw,1100px)}
body.reading header.bar{position:sticky}
.it.reading{background:var(--accent-wash);border-radius:var(--rj-r-s)}
@media (max-width:900px){.reader{width:100vw;border-left:0}body.reading{padding-right:0;overflow:hidden}.rd-close span{display:none}}
/* Dec 2026: simpler topics. The topic's drawing beside its number, step details on a tap, the finish block folded */
.thead{grid-template-columns:auto auto 1fr auto}
.thead .tn{grid-column:1}.thead .tic{grid-column:2;grid-row:1/3;width:2.6rem;height:2.6rem;border-radius:50%;display:grid;place-items:center;background:color-mix(in srgb,var(--hot) 12%,var(--raised));border:1.5px solid color-mix(in srgb,var(--hot) 40%,transparent)}
.thead .tic svg{width:1.45rem;height:1.45rem}.thead .tic path{fill:none;stroke:var(--hot);stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.thead .tof,.thead .tt{grid-column:3}.thead .tprog{grid-column:4}
@media (max-width:560px){.thead{grid-template-columns:auto auto 1fr}.thead .tprog{grid-column:1/4}}
.path .it{cursor:pointer}
.path .it .sw{display:none}
.path .it.open .sw{display:block;animation:atin .2s ease}
.path .it .ib::after{content:'\\203A';margin-left:var(--rj-s1);color:var(--muted);display:inline-block;transition:transform .2s}
.path .it.open .ib::after{transform:rotate(90deg)}
.path .it.now .ib::after{content:attr(data-next)}
@keyframes atin{from{opacity:0;transform:translateY(3px)}to{opacity:1;transform:none}}
details.finish{margin-top:var(--rj-s5);border-top:2px solid var(--rj-line);padding-top:var(--rj-s2)}
details.finish>summary{cursor:pointer;list-style:none;display:flex;flex-wrap:wrap;align-items:baseline;gap:var(--rj-s1) var(--rj-s3)}
details.finish>summary::-webkit-details-marker{display:none}
details.finish>summary h3{margin:var(--rj-s2) 0 var(--rj-s1)}
details.finish>summary::before{content:'\\25B8';color:var(--hot);font-size:var(--rj-t-s)}
details.finish[open]>summary::before{content:'\\25BE'}
.wsfigs .fx{margin:var(--rj-s3) 0}
@media print{#ws-now,.backnow{display:none!important}html.js #ws-full{display:block!important}.reader{display:none!important}body.reading{padding-right:0}html.js body .topic{display:block!important}}
@media print{
  :root{--paper:var(--rj-bg);--raised:var(--rj-surface);--sunk:var(--rj-surface-2);--ink:var(--rj-text);--ink-2:var(--rj-muted);--muted:var(--rj-muted);--rule:var(--rj-line);--rule-soft:var(--rj-line);--accent:var(--rj-accent);--good:var(--rj-ok)}
  body{font-size:11pt;background:var(--rj-surface)}
  header.bar,.actions,#ws-saved,.hero,.tmap,.tnav,.tools,.cheer{display:none!important}
  .topic{display:block!important;box-shadow:none;border:0;border-top:2px solid var(--rj-text);border-radius:0}
  main{padding:0;max-width:none}
  .thead{padding:var(--rj-s2) 0}
  .tbody{padding:0 0 var(--rj-s2)}
  .topic{break-inside:auto}
  .it,.wk,ul.ticks li,.builds li,ul.rd li{break-inside:avoid}
  textarea{display:none}
  .pnote{display:block!important}
  a{color:var(--rj-text);text-decoration:none}
  .pbar i{print-color-adjust:exact;-webkit-print-color-adjust:exact}
  .done>.st,.half>.st,.pbar i{print-color-adjust:exact;-webkit-print-color-adjust:exact}
}
/* ===================== Encouraging (Dec 2026, "the worksheet is still not up to the mark") =====================
   The topic sheets were the old design: monospace DO/READ tags, capitalised headings, an
   unreadable "Next" tag, a teal button beside the orange ones. Now: a word and an icon
   for each kind of step, sentence case, one accent for actions, and ticks that show up. */
header.bar a.nav:hover{color:var(--ink)}
h3,details.sub>summary,.mine .nt span,.nc-lbl,.tag,.kind,.wkh{text-transform:none!important;letter-spacing:0!important}
h3{font:600 var(--rj-t-m)/1.3 var(--sans);color:var(--ink)}
details.sub>summary{font:500 var(--rj-t-s)/1.3 var(--sans);color:var(--ink-2)}
.mine .nt span{font:600 var(--rj-t-s)/1.3 var(--sans);color:var(--ink-2)}
/* a word and an icon for each kind of step */
.kind.kind{display:inline-flex;align-items:center;gap:var(--rj-s1);font:600 var(--rj-t-s)/1.7 var(--sans);border:0;border-radius:var(--rj-r-pill);padding:0 var(--rj-s2) 0 var(--rj-s2);margin-right:var(--rj-s2);vertical-align:.06em;color:var(--kc,var(--muted));background:color-mix(in srgb,var(--kc,var(--muted)) 12%,var(--raised))}
.kind.kind::before{content:"";width:12px;height:12px;flex:none;background:currentColor;-webkit-mask:var(--ki) center/contain no-repeat;mask:var(--ki) center/contain no-repeat}
.k-read .kind,.kind.k-read{--kc:var(--accent);--ki:${MASK('book')}}
.k-chapter .kind,.kind.k-chapter{--kc:var(--hot);--ki:${MASK('idea')}}
.k-try .kind,.kind.k-try{--kc:var(--rj-accent);--ki:${MASK('bolt')}}
.k-look .kind,.kind.k-look{--kc:var(--rj-accent);--ki:${MASK('loop')}}
.ib a b{font:600 var(--rj-t-s)/1 var(--sans);color:var(--muted);margin-right:var(--rj-s1)}
/* the steps: air instead of rules, a soft hover, a "Next" you can read */
.it,.wk{border-top:0;padding:var(--rj-s2) var(--rj-s2);margin:0 calc(-1*var(--rj-s2));border-radius:var(--rj-r-l);gap:var(--rj-s3)}
.it:hover{background:color-mix(in srgb,var(--sunk) 55%,transparent)}
.st{width:1.75rem;height:1.75rem;font:600 var(--rj-t-s) var(--sans);border-width:2px}
.it.now{background:var(--hot-wash);margin:var(--rj-s1) calc(-1*var(--rj-s2))}
.it.now .st{border-color:var(--hot);color:var(--hot)}
.it.now .ib::after{color:var(--rj-accent-ink)!important;background:var(--hot)!important;font:600 var(--rj-t-s)/1.65 var(--sans)!important;padding:0 var(--rj-s2)!important;border-radius:var(--rj-r-pill)!important}
.wkh{display:flex;flex-wrap:wrap;align-items:baseline;gap:.15rem var(--rj-s2);margin:var(--rj-s6) 0 var(--rj-s1);font:600 var(--rj-t-s)/1.35 var(--sans);color:var(--ink-2)}
.wkh:first-child{margin-top:var(--rj-s2)}
.wkh a{color:var(--ink)}
.wkh .sm{font-weight:400}
.wkh.done .wkn::after{content:"  \\2713";color:var(--good);font-weight:700}
.wkh{justify-content:space-between;gap:var(--rj-s1) var(--rj-s3);margin:var(--rj-s4) 0 var(--rj-s1);padding:0}
.wkt{flex:1;min-width:0;display:grid;grid-template-columns:.9rem 1fr auto;column-gap:var(--rj-s2);row-gap:.05rem;align-items:baseline;text-align:left;background:none;border:0;border-radius:var(--rj-r-l);padding:var(--rj-s2) var(--rj-s2);margin:0 calc(-1*var(--rj-s2));font:600 var(--rj-t-s)/1.35 var(--sans);color:var(--ink);cursor:pointer}
.wkt:hover{background:color-mix(in srgb,var(--sunk) 55%,transparent)}
.wkt::before{content:"\\203A";display:inline-block;width:.8rem;color:var(--muted);transition:transform .2s;font-weight:700}
.wkh.open .wkt::before{transform:rotate(90deg)}
.wkt::before{grid-column:1;grid-row:1}
.wkt .wkn{grid-column:2;grid-row:1}
.wkt .sm{font-weight:400;grid-column:2;grid-row:2}
.wkc{grid-column:3;grid-row:1;white-space:nowrap;font:500 var(--rj-t-s) var(--sans);color:var(--muted)}
.wkh{align-items:flex-start}
.wkp{margin-top:var(--rj-s2)}
.wkh.done .wkc{color:var(--good);font-weight:600}
.wkp{flex:none;font-size:var(--rj-t-s);color:var(--muted);text-decoration:none}
.wkp:hover{color:var(--accent);text-decoration:underline}
.it.wk-hidden{display:none}
@media print{.it.wk-hidden{display:flex!important}.wkt::before{content:none}}
/* a topic: a warm head, a softer body, its finish folded */
.topic{border:0;border-radius:var(--rj-r-xl)}
.thead{border-bottom:0;padding:var(--rj-s5) var(--rj-s6) var(--rj-s4);border-radius:var(--rj-r-xl) var(--rj-r-xl) 0 0;background:var(--rj-surface)}
.thead .tn{background:var(--hot);color:var(--rj-accent-ink)}
.topic.complete .thead .tn{background:var(--good)}
.thead .tof{font-size:var(--rj-t-s)}
.thead .tprog{font-weight:500}
.thead .tprog .pbar{width:7rem;height:8px}
.topic.complete .thead .tprog .tc{color:var(--good);font-weight:600}
.tbody{padding:var(--rj-s2) var(--rj-s6) var(--rj-s5)}
.intro{font:var(--rj-t-m)/1.65 var(--serif)}
.wsfigs .fx{border:0;border-radius:var(--rj-r-l);background:var(--paper)}
.finish{border-top:0;margin-top:var(--rj-s5);background:var(--paper);border-radius:var(--rj-r-l);padding:.15rem var(--rj-s4)}
.finish[open]{padding-bottom:var(--rj-s4)}
.finish summary h3{margin:var(--rj-s3) 0 .1rem}
details.sub{border-top:0;margin-top:var(--rj-s2);padding:var(--rj-s1) var(--rj-s4);background:var(--paper);border-radius:var(--rj-r-l)}
details.sub>summary{padding:var(--rj-s1) 0}
.mine{border-radius:var(--rj-r-l);background:var(--raised)}
.tnav{border-top:0;padding:var(--rj-s2) var(--rj-s6) var(--rj-s5)}
.tnav a{border-radius:var(--rj-r-l);border-color:var(--rj-line)}
.tnav a.tnext{background:var(--hot);border-color:var(--hot);color:var(--rj-accent-ink)}
/* the top of the whole-course view: a calm "continue" card, one accent */
.hero{border:0;border-radius:var(--rj-r-xl);background:var(--rj-surface)}
.hero h1{font:500 var(--rj-t-s)/1.3 var(--sans);color:var(--muted)}
.nc-lbl{font:600 var(--rj-t-s)/1.3 var(--sans)!important}
button.nc-done{background:none;border:0;padding:var(--rj-s2) var(--rj-s1);color:var(--muted);font:500 var(--rj-t-s) var(--sans);text-decoration:underline;text-underline-offset:3px;text-decoration-color:var(--rule)}
button.nc-done:hover{color:var(--ink)}
.nc-job b{color:var(--ink)!important}
/* the map of topics */
a.tile{border:0;border-radius:var(--rj-r-l);box-shadow:none}
a.tile.here{background:var(--hot-wash);box-shadow:0 0 0 2px var(--hot)}
a.tile[aria-current="true"]{box-shadow:0 0 0 2px var(--ink-2)}
a.tile[aria-current="true"].here{box-shadow:0 0 0 2px var(--hot)}
.note{border-top:0;text-align:center}
/* lighter start (Dec 2026): the hello is one row, the story road shows where the topics lead */
.wsnow .hello{padding:var(--rj-s5) var(--rj-s6) var(--rj-s4);border-radius:var(--rj-r-xl)}
.wsnow .hello .hellotext{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--rj-s2) var(--rj-s4)}
.wsnow .hello h1{font-size:var(--rj-t-2xl)}
.wsnow .hello .hsub{flex-basis:100%;order:2;margin:0}
.wsnow .hello .hchips{order:1;margin-top:0}
.wsnow .hello.fresh .hchips{order:3}
@media (max-width:560px){.wsnow .hello{padding:var(--rj-s4) var(--rj-s4)}.wsnow .hello h1{font-size:var(--rj-t-xl)}}
.thook{position:relative;margin:var(--rj-s4) 0 var(--rj-s2);padding:var(--rj-s4) var(--rj-s4) var(--rj-s4);border-radius:var(--rj-r-l);background:var(--rj-accent);color:var(--rj-bg);font:italic 400 var(--rj-t-m)/1.55 var(--serif)}
.thook span{display:block;font:600 var(--rj-t-s)/1.3 var(--sans);font-style:normal;color:var(--rj-accent);margin-bottom:.15rem}
.thook.withface{display:grid;grid-template-columns:52px 1fr;gap:var(--rj-s1) var(--rj-s4);align-items:center}
.thook .tface{grid-row:span 2;width:52px;height:52px;border-radius:50%;overflow:hidden;border:2.5px solid rgba(248,248,249,.85)}
.thook .tface svg{width:100%;height:100%;display:block}
/* the whole-course view opens in the story's colours too (Dec 2026) */
@media print{.thook{background:none;color:inherit;padding:0}.thook span{color:inherit}.thook .tface{display:none}.thook.withface{display:block}}
.tnextstory{margin:0;padding:var(--rj-s4) var(--rj-s6) 0;font:400 var(--rj-t-s)/1.5 var(--sans);color:var(--ink-2)}
.tnextstory b{color:var(--ink)}.tnextstory i{font-family:var(--serif)}
@media (max-width:560px){.tnextstory{padding:var(--rj-s3) var(--rj-s4) 0}}
@media (max-width:560px){
  .thead{padding:var(--rj-s4) var(--rj-s4) var(--rj-s3)}.tbody{padding:var(--rj-s1) var(--rj-s4) var(--rj-s4)}.tnav{padding:var(--rj-s2) var(--rj-s4) var(--rj-s4)}
  .it,.wk{padding:var(--rj-s2) var(--rj-s2);margin:0 calc(-1*var(--rj-s2))}
}

/* Design system (see DESIGN.md): flat panels instead of gradients, no italics */
.wsnow .hello,.thead,.hero{background:var(--raised);border:0;border-radius:var(--rj-r-l)}
#overview.hero{background:var(--raised);color:var(--ink);border:0;box-shadow:none}
.thead{border-bottom:0;border-radius:var(--rj-r-l) var(--rj-r-l) 0 0}
.thook{background:var(--sunk);color:var(--ink);border-radius:var(--rj-r-l);font-style:normal;border-left:0}
.thook span{color:var(--accent)}
.thook .tface{border-color:var(--raised)}
`;

function page(lang, body, steps, M, jobs) {
  const L = UI[lang], hi = lang === 'hi', base = hi ? '../../' : '../';
  return `<!doctype html>
<html lang="${hi ? 'hi-Latn' : 'en'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<script src="/apishim.js"></script>
<title>${esc(L.title)} | AI From Zero</title>
<meta name="description" content="${esc(L.desc)}">
<meta name="robots" content="noindex">
<link rel="icon" href="${base}icon.svg" type="image/svg+xml">
<link rel="alternate" hreflang="${hi ? 'en' : 'hi'}" href="${L.otherHref}">
<link rel="manifest" href="/worksheet/manifest.webmanifest">
<link rel="apple-touch-icon" sizes="180x180" href="/worksheet/icon-180.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="AFZ Worksheet">
${THEME_HEAD}
<link rel="stylesheet" href="/fonts/fonts.css">
<style>${CSS}${MODULE}</style>
<script>document.documentElement.classList.add('js');</script>
</head>
<body data-start="${START}" data-base="${base}" data-lang="${lang}">
${body}
<script>window.WS_STEPS=${JSON.stringify(steps).replace(/</g, '\\u003c')};window.WS_JOBS=${JSON.stringify(jobs).replace(/</g, '\\u003c')};window.WS_UI=${JSON.stringify(L).replace(/</g, '\\u003c')};window.WS_TOPICS=${JSON.stringify(M.topics.map(t => [t.id, hi ? t.hi : t.title, hi ? t.shortHi : t.short])).replace(/</g, '\\u003c')};</script>
<script>window.WS_TRAIL=${JSON.stringify(trailData(M, lang)).replace(/</g, '\\u003c')};</script>
<script src="${base}figs.js"></script>
<script src="${base}trail.js"></script>
<script src="${base}progress.js"></script>
<script src="/install.js" defer></script>
<script src="/dock.js" defer></script>
<script>
${CLIENT}
</script>
</body>
</html>
`;
}

const CLIENT = fs.readFileSync(p.join(HERE, 'worksheet.js'), 'utf8');

export function buildWorksheet(root, outDir, C) {
  const M = model(root, C);
  let words = 0;
  for (const lang of ['en', 'hi']) {
    const { body, steps, jobs } = render(M, lang);
    check(M, body);
    const dir = lang === 'hi' ? p.join(outDir, 'hi') : outDir;
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(p.join(dir, 'index.html'), page(lang, body, steps, M, jobs));
    if (lang === 'en') words = plain(body).split(/\s+/).length;
  }
  return {
    topics: M.topics.length, words,
    apps: M.topics.reduce((a, t) => a + t.apps.length, 0),
    books: M.topics.reduce((a, t) => a + t.reads.length, 0),
    steps: STEPS.length
  };
}
