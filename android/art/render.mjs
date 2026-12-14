/* Renders the app's icons from android/art/glyph.svg (run once after changing it):
     node android/art/render.mjs
   Writes the adaptive icon's foreground, the classic icon at every density,
   and the splash mark, into android/res/. */
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const A = path.dirname(fileURLToPath(import.meta.url)), RES = path.join(A, '..', 'res');
const glyph = fs.readFileSync(path.join(A, 'glyph.svg'), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
const inner = glyph.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
/* the classic icon: the mark on a rounded square of the night green */
const classic = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108"><defs><linearGradient id="g" x1="0" y1="1" x2="1" y2="0">
<stop offset="0" stop-color="#0C3731"/><stop offset=".55" stop-color="#14544A"/><stop offset="1" stop-color="#1D6B5A"/></linearGradient></defs>
<rect x="6" y="6" width="96" height="96" rx="24" fill="url(#g)"/><g transform="translate(54 54) scale(1.32) translate(-54 -54)">${inner}</g></svg>`;
const b = await chromium.launch(), page = await b.newPage();
async function shot(svg, px, file) {
  await page.setViewportSize({ width: px, height: px });
  await page.setContent(`<html><body style="margin:0;background:transparent">${svg.replace('<svg ', `<svg width="${px}" height="${px}" `)}</body></html>`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  await page.screenshot({ path: file, omitBackground: true, clip: { x: 0, y: 0, width: px, height: px } });
}
for (const [d, px] of [['mdpi', 48], ['hdpi', 72], ['xhdpi', 96], ['xxhdpi', 144], ['xxxhdpi', 192]]) await shot(classic, px, path.join(RES, 'mipmap-' + d, 'ic_launcher.png'));
await shot(glyph, 432, path.join(RES, 'drawable-xxxhdpi', 'ic_fg.png'));
/* the splash mark: the glyph a little larger, on nothing (the window behind it is the green) */
await shot(glyph.replace('viewBox="0 0 108 108"', 'viewBox="24 24 60 60"'), 384, path.join(RES, 'drawable-xxxhdpi', 'splash_logo.png'));
await b.close();
console.log('icons written to android/res');
