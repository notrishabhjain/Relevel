#!/usr/bin/env node
/* Builds three things from src/:
     dist/index.html    full standalone document — what gets hosted, and what
                        you can open straight off disk
     dist/artifact.html body-only fragment for publishing as a Claude Artifact
                        (the host supplies doctype/html/head/body)
     dist/site/         the deploy directory: index.html + PWA manifest +
                        service worker + .nojekyll                            */
import fs from 'node:fs';
import p from 'node:path';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { loadBook, buildBook } from './book/build.mjs';
import { buildPlan } from './plan/build.mjs';
import { buildWorksheet } from './worksheet/build.mjs';
import * as ROUTE from './src/data/route.mjs';
import * as WN from './src/data/whatsnew.mjs';
import * as BRIDGE from './src/data/bridge.mjs';
import { WORLD, THREAD } from './src/data/thread.mjs';
import { MOVED, moveTicks } from './src/data/moved.mjs';
import { chapterScript } from './src/data/speak.mjs';
import { appSource } from './tools/app-files.mjs';
import { addPolicies } from './tools/csp.mjs';
import * as CERTM from './src/data/cert.mjs';
import * as PLAN from './plan/data.mjs';

const R = p.dirname(fileURLToPath(import.meta.url));
const read = f => fs.readFileSync(p.join(R, f), 'utf8');
const out = (f, s) => { fs.mkdirSync(p.dirname(p.join(R, f)), { recursive: true });
  fs.writeFileSync(p.join(R, f), s); };
const outBin = out;

/* The RJ design system (assets/rj, copied in by its own sync script and never edited here):
   its tokens and parts, then what this app adds on top. Its cascade layer is opened, or this
   app's older element rules would beat every part. Its font is served with the others. */
const rjCss = read('assets/rj/tokens.css').replace(/@font-face\{[^}]*\}\n?/g, '') +
  read('assets/rj/components.css').replace(/@layer rj\{([\s\S]*)\}\s*$/, '$1');
if (/@layer|@font-face/.test(rjCss)) throw new Error('assets/rj: the layer or a font rule was not where the build expects it');
const css = read('src/styles.css') + '\n' + rjCss + '\n' + read('src/home.css');
const js = [
  'src/dom.js',
  'src/data/partA.js',
  'src/data/part1.js',
  'src/data/part2.js',
  'src/data/part3.js',
  'src/data/part4.js',
  'src/data/part5.js',
  'src/data/part5-depth.js',
  'src/data/part5-depth.js',
  'src/data/part5-depth.js',
  'src/data/partB.js',
  'src/data/partC.js',
  'src/data/ask.js',
  'src/data/paths.js',
  'src/data/reference.js',
  'src/data/project.js',
  'src/data/skills.js',
  'src/data/items1.js',
  'src/data/items2.js',
  'src/data/items3.js',
  'src/data/items4.js',
  'src/data/items5.js',
  'src/data/items6.js',
  'src/data/items7.js',
  'src/data/items8.js',
  'src/data/work.js',
  'src/data/exercises5.js',
  'src/data/reading.js',
  'src/data/interview.js',
  'src/data/atlas.js',
  'src/data/scenarios.js',
  'src/data/play.js',
  /* The Hinglish reading layer (src/data/hing/). Keyed on the English line, so
     it loads after the content it translates and is merged into one lookup. */
  ...fs.readdirSync(p.join(R, 'src/data/hing')).filter(f => f.endsWith('.js')).sort().map(f => 'src/data/hing/' + f),
  'src/remote.js',
  'src/llm.js',
  'src/pyrun.js',
  'src/playground.js',
  'src/sheets.js',
  'src/recorder.js',
  'src/content.js',
  'src/studio.js',
  'src/labs.js',
  'src/labs2.js',
  'src/data/figs-a.js',
  'src/data/figs-core.js',
  'src/data/figs-b.js',
  'src/figs.js',
  'src/trail.js',
  'src/engine.js',
  'src/sync.js',
  'src/atlas.js',
  'src/play.js',
  'src/views.js',
  'src/tutor.js',
  'src/focus.js',
  'src/qr.js',
  'src/rewards.js',
  'src/answers.js',
  'src/player.js',
  'src/aigp/d1.js',
  'src/aigp/d2.js',
  'src/aigp/d3.js',
  'src/aigp/d4.js',
  'src/aigp.js',
  'src/app'
];
/* The reading edition (book/) is built beside the app. The app only needs to
   know which book chapter retells which course chapter, so it can offer the
   story version from each chapter page. */
const BOOK_SRC = loadBook(p.join(R, 'book'));
const BOOK_MAP = { base: '/book/', hiBase: '/book/hi/', title: BOOK_SRC.book.title, edition: BOOK_SRC.book.edition, chapters: {}, list: [] };
/* The Hinglish edition's own titles and summaries, so the app can show the
   book in the reader's language without a second lookup. */
const BOOK_HI = fs.existsSync(p.join(R, 'book/hi/book.json')) ? loadBook(p.join(R, 'book/hi')) : null;
const hiOf = f => BOOK_HI ? [...BOOK_HI.chapters, BOOK_HI.preface].filter(Boolean).find(x => x.file === f) : null;
for (const pg of [BOOK_SRC.preface].filter(Boolean)) {
  const h = hiOf(pg.file);
  BOOK_MAP.list.push({ n: 0, file: pg.file, title: pg.title, summary: pg.summary || '', course: pg.course,
    titleHi: h ? h.title : '', summaryHi: h ? h.summary || '' : '' });
  for (const id of pg.course || []) BOOK_MAP.chapters[id] = { n: 0, file: pg.file, title: pg.title };
}
for (const c of BOOK_SRC.chapters) {
  const h = hiOf(c.file);
  BOOK_MAP.list.push({ n: c.n, file: c.file, title: c.title, summary: c.summary, course: c.course,
    titleHi: h ? h.title : '', summaryHi: h ? h.summary : '' });
  for (const id of c.course) BOOK_MAP.chapters[id] = { n: c.n, file: c.file, title: c.title };
}
/* the book's parts, as the acts of the story road on the app's Today page */
BOOK_MAP.sections = (BOOK_SRC.book.sections || []).map((x, i) => ({ from: x.from, to: x.to, title: x.title,
  titleHi: ((BOOK_HI && BOOK_HI.book.sections) || [])[i] ? BOOK_HI.book.sections[i].title : '',
  blurb: x.blurb || '', blurbHi: ((BOOK_HI && BOOK_HI.book.sections) || [])[i] ? BOOK_HI.book.sections[i].blurb || '' : '' }));
