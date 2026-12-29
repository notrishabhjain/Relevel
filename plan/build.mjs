/* The Applied AI PM plan: ONE page, /plan/, with three tabs, built from the Markdown
   beside this file. No dependencies. Every link is relative, so it works at the site
   root and under a project sub-path such as /Relevel/plan/.

   Source             Tab
   plan/weekly.md     Plan: the tracker, week cards, gates, rules
   plan/ship.md       Build: how to build and ship each artifact
   plan/curriculum.md Curriculum: the reasoning, resources, projects, interviews
   plan/tracker.js    the page's script (tabs, tracker, sync); inlined
   plan/data.mjs      weeks, links, gates, rules: the single source for all three

   /plan/curriculum.html and /plan/ship.html remain as redirects to the tabs.

   Week tables, gates and rules are not typed into the Markdown. A marker such as
   <!-- weeks 1-4 --> expands to a table built from plan/data.mjs, so the weekly plan
   and the curriculum cannot disagree. check() fails the build when they would.
*/
import fs from 'node:fs';
import p from 'node:path';
import { RESOURCES, MONTHS, WEEKS, GATES, RULES } from './data.mjs';
import { STEPS, COUNTS, EXP_WEEKS, TRACKC_WEEKS } from '../src/data/route.mjs';
import { THREAD } from '../src/data/thread.mjs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { TOKENS, MODULE, ICON, THEME_HEAD } from '../src/shell.mjs';
import { loadBook } from '../book/build.mjs';

/* The research and real-world cases behind each week (src/data/reading.js),
   gathered from the week's playbook chapters and the book chapters it reads. */
const HERE = p.dirname(fileURLToPath(import.meta.url));
const READING = (() => {
  const ctx = { window: {} }; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(p.join(HERE, '../src/data/reading.js'), 'utf8'), ctx);
  return ctx.window.READING || {};
})();
/* The course's figures (src/data/figs-*.js): each week shows the diagram of
   the idea it teaches, drawn by /figs.js when the reader opens it. */
const FIG = (() => {
  const ctx = { window: {} }; vm.createContext(ctx);
  for (const f of ['figs-a.js', 'figs-core.js', 'figs-b.js']) vm.runInContext(fs.readFileSync(p.join(HERE, '../src/data/' + f), 'utf8'), ctx);
  return { data: ctx.window.FIGDATA || {}, place: ctx.window.FIGPLACE || {} };
})();
const BOOK_COURSE = (() => {
  const b = loadBook(p.join(HERE, '../book')), m = {};
  for (const c of [b.preface, ...b.chapters, b.afterword].filter(Boolean)) m[c.file] = c.course || [];
  return m;
})();
export function weekReading(w, n = 2) {
  const ids = [];
  for (const s of w.steps) {
    if (s.kind === 'chapter') ids.push(s.ch);
    else if (s.kind === 'read') ids.push(...(BOOK_COURSE[s.book] || []));
  }
  if (!ids.length) ids.push('b7'); /* a week of tries only (the interview week) shows the career chapter's reading, as it does its picture */
  const seen = new Set(), rows = [];
  for (const id of ids) for (const r of READING[id] || []) if (!seen.has(r[3])) { seen.add(r[3]); rows.push(r); }
  return [...rows.filter(r => r[0] === 'case').slice(0, n), ...rows.filter(r => r[0] === 'paper').slice(0, n)];
}
/* the free lessons that build the week's ideas step by step (reading kind 'learn') */
export function weekLearn(w, n = 3) {
  const ids = w.steps.filter(s => s.kind === 'chapter').map(s => s.ch);
  const seen = new Set(), rows = [];
  for (const id of ids) for (const r of READING[id] || []) if (r[0] === 'learn' && !seen.has(r[3])) { seen.add(r[3]); rows.push(r); }
  return rows.slice(0, n);
}

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slug = s => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'section';

/* ---------- inline ---------- */
function inline(s) {
  const codes = [];
  s = s.replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return '\u0000' + (codes.length - 1) + '\u0000'; });
  s = esc(s);
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => {
    const ext = /^https?:/.test(u);
    return `<a href="${u}"${ext ? ' target="_blank" rel="noopener noreferrer"' : ''}>${t}</a>`;
  });
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\w)/g, '$1<em>$2</em>');
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => '<code>' + esc(codes[+i]) + '</code>');
}

/* ---------- blocks ---------- */
const isTableRow = l => /^\s*\|.*\|\s*$/.test(l);
const listMatch = l => l.match(/^(\s*)([-*]|\d+\.)\s+(.*)$/);

function renderList(lines, i) {
  const base = listMatch(lines[i])[1].length;
  const ordered = /\d/.test(listMatch(lines[i])[2]);
  const first = parseInt(listMatch(lines[i])[2], 10);
  let html = ordered ? (first > 1 ? `<ol start="${first}">` : '<ol>') : '<ul>';
  while (i < lines.length) {
    const m = listMatch(lines[i]);
    if (!m || m[1].length < base) break;
    if (m[1].length > base) {
      const [inner, next] = renderList(lines, i);
      html = html.replace(/<\/li>$/, inner + '</li>');
      i = next;
      continue;
    }
    html += '<li>' + inline(m[3]) + '</li>';
    i++;
    /* continuation lines of the same item */
    while (i < lines.length && lines[i].trim() && !listMatch(lines[i]) && /^\s{2,}/.test(lines[i])) {
      html = html.replace(/<\/li>$/, ' ' + inline(lines[i].trim()) + '</li>');
      i++;
    }
  }
  return [html + (ordered ? '</ol>' : '</ul>'), i];
}

