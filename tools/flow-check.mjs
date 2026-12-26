#!/usr/bin/env node
/* The course must read as one line of thought, not 79 talks (Dec 2026).

   - every chapter has a thread entry (src/data/thread.mjs), in route order
   - no chapter types the name or number of the "next" chapter: the app reads it
     from the route, so a reordered route can never leave a wrong signpost
   - "last chapter" and "next chapter" are used only where they are true of the
     route: they may not sit next to the number of a different chapter
   - every hands-on step has its own title, so it says what it is for
   - a comparison or definition is not repeated chapter after chapter
   `node tools/flow-check.mjs` */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WEEKS } from '../src/data/route.mjs';
import { THREAD, WORLD } from '../src/data/thread.mjs';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const C = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/defaults.json'), 'utf8'));
const by = Object.fromEntries(C.chapters.map(c => [c.id, c]));
const route = [...new Set(WEEKS.flatMap(w => w.steps.filter(s => s.id.startsWith('c:')).map(s => s.id.slice(2))))];
let bad = 0;
const fail = m => { bad++; console.error('  ' + m); };

for (const c of C.chapters) {
  const t = THREAD[c.id];
  if (!t || !t.from || !t.here) fail(`${c.id} has no thread (src/data/thread.mjs)`);
  else for (const k of ['from', 'here']) if (t[k].split(/\s+/).length > 75) fail(`${c.id} thread "${k}" is over 75 words`);
}
const order = Object.keys(THREAD).filter(id => route.includes(id));
if (order.join() !== route.join()) fail('thread.mjs is not in route order: first difference at ' + route.find((id, i) => order[i] !== id));
if (WORLD.path.length < 4 || WORLD.parts.length !== 3) fail('WORLD needs its path and its three tools');

const strings = o => { const out = []; const w = x => { if (typeof x === 'string') out.push(x); else if (Array.isArray(x)) { if (x[0] === 'code') return; x.forEach(w); } else if (x) Object.entries(x).forEach(([k, v]) => { if (k !== 'id') w(v); }); }; w(o); return out.map(s => s.replace(/<[^>]+>/g, '')); };
const numOf = id => String(by[id].num);
const titles = new Map();
route.forEach((id, i) => {
  const c = by[id], prev = i ? numOf(route[i - 1]) : null, next = i + 1 < route.length ? numOf(route[i + 1]) : null;
  for (const s of strings(c.story)) {
    const n = s.match(/\bNext,? (?:in |is |comes |you (?:meet|start|look|learn)[^.]*?in )?(?:Chapter )?((?:[ABC])?\d+(?:\.\d+)?)\b[^.]*/);
    if (n && by && n[1] !== next && C.chapters.some(x => String(x.num) === n[1])) fail(`${id}: "${n[0].slice(0, 70)}" but the route goes to ${next}`);
    for (const m of s.matchAll(/\bnext chapter, ([ABC]?\d+(?:\.\d+)?)/gi)) if (m[1] !== next) fail(`${id}: says the next chapter is ${m[1]}; the route goes to ${next}`);
    for (const m of s.matchAll(/\blast chapter \((?:Chapter )?([ABC]?\d+(?:\.\d+)?)\)/gi)) if (m[1] !== prev) fail(`${id}: says the last chapter was ${m[1]}; it was ${prev}`);
  }
});
/* "in the last chapter" is only safe where the chapter before really is the one meant; keep the list short and read */
const LAST_OK = new Set(['ch1', 'ch15b', 'ch2', 'ch21', 'ch22', 'ch25', 'ch5', 'ch75', 'ch85', 'ch9m', 'c2']);
for (const id of route) if (strings(by[id].story).some(s => /\blast chapter\b/i.test(s)) && !LAST_OK.has(id)) fail(`${id} says "last chapter": name what the reader made instead, or check it against the route and add it to LAST_OK`);

for (const c of C.chapters) {
  const w = b => { if (!Array.isArray(b)) return; if (b[0] === 'do') { const e = titles.get(b[1]) || []; e.push(c.id); titles.set(b[1], e); (b[2] || []).forEach(w); } else if (b[0] !== 'code') b.forEach(w); };
  (c.story || []).forEach(w);
}
for (const [t, ids] of titles) if (ids.length > 1) fail(`the step title "${t}" is used in ${ids.join(', ')}: say what each step is for`);

/* the comparisons that once stood on almost every page */
const WORN = [[/parrot/i, 1], [/goldfish/i, 0], [/shop wall/i, 0], [/\bbricks? of text|Lego/i, 0], [/recipe card/i, 0], [/chai-?wala/i, 0], [/laying out the ingredients/i, 0]];
for (const [re, max] of WORN) { const hit = C.chapters.filter(c => strings([c.concept, c.story, c.capstone]).some(s => re.test(s))).map(c => c.id); if (hit.length > max) fail(`the comparison ${re} is back in ${hit.length} chapters (${hit.slice(0, 6).join(', ')}); ${max} is the most`); }

if (bad) { console.error(`flow-check: ${bad} problem(s)`); process.exit(1); }
console.log(`flow-check: ${route.length} chapters on one thread, ${titles.size} hands-on steps with their own titles`);
