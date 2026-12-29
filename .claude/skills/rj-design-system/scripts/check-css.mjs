#!/usr/bin/env node
// Reads style files and reports values that are off the system. No dependencies, no network.
//   node check-css.mjs src/          any .css .scss .vue .svelte .astro .html, skipping node_modules and build folders
// Prints "ok" or one line per problem, and then exits 1. To allow one line, end it with /* rj-ok: reason */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const roots = process.argv.slice(2); if (!roots.length) { console.error('Give a file or a folder.'); process.exit(2); }
const SKIP = /^(node_modules|dist|build|out|coverage|vendor|\..*)$/, OWN = ['tokens.css', 'look.css', 'components.css'];
const files = (p) => statSync(p).isDirectory() ? readdirSync(p).filter((n) => !SKIP.test(n)).flatMap((n) => files(join(p, n))) : /\.(css|scss|vue|svelte|astro|html)$/.test(p) ? [p] : [];
const tokens = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '../assets/tokens.css'), 'utf8');
const known = new Set([...tokens.matchAll(/#[0-9a-f]{6}\b/gi)].map((m) => m[0].toLowerCase()).concat('#ffffff'));
const long = (h) => { h = h.toLowerCase(); return h.length < 6 ? '#' + [...h.slice(1, 4)].map((c) => c + c).join('') : h.slice(0, 7); };
let count = 0; const out = [];
for (const f of roots.flatMap(files)) {
  if (OWN.includes(basename(f)) && /RJ design system/.test(readFileSync(f, 'utf8').slice(0, 200))) continue;
  count++; const src = readFileSync(f, 'utf8');
  /* outside style files, look only at <style> blocks and style="" */
  const css = /\.s?css$/.test(f) ? src : src.replace(/[\s\S]*?(<style\b[^>]*>[\s\S]*?<\/style>|\sstyle="[^"]*"|$)/g, (m, k) => m.slice(0, m.length - k.length).replace(/[^\n]/g, ' ') + k);
  css.split('\n').forEach((line, i) => {
    if (/rj-ok:/.test(line)) return; const l = line.replace(/\/\*.*?\*\//g, ''), say = (m) => out.push(`${f}:${i + 1}: ${m}`);
    for (const m of l.matchAll(/(?<![\w-])((?:margin|padding|gap|row-gap|column-gap)(?:-[a-z-]+)?)\s*:\s*([^;}"]+)/g)) for (const n of m[2].matchAll(/(?<![\w.])(\d+(?:\.\d+)?)px/g)) if (+n[1] > 4 && n[1] % 4) say(`${m[1]} ${n[0]} is not a step of 4px`);
    for (const m of l.matchAll(/font(?:-size)?\s*:[^;}"]*?(?<![\w.])(\d+(?:\.\d+)?)px/g)) if (+m[1] < 15) say(`text at ${m[1]}px: use --rj-t-s, which follows the size people choose`);
    for (const m of l.matchAll(/font(?:-size)?\s*:[^;}"]*?(?<![\w])(0?\.\d+)rem/g)) if (+m[1] < 0.9375) say(`text at ${m[1]}rem: use --rj-t-s, which follows the size people choose`);
    for (const m of l.matchAll(/:[^;{}"]*?(#[0-9a-f]{3,8})\b/gi)) if (!known.has(long(m[1]))) say(`${m[1]} is not a system colour: use a --rj- token`);
    if (/backdrop-filter\s*:(?!\s*none)/.test(l)) say('glass is for floating navigation only');
    if (/text-transform\s*:\s*uppercase/.test(l)) say('labels are in sentence case');
    if (/outline\s*:\s*(0|none)\b/.test(l) && !/:focus:not\(:focus-visible\)/.test(l)) say('the focus ring has been removed');
  });
}
if (!count) out.push('nothing was checked: no style files found');
console.log(out.length ? out.join('\n') : `ok: ${count} file${count > 1 ? 's' : ''}`); process.exit(out.length ? 1 : 0);