export function md(src, expand = () => '') {
  const lines = src.replace(/\r/g, '').split('\n');
  const out = [];
  const heads = [];
  let i = 0;
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    let m;
    if ((m = l.match(/^```(\w*)\s*$/))) {
      const code = [];
      i++;
      while (i < lines.length && !/^```\s*$/.test(lines[i])) { code.push(lines[i]); i++; }
      i++;
      out.push(`<div class="code"><pre tabindex="0"><code${m[1] ? ` data-lang="${esc(m[1])}"` : ''}>${esc(code.join('\n'))}</code></pre></div>`);
      continue;
    }
    if ((m = l.match(/^<!--\s*(\S+)\s*(.*?)\s*-->\s*$/))) {
      const r = expand(m[1], m[2]);
      out.push(r.html);
      for (const h of r.heads || []) heads.push(h);
      i++; continue;
    }
    if ((m = l.match(/^(#{1,4})\s+(.*)$/))) {
      const n = m[1].length;
      let text = m[2].trim();
      let id = '';
      const idm = text.match(/^(.*?)\s*\{#([\w-]+)\}$/);
      if (idm) { text = idm[1]; id = idm[2]; }
      id = id || slug(text);
      if (n === 2 || n === 3) heads.push({ n, id, text: text.replace(/[*`]/g, '') });
      out.push(`<h${n} id="${id}">${inline(text)}</h${n}>`);
      i++; continue;
    }
    if (/^---+\s*$/.test(l)) { out.push('<hr>'); i++; continue; }
    if (isTableRow(l) && i + 1 < lines.length && /^\s*\|[\s:|-]+\|\s*$/.test(lines[i + 1])) {
      const cells = r => r.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
      const head = cells(l);
      i += 2;
      const rows = [];
      while (i < lines.length && isTableRow(lines[i])) { rows.push(cells(lines[i])); i++; }
      out.push('<div class="tw" tabindex="0"><table><thead><tr>' + head.map(c => `<th>${inline(c)}</th>`).join('') +
        '</tr></thead><tbody>' + rows.map(r => '<tr>' + r.map((c, k) => `<td${k === 0 ? ' class="k"' : ''}>${inline(c)}</td>`).join('') + '</tr>').join('') +
        '</tbody></table></div>');
      continue;
    }
    if (/^>\s?/.test(l)) {
      const q = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) { q.push(lines[i].replace(/^>\s?/, '')); i++; }
      out.push('<blockquote>' + inline(q.join(' ')) + '</blockquote>');
      continue;
    }
    if (listMatch(l)) {
      const [html, next] = renderList(lines, i);
      out.push(html); i = next; continue;
    }
    const para = [];
    while (i < lines.length && lines[i].trim() && !/^(#{1,4}\s|>|```|<!--|\s*\|.*\|\s*$|---+\s*$)/.test(lines[i]) && !listMatch(lines[i])) { para.push(lines[i].trim()); i++; }
    out.push('<p>' + inline(para.join(' ')) + '</p>');
  }
  return { html: out.join('\n'), heads };
}

export const CSS = TOKENS + `
:root{--paper:var(--rj-bg);--raised:var(--rj-surface);--sunk:var(--rj-surface-2);--ink:var(--rj-text);--ink-2:var(--rj-muted);--muted:var(--rj-muted);--rule:var(--rj-line);--rule-soft:var(--rj-line);--accent:var(--rj-accent);--accent-wash:var(--rj-accent-soft);--hot:var(--rj-accent);--hot-wash:var(--rj-accent-soft);--good:var(--rj-ok);--good-bg:var(--rj-ok-soft);--warn:var(--rj-warn);--warn-bg:var(--rj-warn-soft);--crit:var(--rj-bad);--crit-bg:var(--rj-bad-soft);
--serif:var(--rj-font);--sans:var(--rj-font);--mono:'Geist Mono',ui-monospace,Menlo,monospace}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
[id]{scroll-margin-top:5.5rem}
body{margin:0;background:var(--paper);color:var(--ink);font:var(--rj-t-m)/1.65 var(--serif);-webkit-text-size-adjust:100%}
a{color:var(--accent);text-underline-offset:2px}
header.bar{position:sticky;top:0;z-index:5;background:var(--raised);border-bottom:1px solid var(--rj-line);display:flex;flex-wrap:wrap;align-items:center;gap:var(--rj-s1) var(--rj-s4);padding:.6rem max(16px,env(safe-area-inset-right)) .6rem max(16px,env(safe-area-inset-left));font:500 var(--rj-t-s)/1.2 var(--sans)}
header.bar .brand{font-weight:600;color:var(--ink);text-decoration:none;margin-right:auto}
header.bar a.nav{color:var(--ink-2);text-decoration:none;padding:var(--rj-s1) .1rem;border-bottom:2px solid transparent}
header.bar a.nav[aria-current="page"]{color:var(--ink);border-bottom-color:var(--accent)}
header.bar a.nav:hover{color:var(--ink)}
header.bar button{font:inherit;background:var(--rj-surface-2);border:0;color:var(--ink-2);border-radius:var(--rj-r-s);padding:var(--rj-s1) var(--rj-s2);cursor:pointer}
main{max-width:1000px;margin:0 auto;padding:var(--rj-s8) var(--rj-s4) var(--rj-s20)}
h1{font:600 var(--rj-t-2xl)/1.15 var(--serif);letter-spacing:-.01em;margin:var(--rj-s1) 0 var(--rj-s4);text-wrap:balance}
h2{font:600 var(--rj-t-xl)/1.25 var(--serif);margin:var(--rj-s8) 0 var(--rj-s2);text-wrap:balance}
h3{font:600 var(--rj-t-m)/1.3 var(--sans);margin:var(--rj-s8) 0 var(--rj-s2)}
h4{font:600 var(--rj-t-s)/1.3 var(--sans);margin:var(--rj-s6) 0 var(--rj-s2);color:var(--ink-2)}
p,li{hyphens:manual}
ul,ol{padding-left:var(--rj-s5)}
li{margin:var(--rj-s1) 0}
li>ul,li>ol{margin:var(--rj-s1) 0}
strong{font-weight:600}
code{font:max(var(--rj-t-s),.9em) var(--mono);background:var(--sunk);padding:.08em .3em;border-radius:var(--rj-r-s)}
blockquote{margin:var(--rj-s5) 0;padding:var(--rj-s1) 0 var(--rj-s1) var(--rj-s4);border-left:0;color:var(--ink-2);font-style:italic}
hr{border:0;border-top:1px solid var(--rj-line);margin:var(--rj-s8) 0}
.tw{overflow-x:auto;margin:var(--rj-s4) 0;border:0;border-radius:var(--rj-r-s);background:var(--raised)}
table{border-collapse:collapse;width:100%;min-width:640px;font:var(--rj-t-s)/1.45 var(--sans);font-variant-numeric:tabular-nums}
th{text-align:left;font:600 var(--rj-t-s)/1.2 var(--sans);text-transform:none;letter-spacing:0;color:var(--muted);background:var(--sunk);padding:var(--rj-s2) var(--rj-s3);white-space:nowrap}
td{padding:var(--rj-s2) var(--rj-s3);border-top:1px solid var(--rj-line);vertical-align:top}
td.k{font-weight:600;white-space:nowrap}
.toc{background:var(--raised);border:0;border-radius:var(--rj-r-s);padding:var(--rj-s3) var(--rj-s4);margin:var(--rj-s5) 0 0;font:var(--rj-t-s)/1.5 var(--sans)}
.toc summary{cursor:pointer;font-weight:600}
.toc ol{columns:2 280px;margin:var(--rj-s2) 0 0;padding-left:var(--rj-s4)}
.toc a{text-decoration:none}
.note{font:var(--rj-t-s)/1.5 var(--sans);color:var(--muted);margin-top:var(--rj-s12);border-top:1px solid var(--rj-line);padding-top:var(--rj-s4)}
details.idea{margin:var(--rj-s2) 0 var(--rj-s1);border:0;border-radius:var(--rj-r-s);background:var(--paper)}
details.idea>summary{cursor:pointer;padding:var(--rj-s2) var(--rj-s3);font:600 var(--rj-t-s)/1.4 var(--sans);color:var(--accent)}
details.idea .ideafig.fx{margin:0;border:0;border-top:1px solid var(--rj-line);border-radius:0 0 var(--rj-r-s) var(--rj-r-s)}
@media (max-width:560px){body{font-size:var(--rj-t-m)}}

.code{position:relative;margin:var(--rj-s4) 0;max-width:none}
pre{margin:0;overflow-x:auto;background:var(--sunk);border:0;border-radius:var(--rj-r-s);padding:var(--rj-s3) var(--rj-s4);font:var(--rj-t-s)/1.55 var(--mono);tab-size:2}
pre code{background:none;padding:0;font:inherit;white-space:pre}
.code button{position:absolute;top:.4rem;right:.4rem;font:500 var(--rj-t-s)/1 var(--sans);background:var(--rj-surface-2);color:var(--ink-2);border:0;border-radius:var(--rj-r-s);padding:var(--rj-s1) var(--rj-s2);cursor:pointer}

html.js [data-tab]{display:none}
html.js [data-tab].on{display:block}
[data-tab]>*{max-width:68ch}
[data-tab]>.tw,[data-tab]>.toc,[data-tab]>.panel,[data-tab]>details.month,[data-tab]>#gates-box{max-width:none}
.flash{animation:flash 1.6s ease-out}
@keyframes flash{0%{background:var(--accent-wash);box-shadow:0 0 0 .4rem var(--accent-wash)}100%{background:transparent;box-shadow:none}}
.panel{background:var(--raised);border:0;border-radius:var(--rj-r-s);padding:var(--rj-s4);margin:var(--rj-s4) 0;display:flex;flex-direction:column;gap:var(--rj-s3);font:var(--rj-t-s)/1.5 var(--sans)}
.row{display:flex;flex-wrap:wrap;gap:var(--rj-s2) var(--rj-s6);align-items:baseline}
.stat{display:flex;flex-direction:column;min-width:0}
.stat .v{font:600 var(--rj-t-xl)/1.2 var(--serif);font-variant-numeric:tabular-nums}
.stat .v small{font-size:var(--rj-t-s);color:var(--muted);font-weight:400}
.stat .k,.stat .jump{font:500 var(--rj-t-s)/1.3 var(--sans);letter-spacing:0;text-transform:none;color:var(--muted)}
.stat .jump{color:var(--accent)}
.pill{font:600 var(--rj-t-s)/1 var(--sans);padding:var(--rj-s1) var(--rj-s3);border-radius:var(--rj-r-pill);border:0;background:var(--sunk)}
.lvl-0{background:var(--good-bg);color:var(--good);border-color:transparent}
.lvl-1{background:var(--warn-bg);color:var(--warn);border-color:transparent}
.lvl-2,.lvl-3{background:var(--crit-bg);color:var(--crit);border-color:transparent}
.msg{padding:var(--rj-s2) var(--rj-s3);border-radius:var(--rj-r-s);margin:0}
.strip{display:grid;grid-template-columns:repeat(auto-fill,minmax(34px,1fr));gap:var(--rj-s1)}
.cell{height:34px;border-radius:var(--rj-r-s);border:0;background:var(--sunk);color:var(--muted);font:500 var(--rj-t-s)/1 var(--mono);display:flex;align-items:center;justify-content:center;text-decoration:none;font-variant-numeric:tabular-nums}
.cell.shipped{background:var(--good);color:var(--paper);border-color:transparent}
.cell.partial{background:var(--warn-bg);color:var(--warn);border-color:transparent}
.cell.missed{background:var(--crit-bg);color:var(--crit);border-color:transparent}
.cell.current{outline:2px solid var(--accent);outline-offset:1px;color:var(--ink)}
.legend{display:flex;flex-wrap:wrap;gap:var(--rj-s1) var(--rj-s4);font-size:var(--rj-t-s);color:var(--muted)}
.legend i{display:inline-block;width:10px;height:10px;border-radius:var(--rj-r-s);margin-right:var(--rj-s1);vertical-align:-1px;border:0;background:var(--rj-surface)}
.legend .sh{background:var(--good);border-color:transparent}.legend .pa{background:var(--warn-bg)}.legend .mi{background:var(--crit-bg)}.legend .cu{outline:2px solid var(--accent)}
details.month,details.box{background:var(--raised);border:0;border-radius:var(--rj-r-s);margin:var(--rj-s3) 0}
details>summary{cursor:pointer;padding:var(--rj-s3) var(--rj-s4);display:flex;flex-wrap:wrap;gap:var(--rj-s1) var(--rj-s4);align-items:baseline;list-style:none;font:600 var(--rj-t-s)/1.3 var(--sans)}
details>summary::-webkit-details-marker{display:none}
details>summary::before{content:"+";font-family:var(--sans);color:var(--muted);width:.8rem}
details[open]>summary::before{content:"\\2212"}
details>summary .count{font-weight:400;color:var(--muted);font-size:var(--rj-t-s)}
details.month>.inner,details.box>.inner{padding:0 var(--rj-s4) var(--rj-s4);display:flex;flex-direction:column;gap:var(--rj-s3)}
.month-intro{margin:var(--rj-s8) 0 var(--rj-s1);font:var(--rj-t-s)/1.5 var(--serif);color:var(--ink-2)}
article.wk{border:0;border-radius:var(--rj-r-s);background:var(--paper);min-width:0;font:var(--rj-t-s)/1.5 var(--sans)}
article.wk details.wkf>summary{display:block;position:relative;padding:var(--rj-s3) var(--rj-s12) var(--rj-s3) var(--rj-s4);list-style:none}
article.wk details.wkf>summary::before{content:"";position:absolute;right:20px;top:50%;width:10px;height:10px;border:solid var(--rj-muted);border-width:0 2px 2px 0;transform:translateY(-8px) rotate(45deg)}
article.wk details.wkf[open]>summary::before{content:"";transform:translateY(-2px) rotate(225deg)}
article.wk details.wkf>:not(summary){margin:var(--rj-s2) var(--rj-s4)}
article.wk details.wkf>.ctl{padding-bottom:var(--rj-s3)}
article.wk.current>details>summary .wn{color:var(--rj-accent)}
.pathnote{margin:var(--rj-s2) 0 var(--rj-s4);color:var(--ink-2);font-size:var(--rj-t-s)}
article.wk.shipped{border-left:0}
article.wk.missed{border-left:0}
article.wk header{display:flex;flex-wrap:wrap;gap:var(--rj-s1) var(--rj-s3);align-items:center}
article.wk h3{font:600 var(--rj-t-m)/1.35 var(--serif);margin:.1rem 0;color:var(--ink)}
.restart>summary{cursor:pointer;font:500 var(--rj-t-s) var(--sans)}.restart .row{display:flex;flex-wrap:wrap;gap:var(--rj-s2);align-items:center;margin:var(--rj-s2) 0}.restart input[type=date]{font:inherit;padding:var(--rj-s1) var(--rj-s2)}
article.wk p.why{margin:.15rem 0 var(--rj-s2);font-size:var(--rj-t-s);line-height:1.5;color:var(--ink)}
article.wk p{margin:0}
article.wk p b{font:500 var(--rj-t-s)/1.3 var(--sans);letter-spacing:0;text-transform:none;color:var(--muted);margin-right:var(--rj-s2)}
.wn{font:500 var(--rj-t-s) var(--sans)}.dates{font:var(--rj-t-s) var(--sans);color:var(--muted)}
.cx{font:500 var(--rj-t-s)/1 var(--sans);padding:var(--rj-s1) var(--rj-s2);border-radius:var(--rj-r-pill);background:var(--sunk)}
.cx-high{background:var(--crit-bg);color:var(--crit)}.cx-medium{background:var(--warn-bg);color:var(--warn)}.cx-low{background:var(--good-bg);color:var(--good)}
.tag{display:inline-block;font:600 var(--rj-t-s)/1 var(--sans);letter-spacing:0;text-transform:none;border:0;border-radius:var(--rj-r-s);padding:.15rem var(--rj-s1);color:var(--muted);background:var(--rj-surface)}
.lk a{display:inline-block;margin-right:var(--rj-s4)}
.ctl{display:flex;flex-direction:column;gap:var(--rj-s2);border-top:1px dashed var(--rj-line);padding-top:var(--rj-s3);margin-top:var(--rj-s1)}
.checks{display:flex;flex-wrap:wrap;gap:var(--rj-s2) var(--rj-s5)}
.chk{display:inline-flex;gap:var(--rj-s2);align-items:center;cursor:pointer}
.chk input{width:1.15rem;height:1.15rem;accent-color:var(--accent);margin:0}
@media (pointer:coarse){header.bar a.nav,header.bar button,header.bar .brand{min-height:40px;display:inline-flex;align-items:center}.chk input{width:1.4rem;height:1.4rem}.chk{min-height:40px}nav a,.toc a,a.jump{display:inline-block;padding:var(--rj-s2) 0}.sb a{display:inline-block;padding:var(--rj-s2) 0}}
.fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:var(--rj-s2)}
.fields label{display:flex;flex-direction:column;gap:var(--rj-s1);font:500 var(--rj-t-s)/1.3 var(--sans);letter-spacing:0;text-transform:none;color:var(--muted);min-width:0}
input[type=text],input[type=url]{font:var(--rj-t-s) var(--sans);letter-spacing:0;text-transform:none;color:var(--ink);background:var(--raised);border:1px solid var(--rj-field);border-radius:var(--rj-r-s);padding:var(--rj-s2) var(--rj-s2);width:100%;min-width:0}
button,.filebtn{font:inherit;font-size:var(--rj-t-s);background:var(--accent);color:var(--paper);border:0;border-radius:var(--rj-r-s);padding:var(--rj-s2) var(--rj-s4);cursor:pointer}
button.quiet,.filebtn{background:var(--rj-surface-2);color:var(--ink-2);border:0;padding:var(--rj-s1) var(--rj-s2);font-size:var(--rj-t-s)}
.shiplink{word-break:break-all;font-size:var(--rj-t-s)}
.gate{display:flex;flex-direction:column;gap:var(--rj-s2);padding:var(--rj-s3);border:0;border-radius:var(--rj-r-s);background:var(--paper);font:var(--rj-t-s)/1.5 var(--sans)}
.gate p{margin:0}
.plist{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:var(--rj-s2)}
.plist li{display:flex;flex-wrap:wrap;gap:var(--rj-s1) var(--rj-s3);justify-content:space-between;align-items:baseline;padding:var(--rj-s2) var(--rj-s2);border:0;border-radius:var(--rj-r-s);background:var(--paper)}
.addrow{display:flex;gap:var(--rj-s2)}
.empty,.small{color:var(--muted);font-size:var(--rj-t-s);margin:0}
.warn{color:var(--crit)}
#sync{display:flex;flex-direction:column;gap:var(--rj-s2)}
.rules-list{max-width:68ch}
.tw table{min-width:640px}
.code{max-width:none}
@media (max-width:560px){.addrow{flex-direction:column}}
button.nav.inst{font:inherit;background:var(--rj-surface-2);border:0;border-radius:var(--rj-r-pill);padding:.15rem var(--rj-s3);cursor:pointer;color:var(--ink)}
button.nav.inst.ready{background:var(--accent);border-color:var(--accent);color:var(--paper)}
.steps{list-style:none;margin:var(--rj-s2) 0 var(--rj-s4);padding:0;display:grid;gap:var(--rj-s2)}
.st{display:flex;gap:var(--rj-s2);align-items:flex-start;padding:var(--rj-s1) var(--rj-s1);margin:0 calc(-1*var(--rj-s1));border-radius:var(--rj-r-s)}
.st .chk{flex:none;width:6.4rem;align-items:flex-start;padding-top:.15rem}
.st .chk input[disabled]{cursor:default;opacity:1}
.st .sk{font:500 var(--rj-t-s)/1.5 var(--sans);text-transform:none;letter-spacing:0;color:var(--muted)}
.st .sb{flex:1;min-width:0;font-size:var(--rj-t-s);line-height:1.45}
.st .sm{font:400 var(--rj-t-s) var(--sans);color:var(--muted);white-space:nowrap}
.st .sw{display:block;font-size:var(--rj-t-s);color:var(--ink-2);line-height:1.5;margin-top:.1rem}
.st.done .sb{opacity:.6}
.st.next{background:var(--accent-wash)}
.wstate{margin-left:auto;font:400 var(--rj-t-s) var(--sans);color:var(--muted)}
@media (max-width:560px){.st{flex-direction:column;gap:.15rem}.st .chk{width:auto}}

/* Design system (see DESIGN.md) */
h1,h2,h3{letter-spacing:-.022em;text-wrap:balance}
body{font-size:var(--rj-t-m)}
blockquote{font-style:normal}
details.idea,.panel,article.wk,.toc{border-radius:var(--rj-r-l)}
.code button,input[type=text],input[type=url]{border-radius:var(--rj-r-m)}
`;

/* ---------- two languages ----------
   The page is built twice from the same route and data: /plan/ and /plan/hi/.
   The prose is plan/*.md and plan/hi/*.md; steps, reviews and rules are looked up
   in the course's own Hinglish (T); the page furniture is here. */
let HI = false, HING = {};
const T = x => HI ? (HING[String(x).trim()] || x) : x;
const U = (en, hi) => HI ? hi : en;

const TRACKER_JS = fs.readFileSync(new URL('./tracker.js', import.meta.url), 'utf8');

const TABS = [
  { id: 'plan', label: 'Plan & tracker', labelHi: 'Plan aur tracker', md: 'weekly.md' },
  { id: 'build', label: 'How to build', labelHi: 'Kaise banayein', md: 'ship.md' },
  { id: 'curriculum', label: 'Curriculum', labelHi: 'Curriculum', md: 'curriculum.md' }
];

function page({ title, desc, panels }) {
  const nav = TABS.map(t => `<a class="nav" data-go="${t.id}" href="#${t.id}">${U(t.label, t.labelHi)}</a>`).join('\n  ');
  return `<!doctype html>
<html lang="${U('en', 'hi-Latn')}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<script src="/apishim.js"></script>
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="noindex">
<link rel="icon" href="../icon.svg" type="image/svg+xml">
<link rel="manifest" href="/plan/manifest.webmanifest">
<link rel="apple-touch-icon" sizes="180x180" href="/plan/icon-180.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="AI PM Plan">
${THEME_HEAD}
<link rel="stylesheet" href="/fonts/fonts.css">
<style>${CSS}${MODULE}</style>
<script>document.documentElement.classList.add('js');</script>
</head>
<body>
<header class="bar">
  <a class="brand" href="#plan">Applied AI PM plan</a>
  <nav class="navs" aria-label="Applied AI PM plan">
  ${nav}
  <a class="nav" href="../app/#/start">Course app &rarr;</a>
  <a class="nav" href="../book/">Book &rarr;</a>
  <a class="nav" href="../worksheet/">Worksheet &rarr;</a>
  <a class="nav" id="lang" href="${U('hi/', '../')}" hreflang="${U('hi-Latn', 'en')}" data-otherlang>${U('Hinglish', 'English')}</a>
  <a class="nav" href="../app/#/look">Look</a>
  <button type="button" class="nav inst" data-install hidden></button>
  </nav>
  <button id="theme" type="button" aria-label="Switch colour theme">${ICON.theme}</button>
</header>
<main>
<p class="signpost" data-signpost data-lang="${U('en', 'hi')}" data-home="../app/#/"><span class="sp-what">${U('The plan is the same route as a week-by-week schedule, with reviews and a parking lot. What you tick here counts on your home.', 'Plan wahi route hai, hafte ke hisaab se, reviews aur parking lot ke saath. Yahan jo tick karte hain woh aapke home par ginta hai.')}</span></p>
<p class="pathnote">${U(`Short on time, or already a PM? <a href="../app/#/placement">Take the 10-question placement quiz</a> or <a href="../app/#/paths">pick a path by goal</a>: a shorter way through the same chapters, for agents and MCP, evaluation, cost, government delivery or the job hunt. Studying on a plane or away from distractions? <a href="../app/#/offline">Download the whole course for offline use</a>.`, 'Samay kam hai, ya pehle se PM hain? <a href="../app/#/placement">10 sawaalon ka placement quiz</a> dijiye ya <a href="../app/#/paths">lakshya ke hisaab se path chuniye</a>: unhi chapters ka chhota raasta.')}</p>
${panels}
<p class="note">${U('Planning document, not advice. The route was updated on 22 December 2026; job-market, price and regulatory details were checked on 7 October 2026 and will change. Confirm anything that matters at the source.', 'Yeh planning document hai, salaah nahi. Route 22 December 2026 ko update hua; job market, keemat aur niyamon ki jaankari 7 October 2026 ko jaanchi gayi thi aur badlegi. Jo maayne rakhta hai use source par pakka kijiye.')}</p>
</main>
<script>
document.getElementById('theme').addEventListener('click',function(){
  window.rjTheme(document.documentElement.getAttribute('data-theme')==='dark'?'light':'dark');
});
document.querySelectorAll('.code').forEach(function(b){
  var btn=document.createElement('button');btn.type='button';btn.className='copy';btn.textContent='Copy';
  btn.addEventListener('click',function(){
    var t=b.querySelector('code').textContent;
    (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){btn.textContent='Copied'},function(){
      var r=document.createRange();r.selectNodeContents(b.querySelector('code'));var s=getSelection();s.removeAllRanges();s.addRange(r);btn.textContent='Selected'});
    setTimeout(function(){btn.textContent='Copy'},1500);
  });
  b.appendChild(btn);
});
</script>
<script src="/figs.js"></script>
<script src="/progress.js"></script>
<script>
${TRACKER_JS}
</script>
<script src="/install.js" defer></script>
<script src="/dock.js" defer></script>
</body>
</html>
`;
}

const stub = target => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex">
<meta http-equiv="refresh" content="0;url=./#${target}">
<title>Moved</title></head><body>
<p>This page moved. <a href="./#${target}">Open the plan</a>.</p>
<script>location.replace('./'+(location.hash||'#${target}'))</script>
</body></html>
`;

/* ---------- generated blocks ---------- */
const fmtMins = m => m >= 90 ? (Math.round(m / 30) / 2) + ' h' : m + ' min';
const KIND = { chapter: 'Chapter', read: 'Book', try: 'Try', look: 'Look back' };
function stepHref(s) {
  if (s.kind === 'chapter') return '../app/#/ch/' + s.ch;
  if (s.kind === 'read') return '../book/' + s.book + (s.at ? '#' + s.at : '');
  return s.app ? '../app/' + s.app : '';
}
function stepRow(s) {
  const href = stepHref(s), title = s.kind === 'chapter' ? s.num + '. ' + T(s.title) : s.kind === 'read' && HI ? (s.titleHi || s.title) : T(s.title);
  return `<li class="st" data-step="${esc(s.id)}" data-kind="${s.kind}"${s.ch ? ` data-ch="${s.ch}"` : ''}${s.book ? ` data-book="${esc(s.book)}"` : ''}${s.part ? ` data-part="${s.part}"` : ''}>` +
    `<label class="chk"><input type="checkbox" data-step-box${s.kind === 'chapter' ? ' disabled title="' + U('Ticks itself when you mark the chapter complete in the playbook', 'Playbook mein chapter complete mark karne par khud tick hota hai') + '"' : ''}><span class="sk">${KIND[s.kind]}</span></label>` +
    `<span class="sb">${href ? `<a href="${href}">${esc(title)}</a>` : `<b>${esc(title)}</b>`} <span class="sm">~${fmtMins(s.mins)}</span>${s.ch && THREAD[s.ch] ? `<span class="sw">${esc(T(THREAD[s.ch].here))}</span>` : ''}<span class="sw">${esc(T(s.what))}</span></span></li>`;
}
let lastFig = null;
export function weekFig(w) {
  const ids = [];
  const add = ch => (FIG.place[ch] || []).forEach(([id]) => { if (!ids.includes(id)) ids.push(id); });
  for (const s of w.steps) if (s.kind === 'chapter') add(s.ch);
  for (const s of w.steps) if (s.kind === 'read') (BOOK_COURSE[s.book] || []).forEach(add);
  if (!ids.length) add('b7'); /* a week of tries only (the interview week) shows the career chapter's picture */
  const id = ids.find(x => x !== lastFig) || ids[0] || null;
  lastFig = id;
  return id;
}
function weekCard(w, recipes) {
  const how = w.how.map(id => `<a href="#${id}">${esc(recipes.get(id) || id)}</a>`).join('<br>');
  const own = new Set(w.further.map(k => RESOURCES[k][1]));
  const learn = weekLearn(w).filter(r => !own.has(r[3]));
  const further = w.further.length || learn.length
    ? `<p><b>${U('Going further','Aur aage')}</b><span class="lk">${w.further.map(k => `<a href="${RESOURCES[k][1]}" target="_blank" rel="noopener noreferrer">${esc(RESOURCES[k][0])}</a>`).join('')}` +
      `${learn.map(r => `<a href="${esc(r[3])}" target="_blank" rel="noopener noreferrer" title="${esc(r[4])}">Hands-on: ${esc(r[1])}</a>`).join('')}</span></p>` : '';
  const rd = weekReading(w);
  const deeper = rd.length
    ? `<p><b>${U('Research and the real world','Research aur asli duniya')}</b><span class="lk">${rd.map(r => `<a href="${esc(r[3])}" target="_blank" rel="noopener noreferrer" title="${esc(r[4])}">${r[0] === 'paper' ? 'Paper: ' : 'Case: '}${esc(r[1])}</a>`).join('')}</span></p>` : '';
  return `<article class="wk" id="w${w.n}" data-week="${w.n}" data-start="${w.start}">` +
    `<details class="wkf"><summary><header><span class="wn">W${w.n}</span><span class="dates" data-w="${w.n}">${esc(w.dates)}</span><span class="cx">~${fmtMins(w.mins)}</span>${w.light ? '<span class="tag">' + U('light week','halka hafta') + '</span>' : ''}<span class="wstate"></span></header>` +
    `<h3>${inline(T(w.title))}</h3></summary>` +
    (w.why ? `<p class="why"><b>${U('Why now','Abhi kyon')}</b>${inline(T(w.why))}</p>` : '') +
    (w.job ? `<p class="why"><b>${U('For the job','Naukri ke liye')}</b>${inline(T(w.job))}</p>` : '') +
    `<ol class="steps">${w.steps.map(stepRow).join('')}</ol>` +
    `<p><b>${U('By Sunday','Itwaar tak')}</b>${inline(T(w.ship))}</p><p><b>${U('How to','Kaise karein')}</b>${how}</p>${further}${deeper}` +
    ((fid => fid ? `<details class="idea"><summary>${U('See the idea','Idea dekhiye')}: ${esc(FIG.data[fid].title[HI ? 1 : 0] || FIG.data[fid].title[0])}</summary><div class="ideafig" data-fig="${fid}" data-bare></div></details>` : '')(weekFig(w))) +
    `<p class="small"><a href="../app/#/start#week-${w.n}">${U('This week in one view, in the playbook','Yeh hafta ek nazar mein, playbook mein')} →</a></p>` +
    `<div class="ctl"><div class="fields"><label>${U('Link to what you made (optional)','Aapne jo banaya uska link (vaikalpik)')}<input type="url" data-f="link" placeholder="https://..." autocomplete="off"></label>` +
    `<label>Note<input type="text" data-f="note" placeholder="${U('What blocked you, what you learned','Kahan atke, kya seekha')}" autocomplete="off"></label></div><div class="shiplink"></div></div></details></article>`;
}

function makeExpand(recipes, seen) {
  return (name, arg) => {
    if (name === 'status') return { html: '<section id="status" class="panel" aria-label="' + U('Progress and drift status', 'Progress aur deri') + '"><p class="small">' + U('Loading your progress', 'Aapki progress load ho rahi hai') + '&hellip;</p></section>' +
      '<details id="restart" class="panel restart"><summary>' + U('Restart the calendar', 'Calendar dobara shuru kijiye') + '</summary><p class="small">' + U('Fallen behind the dates? Start week 1 again on any day you choose. Your ticks and notes stay as they are; only the dates move, so the week you are on becomes this week. The playbook and the book follow the same dates.', 'Tareekhon se peechhe hain? Week 1 apni chuni hui kisi bhi tareekh se dobara shuru kijiye. Aapke ticks aur notes waise hi rehte hain; sirf tareekhein khisakti hain. Playbook aur book bhi wahi tareekhein lete hain.') + '</p>' +
      '<div class="row"><input type="date" id="rs-date" aria-label="' + U('The day week 1 starts', 'Week 1 ka pehla din') + '"><button type="button" id="rs-go">' + U('Start week 1 on this day', 'Week 1 is din se shuru kijiye') + '</button><button type="button" class="quiet" id="rs-undo" hidden>' + U('Back to the original dates', 'Purani tareekhein wapas') + '</button></div><p class="small" id="rs-note"></p></details>' };
    if (name === 'sync') return { html: '<section id="sync" class="panel" aria-label="Saving"></section>' };
    if (name === 'month') {
      const m = MONTHS.find(x => x.n === +arg);
      const id = slug(m.name);
      const ws = WEEKS.filter(w => w.n >= m.from && w.n <= m.to);
      ws.forEach(w => seen.push(w.n));
      return {
        html: `<h2 id="${id}">${esc(T(m.name))}</h2><p class="month-intro"><strong data-m="${m.from}-${m.to}">${esc(m.dates)}.</strong> ${U('Goal','Lakshya')}: ${inline(T(m.goal))} <a href="#m${m.n}">${U('Why this month','Yeh mahina kyon')}</a></p>` +
          `<details class="month" data-from="${m.from}" data-to="${m.to}"><summary>${U('Weeks','Hafte')} ${m.from}–${m.to}<span class="count"></span></summary><div class="inner">` +
          ws.map(w => weekCard(w, recipes)).join('') + '</div></details>',
        heads: [{ n: 2, id, text: T(m.name) }]
      };
    }
    if (name === 'rules') return { html: '<ol class="rules-list">' + RULES.map(r => `<li>${inline(T(r))}</li>`).join('') + '</ol>' };
    if (name === 'gates') {
      return { html: `<p><strong id="gate-count"></strong></p>` + GATES.map(g =>
        `<div class="gate" data-gate="${g.id}"><div class="row"><span class="wn">${g.id}</span><span class="dates" data-g="${MONTHS[g.month - 1].from}-${MONTHS[g.month - 1].to}">${esc(g.date)}</span></div>` +
        `<p>${inline(T(g.pass))}</p><p class="small">${U('If behind','Agar peechhe hon')}: ${inline(T(g.cut))}</p>` +
        `<p class="small"><b>${U('Ask yourself','Khud se poochhiye')}</b></p><ul class="small">${g.ask.map(q => `<li>${inline(T(q))}</li>`).join('')}</ul>` +
        `<label class="chk"><input type="checkbox" data-f="passed"><span>${U('Reviewed','Review ho gaya')}</span></label>` +
        `<div class="fields"><label>${U('What you cut or decided','Aapne kya kaata ya tay kiya')}<input type="text" data-f="note" autocomplete="off"></label></div></div>`).join('') };
    }
    if (name === 'parking') {
      return { html: '<section class="panel"><div class="addrow"><input type="text" id="park-input" placeholder="' + U('New idea, course or side project', 'Naya idea, course ya side project') + '" aria-label="' + U('New parking lot item', 'Parking lot mein nayi cheez') + '" autocomplete="off"><button type="button" id="park-add">' + U('Park it', 'Yahan rakhiye') + '</button></div>' +
        '<p class="small" id="parking-count"></p><div id="parking-list"></div></section>' };
    }
    if (name === 'weeklinks') {
      const [a, b] = arg.split('-').map(Number);
      const ws = WEEKS.filter(w => w.n >= a && w.n <= b);
      return { html: '<div class="tw" tabindex="0"><table><thead><tr>' + U('<th>Week</th><th>Dates</th><th>Focus (opens the week on the Plan tab)</th><th>Chapters</th><th>Time</th>', '<th>Hafta</th><th>Tareekh</th><th>Vishay (Plan tab par hafta kholta hai)</th><th>Chapters</th><th>Samay</th>') + '</tr></thead><tbody>' +
        ws.map(w => `<tr><td class="k"><a href="#w${w.n}">W${w.n}</a></td><td><span data-w="${w.n}">${esc(w.dates)}</span>${w.light ? ' <span class="tag">' + U('light', 'halka') + '</span>' : ''}</td><td>${inline(T(w.title))}</td>` +
          `<td>${esc(w.steps.filter(x => x.kind === 'chapter').map(x => x.num).join(', ') || 'book ' + w.steps.filter(x => x.kind === 'read').map(x => x.n || 'preface').filter((v, i, a) => a.indexOf(v) === i).join(', '))}</td><td>${fmtMins(w.mins)}</td></tr>`).join('') + '</tbody></table></div>' };
    }
    throw new Error('plan: unknown marker <!-- ' + name + ' -->');
  };
}

/* ---------- consistency check ---------- */
const RECIPES_NOT_IN_A_WEEK = new Set(['ship-log']);

export function check(pages, recipeWeeks) {
  const errs = [];
  const ids = WEEKS.map(w => w.n);
  if (ids.join() !== Array.from({ length: 28 }, (_, i) => i + 1).join()) errs.push('data.mjs must define weeks 1..28 in order');
  for (const w of WEEKS) {
    for (const k of w.further) {
      if (!RESOURCES[k]) errs.push(`W${w.n}: unknown resource "${k}"`);
      else if (!/^https:\/\//.test(RESOURCES[k][1])) errs.push(`W${w.n}: resource "${k}" is not an https link`);
    }
    if (!w.steps.length) errs.push(`W${w.n}: no steps`);
    if (!w.how.length) errs.push(`W${w.n}: no how-to recipe`);
    for (const id of w.how) if (!recipeWeeks.has(id)) errs.push(`W${w.n}: recipe "${id}" is not in ship.md`);
  }
  /* every step of the route is on this page exactly once */
  for (const st of STEPS) {
    const n = (pages.html.match(new RegExp('data-step="' + st.id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '"', 'g')) || []).length;
    if (n !== 1) errs.push(`route step ${st.id} appears ${n} times on the plan`);
  }
  const used = new Map();
  for (const w of WEEKS) for (const id of w.how) used.set(id, (used.get(id) || new Set()).add(w.n));
  for (const [id, stated] of recipeWeeks) {
    if (!used.has(id)) { if (!RECIPES_NOT_IN_A_WEEK.has(id)) errs.push(`ship.md: recipe "${id}" is not used by any week`); continue; }
    const want = [...used.get(id)].sort((a, b) => a - b).join();
    const got = [...stated].sort((a, b) => a - b).join();
    if (want !== got) errs.push(`ship.md: recipe "${id}" says weeks [${got}] but data.mjs uses it in [${want}]`);
  }
  const s = [...pages.weeksSeen].sort((a, b) => a - b).join();
  if (s !== ids.join()) errs.push(`weekly.md: month blocks must cover W1-W28 exactly once (got ${s})`);
  const cw = [...pages.text['curriculum.md'].matchAll(/<!--\s*weeklinks\s+(\d+)-(\d+)\s*-->/g)].flatMap(m => Array.from({ length: m[2] - m[1] + 1 }, (_, i) => +m[1] + i));
  if (cw.sort((a, b) => a - b).join() !== ids.join()) errs.push(`curriculum.md: weeklinks blocks must cover W1-W28 exactly once (got ${cw.join()})`);
  /* Dates follow each learner's own start day, so the curriculum names each
     month by its weeks ("weeks 1–4"), which must match the route. */
  for (const m of MONTHS) if (!pages.text['curriculum.md'].includes(`weeks ${m.from}–${m.to}`)) errs.push(`curriculum.md never mentions "weeks ${m.from}–${m.to}" (${m.name})`);
  /* one page: ids unique, every link lands */
  const all = pages.html;
  const idList = [...all.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  const seenId = new Set();
  for (const i of idList) { if (seenId.has(i)) errs.push(`duplicate id "${i}" on the page`); seenId.add(i); }
  for (const m of all.matchAll(/<a [^>]*href="([^"]*)"/g)) {
    const h = m[1];
    if (/^(https?:|mailto:|\.\.\/)/.test(h)) continue;
    if (!h.startsWith('#')) { errs.push(`link "${h}" should be an in-page #anchor`); continue; }
    const frag = h.slice(1);
    if (!['plan', 'build', 'curriculum'].includes(frag) && !seenId.has(frag)) errs.push(`link "${h}" has no matching anchor`);
  }
  if (errs.length) throw new Error('plan out of sync:\n  - ' + errs.join('\n  - '));
}

export function buildPlan(root, outDir, hing) {
  const en = buildOne(root, outDir, false, {});
  /* the Hinglish plan needs the course's dictionary, so it is built when there is one */
  if (hing && Object.keys(hing).length) { buildOne(root, p.join(outDir, 'hi'), true, hing); HI = false; }
  return en;
}
function buildOne(root, outDir, hi, hing) {
  HI = hi; HING = hing; lastFig = null;
  const src = p.join(root, 'plan', hi ? 'hi' : '');
  fs.mkdirSync(outDir, { recursive: true });
  const text = {};
  /* {{weeks}} is the route length from src/data/route.mjs (COUNTS), never typed by hand. */
  /* {{hours}} and the Experienced route's numbers (audit plan, 3.4) come from the same place. */
  const R_ = COUNTS.routes;
  /* the interview questions and the source list stay in English on both pages, from one copy */
  const enCur = fs.readFileSync(p.join(root, 'plan/curriculum.md'), 'utf8');
  const enPart = (a, b) => { const i = enCur.indexOf(a), j = b ? enCur.indexOf(b, i) : enCur.length; if (i < 0 || j < 0) throw new Error('plan: no "' + a + '" in curriculum.md'); return enCur.slice(i, j).trim(); };
  for (const t of TABS) text[t.md] = fs.readFileSync(p.join(src, t.md), 'utf8').replace(/\{\{weeks\}\}/g, String(COUNTS.weeks))
    /* {{h:19-23}}: the lightest and the heaviest of those weeks, in quarter hours, from the route */
    .replace(/\{\{h:(\d+)-(\d+)\}\}/g, (m, a, b) => { const q = x => { const n = Math.round(x / 15), w = Math.floor(n / 4); return (w || !(n % 4) ? w : '') + ['', '¼', '½', '¾'][n % 4]; };
      const t = WEEKS.filter(w => w.n >= +a && w.n <= +b).map(w => w.mins), lo = q(Math.min(...t)), hi = q(Math.max(...t)); return lo === hi ? lo : lo + '–' + hi; })
    .replace(/\{\{hours\}\}/g, String(R_.full.hours.avg)).replace(/\{\{hoursMax\}\}/g, String(R_.full.hours.max))
    .replace(/\{\{xweeks\}\}/g, String(EXP_WEEKS.length)).replace(/\{\{xhours\}\}/g, String(R_.experienced.hours.avg))
    .replace(/\{\{withC\}\}/g, String(R_.full.withTrackCWeeks))
    .replace(/\{\{questions\}\}/g, () => enPart('**AI product sense**', '## Future-proofing')).replace(/\{\{sources\}\}/g, () => enPart('## Sources', null))
    .replace(/\{\{trackcList\}\}/g, TRACKC_WEEKS.map(w => `- **${T(w.title)}**, ${U('after week ' + w.after, 'hafte ' + w.after + ' ke baad')}: ${w.steps.map(x => x.kind === 'chapter' ? x.num + '. ' + T(x.title) : 'Book ' + x.n + ': ' + x.title).join('; ')}.`).join('\n'));

  /* recipes first: id -> title, and the weeks each recipe says it serves */
  const recipes = new Map(), recipeWeeks = new Map();
  {
    const lines = text['ship.md'].split('\n');
    lines.forEach((l, i) => {
      const m = l.match(/^## (.*?)\s*\{#([\w-]+)\}\s*$/);
      if (!m) return;
      recipes.set(m[2], m[1]);
      const nums = new Set();
      const b = (lines.slice(i + 1, i + 4).join('\n').match(/^\*\*(Weeks? [^*]*)\*\*/m) || [, ''])[1];
      for (const r of b.matchAll(/(\d+)(?:\s*[–-]\s*(\d+))?/g)) { const x = +r[1], y = r[2] ? +r[2] : x; for (let n = x; n <= y; n++) nums.add(n); }
      recipeWeeks.set(m[2], nums);
    });
  }

  const seen = [];
  let words = 0, panels = '';
  for (const t of TABS) {
    const { html: body, heads } = md(text[t.md], makeExpand(recipes, t.id === 'plan' ? seen : []));
    const top = heads.filter(h => h.n === 2);
    const toc = top.length > 4
      ? `<details class="toc"><summary>${U('On this tab','Is tab par')}</summary><ol>${top.map(h => `<li><a href="#${h.id}">${esc(h.text)}</a></li>`).join('')}</ol></details>` : '';
    /* one part at a time: every part but the months (which fold their own weeks) opens from its heading */
    const folded = body.split(/(?=<h2[ >])/).map(s => !s.startsWith('<h2') || s.includes('<details class="month"') ? s : s.replace(/^(<h2[^>]*>.*?<\/h2>)([\s\S]*)$/, '<details class="sfold"><summary>$1</summary><div class="sfoldbody">$2</div></details>')).join('\n');
    panels += `<section data-tab="${t.id}" id="tab-${t.id}">\n` + folded.replace(/(<h1[^>]*>.*?<\/h1>)/, '$1' + toc) + '\n</section>\n';
    words += text[t.md].split(/\s+/).length;
  }
  check({ html: panels, text, weeksSeen: new Set(seen.length === new Set(seen).size ? seen : [...seen, -1]) }, recipeWeeks);
  /* /plan/hi/ is one folder deeper, and its book and worksheet links open the Hinglish ones */
  const deeper = html => !hi ? html : html.replace(/(["'])\.\.\/(?=(app|book|worksheet|api|icon)|["'])/g, '$1../../').replace(/\.\.\/\.\.\/(book|worksheet)\//g, '../../$1/hi/').replace('id="lang" href="../../"', 'id="lang" href="../"');
  fs.writeFileSync(p.join(outDir, 'index.html'), deeper(page({
    title: 'Applied AI PM plan | AI From Zero',
    desc: 'The ' + COUNTS.weeks + '-week route to becoming an Applied AI product manager, week by week: the same steps as the playbook and the book, with shared progress.',
    panels
  })));
  if (hi) return null;
  fs.writeFileSync(p.join(outDir, 'curriculum.html'), stub('curriculum'));
  fs.writeFileSync(p.join(outDir, 'ship.html'), stub('build'));
  return { pages: 1, words, weeks: WEEKS.length, recipes: recipes.size };
}

/* run directly: node plan/build.mjs [outDir] */
if (import.meta.url === `file://${process.argv[1]}`) {
  const root = p.resolve(p.dirname(process.argv[1]), '..');
  const r = buildPlan(root, p.resolve(process.argv[2] || p.join(root, 'dist/site/plan')));
  console.log('plan: one page, ' + r.words + ' words, ' + r.weeks + ' weeks, ' + r.recipes + ' recipes');
}
