#!/usr/bin/env node
// Makes every generated file again after a change, in the right order.
//   node scripts/build-all.mjs            write      node scripts/build-all.mjs --check   fail if anything is out of date
// Pictures are not included: `node scripts/build-pictures.mjs [part …]` needs Playwright.
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url)), check = process.argv.includes('--check') ? ['--check'] : []; let bad = 0;
for (const [f, ...a] of [['build-tokens', ...check], ['build-look', ...check], ['build-icons', ...check], ['build-docs', ...check], ['build-templates', ...check], ['build-dist', ...check], ['check-css', join(here, '../assets')], ['check-coverage']]) { const r = spawnSync(process.execPath, [join(here, f + '.mjs'), ...a], { encoding: 'utf8' }); console.log(`${f}: ${(r.stdout + r.stderr).trim().split('\n').join('\n  ')}`); if (r.status) bad++; }
process.exit(bad ? 1 : 0);
