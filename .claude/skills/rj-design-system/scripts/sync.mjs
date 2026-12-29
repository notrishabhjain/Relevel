#!/usr/bin/env node
// Copies the shared files into an app, so every app runs on the same ones and nobody edits a copy.
//   node scripts/sync.mjs path/to/app/static/rj            copy
//   node scripts/sync.mjs path/to/app/static/rj --check    exit 1 if a file differs from the system
// Add --icons for icons.svg and drawings.svg as well.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const to = process.argv[2], check = process.argv.includes('--check'); if (!to || to.startsWith('--')) { console.error('Give the folder in the app.'); process.exit(2); }
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), from = join(root, 'assets');
const version = readFileSync(join(root, 'CHANGELOG.md'), 'utf8').match(/^## (\S+)/m)[1];
const files = ['tokens.css', 'look.css', 'components.css', 'ui.js', ...(process.argv.includes('--icons') ? ['icons.svg', 'drawings.svg', 'icons-LICENSE.txt'] : []), ...readdirSync(join(from, 'fonts')).map((f) => 'fonts/' + f)];
const want = [...files.map((f) => [f, readFileSync(join(from, f))]), ['VERSION', Buffer.from(version + '\n')]];
const off = want.filter(([f, b]) => !existsSync(join(to, f)) || !readFileSync(join(to, f)).equals(b));
if (check) { console.log(off.length ? 'differs from the design system: ' + off.map(([f]) => f).join(', ') : `ok: the shared files are version ${version}`); process.exit(off.length ? 1 : 0); }
mkdirSync(join(to, 'fonts'), { recursive: true }); for (const [f, b] of off) writeFileSync(join(to, f), b);
console.log(off.length ? `version ${version}: wrote ${off.map(([f]) => f).join(', ')}` : `ok: already version ${version}`);
