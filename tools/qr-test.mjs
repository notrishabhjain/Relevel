/* The certificate's QR code (src/qr.js), read back by an independent reader.
   `node tools/qr-test.mjs` */
import fs from 'node:fs';
import jsqr from 'jsqr';
const jsQR = jsqr.default || jsqr, win = {};
new Function('window', fs.readFileSync(new URL('../src/qr.js', import.meta.url), 'utf8'))(win);
const base = 'https://aifromzero.vercel.app/app/#/verify/NVI-AGP-2026-7K4Q-M2XP', long = base + '?' + 'abcXYZ019-/'.repeat(30);
let bad = 0; const versions = new Set();
for (const n of [5, 14, 26, 42, 55, base.length, 84, 106, 122, 152, 180, 213]) {
  const text = long.slice(0, n), m = win.QR.matrix(text), k = 4, W = (m.length + 8) * k, d = new Uint8ClampedArray(W * W * 4).fill(255);
  m.forEach((row, y) => row.forEach((v, x) => { if (v) for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) { const i = (((y + 4) * k + a) * W + (x + 4) * k + b) * 4; d[i] = d[i + 1] = d[i + 2] = 0; } }));
  const r = jsQR(d, W, W); versions.add((m.length - 17) / 4);
  if (!r || r.data !== text) { bad++; console.error('  QR does not read back at ' + n + ' characters'); }
}
let refused = false; try { win.QR.matrix('x'.repeat(214)); } catch { refused = true; }
if (!refused) { bad++; console.error('  text that does not fit is not refused'); }
if (versions.size !== 10) { bad++; console.error('  only versions ' + [...versions].join() + ' were checked'); }
console.log(bad ? 'QR check failed' : 'the QR code reads back at all ten sizes');
process.exit(bad ? 1 : 0);
