#!/usr/bin/env node
// Writes the choices a person has over the look: colour theme, text size and spacing.
//   assets/look.css (web), native/android/RjLook.kt and native/look.json (everything else).
//   node scripts/build-look.mjs [--check]
// To add a colour: one line in THEMES. The rest is derived, and measured for contrast in light and dark.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { theme } from '../assets/theme.js';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const THEMES = { indigo: '#5145CD', blue: '#1D5FBF', teal: '#0F766E', green: '#2F7A3D', graphite: '#4B5563' };
/* body, small, and how far the headings go along. Medium is the default */
const TEXT = { small: [15, 13, .88], medium: [16, 14, .94], large: [17, 15, 1], xlarge: [20, 17.5, 1.18] };
/* compact is the default; roomy is the original spacing */
const STEPS = [1, 2, 3, 4, 5, 6, 8, 10, 12, 14, 20], COMPACT = [4, 6, 8, 12, 14, 16, 24, 28, 36, 40, 56];
const CORNERS = { s: [8, 10], m: [12, 14], l: [16, 20], xl: [20, 28], '2xl': [28, 40] };

const css = readFileSync(join(root, 'assets/tokens.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const read = (b) => Object.fromEntries([...b.matchAll(/--rj-([\w-]+)\s*:\s*([^;}]+)/g)].map((m) => [m[1], m[2].trim()]));
const light = read(css.match(/:root\{([^}]*)\}/)[1]), dark = { ...light, ...read(css.match(/:root\[data-theme="dark"\]\{([^}]*)\}/)[1]) };
const sets = { plum: { light, dark } }; let bad = 0;
for (const [n, c] of Object.entries(THEMES)) {
  const t = theme(c); for (const r of t.report.filter((r) => !r.ok)) { console.log(`${n}: ${r.name} is ${r.ratio}, needs ${r.need}`); bad++; }
  t.light.glass = 'rgba(255,255,255,.9)'; t.dark.shadow = 'none'; t.dark['shadow-float'] = '0 18px 40px rgba(0,0,0,.4)';
  sets[n] = { light: t.light, dark: t.dark };
}
const vars = (o) => Object.entries(o).map(([k, v]) => `--rj-${k}:${v}`).join(';');
const heads = { l: 'clamp(1.125rem,1.7vw,1.25rem)', xl: 'clamp(1.375rem,2vw,1.5rem)', '2xl': 'clamp(1.625rem,3vw,2.125rem)', '3xl': 'clamp(2rem,4vw,3rem)', '4xl': 'clamp(2.375rem,5.4vw,4rem)' };
const text = ([m, s, k]) => vars({ 't-m': m / 16 + 'rem', 't-s': s / 16 + 'rem', ...Object.fromEntries(Object.entries(heads).map(([n, v]) => ['t-' + n, k === 1 ? v : `calc(${v} * ${k})`])) });
const space = (i) => vars({ ...Object.fromEntries(STEPS.map((s, j) => ['s' + s, (i ? s * 4 : COMPACT[j]) + 'px'])), gutter: i ? 'clamp(16px,4vw,32px)' : 'clamp(12px,3vw,24px)', ...Object.fromEntries(Object.entries(CORNERS).map(([k, v]) => ['r-' + k, v[i] + 'px'])) });
const look = `/* RJ design system: the look a person chooses. Made by scripts/build-look.mjs; load it after tokens.css.
   On <html>: data-colour="${Object.keys(sets).join(' | ')}", data-text="${Object.keys(TEXT).join(' | ')}", data-space="compact | roomy".
   With nothing set: plum, medium, compact. Light and dark stay data-theme. */
:root{${text(TEXT.medium)};
  ${space(0)};--rj-tap:44px;--rj-tap-l:44px}
/* with a mouse on a wide window, compact controls can be lower; under a finger they never go below 44px */
@media (min-width:860px) and (hover:hover) and (pointer:fine){:root:not([data-space="roomy"]){--rj-tap:36px;--rj-tap-l:40px}}
:root[data-space="roomy"]{${space(1)};--rj-tap:44px;--rj-tap-l:48px}
${Object.entries(TEXT).filter(([k]) => k !== 'medium').map(([k, v]) => `:root[data-text="${k}"]{${text(v)}}`).join('\n')}
${Object.keys(THEMES).map((n) => `:root[data-colour="${n}"]{${vars(sets[n].light)}}\n:root[data-colour="${n}"][data-theme="dark"]{${vars(sets[n].dark)}}`).join('\n')}
/* the dot that stands for a colour where it is chosen */
${Object.entries(sets).map(([n, s]) => `.rj-dot-${n}{background:${s.light.accent}}[data-theme="dark"] .rj-dot-${n}{background:${s.dark.accent}}`).join('\n')}
`;
const KEYS = ['bg', 'surface', 'surface-2', 'text', 'muted', 'accent', 'accent-ink', 'accent-soft', 'line', 'field', 'ok', 'ok-soft', 'warn', 'warn-soft', 'bad', 'bad-soft', 'bad-ink'];
const camel = (s) => s.replace(/-(\w)/g, (_, c) => c.toUpperCase()), cap = (s) => s[0].toUpperCase() + s.slice(1);
const full = (n, side) => ({ ...(side === 'dark' ? dark : light), ...sets[n][side] });
const ALL = Object.keys(light).filter((k) => /^(#|rgba)/.test(light[k]));
const argb = (v) => { const n = v[0] === '#' ? [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16)).concat(1) : v.match(/[\d.]+/g).map(Number); return [Math.round((n[3] ?? 1) * 255), ...n.slice(0, 3)].map((x) => x.toString(16).padStart(2, '0')).join('').toUpperCase(); };
const kt = (n, side) => { const v = full(n, side); return `RjColors(\n${ALL.map((k) => `            ${camel(k)} = Color(0x${argb(v[k])}),`).join('\n')}\n        )`; };
const kotlin = `// Made by scripts/build-look.mjs. Change the values there, not here.
package design.rj

import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

/** The colour themes a person can choose from, each measured for contrast in light and in dark. */
enum class RjPalette(val label: String, val light: RjColors, val dark: RjColors) {
    Plum("Plum", RjLight, RjDark),
${Object.keys(THEMES).map((n) => `    ${cap(n)}(\n        "${cap(n)}",\n        ${kt(n, 'light')},\n        ${kt(n, 'dark')},\n    ),`).join('\n')}
}

/** Text sizes: body, small, and how far the headings go along. In sp, on top of the phone's own setting. */
enum class RjText(val label: String, val body: Float, val small: Float, val heads: Float) {
${Object.entries(TEXT).map(([n, [b, s, k]]) => `    ${n === 'xlarge' ? 'ExtraLarge' : cap(n)}("${n === 'xlarge' ? 'Extra large' : cap(n)}", ${b}f, ${s}f, ${k}f),`).join('\n')}
}

/** Spacing. The names are those of the tokens; the values follow the choice. */
enum class RjFit(val label: String, ${STEPS.map((s) => `val s${s}: Dp`).join(', ')}, val button: Dp, val card: Dp, val field: Dp) {
    Compact("Compact", ${COMPACT.map((n) => n + '.dp').join(', ')}, 40.dp, ${CORNERS.xl[0]}.dp, ${CORNERS.m[0]}.dp),
    Roomy("Roomy", ${STEPS.map((n) => n * 4 + '.dp').join(', ')}, 48.dp, ${CORNERS.xl[1]}.dp, ${CORNERS.m[1]}.dp),
}

/** Use \`LocalRjFit.current.s4\` for a gap instead of a number. */
val LocalRjFit = staticCompositionLocalOf { RjFit.Compact }
`;
const json = JSON.stringify({ colour: Object.fromEntries(Object.keys(sets).map((n) => [n, { light: Object.fromEntries(KEYS.map((k) => [k, full(n, 'light')[k]])), dark: Object.fromEntries(KEYS.map((k) => [k, full(n, 'dark')[k]])) }])), text: Object.fromEntries(Object.entries(TEXT).map(([n, [body, small, headings]]) => [n, { body, small, headings }])), space: { compact: Object.fromEntries(STEPS.map((s, j) => ['s' + s, COMPACT[j]])), roomy: Object.fromEntries(STEPS.map((s) => ['s' + s, s * 4])) } }, null, 1) + '\n';
for (const [f, t] of Object.entries({ 'assets/look.css': look, 'native/android/RjLook.kt': kotlin, 'native/look.json': json })) {
  const p = join(root, f); if (process.argv.includes('--check')) { if (!existsSync(p) || readFileSync(p, 'utf8') !== t) { console.log('out of date: ' + f); bad++; } } else writeFileSync(p, t);
}
if (!bad) console.log(`ok: ${Object.keys(sets).length} colours, ${Object.keys(TEXT).length} text sizes, 2 spacings`); process.exit(bad ? 1 : 0);
