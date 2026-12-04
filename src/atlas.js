/* The course atlas on screen (data in src/data/atlas.js).

   hub(opts)  the two-tab picture: four eras on a timeline, each built because
              the last one broke, and one AI request travelling hop by hop.
              Clicking an era or a hop lights up its chapters, sorted by pass,
              with a jump link to each, and to the hop's lab.
   pill(c)    the strip under a chapter's title: which hop of the request it
              controls, which pass of the four it is on, and one line on why
              its idea exists. Clicking it opens the map on that hop.

   Everything is drawn here, with no network and no key. The packet on the
   request map moves with CSS, and stands still for reduced motion. */
window.ATLASUI = (function () {
'use strict';
const h = (t, a, c) => { const e = document.createElement(t);
  for (const k in (a || {})) { const v = a[k]; if (v == null || v === false) continue;
    if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v;
    else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v); else e.setAttribute(k, v); }
  (Array.isArray(c) ? c : c == null ? [] : [c]).forEach(x => { if (x != null) e.appendChild(typeof x === 'string' ? document.createTextNode(x) : x); });
  return e; };
const T = s => window.T ? window.T(s) : s;
const A = () => window.ATLAS || { eras: [], passes: [], hops: [], chapters: {}, why: {}, labels: {} };
const chs = () => window.CHAPTERS || [];
const done = id => { const S = window.STORE && window.STORE.S; return !!(S && S.done && S.done[id]); };

function passOf(c) { const p = A().passes.find(x => x.parts.includes(c.part)); return p ? p.n : 1; }
function placeOf(c) { const x = A().chapters[c.id]; return x ? { era: x[0], hop: x[1], pass: passOf(c) } : null; }
function eraOf(id) { return A().eras.find(e => e.id === id) || null; }
function hopOf(id) { return A().hops.find(x => x.id === id) || null; }

/* a chapter as a chip, coloured by its pass */
function chip(c) {
  const pl = placeOf(c);
  return h('a', { class: 'atch p' + (pl ? pl.pass : 1) + (done(c.id) ? ' done' : ''), href: '#/ch/' + c.id,
    title: T(A().labels.pass).replace('{n}', pl ? pl.pass : 1) }, [
    h('b', { text: String(c.num) }), ' ', T(c.title).replace(/:.*$/, '')]);
}
/* chapters grouped by pass, one row per pass */
function byPass(list) {
  return h('div', { class: 'atpasses' }, A().passes.map(p => {
    const row = list.filter(c => passOf(c) === p.n);
    return h('div', { class: 'atprow' + (row.length ? '' : ' empty') }, [
      h('span', { class: 'atplbl p' + p.n }, [h('b', { text: T(A().labels.pass).replace('{n}', p.n) }), ' ', T(p.name)]),
      h('div', { class: 'atchips' }, row.length ? row.map(chip) : [h('span', { class: 'dim', text: '—' })])]);
  }));
}
function labLinks(keys) {
  const L = window.LABS || {};
  const ok = (keys || []).filter(k => L[k]);
  if (!ok.length) return null;
  return h('p', { class: 'atlabs' }, [h('b', { text: T('Try it with your hands') + ': ' })].concat(
    ok.map(k => h('a', { class: 'chip', href: '#/labs#lab-' + k, text: '▶ ' + T(L[k].title) }))));
}

/* ---------- tab 1: four eras ---------- */
function erasTab(sel) {
  const box = h('div', { class: 'attab' });
  const track = h('ol', { class: 'eratrack' });
  const detail = h('div', { class: 'atdetail', 'aria-live': 'polite' });
  let filter = null;
  const show = id => {
    sel = id;
    [...track.querySelectorAll('.era')].forEach(b => b.classList.toggle('on', b.dataset.era === id));
    wrapBtn.classList.toggle('on', id === 'w');
    detail.innerHTML = '';
    const list = chs().filter(c => { const pl = placeOf(c); return pl && pl.era === id && (!filter || pl.pass === filter); });
    const e = eraOf(id);
    detail.appendChild(h('h3', { text: e ? T(A().labels.era).replace('{n}', e.n) + ': ' + T(e.name) : T(A().wrap.name) }));
    detail.appendChild(h('p', { class: 'dim', text: e ? T(e.what) : T(A().wrap.what) }));
    detail.appendChild(byPass(list));
  };
  A().eras.forEach((e, i) => {
    track.appendChild(h('li', {}, h('button', { type: 'button', class: 'era', 'data-era': e.id, onclick: () => show(e.id) }, [
      h('span', { class: 'erawhen', text: T(A().labels.era).replace('{n}', e.n) + ' · ' + T(e.when) }),
      h('strong', { class: 'eraname', text: T(e.name) }),
      h('span', { class: 'erabroke' }, [h('b', { text: T('What broke') + ': ' }), T(e.broke)]),
      i < A().eras.length - 1 ? h('span', { class: 'eraled', text: '→ ' + T(e.led) }) : null])));
  });
  const wrapBtn = h('button', { type: 'button', class: 'erawrap', onclick: () => show('w') }, [
    h('strong', { text: T(A().wrap.name) }), h('span', { class: 'dim', text: ' · ' + T(A().wrap.what) })]);
  const legend = h('div', { class: 'atlegend', role: 'group', 'aria-label': T('The four passes') },
    [h('span', { class: 'dim', text: T('The four passes') + ':' })].concat(A().passes.map(p =>
      h('button', { type: 'button', class: 'atpass p' + p.n, title: T(p.what), onclick: ev => {
        filter = filter === p.n ? null : p.n;
        [...legend.querySelectorAll('.atpass')].forEach(b => b.classList.toggle('on', b === ev.currentTarget && filter));
        show(sel);
      } }, [h('b', { text: String(p.n) }), ' ', T(p.name)]))));
  box.appendChild(track); box.appendChild(wrapBtn); box.appendChild(legend); box.appendChild(detail);
  show(sel || 'e2');
  return box;
}

/* ---------- tab 2: one request, hop by hop ---------- */
function hopsTab(sel) {
  const box = h('div', { class: 'attab' });
  const pipe = h('div', { class: 'atpipe' });
  const lane = h('ol', { class: 'atlane' });
  pipe.appendChild(h('span', { class: 'atpacket', 'aria-hidden': 'true' }));
  pipe.appendChild(lane);
  const detail = h('div', { class: 'atdetail', 'aria-live': 'polite' });
  const show = id => {
    [...lane.querySelectorAll('.hop')].forEach(b => b.classList.toggle('on', b.dataset.hop === id));
    const x = hopOf(id); if (!x) return;
    detail.innerHTML = '';
    detail.appendChild(h('h3', { text: T(x.name) }));
    detail.appendChild(h('p', { text: T(x.what) }));
    detail.appendChild(byPass(chs().filter(c => { const pl = placeOf(c); return pl && pl.hop === id; })));
    const ll = labLinks(x.labs); if (ll) detail.appendChild(ll);
  };
  A().hops.forEach((x, i) => lane.appendChild(h('li', {}, h('button', { type: 'button', class: 'hop', 'data-hop': x.id, onclick: () => show(x.id) }, [
    h('span', { class: 'hopn', text: String(i + 1) }), h('span', { class: 'hopname', text: T(x.name) })]))));
  box.appendChild(h('p', { class: 'dim athint', text: T('Tap a hop to see what it does, the chapters that teach it, and its lab.') }));
  box.appendChild(pipe); box.appendChild(detail);
  show(sel || 'query');
  return box;
}

/* ---------- the hub ---------- */
function hub(opts) {
  opts = opts || {};
  const wrap = h('section', { class: 'atlas' + (opts.compact ? ' compact' : ''), id: opts.id || 'atlas' });
  const tabs = h('div', { class: 'attabs', role: 'tablist' });
  const body = h('div', { class: 'atbody' });
  const names = [['eras', T('Four eras: why each idea exists')], ['hops', T('One request: where each chapter works')]];
  let cur = opts.tab || (opts.hop ? 'hops' : 'eras');
  const draw = () => {
    [...tabs.children].forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === cur)));
    body.innerHTML = '';
    body.appendChild(cur === 'hops' ? hopsTab(opts.hop) : erasTab(opts.era));
  };
  names.forEach(([k, label]) => tabs.appendChild(h('button', { type: 'button', role: 'tab', class: 'attabbtn', 'data-tab': k,
    onclick: () => { cur = k; draw(); } }, label)));
  if (!opts.compact) wrap.appendChild(h('h2', { class: 'sec', text: T('How it all connects') }));
  wrap.appendChild(tabs); wrap.appendChild(body);
  draw();
  return wrap;
}

/* ---------- the pill under a chapter's title ---------- */
function pill(c) {
  const pl = placeOf(c); if (!pl) return null;
  const hops = A().hops, at = hops.findIndex(x => x.id === pl.hop), e = eraOf(pl.era);
  const dots = h('span', { class: 'atdots', 'aria-hidden': 'true' }, hops.map((x, i) => h('i', { class: i === at ? 'on' : i < at ? 'past' : '' })));
  return h('div', { class: 'atstrip' }, [
    h('a', { class: 'atpill', href: '#/library#hop-' + pl.hop, title: T(A().labels.hop) }, [
      dots, h('span', { class: 'athop', text: T(hops[at].name) })]),
    h('span', { class: 'atbadge p' + pl.pass, text: T(A().labels.pass).replace('{n}', pl.pass) }),
    h('a', { class: 'atera', href: '#/library#era-' + (e ? e.n : 'w'), text: e ? T(A().labels.era).replace('{n}', e.n) + ': ' + T(e.name) : T('The wrapper') }),
    h('p', { class: 'atwhy', text: T(A().why[pl.era] || '') })]);
}

return { hub, pill, placeOf, passOf };
})();
