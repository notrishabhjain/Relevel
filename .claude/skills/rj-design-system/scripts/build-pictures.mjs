#!/usr/bin/env node
// Takes a picture of every part, light and dark, for the website: source/pictures/<part>.<theme>.webp, and where the numbers of
// its explanation go: <part>.json. Says so when an explanation points at nothing.
//   node scripts/build-pictures.mjs [part …]     needs Playwright with Chromium; nothing else in this package does
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { groups } from '../source/catalogue.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), out = join(root, 'source/pictures'), want = process.argv.slice(2), W = 640, H = 400;
/* what has to be open to be seen */
const OPEN = Object.fromEntries('menu split-button mega language account tip'.split(' ').map((x) => [x, '[data-pop]']).concat('dialog sheet drawer session palette'.split(' ').map((x) => [x, '[data-dialog]']), [['datepicker', '.rj-date button'], ['toast', 'button'], ['undo', 'button']]));
const WIDE = { stages: 1080, datepicker: 960, 'data-table': 960, month: 960, plans: 960, ...Object.fromEntries('grid ratio dense table org compare spark heat kpi card board diagram drawings'.split(' ').map((x) => [x, 800])) };
const PHONE = { fab: 1, 'tab-bar': 1, 'app-bar': 0, screen: 0 };
mkdirSync(out, { recursive: true });
const parts = groups.flatMap((g) => g.items).filter((c) => !want.length || want.includes(c.id)), browser = await chromium.launch(), base = pathToFileURL(join(root, 'assets/')).href;
const shot = async (c, theme) => {
  const phone = c.id in PHONE, wide = c.frame > 260 && !phone, vw = phone ? 390 : c.id === 'panes' ? 1200 : wide ? 960 : WIDE[c.id] || W, scale = W / vw, vh = phone ? 620 : Math.round(H / scale), low = PHONE[c.id];
  const page = await browser.newPage({ viewport: { width: vw, height: vh }, deviceScaleFactor: scale * 2, reducedMotion: 'reduce' }), errors = [];
  await page.addInitScript((t) => { try { localStorage.setItem('rj-theme', t); } catch { /* no storage */ } }, theme); page.on('pageerror', (e) => errors.push(e.message));
  const body = c.frame ? c.html : `<div id="pic">${c.html}</div>`;
  const html = `<!doctype html><html lang="en" data-theme="${theme}"><head><meta charset="utf-8"><base href="${base}"><link rel="stylesheet" href="tokens.css"><link rel="stylesheet" href="look.css"><link rel="stylesheet" href="components.css"><style>html,body{height:100%;overflow:hidden}#pic{box-sizing:border-box;width:${vw}px;padding:32px;transform-origin:50% 0}#pic>*+*{margin-top:24px}</style></head><body class="rj">${body.replaceAll('../rj/', base)}<script src="ui.js"></script></body></html>`;
  const f = join(out, `.${c.id}.${theme}.html`); writeFileSync(f, html); await page.clock.setFixedTime('2030-03-14T10:00:00'); await page.goto(pathToFileURL(f).href); await page.evaluate(() => document.fonts.ready);
  if (OPEN[c.id]) await page.locator(OPEN[c.id]).first().click();
  if (c.id === 'combo' || c.id === 'multi') { await page.locator('.rj-combo input').click(); }
  if (c.id === 'back-top') await page.evaluate(() => { const e = document.querySelector('.rj-top'); e.classList.add('is-on'); e.hidden = false; });
  await page.waitForTimeout(120);
  /* small things are drawn larger and in the middle, tall ones smaller */
  if (!c.frame) await page.evaluate(([W, H, top]) => {
    const p = document.getElementById('pic'), fit = (k) => { p.style.width = W / k + 'px'; return Math.max(.62, Math.min(1, H / p.offsetHeight)); }; let k = fit(1); if (k < 1) k = fit(k);
    let x0 = 1e9, x1 = 0; const see = (r) => { if (r.width > 1 && r.height > 1 && r.left < W) { x0 = Math.min(x0, r.left); x1 = Math.max(x1, Math.min(r.right, p.getBoundingClientRect().right)); } }, words = document.createTreeWalker(p, 4);
    while (words.nextNode()) { if (!words.currentNode.data.trim() || words.currentNode.parentElement.closest('.rj-sr')) continue; const g = document.createRange(); g.selectNodeContents(words.currentNode); see(g.getBoundingClientRect()); }
    for (const e of p.querySelectorAll('*')) { const s = getComputedStyle(e); if (/^(svg|input|select|textarea|canvas|img|video|label|i|hr)$/i.test(e.tagName) || s.backgroundColor !== 'rgba(0, 0, 0, 0)' || s.backgroundImage !== 'none' || s.borderTopWidth !== '0px') see(e.getBoundingClientRect()); }
    const cw = x1 - x0, ch = p.offsetHeight - 64; if (k === 1) k = Math.max(1, Math.min(1.5, (W - 96) / cw, (H - 64) / ch)); p.style.transformOrigin = '0 0';
    const dx = Math.abs(W - cw * k) > 90 && k >= 1 ? (W - cw * k) / 2 - x0 * k : (W - p.offsetWidth * k) / 2; p.style.transform = `translate(${dx}px,${top ? 0 : Math.max(0, (H - p.offsetHeight * k) / 2)}px) scale(${k})`;
  }, [vw, Math.round(H / scale), !!OPEN[c.id] || c.id === 'combo' || c.id === 'multi']);
  await page.waitForTimeout(80);
  if (theme === 'light') {
    const top = phone && low ? vh - H / scale : 0;
    const pins = await page.evaluate(([list, W, H, top, R]) => {
      const box = (r) => ({ x0: Math.max(0, r.left), y0: Math.max(0, r.top - top), x1: Math.min(W, r.right), y1: Math.min(H, r.bottom - top) }), hit = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
      const busy = [], words = document.createTreeWalker(document.body, 4); while (words.nextNode()) { if (!words.currentNode.data.trim() || words.currentNode.parentElement.closest('script,style')) continue; const g = document.createRange(); g.selectNodeContents(words.currentNode); for (const r of g.getClientRects()) busy.push(box(r)); }
      for (const e of document.querySelectorAll('svg,input[type=checkbox],input[type=radio]')) busy.push(box(e.getBoundingClientRect()));
      const put = [];
      return list.map(([sel]) => {
        const e = [...document.querySelectorAll(sel)].find((x) => { const r = x.getBoundingClientRect(), b = box(r); return r.width > 1 && r.height > 0 && b.x1 > b.x0 && b.y1 > b.y0 && x.checkVisibility({ visibilityProperty: true }); }); if (!e) return null;
        const b = box(e.getBoundingClientRect()), mx = (b.x0 + b.x1) / 2, my = (b.y0 + b.y1) / 2, o = R * .8;
        const at = [[b.x0 - o, my], [mx, b.y0 - o], [b.x1 + o, my], [mx, b.y1 + o], [b.x0, b.y0], [b.x1, b.y0], [b.x0, b.y1], [b.x1, b.y1], [b.x1 - o, my], [mx, b.y1 - o], [mx, my], [b.x0 - o, b.y0 + R], [b.x1 + o, b.y0 + R]];
        let best, low = 1e9; at.forEach(([x, y], i) => { const c = { x0: x - R, y0: y - R, x1: x + R, y1: y + R }; let w = i * 6; if (c.x0 < 0 || c.y0 < 0 || c.x1 > W || c.y1 > H) w += 5000; for (const q of put) w += hit(c, q) * 20; for (const q of busy) w += hit(c, q); if (w < low) { low = w; best = [x, y, c]; } });
        put.push(best[2]); return [+(best[0] / W * 100).toFixed(1), +(best[1] / H * 100).toFixed(1)];
      });
    }, [c.anatomy || [], vw, H / scale, top, 20 / scale]);
    (c.anatomy || []).forEach(([sel, t], i) => { if (!pins[i] && !(c.id === 'screen' && i)) console.log(`${c.id}: nothing to see for ${sel} (${t})`); });
    writeFileSync(join(out, `${c.id}.json`), JSON.stringify(pins));
  }
  const png = await page.screenshot({ clip: { x: 0, y: phone && low ? vh - H / scale : 0, width: vw, height: H / scale } });
  const webp = await page.evaluate(async (b) => { const i = new Image(); i.src = 'data:image/png;base64,' + b; await i.decode(); const k = document.createElement('canvas'); k.width = i.width; k.height = i.height; k.getContext('2d').drawImage(i, 0, 0); return k.toDataURL('image/webp', .82).split(',')[1]; }, png.toString('base64'));
  writeFileSync(join(out, `${c.id}.${theme}.webp`), Buffer.from(webp, 'base64')); await page.close(); (await import('node:fs')).unlinkSync(f);
  if (errors.length) { console.log(`${c.id}: ${errors[0]}`); process.exitCode = 1; }
};
for (const c of parts) for (const t of ['light', 'dark']) await shot(c, t).catch((e) => { console.log(c.id, e.message.split('\n')[0]); process.exitCode = 1; });
await browser.close(); console.log(`ok: ${parts.length * 2} pictures`);