const bookJs = 'window.BOOK=' + JSON.stringify(BOOK_MAP) + ';\n' + 'window.PLANX=' + JSON.stringify(planExtras()) + ';';
/* What the plan adds on top of the route, for the one-page view in the app:
   the how-to recipes' titles, the optional reading per week, the monthly
   reviews. Read from the plan's own sources, so the app and /plan/ agree. */
function planExtras() {
  const how = {};
  for (const m of read('plan/ship.md').matchAll(/^## (.*?)\s*\{#([\w-]+)\}\s*$/gm)) how[m[2]] = m[1];
  const further = {};
  for (const w of PLAN.WEEKS) further[w.n] = w.further.map(k => PLAN.RESOURCES[k]);
  return { how, further, gates: PLAN.GATES };
}
/* The route (src/data/route.mjs) is the one order that the playbook, the book,
   the plan and the reminder all follow. The browser gets the same data and the
   same functions, copied from the module's source, so "done" and "next" can
   never be decided two different ways. */
const routeJs = '(function(){\nconst START=' + JSON.stringify(ROUTE.START) + ', COUNTS=' + JSON.stringify(ROUTE.COUNTS) + ', WEEKS=' + JSON.stringify(ROUTE.WEEKS) +
  ', MONTHS=' + JSON.stringify(ROUTE.MONTHS) + ', EXP_WEEKS=' + JSON.stringify(ROUTE.EXP_WEEKS) + ', EXP_MONTHS=' + JSON.stringify(ROUTE.EXP_MONTHS) + ', TRACKC_WEEKS=' + JSON.stringify(ROUTE.TRACKC_WEEKS) +
  ';\nconst STEPS=WEEKS.flatMap(w=>w.steps.map(s=>Object.assign({week:w.n},s)));\nconst EXP_STEPS=EXP_WEEKS.flatMap(w=>w.steps.map(s=>Object.assign({week:w.n},s)));\n' +
  [ROUTE.stepDone, ROUTE.routeOf, ROUTE.nextStep, ROUTE.progressOf, ROUTE.stepHref, ROUTE.startOf, ROUTE.weekOf, ROUTE.datesOf, ROUTE.todayIST, ROUTE.mondayOf, ROUTE.isFresh].map(f => f.toString()).join('\n') +
  '\nwindow.ROUTE={START,COUNTS,WEEKS,MONTHS,STEPS,EXP_WEEKS,EXP_MONTHS,EXP_STEPS,TRACKC_WEEKS,stepDone,routeOf,nextStep,progressOf,stepHref,startOf,weekOf,datesOf,todayIST,mondayOf,isFresh};\n})();';
/* what is new (src/data/whatsnew.mjs): the same list the worksheet reads */
const whatsnewJs = 'window.WHATSNEW=' + JSON.stringify(WN.WHATSNEW) + ';\nwindow.WN={slug:' + WN.slug.toString() + ',id:function(s){return "sec-"+this.slug(s.head);},of:function(ch){return window.WHATSNEW.sections.filter(function(s){return s.ch===ch;});}};';
/* what the story's team did, and what the reader does next (src/data/bridge.mjs) */
const bridgeJs = 'window.BRIDGE=' + JSON.stringify({ story: BRIDGE.STORY, you: BRIDGE.YOU }) + ';' +
  /* what links one chapter to the next, and the one company they share (src/data/thread.mjs) */
  '\nwindow.THREAD=' + JSON.stringify({ world: WORLD, ch: THREAD }) + ';' +
  '\nwindow.MOVED={map:' + JSON.stringify(MOVED) + ',fix:function(S){return (' + moveTicks.toString() + ')(S,window.MOVED.map);}};';
/* the certificate's rules (src/data/cert.mjs), the same ones the server checks */
const certJs = '(function(){\nconst CERT=window.CERT=' + JSON.stringify(CERTM.CERT) + ';\n' +
  [CERTM.capEvidence, CERTM.skillsProven, CERTM.certHours, CERTM.certStatus, CERTM.makeId].map(f => f.toString()).join('\n') +
  '\nwindow.CERT_STATUS=certStatus;window.CERT_HOURS=certHours;window.CERT_SKILLS=skillsProven;window.CERT_EVIDENCE=capEvidence;window.CERT_ID=makeId;\n})();';
const jsSource = js.map(f => f === 'src/app' ? bookJs + '\n' + routeJs + '\n' + whatsnewJs + '\n' + bridgeJs + '\n' + certJs + '\n' + appSource() : read(f)).join('\n');

/* The hosted app splits what the single-file copies keep in one: the code and
   styles are cached on their own, and the Hinglish dictionary (half the bytes)
   is fetched only by someone who reads in Hinglish. */
const isHing = f => f.startsWith('src/data/hing/');
/* the AIGP question bank and lessons: also their own file, fetched on first visit */
const isAigp = f => f.startsWith('src/aigp/');
const siteSource = js.filter(f => !isHing(f) && !isAigp(f)).map(f => f === 'src/app' ? bookJs + '\n' + routeJs + '\n' + whatsnewJs + '\n' + bridgeJs + '\n' + certJs + '\n' + appSource() : read(f)).join('\n') +
  "\nif('serviceWorker' in navigator&&!/AIFZApp\\//.test(navigator.userAgent))addEventListener('load',function(){navigator.serviceWorker.register('../sw.js').catch(function(){});});\n";
const hingSource = js.filter(isHing).map(read).join('\n');

const TITLE = 'AI From Zero';
const DESC = 'A skill tracker for AI product managers: measured competencies, ' +
             'a question bank asked inside the reading, spaced repetition and ' +
             'calibration scoring.';

const FONTS =
`<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:ital,wght@0,100..900;1,100..900&family=Geist+Mono:wght@400..600&display=swap">`;

/* the mark: a zero left open, with the first point setting out from it (also
   android/art/glyph.svg) */
const ICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
<rect width="64" height="64" rx="15" fill="#2B55C9"/>
<path d="M49.1 29.9A17.1 17.1 0 1 1 34.1 15" fill="none" stroke="#fff" stroke-width="8.75" stroke-linecap="round"/>
<circle cx="44.8" cy="19.2" r="5.5" fill="#fff"/>
</svg>`;

/* ---- the same mark as PNG ----

   iOS ignores an SVG in apple-touch-icon, and a home-screen icon it cannot
   read is drawn as a grey screenshot of the page. Android's install prompt
   wants a 192 and a 512 as well. The shapes are simple enough to rasterise here
   rather than needing a toolchain: supersample four times, average down,
   deflate, wrap in a PNG. */
const HEX = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const GROUND = HEX('#2B55C9'), WHITE = HEX('#FFFFFF');
/* is this point (64-unit space) on the mark? The ring runs clockwise from -7 to
   277 degrees with round ends; then the dot. */
const onMark = (x, y) => {
  const near = (cx, cy, r) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
  const d = Math.hypot(x - 32, y - 32), a = (Math.atan2(y - 32, x - 32) * 180 / Math.PI + 360) % 360;
  const onRing = Math.abs(d - 17.1) <= 4.375 && (a <= 277 || a >= 353);
  return onRing || near(49.1, 29.9, 4.375) || near(34.1, 15, 4.375) || near(44.8, 19.2, 5.5);
};

/* Inside the rounded square? Radius 10 in 64-unit space; 0 for maskable icons,
   which the launcher masks to its own shape and would clip twice. */
function inGround(x, y, r) {
  if (x < 0 || y < 0 || x > 64 || y > 64) return false;
  const cx = x < r ? r : x > 64 - r ? 64 - r : x;
  const cy = y < r ? r : y > 64 - r ? 64 - r : y;
  if (cx === x && cy === y) return true;
  return (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
}

/* A design is a ground colour and rectangles drawn in order. A maskable icon
   fills the whole square and shrinks the drawing to the launcher's safe zone
   (the middle 80%), so a round or squircle mask never cuts into it. */
function iconPixels(size, maskable, design = { ground: GROUND, bars: [], mark: onMark }) {
  const SS = 4, r = maskable ? 0 : 15, k = maskable ? 0.8 : 1;
  const px = Buffer.alloc(size * size * 4);
  for (let py = 0; py < size; py++) for (let pxi = 0; pxi < size; pxi++) {
    let R2 = 0, G = 0, B = 0, A = 0;
    for (let sy = 0; sy < SS; sy++) for (let sx = 0; sx < SS; sx++) {
      const ux = (pxi + (sx + 0.5) / SS) * 64 / size;
      const uy = (py + (sy + 0.5) / SS) * 64 / size;
      if (!inGround(ux, uy, r)) continue;
      const dx = 32 + (ux - 32) / k, dy = 32 + (uy - 32) / k;
      let col = design.ground;
      for (const [bx, by, bw, bh, c] of design.bars)
        if (dx >= bx && dx < bx + bw && dy >= by && dy < by + bh) col = c;
      if (design.mark && design.mark(dx, dy)) col = WHITE;
      R2 += col[0]; G += col[1]; B += col[2]; A += 255;
    }
    const n = SS * SS, o = (py * size + pxi) * 4;
    /* Averaging colour over covered samples only keeps the edge from being
       darkened by the transparent ones outside it. */
    const cov = A / 255;
    px[o] = cov ? Math.round(R2 / cov) : 0;
    px[o + 1] = cov ? Math.round(G / cov) : 0;
    px[o + 2] = cov ? Math.round(B / cov) : 0;
    px[o + 3] = Math.round(A / n);
  }
  return px;
}

const CRC = (() => { const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) { let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c; }
  return b => { let c = -1;
    for (let i = 0; i < b.length; i++) c = t[(c ^ b[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ -1) >>> 0; };
})();

function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(CRC(body));
  return Buffer.concat([len, body, crc]);
}

/* The book and the plan install as apps of their own, so each gets its own
   mark on the same ink blue: an open book, a calendar, a ticked sheet. */
const design = (ground, bars) => ({ ground: HEX(ground), bars: bars.map(([x, y, w, hh, c]) => [x, y, w, hh, HEX(c)]) });
const BOOK_ICON = design('#2B55C9', [
  [12, 44, 40, 4, '#1F3478'],
  [12, 16, 19, 30, '#ECECEF'], [33, 16, 19, 30, '#ECECEF'],
  ...[22, 26, 30, 34, 38].flatMap(y => [[15, y, 13, 1.6, '#7696E8'], [36, y, 13, 1.6, '#7696E8']])
]);
const PLAN_ICON = design('#2B55C9', [
  [14, 18, 36, 30, '#F4F4F5'], [14, 18, 36, 7, '#151518'],
  [20, 14, 3, 8, '#151518'], [41, 14, 3, 8, '#151518'],
  ...[29, 35, 41].flatMap((y, ri) => [18, 28, 38].map((x, ci) => [x, y, 8, 4,
    ri * 3 + ci < 4 ? '#2B55C9' : ri * 3 + ci === 4 ? '#B33A2B' : '#C4C4CB']))
]);
/* the worksheet: a sheet of paper with a ticked list */
const WORKSHEET_ICON = design('#2B55C9', [
  [16, 12, 32, 42, '#F4F4F5'],
  [20, 19, 5, 5, '#2B55C9'], [28, 20, 16, 3, '#151518'],
  [20, 29, 5, 5, '#2B55C9'], [28, 30, 16, 3, '#151518'],
  [20, 39, 5, 5, '#C4C4CB'], [28, 40, 16, 3, '#C4C4CB']
]);
function png(size, maskable, d) {
  const px = iconPixels(size, maskable, d);
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {            // filter byte 0 = none, per scanline
    raw[y * (size * 4 + 1)] = 0;
    px.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 6;                   // 8-bit, RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0))
  ]);
}

/* The hosted pages load the fonts from the site itself (Dec 2026, offline and the
   Android app); the single-file copies keep the Google link, since they are one file. */
const FONTS_SITE = '<link rel="stylesheet" href="/fonts/fonts.css">';
const bodyWith = fonts =>
`<title>${TITLE}</title>
${fonts}
<style>
${css}
</style>
<script>
${jsSource}
</script>`;
const body = bodyWith(FONTS);

/* ---- artifact fragment ---- */
out('dist/artifact.html', body);

/* ---- standalone document (hosting + local) ---- */
const head = (extra, appleIcon, b = body) =>
`<!doctype html><html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="description" content="${DESC}">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#FAFAFA" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0F0F11" media="(prefers-color-scheme: dark)">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="${TITLE}">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(ICON)}">
<link rel="apple-touch-icon" sizes="180x180" href="${appleIcon}">
${extra}
<style>html{color-scheme:light dark}body{margin:0}img{max-width:100%}[hidden]{display:none!important}</style>
${b}
</head><body></body></html>`;

/* The single-file build has nowhere to put a sibling PNG, so its Apple icon is
   inlined. Home-screen installs come from the deployed site, which links files. */
const APPLE_180 = png(180, false);
out('dist/index.html', head('', 'data:image/png;base64,' + APPLE_180.toString('base64')));

/* ---- deploy directory ----
   The playbook lives at /app/, not at the site root. An installed web app owns
   every address under its scope, so an app scoped to "/" also owned /book/ and
   /plan/, and a phone with it installed refused to install the book or the plan
   as apps of their own ("This app is already installed"). Three sibling scopes,
   /app/, /book/ and /plan/, make three separate apps. The root only forwards to
   /app/ (the host redirects it; this page is the fallback, and a redirect keeps
   the #/... part of the address). Paths here are relative so the GitHub Pages
   copy, which lives under /<repo>/, works too. */
const APP_DIR = 'app';
const SITE_HEAD =
`<link rel="manifest" href="../manifest.webmanifest">
<script src="../apishim.js"></script>
<script src="../dock.js" defer></script>`;
out(`dist/site/${APP_DIR}/app.css`, css);
out(`dist/site/${APP_DIR}/app.js`, siteSource);
out(`dist/site/${APP_DIR}/hing.js`, hingSource);
out(`dist/site/${APP_DIR}/aigp.js`, js.filter(isAigp).map(read).join('\n'));
out(`dist/site/${APP_DIR}/index.html`, head(SITE_HEAD, '../icon-180.png',
  `<title>${TITLE}</title>\n${FONTS_SITE}\n<link rel="stylesheet" href="app.css">\n<script src="app.js"></script>`));
/* the fonts every hosted page reads (assets/fonts, SIL OFL 1.1) */
for (const f of fs.readdirSync(p.join(R, 'assets/fonts'))) outBin('dist/site/fonts/' + f, fs.readFileSync(p.join(R, 'assets/fonts', f)));
for (const f of fs.readdirSync(p.join(R, 'assets/rj/fonts'))) outBin('dist/site/fonts/' + f, fs.readFileSync(p.join(R, 'assets/rj/fonts', f)));
out('dist/site/index.html',
`<!doctype html><html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${TITLE}</title>
<script>location.replace('${APP_DIR}/' + location.search + location.hash);</script>
<noscript><meta http-equiv="refresh" content="0; url=${APP_DIR}/"></noscript>
<style>body{font:16px/1.5 system-ui,sans-serif;margin:2rem 1rem;background:#ECECEF;color:#1F1F23}a{color:inherit}</style>
</head><body><p><a href="${APP_DIR}/">Open ${TITLE}</a></p></body></html>`);
out('dist/site/icon.svg', ICON);
out('dist/site/reminder.js', fs.readFileSync(p.join(R, 'src/reminder.js'), 'utf8'));
/* Shared progress for the book and the plan, with the route's own "done" rule. */
{
  const src = read('src/progress.js');
  if (!src.includes('/*STEP_DONE*/null')) throw new Error('src/progress.js lost its STEP_DONE marker');
  if (!src.includes('/*ROUTE_STEPS*/null') || !src.includes('/*PROGRESS_OF*/null')) throw new Error('src/progress.js lost its ROUTE_STEPS or PROGRESS_OF marker');
  /* both routes' steps, cut down to what "done" needs, so the book, the plan
     and the worksheet show the same progress number as the learner home */
  const slim = list => list.map(s => [s.id, s.kind, s.ch || s.book || '']);
  const tc = ROUTE.TRACKC_WEEKS.flatMap(w => w.steps);
  out('dist/site/progress.js', src.replace('/*STEP_DONE*/null', '(' + ROUTE.stepDone.toString() + ')')
    .replace('/*ROUTE_STEPS*/null', JSON.stringify({ full: slim(ROUTE.STEPS), experienced: slim(ROUTE.EXP_STEPS), trackc: slim(tc) }))
    .replace('/*PROGRESS_OF*/null', '(' + ROUTE.progressOf.toString() + ')')
    .replace('/*MOVED*/{}', JSON.stringify(MOVED)).replace('/*MOVE_TICKS*/null', '(' + moveTicks.toString() + ')'));
  /* the made-up Indian data the course tests with: never real numbers */
  out('dist/site/data/synthetic-indian-pii.csv', read('src/data/datasets/synthetic-indian-pii.csv'));
  /* the policy Sahaj's help assistant answers from: the retrieval chapters cut,
     search and question this one document. As text, and as a page to print. */
  const policy = read('src/data/datasets/sahaj-late-payment-policy.txt');
  out('dist/site/data/sahaj-policy.txt', policy);
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const [ptitle, pby, pdate, , ...plines] = policy.trim().split('\n');
  out('dist/site/data/sahaj-policy.html', '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc(ptitle) +
    '</title><style>body{font:16px/1.65 system-ui,sans-serif;max-width:42rem;margin:0 auto;padding:1.5rem 1rem 4rem;color:#18181b;background:#fff}h1{font-size:1.6rem;margin:0}h2{font-size:1.1rem;margin:1.8rem 0 .4rem}p{margin:.5rem 0}.by{color:#63636b}@media print{body{font-size:12pt}}</style></head><body><h1>' + esc(ptitle) + '</h1><p class="by">' + esc(pby) + '<br>' + esc(pdate) + '</p>' +
    plines.filter(Boolean).map(l => /^\d+\. /.test(l) ? '<h2>' + esc(l) + '</h2>' : '<p>' + esc(l) + '</p>').join('') + '</body></html>');
}
/* The figures, for the pages that are not the app: the book, the plan and
   the worksheet load this one file. */
out('dist/site/figs.js', ['src/data/figs-a.js', 'src/data/figs-core.js', 'src/data/figs-b.js', 'src/figs.js'].map(read).join('\n'));
/* the week trail (src/trail.js): the worksheet's home, standalone like the figures */
out('dist/site/trail.js', read('src/trail.js'));
/* the app shell for the Android app (src/dock.js): inert in a browser */
out('dist/site/dock.js', read('src/dock.js'));
/* Python's worker starts from this same-origin file, so the service worker
   can answer its downloads in airplane mode (see src/pyrun.js). */
out(`dist/site/${'app'}/pyworker.js`, "/* generated by build.js: receives the worker's source from the page, then runs it */\nself.onmessage = function (e) { var d = e.data; if (d && d.__boot) { self.onmessage = null; (0, eval)(d.__boot); } };\n");
out('dist/site/.nojekyll', '');
outBin('dist/site/icon-180.png', APPLE_180);
outBin('dist/site/icon-192.png', png(192, false));
outBin('dist/site/icon-512.png', png(512, false));
outBin('dist/site/icon-maskable-512.png', png(512, true));
out('dist/site/manifest.webmanifest', JSON.stringify({
  name: 'AI From Zero — Skill Tracker',
  short_name: 'AI From Zero',
  description: DESC,
  /* "id" stays what it was when the app lived at "/", so a phone that
     installed it there sees the same app with a new, narrower scope. */
  id: '/',
  start_url: APP_DIR + '/',
  scope: APP_DIR + '/',
  display: 'standalone',
  orientation: 'any',
  background_color: '#FAFAFA',
  theme_color: '#FAFAFA',
  icons: [
    { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }
  ]
}, null, 2));

/* Network-first for the page so a deploy is picked up on the next online load,
   cache as fallback so the tracker works on a train. Progress lives in
   localStorage and is never touched by the cache. */
const VERSION = 'aifz-' + crypto.createHash('sha1')
  .update(css + jsSource).digest('hex').slice(0, 12);
out('dist/site/sw.js',
`/* generated by build.js — cache name changes whenever the app changes */
const C = '${VERSION}';
const ASSETS = ['./${APP_DIR}/', './${APP_DIR}/app.js', './${APP_DIR}/app.css', './${APP_DIR}/aigp.js', './manifest.webmanifest', './icon.svg',
  './icon-180.png', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(C).then(c => c.addAll(ASSETS)).catch(() => {}));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== C && k !== PAGES && k !== OFF).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
/* The daily reminder. The push itself carries no text; the message is asked
   for here, so it is always the day's current one. */
self.addEventListener('push', e => {
  e.waitUntil(fetch('/api/nudge?today=1').then(r => r.json()).catch(() => null).then(m => {
    m = m && m.title ? m : { title: 'Your ten minutes', body: 'Open the plan and do the next small step.', url: '/plan/' };
    return self.registration.showNotification(m.title, { body: m.body, icon: '/icon-192.png', badge: '/icon-192.png',
      tag: 'daily-nudge', renotify: true, data: { url: m.url || '/plan/' } });
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || '/plan/';
  /* Reuse an open tab of this site if there is one, and take it to the day's
     step; otherwise open a new one. */
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(cs => {
    const c = cs[0];
    if (!c) return self.clients.openWindow(url);
    return c.navigate(url).then(w => (w || c).focus()).catch(() => self.clients.openWindow(url));
  }));
});
/* The book and the plan are kept in a cache of their own that a new version
   of the app does not wipe, so a chapter read once stays readable offline. */
const PAGES = 'aifz-pages-v1';
const pageCache = u => u.pathname.startsWith('/book/') || u.pathname.startsWith('/plan/') || u.pathname.startsWith('/worksheet/') || u.pathname.startsWith('/fonts/') ||
  ['/progress.js', '/install.js', '/reminder.js', '/figs.js', '/trail.js', '/dock.js', '/apishim.js'].includes(u.pathname);
const fallback = u => u.pathname.startsWith('/book/hi/') ? '/book/hi/' : u.pathname.startsWith('/book/') ? '/book/'
  : u.pathname.startsWith('/plan/hi/') ? '/plan/hi/' : u.pathname.startsWith('/plan/') ? '/plan/' : u.pathname.startsWith('/worksheet/hi/') ? '/worksheet/hi/'
  : u.pathname.startsWith('/worksheet/') ? '/worksheet/' : './${APP_DIR}/';
/* The whole course for airplane mode (Dec 2026). #/offline puts every file
   of the site, Python and the fonts into OFF; a new version of the app never
   wipes it, and a page fetched online refreshes its copy there. */
const OFF = 'aifz-offline-v1';
/* Outside files that are safe to keep: Python (versioned on the CDN) and the
   fonts. They are asked for with CORS, so what is kept is a normal response,
   not an opaque one that a browser counts as megabytes of storage. */
const EXT = u => (u.hostname === 'cdn.jsdelivr.net' && u.pathname.startsWith('/pyodide/')) ||
  u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com';
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) {
    if (!EXT(u)) return;                             // the GitHub API, model providers: leave alone
    e.respondWith(caches.match(r.url, { ignoreVary: true }).then(m => m ||
      fetch(new Request(r.url, { mode: 'cors', credentials: 'omit' })).then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(OFF).then(c => c.put(r.url, copy)).catch(() => {}); }
        return res;
      }).catch(() => fetch(r))));
    return;
  }
  if (u.pathname.startsWith('/api/')) return;        // never cache account calls
  if (u.pathname.startsWith('/audio/')) return;      // narration streams; long files, range requests
  const name = pageCache(u) ? PAGES : C;
  const net = fetch(r).then(res => {
    if (res.ok) {
      const copy = res.clone(), copy2 = res.clone();
      caches.open(name).then(c => c.put(r, copy)).catch(() => {});
      /* keep the offline copy as new as the last online visit */
      caches.open(OFF).then(c => c.match(r, { ignoreSearch: true }).then(m => m && c.put(r, copy2))).catch(() => {});
    }
    return res;
  });
  const kept = () => caches.match(r, { ignoreSearch: true });
  /* A page that has not answered in four seconds (a weak signal, a train) is
     served from this device; with no copy here, keep waiting for the network. */
  const first = r.mode === 'navigate' ? Promise.race([net, new Promise((_, no) => setTimeout(() => no(new Error('slow')), 4000))]) : net;
  e.respondWith(first.catch(() => kept().then(m => m || net.catch(() => kept().then(m2 => m2 || caches.match(fallback(u)))))));
});
/* "Keep the whole book on this phone": the book sends its page list. */
self.addEventListener('message', e => {
  const d = e.data || {};
  if (d.type !== 'cache-pages' || !Array.isArray(d.urls)) return;
  const urls = d.urls.filter(x => typeof x === 'string' && (x.startsWith('/book/') || x.startsWith('/plan/') ||
    ['/progress.js', '/install.js', '/reminder.js', '/figs.js', '/trail.js', '/dock.js', '/apishim.js'].includes(x))).slice(0, 400);
  e.waitUntil(caches.open(PAGES).then(c => Promise.all(urls.map(x => c.add(x).catch(() => null))))
    .then(done => { if (e.source) e.source.postMessage({ type: 'cached-pages', ok: done.filter(x => x !== null).length, of: urls.length }); }));
});
`);

/* A service worker that does not parse never installs, and then neither the
   12:00 reminder nor offline reading works, silently. Fail the build instead. */
for (const f of ['dist/site/sw.js', 'dist/site/progress.js', 'dist/site/reminder.js', 'dist/site/figs.js', 'dist/site/trail.js', 'dist/site/dock.js']) {
  try { new Function(read(f)); } catch (e) { throw new Error(f + ' does not parse: ' + e.message); }
}

/* ---- content defaults ----
   The curriculum lives in the database at runtime so it can be edited from the
   portal. These are the built-ins the database is seeded from on first boot,
   and what the app falls back to when there is no backend. */
const sandbox = { window: {} };
/* Derived from the bundle list, so a new data file is never in one and not the
   other — which silently produced a build whose defaults were missing a part. */
js.filter(f => f.startsWith('src/data/'))
  .forEach(f => { new Function('window', read(f))(sandbox.window); });

const W = sandbox.window;
const defaults = {
  chapters: (W.PARTS || []).reduce((a, p) => a.concat(W['PART' + p.n] || []), []),
  skills: W.SKILLS,
  items: [].concat(W.ITEMS1, W.ITEMS2, W.ITEMS3, W.ITEMS4 || [], W.ITEMS5 || [],
                  W.ITEMS6 || [], W.ITEMS7 || [], W.ITEMS8 || []),
  exercises: [].concat(W.EXERCISES || [], W.EXERCISES5 || []),
  processes: W.PROCESSES,
  hinglish: W.HING || {},
  reference: {
    DOMAINS: W.DOMAINS, PARTS: W.PARTS, RULES: W.RULES, SETUP: W.SETUP,
    GLOSSARY: W.GLOSSARY, VENDOR: W.VENDOR, LATER: W.LATER,
    PIPELINE: W.PIPELINE, REDMARKS: W.REDMARKS,
    LEVEL_NAMES: W.LEVEL_NAMES, LEVEL_BANDS: W.LEVEL_BANDS,
    /* The appendices were left out of this bundle when they were added, which
       meant the content-check's translation rules for them walked an empty
       object and passed silently, and the Studio could not see them at all. */
    APPENDIX: W.APPENDIX, PROJECT: W.PROJECT,
    /* learning paths by goal and the placement quiz (src/data/paths.js) */
    PATHS: W.PATHS, PLACEMENT: W.PLACEMENT
  }
};
for (const [k, v] of Object.entries(defaults))
  if (v === undefined || (Array.isArray(v) && !v.length))
    throw new Error('content defaults: ' + k + ' is empty — did a data file move?');
out('content/defaults.json', JSON.stringify(defaults));

/* ---- the reading edition ---- */
const courseTitles = {};
const courseNums = {};
for (const c of defaults.chapters) { courseTitles[c.id] = c.title; courseNums[c.id] = c.num; }
const HI_ROOT = p.join(R, 'book/hi');
const hasHi = fs.existsSync(p.join(HI_ROOT, 'book.json'));
/* Each book chapter shows the diagrams of the course chapters it retells (at
   most three, and not the ones the chapter before it just showed); the preface
   shows how a week of the course works, the afterword the loop that goes on. */
const bookFigs = (() => {
  const FP = W.FIGPLACE || {}, bk = loadBook(p.join(R, 'book')), used = new Set(), map = {};
  for (const c of [bk.preface, ...bk.chapters, bk.afterword].filter(Boolean)) {
    let ids = [];
    if (c === bk.preface) ids = ['how-course-works'];
    else if (c === bk.afterword) ids = ['learning-loop'];
    else for (const cid of c.course || []) for (const [id] of FP[cid] || []) if (!ids.includes(id)) ids.push(id);
    const fresh = ids.filter(id => !used.has(id)), pick = (fresh.length ? fresh : ids).slice(0, 3);
    pick.forEach(id => used.add(id));
    map[c.file] = pick;
  }
  return map;
})();
/* the three questions per chapter and the paths by goal, for the book (Dec 2026) */
const askOf = Object.fromEntries(defaults.chapters.map(c => [c.id, c.ask || []]));
const pathsFor = tx => (W.PATHS || []).map(x => ({ ...x, title: tx(x.title), who: tx(x.who) }));
const builtBook = buildBook(p.join(R, 'book'), p.join(R, 'dist/site/book'),
  { siteBase: '/book/', appUrl: '/' + APP_DIR + '/', hasOther: hasHi, courseTitle: id => courseTitles[id], courseNum: id => courseNums[id], you: id => THREAD[id] ? THREAD[id].here : (BRIDGE.YOU[id] || [])[0], figs: bookFigs,
    ask: id => askOf[id], paths: pathsFor(x => x) });
const hingTitles = defaults.hinglish || {};
const builtHi = hasHi ? buildBook(HI_ROOT, p.join(R, 'dist/site/book/hi'),
  { siteBase: '/book/', appUrl: '/' + APP_DIR + '/', hasOther: true, noAssets: true, courseTitle: id => hingTitles[courseTitles[id]] || courseTitles[id], courseNum: id => courseNums[id], you: id => (BRIDGE.YOU[id] || [])[1], figs: bookFigs,
    ask: id => (askOf[id] || []).map(q => hingTitles[q] || q), paths: pathsFor(x => hingTitles[x] || x) }) : null;

/* what the narrator reads for each app chapter (src/data/speak.mjs); English,
   and only for tools/narrate.mjs, so it stays out of offline copies */
{
  const items = new Map(defaults.items.map(i => [i[0], i]));
  const route = ROUTE.STEPS.filter(x => x.kind === 'chapter').map(x => x.ch);
  const order = [...new Set(route.concat(defaults.chapters.map(c => c.id)))];
  const bookOfN = {}; for (const [id, b] of Object.entries(BOOK_MAP.chapters)) bookOfN[id] = b.n;
  order.forEach((id, k) => {
    const c = defaults.chapters.find(x => x.id === id);
    const bridge = { story: (BRIDGE.STORY[bookOfN[id]] || [])[0], you: (BRIDGE.YOU[id] || [])[0], ...(THREAD[id] || {}) };
    out(`dist/site/app/say/${id}.json`, JSON.stringify({ ...chapterScript(c, items, bridge), order: k }));
  });
}

/* ---- the Applied AI PM plan (static pages at /plan/) ---- */
const builtPlan = buildPlan(R, p.join(R, 'dist/site/plan'), defaults.hinglish);

/* ---- the worksheet: the whole course by topic (static pages at /worksheet/) ---- */
const builtWs = buildWorksheet(R, p.join(R, 'dist/site/worksheet'), defaults);

/* The address the site is served from. Set SITE_ORIGIN in the build settings to
   change it; on Vercel the production domain is picked up by itself. */
const SITE_ORIGIN = (process.env.SITE_ORIGIN
  || (process.env.VERCEL_PROJECT_PRODUCTION_URL && 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL)
  || 'https://aifromzero.vercel.app').replace(/\/+$/, '');
/* the Android app's account calls (src/apishim.js): inert in a browser */
out('dist/site/apishim.js', read('src/apishim.js').replace('__SITE_ORIGIN__', SITE_ORIGIN));
try { new Function(read('dist/site/apishim.js')); } catch (e) { throw new Error('dist/site/apishim.js does not parse: ' + e.message); }
/* ---- the book, the plan and the worksheet as installable apps ----
   Each has its own manifest, scope and icon, so a phone can keep them as
   three separate apps next to the playbook. They share the site's one
   service worker (scope "/"), which keeps pages for reading offline. */
for (const [dir, name, short, desc, bg, theme, d] of [
  ['book', 'AI From Zero: the book', 'AFZ Book', 'The reading edition: the course told as one story, in English and Hinglish.', '#FAFAFA', '#FAFAFA', BOOK_ICON],
  ['plan', 'Applied AI PM plan', 'AI PM Plan', 'The 28-week route, week by week, with shared progress.', '#FAFAFA', '#FAFAFA', PLAN_ICON],
  ['worksheet', 'AI From Zero: worksheet', 'AFZ Worksheet', 'The whole course by topic: your next step, your notes and shared progress, in English and Hinglish.', '#FAFAFA', '#FAFAFA', WORKSHEET_ICON]
]) {
  outBin(`dist/site/${dir}/icon-180.png`, png(180, false, d));
  outBin(`dist/site/${dir}/icon-192.png`, png(192, false, d));
  outBin(`dist/site/${dir}/icon-512.png`, png(512, false, d));
  outBin(`dist/site/${dir}/icon-maskable-512.png`, png(512, true, d));
  out(`dist/site/${dir}/manifest.webmanifest`, JSON.stringify({
    id: `/${dir}/`, name, short_name: short, description: desc,
    start_url: dir === 'worksheet' ? `/${dir}/?source=pwa` : `/${dir}/`, scope: `/${dir}/`, display: 'standalone', orientation: 'any',
    /* naming itself lets a browser tab ask "is this app already installed?"
       (navigator.getInstalledRelatedApps), so the page can say so instead of
       offering to install it again */
    related_applications: [{ platform: 'webapp', url: `${SITE_ORIGIN}/${dir}/manifest.webmanifest` }],
    prefer_related_applications: false,
    background_color: bg, theme_color: theme,
    icons: [
      { src: `/${dir}/icon-192.png`, sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: `/${dir}/icon-512.png`, sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: `/${dir}/icon-maskable-512.png`, sizes: '512x512', type: 'image/png', purpose: 'maskable' }
    ]
  }, null, 2));
}
out('dist/site/install.js', read('src/install.js'));
try { new Function(read('dist/site/install.js')); } catch (e) { throw new Error('dist/site/install.js does not parse: ' + e.message); }

const kb = f => (fs.statSync(p.join(R, f)).size / 1024).toFixed(0) + ' KB';
console.log('dist/index.html     ' + kb('dist/index.html') + '   (standalone / hosting)');
console.log('dist/artifact.html  ' + kb('dist/artifact.html') + '   (Claude Artifact)');
console.log('dist/site/          deploy directory, sw version ' + VERSION);
console.log('dist/site/book/      ' + builtBook.chapters.length + ' chapters, ' + builtBook.words + ' words' + (builtHi ? '; Hinglish ' + builtHi.words + ' words' : '') + '; to narrate ' + Math.round((builtBook.sayChars + (builtHi ? builtHi.sayChars : 0)) / 1000) + 'k characters');
console.log('dist/site/plan/      ' + builtPlan.pages + ' pages, ' + builtPlan.words + ' words');
console.log('dist/site/worksheet/ ' + builtWs.topics + ' topics, ' + builtWs.apps + ' app chapters, ' + builtWs.books + ' book chapters, ' + builtWs.steps + ' route steps; English and Hinglish');
console.log('content/defaults.json ' + kb('content/defaults.json') + ' (' +
  defaults.chapters.length + ' chapters, ' + defaults.items.length + ' questions, ' +
  defaults.skills.length + ' skills)');

/* ---- the offline manifest (Dec 2026): every file the course needs in
   airplane mode, with its size and a short hash, so #/offline can download
   it once and later fetch only what changed. Grouped so the page can say
   what each part is. ---- */
/* every page's script policy, before the offline list records sizes */
console.log('script policy on ' + addPolicies(p.join(R, 'dist/site')) + ' pages');

{
  const root = p.join(R, 'dist/site'), files = [];
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).forEach(e => {
    const f = p.join(d, e.name);
    if (e.isDirectory()) return walk(f);
    const rel = p.relative(root, f).split(p.sep).join('/');
    if (/^(sw\.js|offline\.json|\.nojekyll)$|^audio\/|^app\/say\/|\.map$|^index\.html$/.test(rel)) return;
    const buf = fs.readFileSync(f);
    files.push({ f: rel, b: buf.length, h: crypto.createHash('sha1').update(buf).digest('hex').slice(0, 10) });
  });
  walk(root);
  const group = rel => /^book\/hi\//.test(rel) ? 'bookhi' : /^book\//.test(rel) ? 'book' : /^worksheet\//.test(rel) ? 'worksheet'
    : /^plan\//.test(rel) ? 'plan' : 'app';
  /* index pages are asked for by their folder, /book/ rather than /book/index.html */
  const urls = rel => /(^|\/)index\.html$/.test(rel) ? ['/' + rel.replace(/index\.html$/, ''), '/' + rel] : ['/' + rel];
  const fontCss = new Set();
  files.filter(x => /\.html$/.test(x.f)).forEach(x => {
    for (const m of fs.readFileSync(p.join(root, x.f), 'utf8').matchAll(/https:\/\/fonts\.googleapis\.com\/css2\?[^"'\s)]+/g)) fontCss.add(m[0].replace(/&amp;/g, '&'));
  });
  const PYV = (read('src/pyrun.js').match(/const VERSION='([\d.]+)'/) || [])[1];
  const man = {
    v: VERSION, built: new Date().toISOString().slice(0, 10),
    files: files.map(x => ({ g: group(x.f), u: urls(x.f), b: x.b, h: x.h })),
    fonts: [...fontCss],
    python: PYV ? { base: 'https://cdn.jsdelivr.net/pyodide/v' + PYV + '/full/',
      core: ['pyodide.js', 'pyodide.asm.js', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json'],
      packages: ['numpy', 'micropip', 'regex'], approxMB: 17 } : null
  };
  out('dist/site/offline.json', JSON.stringify(man));
  console.log('dist/site/offline.json ' + man.files.length + ' files, ' + (man.files.reduce((a, x) => a + x.b, 0) / 1048576).toFixed(1) + ' MB, ' + man.fonts.length + ' font sheets' + (PYV ? ', Python ' + PYV : ''));
}
