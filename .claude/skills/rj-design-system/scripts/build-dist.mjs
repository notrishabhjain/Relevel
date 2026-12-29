#!/usr/bin/env node
// Writes dist/: one style file, one script, a module for bundlers, fonts, icons and drawings. No dependencies: comments and spare
// space go, nothing is renamed, so an error in the browser still names something you can find in assets/.
//   node scripts/build-dist.mjs [--check]
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), read = (f) => readFileSync(join(root, 'assets', f), 'utf8'), version = readFileSync(join(root, 'CHANGELOG.md'), 'utf8').match(/^## ([\d.]+)/m)[1];
/* walks the text once, so that nothing inside quotes is touched */
const outside = (s, quotes, fn) => { let o = '', i = 0, buf = ''; const flush = () => { o += fn(buf); buf = ''; }; while (i < s.length) { if (s.startsWith('/*', i)) { const e = s.indexOf('*/', i + 2); i = e < 0 ? s.length : e + 2; buf += ' '; continue; } if (quotes.includes(s[i])) { const q = s[i]; let j = i + 1; while (j < s.length && s[j] !== q) j += s[j] === '\\' ? 2 : 1; flush(); o += s.slice(i, j + 1); i = j + 1; continue; } buf += s[i++]; } flush(); return o; };
const css = (s) => outside(s, '"\'', (t) => t.replace(/\s+/g, ' ').replace(/ ?([{};,>]) ?/g, '$1').replace(/: (?=[^{}]*[;}])/g, ':').replace(/;}/g, '}')).trim();
/* a script keeps its lines: only whole-line comments and the space in front of a line are safe to drop without a parser */
const js = (s) => s.replace(/^[ \t]*\/\*[\s\S]*?\*\/[ \t]*$/gm, '').replace(/^[ \t]+/gm, '').replace(/\n{2,}/g, '\n').trim() + '\n';
const note = `/*! RJ design system ${version}. Inter: SIL Open Font License. Icons: Lucide, ISC licence. */\n`, api = ['init', 'watch', 'toast', 'fieldError', 'clearError', 'show', 'tour', 'say', 'look'];
const files = { 'rj.css': note + css(read('tokens.css')) + css(read('look.css')) + css(read('components.css')) + '\n', 'rj.js': note + js(read('ui.js')), 'theme.js': js(read('theme.js')),
  'index.js': `${note}import './rj.js';\n/* on a server there is no page: every call does nothing there */\nconst none = () => {}, RJ = globalThis.RJ || { ${api.map((k) => k + ': none').join(', ')} };\nexport default RJ;\nexport const { ${api.join(', ')} } = RJ;\n`,
  'icons.svg': read('icons.svg'), 'drawings.svg': read('drawings.svg'), 'icons-LICENSE.txt': read('icons-LICENSE.txt') };
for (const f of readdirSync(join(root, 'assets/fonts'))) files['fonts/' + f] = readFileSync(join(root, 'assets/fonts', f));
let bad = 0; const out = join(root, 'dist'); for (const [f, t] of Object.entries(files)) { const u = join(out, f); if (process.argv.includes('--check')) { if (!existsSync(u) || !readFileSync(u).equals(Buffer.from(t))) { bad++; console.log(`dist/${f} is out of date`); } } else { mkdirSync(dirname(u), { recursive: true }); writeFileSync(u, t); } }
const kb = (f) => Math.round(gzipSync(files[f]).length / 1024); if (!bad) console.log(`ok: style ${kb('rj.css')} KB, script ${kb('rj.js')} KB, as sent by a server (gzip)`); process.exit(bad ? 1 : 0);
