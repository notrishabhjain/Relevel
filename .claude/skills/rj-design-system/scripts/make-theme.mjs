#!/usr/bin/env node
// Your brand colour in, a style file out. Load it after tokens.css and every part follows, light and dark.
//   node scripts/make-theme.mjs "#0B6E4F" [--plain] [--font "'Mukta', sans-serif"] > brand.css      --plain keeps the greys as they are
import { theme } from '../assets/theme.js';
const a = process.argv.slice(2), f = a.indexOf('--font'), font = f < 0 ? '' : a.splice(f, 2)[1], tint = !a.includes('--plain'), hex = a.find((x) => !x.startsWith('--'));
if (!hex) { console.error('Give a colour, like "#0B6E4F".'); process.exit(2); }
const t = theme(hex, { tint, font }); process.stdout.write(t.css); for (const r of t.report) console.error(`${r.ok ? 'ok ' : 'LOW'} ${String(r.ratio).padStart(4)} (needs ${r.need})  ${r.name}`); process.exit(t.report.every((r) => r.ok) ? 0 : 1);
