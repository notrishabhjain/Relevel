#!/usr/bin/env node
// Writes assets/icons.svg from source/icons.mjs and assets/drawings.svg from source/drawings.mjs. To add one: add it there, then run this.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { icons } from '../source/icons.mjs'; import { spot, drawings } from '../source/drawings.mjs';
const wrap = (note, list) => `<svg xmlns="http://www.w3.org/2000/svg">\n<!-- ${note} -->\n${list.join('\n')}\n</svg>\n`, inner = (s) => s.replace(/^<svg[^>]*>|<\/svg>$/g, '');
const files = { 'icons.svg': wrap('Lucide icons, ISC licence: see icons-LICENSE.txt', Object.entries(icons).map(([n, b]) => `<symbol id="${n}" viewBox="0 0 24 24">${b}</symbol>`)), 'drawings.svg': wrap('RJ design system drawings: they take their colours from the page', Object.keys(drawings).map((n) => `<symbol id="${n}" viewBox="0 0 200 140">${inner(spot(n))}</symbol>`)) };
let bad = 0; for (const [f, t] of Object.entries(files)) { const u = new URL('../assets/' + f, import.meta.url); if (process.argv.includes('--check')) { if (!existsSync(u) || readFileSync(u, 'utf8') !== t) { bad++; console.log(f + ' is out of date'); } } else writeFileSync(u, t); }
if (!bad) console.log(`ok: ${Object.keys(icons).length} icons, ${Object.keys(drawings).length} drawings`); process.exit(bad ? 1 : 0);
