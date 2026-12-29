#!/usr/bin/env node
// source/catalogue.mjs is the one source of the component guide. This writes references/components.md, one file per group in
// references/components/, and the table of names at the end of references/sources.md.
//   node scripts/build-docs.mjs            write        node scripts/build-docs.mjs --check   fail if a file is out of date
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { groups, systems, themeBtn } from '../source/catalogue.mjs'; import { governments } from '../source/coverage.mjs';
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), ref = join(root, 'references'), files = {};
const all = groups.flatMap((g) => g.items.map((c) => ({ ...c, g })));
/* the whole guide must cover every class there is, and use none that does not exist */
const css = readFileSync(join(root, 'assets/components.css'), 'utf8') + readFileSync(join(root, 'assets/tokens.css'), 'utf8') + readFileSync(join(root, 'assets/look.css'), 'utf8');
const real = new Set([...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/\.(rj-[\w-]+)/g)].map((m) => m[1]));
const icon = (s) => s.split(themeBtn).join('<!-- theme button: see Icon button -->');
for (const g of groups) files[`components/${g.id}.md`] = `# ${g.name}\n${g.lead}\n\n` + g.items.map((c) => [
  `## ${c.name}${c.js ? ' (JS)' : ''}`, `${c.use}${c.not ? ` **${c.not}**` : ''}`,
  '```html\n' + (c.id === 'icon-button' ? c.html : icon(c.html)) + '\n```',
  c.when ? `Use it for: ${c.when.join(' ')}` : '', c.never ? `Not: ${c.never.join(' ')}` : '',
  (c.notes || []).map((n) => '- ' + n).join('\n'),
  c.opts ? 'Options: ' + c.opts.map(([a, b]) => `${/^[a-z#]/.test(a) && !/ \w+ \w+/.test(a) && !a.includes('`') ? '`' + a + '`' : a}: ${b}`).join('; ') + '.' : '',
  c.keys ? 'Keys: ' + c.keys.map(([a, b]) => `${a}: ${b.toLowerCase()}`).join('; ') + '.' : '',
  c.ios || c.android ? `iPhone: ${c.ios || 'the same idea, built from the kit'}. Android: ${c.android || 'the same idea, built from the kit'}.` : '',
].filter(Boolean).join('\n')).join('\n\n') + '\n';
const frame = readFileSync(join(root, 'source/page-frame.md'), 'utf8').trim();
files['components.md'] = `# Components\n${all.length} parts in plain HTML. Class names start with \`rj-\`; a variant is \`rj-btn--primary\`. \`ui.js\` runs the parts marked JS.\nFind the part here, then read only its file in \`components/\`. See them working on the website, or in the examples in \`assets/\`.\n\n${frame}\n\n${groups.map((g) => `## ${g.name}: \`components/${g.id}.md\`\n| Part | Use |\n|---|---|\n${g.items.map((c) => `| ${c.name} | ${c.use} |`).join('\n')}`).join('\n\n')}\n`;
const src = readFileSync(join(ref, 'sources.md'), 'utf8').split('## The same part, by its other names')[0], K = Object.keys(systems);
files['sources.md'] = src + `## The same part, by its other names\nFor finding the original guidance. Names are the owners' own, as listed in December 2026. Empty: we found no part of that kind.\n\n| Here | ${K.map((k) => systems[k]).join(' | ')} |\n|${'---|'.repeat(K.length + 1)}\n` + all.map((c) => { const m = Object.fromEntries((c.sys || '').split(';').filter(Boolean).map((x) => [x[0], x.slice(2)])); return `| ${c.name} | ${K.map((k) => m[k] || '').join(' | ')} |`; }).join('\n') + '\n\n## Government systems\nEvery part of nine of them, and ours that does the same job. `node scripts/check-coverage.mjs` checks this list. Left out: parts for one country’s own offices.\n\n' + Object.values(governments).map((g) => `**${g.name}** (${g.version}): ` + Object.entries({ ...g.parts, ...g.patterns }).filter(([, o]) => o[0] !== '!').map(([n, o]) => `${n} = ${o.split(',').map((i) => (i[1] === ':' ? i.slice(2).replace(/-/g, ' ') : all.find((c) => c.id === i)?.name.toLowerCase() || i)).join(', ')}`).join('; ') + '.').join('\n\n') + '\n';
const said = Object.values(files).join('\n') + ['philosophy', 'foundations', 'patterns', 'adapting', 'mobile'].map((n) => readFileSync(join(ref, n + '.md'), 'utf8')).join('\n');
const used = new Set([...said.matchAll(/(?<![\w-])rj-(?!theme(?!-btn)|design)[a-z][\w-]*/g)].map((m) => m[0])), quiet = new Set(['rj-js', 'rj-turn', 'rj-plot-tip', 'rj-cal-head', 'rj-key']);
const events = /^rj-(pick|remove|dismiss|view|sort|page|select|date|order|save|sign|stay|timeout|undo|read|answer|consent|toggle)$/, hooks = new Set(['rj-prefs']);
const missing = [...real].filter((c) => !used.has(c) && !quiet.has(c)), unreal = [...used].filter((c) => !real.has(c) && !events.test(c) && !hooks.has(c) && !/^rj-hue-?$/.test(c));
let bad = 0; if (missing.length) { bad++; console.log('in the styles but not in the guide: ' + missing.join(' ')); } if (unreal.length) { bad++; console.log('in the guide but not in the styles: ' + unreal.join(' ')); }
mkdirSync(join(ref, 'components'), { recursive: true });
for (const [f, t] of Object.entries(files)) { const p = join(ref, f); if (process.argv.includes('--check')) { if (!existsSync(p) || readFileSync(p, 'utf8') !== t) { console.log('out of date: ' + f); bad++; } } else writeFileSync(p, t); }
if (!bad) console.log(`ok: ${all.length} parts in ${groups.length} groups, ${real.size} classes all documented`); process.exit(bad ? 1 : 0);
