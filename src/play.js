/* Play and recap (the visual-learning brief, PR 3).

   scenarios(sel)   the four boss levels: decisions that move four meters,
                    then a post-mortem and a badge (data: src/data/scenarios.js)
   milestone(part)  the card at the end of a part that offers its boss level
   cheat(part)      a part on one page: five mental models, the core picture,
                    the questions to ask engineers (data: src/data/play.js)
   clusters()       glossary terms side by side, in families
   arcade()         every lab as a strip of tiles, ticked once you have played
   flash(qs)        interview questions as flip cards with a worked picture

   Progress lives in the one store: S.boss[id] = {at, best, of} and
   S.played[lab] = time. Nothing here needs a network or a key. */
window.PLAYUI = (function () {
'use strict';
const h = (t, a, c) => { const e = document.createElement(t);
  for (const k in (a || {})) { const v = a[k]; if (v == null || v === false) continue;
    if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v;
    else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v); else e.setAttribute(k, v); }
  (Array.isArray(c) ? c : c == null ? [] : [c]).forEach(x => { if (x != null) e.appendChild(typeof x === 'string' ? document.createTextNode(x) : x); });
  return e; };
const T = s => window.T ? window.T(s) : s;
const S = () => (window.STORE && window.STORE.S) || {};
const save = () => { if (window.STORE) window.STORE.save(); };
const fmt = n => Number(n).toLocaleString('en-IN', { maximumFractionDigits: 0 });
const SC = () => window.SCENARIOS || [];
const P = () => window.PLAY || { clusters: [], cheats: {}, ui: {} };

/* ---------- the meters ---------- */
const METERS = [
  ['acc', '%', v => Math.max(0, Math.min(100, v)), (v, t) => v >= t, 100],
  ['cost', '₹', v => Math.max(0, v), (v, t) => v <= t, null],
  ['lat', 'ms', v => Math.max(100, v), (v, t) => v <= t, null],
  ['comp', '%', v => Math.max(0, Math.min(100, v)), (v, t) => v >= t, 100]];
function meters(sc, m) {
  const ui = (window.SCENARIO_UI || {}).meters || {};
  return h('div', { class: 'bmeters' }, METERS.map(([k, unit, , good, max]) => {
    const v = m[k], tg = sc.target[k], cap = max || Math.max(sc.start[k], tg, v) * 1.25;
    const pct = Math.max(2, Math.min(100, v / cap * 100)), ok = good(v, tg);
    return h('div', { class: 'bm ' + (ok ? 'ok' : 'bad') }, [
      h('span', { class: 'bml', text: T(ui[k] || k) }),
      h('span', { class: 'bmbar' }, [h('i', { style: 'width:' + pct + '%' }), h('b', { class: 'bmt', style: 'left:' + Math.min(100, tg / cap * 100) + '%', title: T('Target') })]),
      h('span', { class: 'bmv', text: unit === '₹' ? '₹' + fmt(v) : fmt(v) + (unit === '%' ? '%' : ' ' + unit) })]);
  }));
}

/* ---------- one boss level ---------- */
function play(sc, root, done) {
  let i = 0, m = Object.assign({}, sc.start), picks = [];
  const box = h('section', { class: 'boss', id: 'boss-' + sc.id });
  const draw = () => {
    box.innerHTML = '';
    box.appendChild(h('div', { class: 'bosshead' }, [h('span', { class: 'cplbl', text: T('Boss level') + ' · ' + T(sc.badge) }), h('h2', { text: T(sc.title) })]));
    if (i === 0 && !picks.length) box.appendChild(h('p', { class: 'bossbrief', text: T(sc.brief) }));
    box.appendChild(meters(sc, m));
    if (i >= sc.steps.length) return post();
    const st = sc.steps[i];
    box.appendChild(h('div', { class: 'bossstep' }, [h('span', { class: 'dim', text: T('Decision {i} of {n}').replace('{i}', i + 1).replace('{n}', sc.steps.length) }),
      h('h3', { text: T(st.q) })]));
    const opts = h('div', { class: 'bossopts' });
    st.opts.forEach((o, j) => opts.appendChild(h('button', { type: 'button', class: 'bossopt', onclick: () => choose(j) }, T(o.t))));
    box.appendChild(opts);
  };
  const choose = j => {
    const st = sc.steps[i], o = st.opts[j];
    picks.push(j);
    METERS.forEach(([k, , clamp]) => { m[k] = clamp(m[k] + ((o.fx || {})[k] || 0)); });
    const opts = box.querySelector('.bossopts');
    [...opts.children].forEach((b, k) => { b.disabled = true; b.classList.toggle('picked', k === j); b.classList.toggle('best', !!st.opts[k].best); });
    box.querySelector('.bmeters').replaceWith(meters(sc, m));
    box.appendChild(h('div', { class: 'bosswhy ' + (o.best ? 'good' : 'meh'), role: 'status' }, [
      h('b', { text: o.best ? T('Strong call.') + ' ' : T('A better call existed.') + ' ' }), T(o.why)]));
    box.appendChild(h('button', { type: 'button', class: 'primary sm', onclick: () => { i++; draw(); } }, i + 1 < sc.steps.length ? T('Next decision') + ' ›' : T('See the post-mortem') + ' ›'));
  };
  const post = () => {
    const best = picks.filter((j, k) => sc.steps[k].opts[j].best).length;
    const met = METERS.filter(([k, , , good]) => good(m[k], sc.target[k])).length;
    const st = S(); st.boss = st.boss || {}; st.boss[sc.id] = { at: Date.now(), best, of: sc.steps.length, met }; save();
    box.appendChild(h('div', { class: 'bosspost' }, [
      h('div', { class: 'bossbadge' }, [h('span', { class: 'bbic', text: '★' }), h('div', {}, [h('b', { text: T('Badge earned') + ': ' + T(sc.badge) }),
        h('span', { text: T('{b} of {n} best calls · {m} of 4 meters on target').replace('{b}', best).replace('{n}', sc.steps.length).replace('{m}', met) })])]),
      h('h3', { text: T('Post-mortem') }),
      h('ol', { class: 'bosslog' }, sc.steps.map((s2, k) => { const o = s2.opts[picks[k]], b = s2.opts.find(x => x.best);
        return h('li', { class: o.best ? 'good' : 'meh' }, [h('b', { text: T(s2.q) }),
          h('span', {}, [T('You chose') + ': ', T(o.t)]), o.best ? null : h('span', { class: 'bestline' }, [T('Best') + ': ', T(b.t)]), h('span', { class: 'dim', text: T((o.best ? o : b).why) })]); })),
      h('div', { class: 'l2btns' }, [h('button', { type: 'button', class: 'sm', onclick: () => { i = 0; m = Object.assign({}, sc.start); picks = []; draw(); } }, T('Play again')),
        h('a', { class: 'sm', href: '#/scenarios', text: T('All boss levels') })])]));
    if (done) done();
  };
  draw();
  return box;
}

function scenarios(sel) {
  const w = h('div', { class: 'wrap' });
  w.appendChild(h('header', { class: 'phead' }, [h('div', { class: 'eyebrow' }, [h('span', { text: T('Practise and check') })]),
    h('h1', { text: T('Boss levels: eight decision games') }),
    h('p', { text: T('Five minutes each. Every choice moves accuracy, cost, latency and compliance. There is rarely a choice that helps all four; the post-mortem shows the strongest path and why.') })]));
  const one = SC().find(x => x.id === sel);
  if (one) { w.appendChild(play(one, w)); return w; }
  const grid = h('div', { class: 'bossgrid' });
  SC().forEach(sc => { const b = (S().boss || {})[sc.id];
    grid.appendChild(h('a', { class: 'bosscard' + (b ? ' won' : ''), href: '#/scenarios/' + sc.id }, [
      h('span', { class: 'bbic', text: b ? '★' : '☆' }), h('b', { text: T(sc.title) }), h('span', { class: 'dim', text: T(sc.brief).slice(0, 120) + '…' }),
      h('span', { class: 'pill' + (b ? ' ok' : ''), text: b ? T('Badge earned') + ': ' + T(sc.badge) : T('Play') + ' →' })])); });
  w.appendChild(grid);
  return w;
}
function badges() {
  const won = SC().filter(sc => (S().boss || {})[sc.id]);
  return h('div', { class: 'badgerow' }, [h('span', { class: 'dim', text: T('Boss levels') + ': ' })].concat(SC().map(sc => {
    const b = (S().boss || {})[sc.id];
    return h('a', { class: 'bdg' + (b ? ' won' : ''), href: '#/scenarios/' + sc.id, title: T(sc.title) }, [h('span', { text: b ? '★' : '☆' }), ' ', T(sc.badge)]);
  })).concat([h('span', { class: 'dim', text: won.length + '/' + SC().length })]));
}
function milestone(part) {
  const sc = SC().find(x => x.part === part); if (!sc) return null;
  const b = (S().boss || {})[sc.id];
  return h('a', { class: 'bossmile' + (b ? ' won' : ''), href: '#/scenarios/' + sc.id }, [h('span', { class: 'bbic', text: b ? '★' : '☆' }),
    h('span', {}, [h('b', { text: T('Boss level') + ': ' + T(sc.title) }), h('span', { class: 'dim', text: ' · ' + T('five minutes, four meters, one badge') })]), h('span', { class: 'go', text: '→' })]);
}

/* ---------- a part on one page ---------- */
function cheat(part) {
  const c = P().cheats[part]; if (!c) return null;
  const ui = P().ui;
  return h('section', { class: 'cheat', id: 'cheat' }, [
    h('span', { class: 'cplbl', text: T(ui.cheatTitle) }),
    h('div', { class: 'cheatgrid' }, [
      h('div', {}, [h('h4', { text: T(ui.models) }), h('ol', { class: 'cheatmodels' }, c.models.map(x => h('li', { text: T(x) })))]),
      h('div', {}, [h('h4', { text: T(ui.diagram) }), window.FIGS && window.FIGS.has(c.fig) ? h('div', { class: 'chfig', 'data-fig': c.fig }) : null])]),
    h('h4', { text: T(ui.ask) }), h('ul', { class: 'cheatask' }, c.ask.map(x => h('li', { text: '“' + T(x) + '”' }))),
    h('button', { type: 'button', class: 'sm', onclick: () => window.print() }, T('Print this page'))]);
}

/* ---------- glossary families ---------- */
function clusters() {
  const G = (window.GLOSSARY || []);
  const def = n => { const g = G.find(x => x[0] === n); return g ? g[1] : ''; };
  const ch = n => { const g = G.find(x => x[0] === n); return g ? g[2] : null; };
  const L = window.LABS || {};
  return h('div', { class: 'clusters' }, P().clusters.map(c => h('details', { class: 'cluster', id: 'cluster-' + c.id }, [
    h('summary', {}, [h('b', { text: T(c.name) }), h('span', { class: 'dim', text: ' · ' + c.terms.map(t => t[0].replace(/ \(.*\)$/, '')).join(' / ') })]),
    h('div', { class: 'clcards', style: '--n:' + c.terms.length }, c.terms.map(([t, line, pic]) => h('div', { class: 'clcard' }, [
      h('span', { class: 'clpic', text: T(pic) }), h('b', { text: t }), h('p', { class: 'clline', text: T(line) }),
      h('p', { class: 'dim cldef', text: T(def(t)) }),
      ch(t) != null && window.CHHREF && window.CHHREF(ch(t)) ? h('a', { class: 'cllink', href: window.CHHREF(ch(t)), text: T('Chapter') + ' ' + ch(t) + ' →' }) : null]))),
    L[c.lab] ? h('a', { class: 'chip', href: '#/labs#lab-' + c.lab, text: '▶ ' + T('Try it') + ': ' + T(L[c.lab].title) }) : null])));
}

/* ---------- the lab arcade ---------- */
function arcade() {
  const L = window.LABS || {}, played = S().played || {};
  const keys = Object.keys(L);
  const n = keys.filter(k => played[k]).length;
  return h('section', { class: 'arcade startkeep' }, [
    h('div', { class: 'arch' }, [h('span', { class: 'cplbl', text: T('Interactive lab arcade') }), h('span', { class: 'dim', text: n + ' / ' + keys.length + ' ' + T('played') })]),
    h('div', { class: 'arstrip' }, keys.map(k => h('a', { class: 'artile' + (played[k] ? ' won' : ''), href: '#/labs#lab-' + k }, [
      h('span', { class: 'ark', text: L[k].k || 'lab' }), h('b', { text: T(L[k].title) }), h('span', { class: 'arst', text: played[k] ? '✓ ' + T('played') : '▶ ' + T('play') })]))),
    badges()]);
}
/* a lab counts as played the first time you touch one of its controls */
document.addEventListener('input', e => mark(e.target), true);
document.addEventListener('click', e => mark(e.target), true);
function mark(t) {
  const lab = t && t.closest && t.closest('.lab[data-lab]'); if (!lab) return;
  if (!t.closest('button,input,select,textarea,[tabindex]')) return;
  const st = S(); st.played = st.played || {};
  if (!st.played[lab.dataset.lab]) { st.played[lab.dataset.lab] = Date.now(); save(); }
}

/* ---------- interview flash cards ---------- */
function flash(qs, chHrefOf) {
  let i = 0, flipped = false;
  const box = h('section', { class: 'flash' });
  const draw = () => {
    box.innerHTML = '';
    const q = qs[i];
    const card = h('button', { type: 'button', class: 'flcard' + (flipped ? ' flipped' : ''), 'aria-pressed': String(flipped), onclick: () => { flipped = !flipped; draw(); } }, [
      h('span', { class: 'flface front' }, [h('span', { class: 'dim', text: T('Question') + ' ' + (i + 1) + ' / ' + qs.length }), h('b', { text: T(q.q) }), h('span', { class: 'flhint', text: T('Say your answer out loud, then tap to flip.') })]),
      h('span', { class: 'flface back' }, [h('span', { class: 'dim', text: T('A strong answer covers') }), h('ol', {}, q.covers.map(c => h('li', { text: T(c) })))])]);
    box.appendChild(card);
    const fig = (((window.FIGPLACE || {})[q.ch]) || [])[0];
    if (flipped && fig && window.FIGS && window.FIGS.has(fig[0])) box.appendChild(h('details', { class: 'flfig' }, [h('summary', { text: T('The worked picture') }), h('div', { class: 'chfig', 'data-fig': fig[0] })]));
    box.appendChild(h('div', { class: 'l2btns' }, [
      h('button', { type: 'button', class: 'sm', disabled: i === 0 ? 'disabled' : null, onclick: () => { i--; flipped = false; draw(); } }, '‹ ' + T('Back')),
      h('button', { type: 'button', class: 'primary sm', onclick: () => { i = (i + 1) % qs.length; flipped = false; draw(); } }, T('Next card') + ' ›'),
      chHrefOf && chHrefOf(q.ch) ? h('a', { class: 'sm', href: chHrefOf(q.ch), text: T('Open the chapter') + ' →' }) : null]));
    if (window.FIGS && window.FIGS.mount) setTimeout(() => window.FIGS.mount(box), 0);
  };
  draw();
  return box;
}

return { scenarios, milestone, badges, cheat, clusters, arcade, flash };
})();
