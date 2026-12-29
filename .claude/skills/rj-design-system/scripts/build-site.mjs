#!/usr/bin/env node
// Builds the design system's website: plain files with relative links, so any host will do, in any folder.
//   node scripts/build-site.mjs <output folder> [--zip rj-design-system.zip] [--home / --home-name "Back to the main site"]
// --home adds a link in the footer, for when the pages are one part of a larger site.
import { readFileSync, writeFileSync, mkdirSync, cpSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { groups, systems, themeBtn, icon } from '../source/catalogue.mjs';
import { governments } from '../source/coverage.mjs';
import { iconGroups, icons, ic } from '../source/icons.mjs';
import { drawings, spot } from '../source/drawings.mjs';
import { contrast } from '../assets/theme.js';
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), args = process.argv.slice(2), z = args.indexOf('--zip'), zip = z < 0 ? '' : args.splice(z, 2)[1], opt = (n) => { const i = args.indexOf(n); return i < 0 ? '' : args.splice(i, 2)[1]; }, home = opt('--home'), homeName = opt('--home-name') || 'Main site', out = args[0];
if (!out) { console.error('Say where the website goes.'); process.exit(2); }
const read = (f) => readFileSync(join(root, f), 'utf8'), esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const parts = groups.flatMap((g) => g.items.map((c) => ({ ...c, g })));
const version = read('CHANGELOG.md').match(/^## ([\d.]+)/m)[1];

/* Markdown, as much of it as our own guides use. File names of other guides become links */
const LINKS = { 'philosophy.md': 'principles.html', 'foundations.md': 'foundations.html', 'components.md': 'components.html', 'patterns.md': 'patterns.html', 'mobile.md': 'phone.html', 'sources.md': 'sources.html', 'adapting.md': 'get.html' };
const NAMES = { 'philosophy.md': 'Principles', 'foundations.md': 'Foundations', 'components.md': 'Components', 'patterns.md': 'Patterns', 'mobile.md': 'Phone apps', 'sources.md': 'Sources', 'adapting.md': 'Get it' };
const inline = (s, up) => esc(s).replace(/`([^`]+)`/g, (m, c) => (LINKS[c] ? `<a href="${up}${LINKS[c]}">${NAMES[c]}</a>` : `<code>${c}</code>`)).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, '<a href="$2" rel="external">$1</a>');
function md(text, up, title, level = 3) {
  const L = text.trim().split('\n'), o = []; let i = 0;
  const cells = (l) => l.replace(/^\||\|$/g, '').split('|').map((x) => x.trim());
  while (i < L.length) {
    const l = L[i];
    if (!l.trim()) { i++; continue; }
    if (l.startsWith('```')) { const b = []; i++; while (!L[i].startsWith('```')) b.push(L[i++]); i++; o.push(pre(b.join('\n'))); continue; }
    if (/^#+ /.test(l)) { o.push(`<h${level}>${inline(l.replace(/^#+ /, ''), up)}</h${level}>`); i++; continue; }
    if (l.startsWith('|')) { const h = cells(l), r = []; i += 2; while (L[i]?.startsWith('|')) r.push(cells(L[i++])); o.push(`<div class="rj-table-wrap"><table class="rj-table"><caption class="rj-sr">${esc(title)}</caption><thead><tr>${h.map((x) => `<th scope="col">${inline(x, up)}</th>`).join('')}</tr></thead><tbody>${r.map((c) => `<tr>${c.map((x, k) => (k ? `<td data-label="${esc(h[k])}">${inline(x, up)}</td>` : `<th scope="row">${inline(x, up)}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>`); continue; }
    if (/^(- |\d+\. )/.test(l)) { const n = /^\d/.test(l), b = []; while (i < L.length && /^(- |\d+\. |   ?\S)/.test(L[i])) { if (/^(- |\d+\. )/.test(L[i])) b.push(L[i].replace(/^(- |\d+\. )/, '')); else b[b.length - 1] += ' ' + L[i].trim(); i++; } o.push(`<${n ? 'ol' : 'ul'}>${b.map((x) => `<li>${inline(x, up)}</li>`).join('')}</${n ? 'ol' : 'ul'}>`); continue; }
    const p = []; while (i < L.length && L[i].trim() && !/^(#|\||```|- |\d+\. )/.test(L[i])) p.push(L[i++].trim()); o.push(`<p>${inline(p.join(' '), up)}</p>`);
  }
  return o.join('\n');
}
const sections = (f) => read(f).split(/^## /m).slice(1).map((s) => { const n = s.indexOf('\n'); return { name: s.slice(0, n).trim(), id: slug(s.slice(0, n)), body: s.slice(n + 1).trim() }; });
const intro = (f) => read(f).split(/^## /m)[0].replace(/^# .*\n/, '').trim();
const pre = (t, wrap) => `<div class="code${wrap ? ' code--wrap' : ''}"><pre class="rj-pre" tabindex="0"><code>${esc(t)}</code></pre><button class="rj-btn rj-btn--small" type="button" data-copy="${esc(t)}">Copy</button></div>`;

const NAV = [['principles.html', 'Principles'], ['foundations.html', 'Foundations'], ['components.html', 'Components'], ['patterns.html', 'Patterns'], ['phone.html', 'Phone apps'], ['templates.html', 'Templates']];
const files = {};
function page(path, title, body, { hero = false, at = '', about = '' } = {}) {
  const up = '../'.repeat(path.split('/').length - 1);
  files[path] = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}${path === 'index.html' ? '' : ' - RJ design system'}</title>
<meta name="description" content="${esc(about)}">
<link rel="icon" href="${up}rj/icons/icon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${up}rj/tokens.css"><link rel="stylesheet" href="${up}rj/look.css"><link rel="stylesheet" href="${up}rj/components.css">${path.startsWith('components/') ? `<link rel="stylesheet" href="${up}states.css">` : ''}<link rel="stylesheet" href="${up}site.css">
<script>try{var l=localStorage,h=document.documentElement;if(l.getItem('rj-theme')==='dark')h.setAttribute('data-theme','dark');['colour','text','space'].forEach(function(k){var v=l.getItem('rj-'+k);if(v)h.setAttribute('data-'+k,v)})}catch(e){}</script>
<script src="${up}rj/ui.js" defer></script><script src="${up}site.js" defer></script>
</head>
<body class="rj">
<a class="rj-skip" href="#main">Skip to content</a>
<div class="rj-nav-shell"><nav class="rj-nav${hero ? ' rj-nav--on-hero' : ''}" aria-label="Main"><a class="rj-brand" href="${up}index.html"><span class="rj-brand-mark" aria-hidden="true">RJ</span><span>Design system</span></a>
<ul id="menu">${NAV.map(([h, t]) => `<li><a href="${up}${h}"${at === h ? ' aria-current="page"' : ''}>${t}</a></li>`).join('')}</ul>
<div class="rj-nav-tools">${themeBtn}<a class="rj-btn rj-btn--primary rj-btn--small rj-nav-cta" href="${up}get.html"${at === 'get.html' ? ' aria-current="page"' : ''}>Get it</a><button class="rj-icon-btn rj-menu-btn" type="button" aria-label="Menu" aria-expanded="false" aria-controls="menu">${icon.menu}</button></div></nav></div>
<main id="main">
${body(up)}
</main>
<footer class="rj-foot"><div class="rj-wrap">${path === 'index.html' ? `<div class="rj-foot-panel rj-sunset"><div><h2>Put it in your next project.</h2><p>One folder, no dependencies, and Claude Code knows how to use it.</p></div><div class="rj-row"><a class="rj-btn" href="get.html">Get it</a></div></div>` : ''}
<div class="rj-foot-base"><span>Version ${version}</span><nav aria-label="Footer">${home ? `<a href="${esc(home)}">${esc(homeName)}</a>` : ''}<a href="${up}get.html">Get it</a><a href="${up}theme.html">Your own colour</a><a href="${up}coverage.html">Compared</a><a href="${up}sources.html">Sources</a></nav></div></div></footer>
</body>
</html>
`;
}
const head = (h, lead, crumb = '') => `<header class="rj-page-head"><div class="rj-wrap">${crumb}<h1>${esc(h)}</h1><p class="rj-lead">${lead}</p></div></header>`;
const crumb = (up, trail, last) => `<nav class="rj-crumb" aria-label="Path"><ol>${trail.map(([h, t]) => `<li><a href="${up}${h}">${esc(t)}</a></li>`).join('')}<li><span aria-current="page">${esc(last)}</span></li></ol></nav>`;
const tabs = (label, items, side = true) => `<div class="rj-tabs${side ? ' rj-tabs--side' : ''}" data-hash><div class="rj-seg" role="tablist" aria-label="${esc(label)}">${items.map((t, i) => `<button type="button" role="tab" id="t-${t.id}" aria-controls="${t.id}" aria-selected="${!i}">${esc(t.name)}</button>`).join('')}</div>${side ? '<div>' : ''}${items.map((t, i) => `<div role="tabpanel" id="${t.id}" aria-labelledby="t-${t.id}">${side ? `<h2>${esc(t.name)}</h2>` : ''}<div class="rj-prose wide">${t.html}</div>${side && items[i + 1] ? `<button class="rj-btn rj-next" type="button" data-go="${items[i + 1].id}">Next: ${esc(items[i + 1].name.toLowerCase())}</button>` : ''}</div>`).join('')}${side ? '</div>' : ''}</div>`;
const sec = (h) => `<section class="rj-sec first"><div class="rj-wrap">${h}</div></section>`;
const steps = (up, list, i, base) => `<nav class="steps" aria-label="Previous and next">${[[list[i - 1], 'prev', 'Previous'], [list[i + 1], 'next', 'Next']].map(([c, r, t]) => (c ? `<a class="rj-btn" rel="${r}" href="${up}${base}${c.id}.html">${t}: ${esc(c.name)}</a>` : '<span></span>')).join('')}</nav>`;
/* a page of a section with many pages: the list beside it on a wide screen, the path above it on a phone */
const beside = (label, links, at, html) => `<div class="docs"><nav class="rj-side" aria-label="${esc(label)}"><ul>${links.map(([h, t]) => `<li><a href="${h}"${h.endsWith('/' + at + '.html') ? ' aria-current="page"' : ''}>${esc(t)}</a></li>`).join('')}</ul></nav><div class="docs-main">${html}</div></div>`;
const list = (items) => `<ul class="rj-links">${items.map(([h, t, s]) => `<li><a href="${h}"><span>${esc(t)}<small>${s}</small></span></a></li>`).join('')}</ul>`;
const GOV = Object.fromEntries(Object.values(governments).map((g) => [g.short || g.name.split(', ')[1], g.name]));
const words = (c) => esc([...new Set([...(c.sys || '').split(';').map((x) => x.slice(2)), ...Object.values(c.gov || {}).flat()])].join(' ').replace(/-/g, ' '));
const finder = (up) => `<div class="rj-field"><label for="find">Find a part</label><div class="rj-combo" data-free data-find><input class="rj-input" id="find" placeholder="Try modal, accordion or OTP"><ul role="listbox" id="find-l" aria-label="Parts" data-none="No part of that name">${parts.map((c) => `<li role="option" data-value="${esc(c.name)}" data-words="${words(c)}" data-href="${up}components/${c.id}.html">${esc(c.name)} <small>${esc(c.g.name)}</small></li>`).join('')}</ul></div></div>`;

const TPL = (d) => [...read('scripts/build-templates.mjs').matchAll(d === 'website' ? /^site\('([\w-]+)', '([^']+)'/gm : /^(?:app|doc)\((?:'app', )?'([\w-]+)', '([^']+)'/gm)].map((m) => [m[1], m[2].replace(' - Lending desk', '')]);

/* home */
page('index.html', 'RJ design system', (up) => `<header class="rj-hero rj-sunset"><div class="rj-wrap"><div><h1>Calm, exact and quick to read.</h1><p class="rj-lead">One design system for websites, tools and phone apps: the parts, the reasons behind them, and the checks that keep them right.</p><div class="rj-row rj-hero-actions"><a class="rj-btn rj-btn--primary" href="components.html">See the components</a><a class="rj-btn" href="get.html">Get it</a></div></div>
<div class="rj-card find">${finder(up)}<p class="rj-small">Or start from an example:</p><div class="rj-row"><a class="rj-chip rj-hue-rose" href="rj/templates/website/index.html">Website</a><a class="rj-chip rj-hue-blue" href="rj/templates/app/index.html">App</a><a class="rj-chip rj-hue-indigo" href="rj/example-phone.html">Phone app</a></div></div>
<dl class="rj-facts"><div><dt>${parts.length} parts</dt><dd>each with its code, rules and phone names</dd></div><div><dt>4 phone kits</dt><dd>SwiftUI, Compose, React Native, Flutter</dd></div><div><dt>2 themes</dt><dd>light first, dark in deep plum</dd></div><div><dt>1 folder</dt><dd>nothing else to install, for any website or framework</dd></div></dl></div></header>
<section class="rj-sec"><div class="rj-wrap"><div class="rj-sec-head"><h2 class="rj-sec-title">What do you need?</h2></div><div class="rj-grid">
<a class="rj-tile rj-tile--wide rj-hue-rose" href="components.html"><div><h3>Components for every kind of content</h3><p>From a button to a chart, a form or a conversation with an assistant.</p></div><span>${parts.length} parts in ${groups.length} groups</span></a>
<a class="rj-tile rj-hue-indigo" href="phone.html"><h3>Phone apps</h3><p>Web apps and native ones.</p><span>With four kits</span></a>
<a class="rj-tile rj-hue-rose" href="patterns.html"><h3>Patterns</h3><p>Whole pages and tasks.</p><span>Forms, search, sign-in and more</span></a>
<a class="rj-tile rj-hue-green" href="principles.html"><h3>Principles</h3><p>What comes first, and why.</p><span>For deciding what to leave out</span></a>
<a class="rj-tile rj-hue-bronze" href="foundations.html"><h3>Foundations</h3><p>Colour, type, icons, motion.</p><span>Every value, to copy</span></a>
<a class="rj-tile rj-hue-vermilion" href="templates.html"><h3>Templates</h3><p>A complete website, a complete app.</p><span>${TPL('website').length + TPL('app').length} pages to start from</span></a>
<a class="rj-tile rj-hue-blue" href="theme.html"><h3>Your own colour</h3><p>One colour in, a full set out.</p><span>Readable whatever you choose</span></a></div></div></section>`, { hero: true, about: `A design system for websites, tools and phone apps: ${parts.length} parts, principles, patterns and native kits.` });

/* principles, foundations */
const tab = (f, up, extra = {}) => sections(f).map((s) => ({ ...s, html: (extra[s.id] || '') + md(s.body, up, s.name) }));
page('principles.html', 'Principles', (up) => head('Principles', 'What this system believes, and how it decides what to leave out.') + sec(tabs('Principles', tab('references/philosophy.md', up))), { at: 'principles.html', about: 'The principles, tone and writing style of the RJ design system.' });
const tok = read('assets/tokens.css'), LIGHT = tok.match(/:root\{([\s\S]*?)\n\}/)[1], DARK = tok.match(/:root\[data-theme="?dark"?\]\{([\s\S]*?)\n\}/)[1];
const sw = (n, l) => `<li><button class="sw" type="button" data-copy="var(--rj-${n})" aria-label="Copy ${esc(l)}"><i style="background:var(--rj-${n})"></i><b>${esc(l)}</b><small>--rj-${n}</small></button></li>`;
const pic = (id) => ['light', 'dark'].map((t) => `<img class="in-${t}" src="pictures/${id}.${t}.webp" width="1280" height="800" alt="" loading="lazy">`).join('');
const hues = [...new Set([...tok.matchAll(/\.rj-hue-(\w+)/g)].map((m) => m[1]))];
const val = (n) => LIGHT.match(new RegExp(`--rj-${n}:([^;]+);`))[1];
const vals = (b) => Object.fromEntries([...b.matchAll(/--rj-([\w-]+):([^;]+);/g)].map((m) => [m[1], m[2].trim()])), LV = vals(LIGHT), DV = { ...LV, ...vals(DARK) };
const PAIRS = [['Text on the page', 'text', 'bg'], ['Text on a card', 'text', 'surface'], ['Second text on the page', 'muted', 'bg'], ['Second text on grey', 'muted', 'surface-2'], ['Placeholder in a field', 'faint', 'surface'], ['Link on the page', 'accent', 'bg'], ['Words on the main button', 'accent-ink', 'accent'], ['Good, on its ground', 'ok', 'ok-soft'], ['Careful, on its ground', 'warn', 'warn-soft'], ['Problem, on its ground', 'bad', 'bad-soft'], ['Edge of a field', 'field', 'surface', 3]];
const ratio = (V, a, b, need = 4.5) => { const x = contrast(V[a], V[b]); if (x < need) throw new Error(`contrast ${a} on ${b} is ${x.toFixed(2)}`); return `${need < 4 ? `<span class="cr" style="background:${V[b]}"><i style="border:2px solid ${V[a]};width:28px;height:16px;border-radius:4px"></i></span>` : `<span class="cr" style="color:${V[a]};background:${V[b]}">Aa</span>`} ${(Math.floor(x * 10) / 10).toFixed(1)} : 1`; };
const table = (title, h, rows) => `<div class="rj-table-wrap"><table class="rj-table"><caption class="rj-sr">${esc(title)}</caption><thead><tr>${h.map((x) => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((x, i) => (i ? `<td data-label="${h[i]}">${x}</td>` : `<th scope="row">${x}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>`;
const show = {
  colour: `<ul class="sws">${[['bg', 'Page'], ['surface', 'Surface'], ['surface-2', 'Inset'], ['text', 'Text'], ['muted', 'Second text'], ['accent', 'Accent'], ['accent-soft', 'Soft accent'], ['ok', 'Good'], ['warn', 'Careful'], ['bad', 'Problem'], ['line', 'Line'], ['field', 'Field edge']].map(([n, l]) => sw(n, l)).join('')}</ul><ul class="sws">${hues.map((h) => `<li class="rj-hue-${h}"><div class="sw"><i class="rj-hue-fill"></i><b>${h[0].toUpperCase() + h.slice(1)}</b><small>rj-hue-${h}</small></div></li>`).join('')}</ul>`,
  type: `<div class="types">${[['4xl', 'Page'], ['3xl', 'Section'], ['2xl', 'View'], ['xl', 'Title'], ['l', 'Lead'], ['m', 'Body text'], ['s', 'Small']].map(([n, l], i) => `<p><span style="font-size:var(--rj-t-${n});font-weight:${i < 4 ? 700 : i === 4 ? 600 : 400}">${l}</span><code>--rj-t-${n}</code></p>`).join('')}</div>`,
  space: `<ul class="spaces">${['1', '2', '3', '4', '5', '6', '8', '10', '12', '14', '20'].map((n) => `<li><i style="width:var(--rj-s${n})"></i><span>${val('s' + n)}</span><code>--rj-s${n}</code></li>`).join('')}</ul>`,
  accessibility: table('Measured contrast', ['Pair', 'Light', 'Dark'], PAIRS.map(([n, a, b, need]) => [n, ratio(LV, a, b, need), ratio(DV, a, b, need)])),
  layout: `<div class="grids">${[['rj-grid', '<b></b><b></b><b></b>'], ['rj-split', '<b></b><b></b>'], ['rj-row', '<b></b><b></b><b></b><b></b>'], ['rj-stack', '<b></b><b></b><b></b>']].map(([c, h]) => `<figure><div class="${c}" aria-hidden="true">${h}</div><figcaption><code>${c}</code></figcaption></figure>`).join('')}</div>`,
  motion: `<ul class="moves">${[['press', '.15s', 'A press'], ['fold', '.25s', 'A fold'], ['sheet', '.4s', 'A sheet']].map(([k, t, n]) => `<li><button type="button" data-play="${k}"><span class="stage" aria-hidden="true"><i></i></span><b>${n}</b><small>${t}, tap to play</small></button></li>`).join('')}</ul>`,
  dark: `<div class="pair">${['light', 'dark'].map((t) => `<figure><img src="pictures/kpi.${t}.webp" width="1280" height="800" alt="Three figures on cards, in ${t}"><figcaption>${t === 'light' ? 'Light' : 'Dark'}</figcaption></figure><figure><img src="pictures/line-chart.${t}.webp" width="1280" height="800" alt="A line chart, in ${t}"><figcaption>${t === 'light' ? 'Light' : 'Dark'}</figcaption></figure>`).join('')}</div>`,
  icons: `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${Object.entries(icons).map(([n, b]) => `<symbol id="i-${n}" viewBox="0 0 24 24">${b}</symbol>`).join('')}</svg><div class="rj-field find-bar"><label for="icon-q">Find an icon</label><input class="rj-input" type="search" id="icon-q" placeholder="Try calendar" data-icon-find><p class="rj-hint" role="status" data-icon-count>${Object.keys(icons).length} icons. Tap one to copy its code.</p></div>${Object.entries(iconGroups).map(([n, l]) => `<section class="icon-group"><h3>${esc(n)}</h3><ul class="icons">${Object.keys(l).map((k) => `<li><button type="button" data-copy="${esc(`<svg class="rj-icon" aria-hidden="true"><use href="/rj/icons.svg#${k}"/></svg>`)}"><svg class="rj-icon" aria-hidden="true"><use href="#i-${k}"/></svg><span>${k}</span></button></li>`).join('')}</ul></section>`).join('')}`,
  drawings: `<ul class="draws">${Object.entries(drawings).map(([k, d]) => `<li><button type="button" data-copy="${esc(`<svg class="rj-spot" aria-hidden="true"><use href="/rj/drawings.svg#${k}"/></svg>`)}">${spot(k)}<b>${esc(d[0])}</b><small>${k}</small></button></li>`).join('')}</ul>`,
  charts: `<ul class="sws">${['One', 'Two', 'Three', 'Four'].map((n, i) => sw('c' + (i + 1), n)).join('')}</ul><div class="pair">${[['columns', 'One measure over time'], ['line-chart', 'Two compared'], ['stacked', 'Parts of a whole over time'], ['share-chart', 'Parts of one whole']].map(([k, n]) => `<figure><a href="components/${k}.html" aria-label="${n}">${pic(k)}</a><figcaption>${n}</figcaption></figure>`).join('')}</div>`,
  'your-own-colour': '<p><a class="rj-btn rj-btn--primary" href="theme.html">Try your colour</a></p>',
  'every-value': table('Every value', ['Name', 'Light', 'Dark'], Object.keys(LV).map((k) => { const c = (v) => (/^#|^rgba/.test(v) ? `<span class="dot" style="background:${v}"></span> ` : '') + `<code>${esc(v)}</code>`; return [`<code>--rj-${k}</code>`, c(LV[k]), DV[k] === LV[k] ? 'the same' : c(DV[k])]; })),
  'corners-and-depth': `<ul class="sws corners">${['s', 'm', 'l', 'xl', '2xl'].map((n) => `<li><div class="sw"><i style="border-radius:var(--rj-r-${n})"></i><b>${val('r-' + n)}</b><small>--rj-r-${n}</small></div></li>`).join('')}</ul>`,
};
page('foundations.html', 'Foundations', (up) => { const t = tab('references/foundations.md', up, show); for (const k of Object.keys(show)) if (!t.some((x) => x.id === k)) throw new Error('foundations.md has no section ' + k); return head('Foundations', 'The values everything is made from. Tap a colour to copy its name.') + sec(tabs('Foundations', t)); }, { at: 'foundations.html', about: 'Colour, type, space, layout, motion, icons, drawings, charts, languages and accessibility.' });

/* components */
const pics = (c, up, alt, lazy = true) => ['light', 'dark'].map((t) => `<img class="in-${t}" src="${up}pictures/${c.id}.${t}.webp" width="1280" height="800" alt="${esc(alt)}"${lazy ? ' loading="lazy"' : ''}>`).join('');
page('components.html', 'Components', (up) => head('Components', `${parts.length} parts, each with a picture, an explanation, its states, its code and its names in other systems.`) + sec(`<div class="find-bar">${finder(up)}</div>` + tabs('Groups', groups.map((g) => ({ id: g.id, name: g.name, html: `<p>${esc(g.lead)}</p><ul class="shots">${g.items.map((c) => `<li><a href="components/${c.id}.html">${pics(c, up, '')}<span>${esc(c.name)}</span></a></li>`).join('')}</ul>` })))), { at: 'components.html', about: 'Every component of the RJ design system, in pictures.' });
/* a second copy of the same example on a page needs its own ids and names */
const copy = (h, n) => { const ids = [...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]); return h.replace(/\s(id|for|name|list|aria-controls|aria-labelledby|aria-describedby|data-count-of|data-dialog|data-deck)="([^"]*)"/g, (m, a, v) => (a === 'name' || v.split(' ').some((x) => ids.includes(x)) ? ` ${a}="${v.split(' ').map((x) => x + n).join(' ')}"` : m)); };
const STATES = { hover: ['Under the pointer', 'is-hover'], focus: ['Reached with the keyboard', 'is-focus'], press: ['While pressed', 'is-press'], off: ['Not available'], bad: ['Something is wrong'] };
const force = (h, k) => { let n = 0; return h.replace(/<(a|button|input|select|textarea|summary)\b([^>]*)>/g, (m, t, at) => { if (n && !/rj-btn|rj-icon-btn/.test(at)) return m; n++; if (k === 'off') return /disabled/.test(at) ? m : `<${t}${at} disabled>`; if (k === 'bad') return `<${t}${at} aria-invalid="true">`; const c = STATES[k][1]; return /class="/.test(at) ? `<${t}${at.replace('class="', `class="${c} `)}>` : `<${t} class="${c}"${at}>`; }) + (k === 'bad' ? '<p class="rj-error">Enter the four digits on the card.</p>' : ''); };
const plainTable = (title, h, rows) => `<div class="rj-table-wrap"><table class="rj-table"><caption class="rj-sr">${esc(title)}</caption><thead><tr>${h.map((x) => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((x, i) => (i ? `<td data-label="${h[i]}">${x}</td>` : `<th scope="row">${x}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>`;
const bullets = (l, up) => `<ul>${l.map((x) => `<li>${inline(x, up)}</li>`).join('')}</ul>`, OK = ic('circle-check'), NO = ic('circle-x');
const without = [];
for (const g of groups) g.items.forEach((c, i) => page(`components/${c.id}.html`, c.name, (up) => {
  const phoneSize = ['fab', 'tab-bar', 'app-bar', 'screen'].includes(c.id), names = (c.sys || '').split(';').filter(Boolean).map((x) => [systems[x[0]], x.slice(2)]);
  const demo = c.frame ? `<iframe class="live${phoneSize ? ' live--phone' : ''}" src="frames/${c.id}.html" title="${esc(c.name)}, working" style="height:${phoneSize ? 620 : c.frame}px"></iframe>` : `<div class="demo">${c.html}</div>`;
  const pins = JSON.parse(read(`source/pictures/${c.id}.json`)), never = [...(c.not ? [c.not] : []), ...(c.never || [])];
  const explained = `<div class="anat"><figure>${pics(c, up, `${c.name}, with numbers for the explanation`, false)}${pins.map((p, n) => (p ? `<i style="left:${p[0]}%;top:${p[1]}%" aria-hidden="true">${n + 1}</i>` : '')).join('')}</figure><ol>${c.anatomy.map(([, t]) => `<li>${inline(t, up)}</li>`).join('')}</ol></div>
<div class="rj-pairof"><section><h3>${OK}Use it for</h3>${bullets(c.when, up)}</section>${never.length ? `<section><h3>${NO}Not for</h3>${bullets(never, up)}</section>` : ''}</div>
${c.pair ? `<h3>Good and bad</h3><div class="pair"><figure><div class="demo">${copy(c.pair[0], '-r')}</div><figcaption class="ok">${OK}<span>${esc(c.pair[1])}</span></figcaption></figure><figure><div class="demo" inert>${copy(c.pair[2], '-w')}</div><figcaption class="no">${NO}<span>${esc(c.pair[3])}</span></figcaption></figure></div>` : ''}
${c.notes ? `<h3>Good to know</h3>${bullets(c.notes, up)}` : ''}`;
  const states = c.state && `<div class="states"><figure><div class="demo">${copy(c.state[0], '-s0')}</div><figcaption>Ordinary</figcaption></figure>${c.state[1].split(' ').map((k) => `<figure><div class="demo" inert>${copy(force(c.state[0], k), '-' + k)}</div><figcaption>${STATES[k][0]}</figcaption></figure>`).join('')}</div>`;
  const options = [c.opts && plainTable('Options', ['Write', 'What it does'], c.opts.map(([a, b]) => [`<code>${esc(a)}</code>`, inline(b, up)])), c.keys && `<h3>With the keyboard</h3>${plainTable('Keyboard', ['Key', 'What it does'], c.keys.map(([a, b]) => [esc(a), inline(b, up)]))}`].filter(Boolean).join('');
  const gov = Object.entries(c.gov || {});
  const t = [{ id: 'explained', name: 'Explained', html: explained }, states && { id: 'states', name: 'States', html: states }, options && { id: 'options', name: 'Options', html: options },
    { id: 'code', name: 'Code', html: pre(c.html) + (c.js ? '<p>Needs <code>ui.js</code> to work.</p>' : '<p>Works without a script.</p>') },
    { id: 'elsewhere', name: 'Elsewhere', html: `<p>What it is on a phone, and what others call it: for finding their guidance.</p>${plainTable('Names in other systems', ['Where', 'Name there'], [['iPhone', esc(c.ios || 'The same idea, built from the kit')], ['Android', esc(c.android || 'The same idea, built from the kit')], ...names.map(([a, b]) => [esc(a), esc(b)]), ...gov.map(([a, b]) => [esc(GOV[a] || a), esc(b.join(', '))])])}` }].filter(Boolean);
  if (!options) without.push(c.id);
  return head(c.name, esc(c.use), crumb(up, [['components.html', 'Components'], [`components.html#${g.id}`, g.name]], c.name)) + sec(beside(g.name, g.items.map((x) => [`${up}components/${x.id}.html`, x.name]), c.id, `<h2 class="rj-sr">Example</h2>${demo}<h2 class="rj-sr">Details</h2>${tabs(c.name, t, false)}${steps(up, g.items, i, 'components/')}`));
}, { at: 'components.html', about: c.use }));
for (const c of parts.filter((x) => x.frame)) files[`components/frames/${c.id}.html`] = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>${esc(c.name)}, working</title><meta name="robots" content="noindex">
<link rel="stylesheet" href="../../rj/tokens.css"><link rel="stylesheet" href="../../rj/look.css"><link rel="stylesheet" href="../../rj/components.css">
<script>try{var l=localStorage,h=document.documentElement;if(l.getItem('rj-theme')==='dark')h.setAttribute('data-theme','dark');['colour','text','space'].forEach(function(k){var v=l.getItem('rj-'+k);if(v)h.setAttribute('data-'+k,v)})}catch(e){}</script><script src="../../rj/ui.js" defer></script></head>
<body class="rj">${/<h1/.test(c.html) ? '' : `<h1 class="rj-sr">${esc(c.name)}</h1>`}
${c.html}
</body></html>
`;

/* patterns and phone: one page per subject */
function book(f, base, h, lead, extra, about) {
  const S = sections(f);
  page(`${base}.html`, h, (up) => head(h, lead) + sec(extra(up, list(S.map((s) => [`${base}/${s.id}.html`, s.name, inline(s.body.split('\n').find((l) => l.trim() && !/^[|`#]/.test(l)).replace(/^(- |\d+\. )/, '').replace(/[`*]/g, '').split(/(?<=\.)\s/)[0], '')])))), { at: `${base}.html`, about });
  S.forEach((s, i) => page(`${base}/${s.id}.html`, s.name, (up) => head(s.name, '', crumb(up, [[`${base}.html`, h]], s.name)).replace('<p class="rj-lead"></p>', '') + sec(beside(h, S.map((x) => [`${up}${base}/${x.id}.html`, x.name]), s.id, `<div class="rj-prose wide">${md(s.body, up, s.name, 2)}</div>${steps(up, S, i, base + '/')}`)), { at: `${base}.html`, about: `${h}: ${s.name}.` }));
}
book('references/patterns.md', 'patterns', 'Patterns', 'How the parts come together for a whole page or a whole task.', (up, l) => `<div class="narrow">${l}</div>`, 'Whole pages and tasks: sites, tools, forms, search, sign-in, waiting and print.');
book('references/mobile.md', 'phone', 'Phone apps', 'The phone decides how things work. We decide how they look and read.', (up, l) => `<div class="phone-page"><div class="phone-side"><iframe class="live live--phone" src="rj/example-phone.html" title="Example phone app, working" style="height:680px"></iframe><a class="rj-btn" href="rj/example-phone.html">Open it full size</a></div><div class="rj-stack">${l}<a class="rj-btn" href="get.html#phone">Get the native kits</a></div></div>`, 'How to build phone apps with the RJ design system, on the web and natively.');

/* templates, get it, sources */
const tpl = (d, note) => { const l = TPL(d); return `<p>${l.length} pages, ${note}. No style and no script of their own: everything on them is a part from this system.</p><div class="tpl"><iframe class="live" src="rj/templates/${d}/index.html" title="The example ${d}, working"></iframe><ul class="rj-row">${l.map(([f, t]) => `<li><a class="rj-btn rj-btn--small" href="rj/templates/${d}/${f}.html">${esc(f === 'index' && d === 'website' ? 'Home' : t)}</a></li>`).join('')}</ul></div>`; };
page('templates.html', 'Templates', () => head('Templates', 'A complete website and a complete app for an invented tool library. Take the folder, change the words, connect your server.') + sec(tabs('Templates', [
  { id: 'website', name: 'A website', html: tpl('website', 'from the first visit to a finished application') },
  { id: 'app', name: 'An app', html: tpl('app', 'from signing in to the reports') },
  { id: 'phone-app', name: 'A phone app', html: '<p>Tabs, screens, a sheet and settings. It can be installed from the browser.</p><div class="tpl"><iframe class="live live--phone" src="rj/example-phone.html" title="Example phone app, working"></iframe><p><a class="rj-btn" href="rj/example-phone.html">Open it full size</a></p></div>' },
  { id: 'email', name: 'An e-mail', html: '<p>One message, one button, the number people need. For light and dark.</p><div class="tpl"><iframe class="live" src="rj/example-email.html" title="Example e-mail"></iframe><p><a class="rj-btn" href="rj/example-email.html">Open it full size</a></p></div>' },
  { id: 'one-page', name: 'One page', html: '<p>The smallest starting points: a single page and a single tool with panes.</p><p class="rj-row"><a class="rj-btn" href="rj/example-site.html">A page</a><a class="rj-btn" href="rj/example-app.html">A tool with panes</a></p>' },
], false)), { at: 'templates.html', about: 'A complete website, a complete app, a phone app and an e-mail.' });
const dl = zip ? `<p><a class="rj-btn rj-btn--primary" href="downloads/rj-design-system.zip" download="rj-design-system.zip">Download everything</a></p>` : '';
const kits = [['iPhone and iPad', 'ios', ['RJTokens.swift', 'RJKit.swift']], ['Android', 'android', ['RjTokens.kt', 'RjKit.kt']], ['React Native', 'react-native', ['tokens.ts', 'kit.tsx']], ['Flutter', 'flutter', ['rj_tokens.dart', 'rj_kit.dart']]];
page('get.html', 'Get it', (up) => head('Get it', 'Choose where it goes.') + sec(tabs('Where it goes', [
  { id: 'claude-code', name: 'Claude Code', html: `<p>The whole system is a skill: Claude reads the rules, builds with the parts and checks the result.</p>${dl}<p>Attach the file to a session and say:</p>${pre('Unzip this into .claude/skills/ and commit it. Then add this line to CLAUDE.md: "All interface work follows the rj-design-system skill." Then restyle the home screen with it and show me before doing the rest.', true)}` },
  { id: 'website', name: 'A website', html: `<p>Copy the folder <code>rj</code> from this site, or <code>assets</code> from the download, and add these lines:</p>${pre('<link rel="stylesheet" href="/rj/tokens.css"><link rel="stylesheet" href="/rj/look.css"><link rel="stylesheet" href="/rj/components.css">\n<script src="/rj/ui.js" defer></script>\n<body class="rj">')}<p>Every class starts with <code>rj-</code>, so it can live beside what you have. It works with React, Vue, Tailwind and shadcn/ui; the guide in the download says how.</p>` },
  { id: 'frameworks', name: 'React, Vue, Angular', html: md(sections('references/adapting.md').find((x) => /^React/.test(x.name)).body, up, 'Frameworks') },
  { id: 'phone', name: 'A phone app', html: `<p>Each kit has the values and the few parts that make an app ours. Everything else stays the platform’s own.</p>${kits.map(([n, d, f]) => `<h3>${n}</h3><p class="rj-row">${f.map((x) => `<a class="rj-btn rj-btn--small" href="native/${d}/${x}" download="${x}">${x}</a>`).join('')}</p>`).join('')}` },
  { id: 'design-tools', name: 'Design tools', html: `<p>All values in the Design Tokens format, for Figma, Style Dictionary and others that read it.</p><p><a class="rj-btn rj-btn--small" href="native/tokens.json" download="tokens.json">tokens.json</a></p>` },
  { id: 'hosting', name: 'This website', html: `<p>It is a folder of plain files with relative links. Put it on any web host, in any folder: there is nothing to install or build.</p><p>After changing a colour or a part, make it again:</p>${pre('node scripts/build-tokens.mjs\nnode scripts/build-docs.mjs\nnode scripts/build-site.mjs website')}` },
])), { at: 'get.html', about: 'Use the RJ design system in Claude Code, on a website, in a phone app or in a design tool.' });
page('sources.html', 'Sources', (up) => head('Sources', 'What this system learned from whom, read in December 2026. Ideas only: nothing is copied.') + sec(tabs('Sources', sections('references/sources.md').filter((s) => !/other names/.test(s.name)).map((s) => ({ ...s, html: md(s.body, up, s.name) })))), { about: 'The design systems the RJ design system learned from.' });
const byId = Object.fromEntries(parts.map((c) => [c.id, c])), PT = Object.fromEntries(sections('references/patterns.md').map((x) => [x.id, x.name])), FT = Object.fromEntries(sections('references/foundations.md').map((x) => [x.id, x.name]));
const answer = (v) => (v[0] === '!' ? `Left out on purpose: ${esc(v.slice(1))}` : v.split(',').map((x) => (x.startsWith('p:') ? `<a href="patterns/${x.slice(2)}.html">${esc(PT[x.slice(2)])}</a>` : x.startsWith('f:') ? `<a href="foundations.html#${x.slice(2)}">${esc(FT[x.slice(2)])}</a>` : `<a href="components/${x}.html">${esc(byId[x].name)}</a>`)).join(', '));
const total = Object.values(governments).reduce((n, g) => n + Object.keys(g.parts).length + Object.keys(g.patterns || {}).length, 0);
page('coverage.html', 'Compared with government systems', () => head('Compared with government systems', `${total} parts and patterns of nine public design systems, and which of ours does the same job. Nothing is copied: only names are compared.`) + sec(tabs('Systems', Object.entries(governments).map(([id, g]) => ({ id, name: g.name, html: `<p>${Object.keys(g.parts).length + Object.keys(g.patterns || {}).length} names. Version ${esc(g.version)}. <a href="${g.url}" rel="external">Their website</a></p>` + table(g.name, ['There', 'Here'], Object.entries({ ...g.parts, ...(g.patterns || {}) }).map(([n, v]) => [esc(n), answer(v)])) })))), { about: 'UX4G, USWDS, GOV.UK, NHS and others compared with the RJ design system.' });
page('theme.html', 'Your own colour', () => head('Your own colour', 'One colour in, a full set out, for light and dark. Whatever you choose, it stays readable.') + sec(`<div class="maker" data-maker><form class="rj-stack"><div class="rj-field"><label for="mk-c">Your colour</label><div class="mk-pick"><input type="color" id="mk-c" value="#0B6E4F"><input class="rj-input" id="mk-t" value="#0B6E4F" aria-label="Your colour as text" spellcheck="false" maxlength="7"></div></div>
<label class="rj-check"><input type="checkbox" id="mk-g" checked><span>Give the greys a touch of it</span></label>
<fieldset class="rj-field"><legend>Show it on</legend><div class="rj-options">${[['website/index', 'Website'], ['app/index', 'App']].map(([v, n], i) => `<label><input type="radio" name="mk-on" value="rj/templates/${v}.html"${i ? '' : ' checked'}><span>${n}</span></label>`).join('')}</div></fieldset>
<div class="rj-row"><button class="rj-btn rj-btn--primary" type="button" data-copy="" id="mk-copy">Copy the style file</button></div><p class="rj-hint">Save it as <code>brand.css</code> and load it after <code>tokens.css</code>.</p>
<details class="rj-fold"><summary>Measured contrast</summary><div><ul class="mk-list" data-report></ul></div></details></form>
<iframe class="live" src="rj/templates/website/index.html" title="Your colour on a page" style="height:720px"></iframe></div><noscript><p>This page needs a script. In the download, use <code>node scripts/make-theme.mjs "#0B6E4F"</code>.</p></noscript>`), { about: 'Make the design system yours with one colour.' });
page('404.html', 'Page not found', () => head('This page does not exist', 'The address may be old. The component list has a search.') + sec('<div class="rj-row"><a class="rj-btn rj-btn--primary" href="components.html">See the components</a><a class="rj-btn" href="index.html">Home</a></div>'), { about: 'Page not found.' });

for (const [f, t] of Object.entries(files)) {
  const lost = t.replace(/<pre[\s\S]*?<\/pre>|data-copy="[^"]*"/g, '').match(/<code>[\w/-]+\.md<\/code>/g); if (lost) throw new Error(`${f} names a file that is not on the website: ${lost[0]}`);
  mkdirSync(dirname(join(out, f)), { recursive: true }); writeFileSync(join(out, f), t);
}
cpSync(join(root, 'assets'), join(out, 'rj'), { recursive: true }); cpSync(join(root, 'native'), join(out, 'native'), { recursive: true });
cpSync(join(root, 'source/pictures'), join(out, 'pictures'), { recursive: true, filter: (f) => !f.endsWith('.json') });
/* the states a picture cannot wait for: the same rules, switched on by a class */
{ const css = read('assets/components.css').replace(/\/\*[\s\S]*?\*\//g, ''), o = []; for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) { const sel = m[1].trim(); if (!/:hover|:focus-visible|:focus-within|:active/.test(sel) || sel.startsWith('@')) continue; o.push(sel.replace(/:hover/g, '.is-hover').replace(/:focus-visible/g, '.is-focus').replace(/:focus-within/g, ':has(.is-focus)').replace(/:active/g, '.is-press') + '{' + m[2] + '}'); } writeFileSync(join(out, 'states.css'), '/* Made by build-site.mjs from components.css: shows states on the component pages. Not part of the system. */\n@layer rj{\n' + o.join('\n') + '\n}\n'); }
for (const d of ['components', 'components/frames']) writeFileSync(join(out, d, 'blade.vtt'), 'WEBVTT\n\n00:00.000 --> 00:04.000\nTake the battery out first.\n');
/* the files the examples offer for download, so that no example leads nowhere */
const pdf = (t) => { const c = `BT /F1 18 Tf 60 760 Td (${t}) Tj ET`, o = ['<</Type/Catalog/Pages 2 0 R>>', '<</Type/Pages/Kids[3 0 R]/Count 1>>', '<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</Font<</F1 5 0 R>>>>/Contents 4 0 R>>', `<</Length ${c.length}>>\nstream\n${c}\nendstream`, '<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>']; let s = '%PDF-1.4\n'; const at = o.map((x, i) => { const n = s.length; s += `${i + 1} 0 obj\n${x}\nendobj\n`; return n; }), x = s.length; return `${s}xref\n0 6\n0000000000 65535 f \n${at.map((n) => String(n).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${x}\n%%EOF\n`; };
for (const [f, t] of [['card.pdf', pdf('Safety card: a sample file for this example')], ['rules.pdf', pdf('House rules: a sample file for this example')], ['tools.csv', 'Tool,Shelf,State\nCordless drill,A3,Free\nTile cutter,B1,On loan\nLadder,C2,In repair\n']]) writeFileSync(join(out, 'components', f), t);
if (without.length) console.log('no options or keys: ' + without.join(', '));
for (const f of ['site.css', 'site.js']) copyFileSync(join(root, 'source/site', f), join(out, f));
if (zip) { mkdirSync(join(out, 'downloads'), { recursive: true }); copyFileSync(zip, join(out, 'downloads/rj-design-system.zip')); }
console.log(`ok: ${Object.keys(files).length} pages in ${out}`);
