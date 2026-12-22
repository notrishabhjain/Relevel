/* Client script for /worksheet/. Inlined into the page by worksheet/build.mjs.

   1. Status: every row carries the route steps it stands for (data-steps).
      Its tick comes from the one shared progress record (/progress.js): app
      chapters marked complete, book chapters read, and look-backs and tries
      ticked on the plan or the route. Nothing is ticked here by hand.
   2. Your own marks: "I can explain this" and a note per topic, and the
      before-you-start and project checklists. Saved in this browser always,
      and in the plan's notes document (/api/plan) when you are signed in,
      where each entry keeps its newest edit.
   3. Save as PDF (the browser's print, with every topic open and your notes
      printed in full) and a spreadsheet of the whole worksheet (CSV). */
(function () {
  'use strict';
  var P = window.AIFZ_PROGRESS || null, L = window.WS_UI || {}, STEPS = window.WS_STEPS || [], TOPICS = window.WS_TOPICS || [];
  var KEY = 'aifz-worksheet-v1', base = document.body.getAttribute('data-base') || '../';
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function fill(s, o) { return String(s).replace(/\{(\w+)\}/g, function (_, k) { return o[k] != null ? o[k] : ''; }); }
  function weekOpen(h, open) {
    h.classList.toggle('open', open);
    var b = h.querySelector('.wkt'); if (b) b.setAttribute('aria-expanded', String(open));
    (h._rows || []).forEach(function (r) { r.classList.toggle('wk-hidden', !open); });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.wkt'); if (!b) return;
    var h = b.closest('.wkh'); h._user = !h.classList.contains('open'); weekOpen(h, h._user);
  });

  /* ---------- progress ---------- */
  var S = P ? P.load() : {};
  /* An installed worksheet always opens the English page (its start address). If
     you read in Hinglish, carry on in Hinglish. Only on a launch from the
     installed app, so choosing English from the menu still works. */
  if (/[?&]source=pwa/.test(location.search) && !/\/hi\/$/.test(location.pathname) && S && S.lang === 'hi') {
    location.replace('hi/' + location.search); return;
  }
  var byId = {};
  STEPS.forEach(function (s, i) { byId[s[0]] = { id: s[0], kind: s[1], ch: s[1] === 'chapter' ? s[2] : undefined, book: s[1] === 'read' ? s[2] : undefined, t: s[3], title: s[4], href: s[5], mins: s[6] || 0, w: s[7], i: i }; });
  function done(id) { var s = byId[id]; return !!(s && P && P.stepDone(s, S)); }
  function paint() {
    var total = 0, got = 0, per = {};
    $$('[data-steps]').forEach(function (el) {
      var ids = el.getAttribute('data-steps').split(' ').filter(Boolean), d = 0;
      ids.forEach(function (id) { if (done(id)) d++; });
      el.classList.toggle('done', ids.length > 0 && d === ids.length);
      el.classList.toggle('half', d > 0 && d < ids.length);
      var st = $('.st', el); if (st) st.setAttribute('title', d === ids.length ? L.done : d ? L.half : L.notYet);
      var t = el.closest('[data-topic]').getAttribute('data-topic');
      per[t] = per[t] || { d: 0, n: 0 }; per[t].d += d; per[t].n += ids.length; got += d; total += ids.length;
    });
    lastPer = per;
    Object.keys(per).forEach(function (t) {
      var sec = document.getElementById(t), x = per[t], pct = x.n ? Math.round(x.d * 100 / x.n) : 0;
      var bar = $('.thead .pbar i', sec); if (bar) bar.style.width = pct + '%';
      /* a topic says how far you are in words, and "All done" when it is (Dec 2026, "make it encouraging") */
      var fin = x.n > 0 && x.d === x.n;
      var tc = $('.thead .tc', sec); if (tc) tc.textContent = fin ? (L.topicAll || x.d + '/' + x.n) : fill(L.topicProg || '{d}/{n}', { d: x.d, n: x.n });
      sec.classList.toggle('complete', fin);
    });
    /* each week is a fold: a finished week gets its tick and its count, and the first week
       with something left to do is the open one, unless you opened or closed one yourself */
    $$('.path').forEach(function (path) {
      var heads = $$('.wkh', path), openAt = -1;
      heads.forEach(function (h, i) {
        var rows = [], n = h.nextElementSibling;
        while (n && !n.classList.contains('wkh')) { if (n.classList.contains('it')) rows.push(n); n = n.nextElementSibling; }
        h._rows = rows;
        var d = rows.filter(function (r) { return r.classList.contains('done'); }).length;
        h.classList.toggle('done', rows.length > 0 && d === rows.length);
        var c = $('.wkc', h); if (c) c.textContent = fill(L.topicProg || '{d}/{n}', { d: d, n: rows.length });
        if (openAt < 0 && d < rows.length) openAt = i;
      });
      if (openAt < 0) openAt = heads.length - 1;
      heads.forEach(function (h, i) {
        var open = h._user != null ? h._user : i === openAt || !!(h._rows || []).some(function (r) { return r.classList.contains('now'); });
        weekOpen(h, open);
      });
    });
    /* the overall number is the learner home's, so every surface agrees (Phase 5.1) */
    if (P && P.summary) { var sm = P.summary(S); got = sm.done; total = sm.total; }
    $('#overview .pbar i').style.width = (total ? Math.round(got * 100 / total) : 0) + '%';
    $('#ov-steps').textContent = fill(L.overall, { n: got, of: total });
    var can = TOPICS.filter(function (t) { return (mine.topics[t[0]] || {}).can; }).length;
    $('#ov-can').textContent = fill(L.explained, { n: can, of: TOPICS.length });
    var nx = null;
    for (var i = 0; i < STEPS.length; i++) if (!done(STEPS[i][0])) { nx = byId[STEPS[i][0]]; break; }
    nextCard(nx);
    weekTrail(nx);
    drawMap(per, nx);
    hello(nx, got);
    journey(nx);
    storyFaces();
    redate();
  }
  var lastPer = {};

  /* the hello above this week (Dec 2026, "make it welcoming"): a welcome on the
     first visit, a greeting after that, and how far you have come in three chips */
  var cheered = null;
  function ic(n) { return window.FIGS && window.FIGS.iconSvg ? '<span class="hic">' + window.FIGS.iconSvg(n, 'hicsvg') + '</span>' : ''; }
  function esc(x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  /* the story start (Dec 2026, "make it visually engaging, with proper storytelling"): the page
     opens like the first page of a story, the same as the app's Today page (src/trail.js). A
     drawn scene says where the story is, with one line of it and one button to carry on; the
     cast is introduced on a first visit; the topics are a winding road below. */
  /* each topic sheet opens on its line of the story, told beside Anaya's portrait */
  function storyFaces() {
    if (!window.TRAIL || !window.TRAIL.face) return;
    $$('.thook').forEach(function (p) {
      if (p.classList.contains('withface')) return;
      var sp = p.querySelector('span'), rest = p.innerHTML.replace(sp ? sp.outerHTML : '', '').trim();
      p.classList.add('withface');
      p.innerHTML = '<i class="tface">' + window.TRAIL.face(0) + '</i>' + (sp ? sp.outerHTML : '') + '<em>' + rest + '</em>';
    });
  }
  function wsLang() { return document.body.getAttribute('data-lang') === 'hi' ? 'hi' : 'en'; }
  function hello(nx, got) {
    var el = $('#ws-hello'); if (!el || !window.TRAIL || !window.TRAIL.hero) return;
    var lang = wsLang(), U = window.TRAIL.STORY[lang], TP = (window.WS_TRAIL || {}).topics || [];
    var m = nx ? nx.mins || 10 : 10, weeks = STEPS.length ? STEPS[STEPS.length - 1][7] : 1, total = P && P.summary ? P.summary(S).total : STEPS.length;
    var tp = nx ? TP.filter(function (t) { return t.id === nx.t; })[0] : null, lastN = TP.length ? TP[TP.length - 1].n : 0;
    var prevT = nx && nx.i > 0 ? byId[STEPS[nx.i - 1][0]].t : null, x = prevT && lastPer[prevT];
    var topicDone = !!(got && nx && prevT && prevT !== nx.t && x && x.d === x.n && tp);
    var hr = new Date().getHours(), g = (L.greet || [])[hr >= 5 && hr < 12 ? 0 : hr >= 12 && hr < 17 ? 1 : 2] || '';
    var cfg = { lang: lang, fresh: !got };
    if (!nx) { cfg.title = U.finTitle; cfg.lead = U.fin; cfg.cta = { label: U.finCta, href: base + 'app/#/certificate' }; }
    else if (!got) {
      cfg.kicker = fill(U.wsKick, { p: TP.length, w: weeks, m: m }); cfg.title = U.premiseTitle; cfg.lead = U.premise;
      cfg.cta = { label: U.start, href: base + nx.href }; cfg.meta = U.next + ': ' + nx.title; cfg.castId = 'ws-cast';
    } else {
      cfg.kicker = g + ' · ' + fill(U.topicOf, { n: tp ? tp.n : '', m: lastN });
      cfg.title = tp ? tp.title : nx.title;
      /* a topic just finished: say so first */
      cfg.lead = topicDone ? fill(L.helloTopic, { k: prevT.slice(1), j: nx.t.slice(1), t: tp.title }) + ' ' + (tp.hook || '') : (tp && tp.hook) || '';
      cfg.cta = { label: U.cont, href: base + nx.href }; cfg.meta = U.next + ': ' + nx.title + (nx.mins ? ' · ~' + nx.mins + ' min' : '');
      cfg.chips = [window.TRAIL.chip('check', esc(fill(L.chipSteps, { n: got, of: total }))), window.TRAIL.chip('map', esc(fill(L.chipWeek, { w: nx.w, n: weeks })))];
    }
    window.TRAIL.hero(el, cfg);
    var c = $('#ws-cast');
    if (c) { if (!got && nx) window.TRAIL.cast(c, lang); else { c.hidden = true; c.innerHTML = ''; } }
  }
  /* the story map: the fourteen topics as one winding road, each told in the line of its
     first story; finished ones ticked, yours lit; a tap on the lit one's card opens it */
  function journey(nx) {
    var el = $('#ws-journey'), TP = (window.WS_TRAIL || {}).topics || [], M = (window.WS_TRAIL || {}).months || [];
    if (!el) return;
    if (!TP.length || !window.TRAIL || !window.TRAIL.map) { el.hidden = true; return; }
    var lang = wsLang(), U = window.TRAIL.STORY[lang], cur = nx ? nx.t : null;
    var stops = TP.map(function (t) {
      var x = lastPer[t.id] || { d: 0, n: 0 }, fin = x.n > 0 && x.d === x.n;
      return { n: t.n, kind: U.topic, title: t.title, hook: t.hook, icon: window.FIGS && window.FIGS.pick ? window.FIGS.pick(t.title) : 'idea',
        state: t.id === cur ? 'now' : fin ? 'done' : 'next',
        onPick: function () { setFull(true); var a = document.querySelector('#ws-map a[data-t="' + t.id + '"]'); if (a) a.click(); } };
    });
    var last = M[M.length - 1], strip = function (n) { return String(n).replace(/^(Month|Mahina)\s*\d+:\s*/, ''); };
    window.TRAIL.map(el, { lang: lang, label: U.mapLabel, count: fill(L.topicsDone, { d: stops.filter(function (x) { return x.state === 'done'; }).length, n: TP.length }), stops: stops,
      end: last ? '<b>' + esc(fill(L.byWeek, { n: last.to })) + ':</b> ' + esc(strip(last.name)) : '' });
  }
  function cheer(t) {
    var el = $('#ws-cheer'); if (!el || cheered === t) return;
    cheered = t; el.hidden = true; void el.offsetWidth;
    el.textContent = '\u2728 ' + fill(L.cheer, { k: t.slice(1) }); el.hidden = false;
    clearTimeout(cheer._t); cheer._t = setTimeout(function () { el.hidden = true; }, 2900);
  }

  /* the map of all topics: how far each is, where you are, one tap to open one */
  var here = null, cur = null, picked = location.hash.length > 1 && !!document.getElementById(location.hash.slice(1));
  function drawMap(per, nx) {
    here = nx ? nx.t : null;
    $$('#ws-map a.tile').forEach(function (a) {
      var t = a.getAttribute('data-t'), x = per[t] || { d: 0, n: 0 }, pct = x.n ? Math.round(x.d * 100 / x.n) : 0;
      var isDone = x.n > 0 && x.d === x.n, can = !!(mine.topics[t] || {}).can;
      $('.ring', a).style.setProperty('--p', pct);
      a.classList.toggle('done', isDone);
      a.classList.toggle('here', t === here);
      $('.ts', a).textContent = t === here ? L.hereTag : isDone ? '\u2713 ' + L.done : x.d ? x.d + '/' + x.n : '';
      a.setAttribute('title', (can ? '\u2713 ' : '') + x.d + '/' + x.n);
    });
    /* the open topic follows your next step, until you open another yourself */
    if (!picked && (here || !cur)) select(here || 't0');
  }
  function select(t) {
    if (!t) return;
    cur = t;
    $$('section.topic').forEach(function (sec) { sec.classList.toggle('cur', sec.id === t); });
    $$('#ws-map a.tile').forEach(function (a) {
      if (a.getAttribute('data-t') !== t) { a.removeAttribute('aria-current'); return; }
      a.setAttribute('aria-current', 'true');
      var ol = a.closest('ol'); if (ol && ol.scrollWidth > ol.clientWidth) ol.scrollLeft = a.parentNode.offsetLeft - 16;
    });
  }

  /* the one thing to do now: a big card with a single button, and the same step marked in its topic */
  var undo = null;
  function doStep(st, on) {
    var p = st.kind === 'chapter' ? P.markDone(st.ch, on) : st.kind === 'read' ? (on ? P.markRead(st.book) : P.unmarkRead(st.book, st.id)) : P.tick(st.id, on);
    S = P.load(); paint();
    if (on && st.t && lastPer[st.t] && lastPer[st.t].n && lastPer[st.t].d === lastPer[st.t].n) cheer(st.t);
    if (p && p.then) p.then(function (x) { if (x) S = x; paint(); }, function () { });
  }
  function nextCard(nx) {
    var box = $('#ov-next'); box.innerHTML = '';
    $$('.it.now').forEach(function (r) { r.classList.toggle('now', false); var ib = $('.ib', r); if (ib) ib.removeAttribute('data-next'); });
    function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
    if (undo) {
      var u = el('p', 'nc-undo'); u.setAttribute('role', 'status');
      u.appendChild(document.createTextNode(L.marked + ' ' + undo.title + ' '));
      var ub = el('button', null, L.undo); ub.type = 'button';
      ub.addEventListener('click', function () { var was = undo.s; undo = null; doStep(was, false); });
      u.appendChild(ub); box.appendChild(u);
    }
    if (!nx) { box.appendChild(el('p', 'nc-alldone', L.allDone)); return; }
    var kind = nx.kind === 'chapter' ? 'chapter' : nx.kind === 'read' ? 'read' : nx.kind === 'try' ? 'try' : 'look';
    var tp = TOPICS.filter(function (t) { return t[0] === nx.t; })[0];
    box.appendChild(el('span', 'nc-lbl', L.nextLbl));
    box.appendChild(el('strong', 'nc-title', nx.title));
    var meta = el('span', 'nc-meta');
    meta.appendChild(el('span', 'kind k-' + kind, L['v_' + kind]));
    meta.appendChild(document.createTextNode((nx.mins ? '~' + (nx.mins >= 90 ? (Math.round(nx.mins / 30) / 2) + ' ' + L.h : nx.mins + ' ' + L.min) : '') + (tp ? ' · ' + L.topic + ' ' + tp[0].slice(1) + ': ' + tp[1] : '')));
    box.appendChild(meta);
    box.appendChild(el('span', 'nc-how', L['how_' + kind]));
    var job = (window.WS_JOBS || {})[nx.w];
    if (job) { var jb = el('span', 'nc-job'); jb.appendChild(el('b', null, L.forJob + ': ')); jb.appendChild(document.createTextNode(job)); box.appendChild(jb); }
    var act = el('div', 'nc-act'), go = el('a', 'nc-go', L['go_' + kind] + ' →');
    go.href = base + nx.href; go.setAttribute('data-title', nx.title); act.appendChild(go);
    /* I've done it: mark this step in the one shared record, then show the next */
    if (P) {
      var dn = el('button', 'nc-done', L.doneNext); dn.type = 'button';
      dn.addEventListener('click', function () {
        undo = { s: nx, title: nx.title };
        doStep(nx, true);
      });
      act.appendChild(dn);
    }
    box.appendChild(act);
    /* mark the same step in its topic */
    var row = null;
    $$('[data-steps]').forEach(function (r) { if (!row && (' ' + r.getAttribute('data-steps') + ' ').indexOf(' ' + nx.id + ' ') >= 0) row = r; });
    if (row) { row.classList.add('now'); var ib2 = $('.ib', row); if (ib2) ib2.setAttribute('data-next', L.nextTag); }
  }

  /* ---------- this week, as a trail (Dec 2026) ----------
     The home of the worksheet is the week your next step is in, drawn as a
     trail of stops (/trail.js), each worked in place. The topics, the map and
     the whole course sit behind one button. */
  var TR = window.WS_TRAIL || { info: {}, weeks: [] };
  function weekTrail(nx) {
    var box = document.getElementById('ws-week');
    if (!box || !window.TRAIL) return;
    var wn = nx ? nx.w : (STEPS.length ? STEPS[STEPS.length - 1][7] : 1);
    var wk = TR.weeks.filter(function (w) { return w.n === wn; })[0] || { n: wn };
    var stops = STEPS.filter(function (s) { return s[7] === wn; }).map(function (s) {
      var st = byId[s[0]], inf = TR.info[s[0]] || {};
      return { id: st.id, kind: st.kind === 'chapter' || st.kind === 'read' || st.kind === 'try' ? st.kind : 'look', title: st.title, mins: st.mins,
        what: inf.w || '', done: done(st.id), href: base + st.href, step: st };
    });
    window.TRAIL.mount(box, {
      lang: document.body.getAttribute('data-lang') === 'hi' ? 'hi' : 'en', week: wk, stops: stops, compact: true, extras: true,
      /* the same "Up next" card as the app's Today page: the stop in its own words, one button,
         the warm-up one tap away; goals and pictures wait in the lesson and the topics below */
      info: function (s) { var o = TR.info[s.id] || {}; return { blurb: o.b || o.s, quiz: o.q, pred: o.p, keep: o.k, ask: o.a, fresh: o.fresh }; },
      onDone: P ? function (s, on) { doStep(s.step, on); } : null
    });
  }
  var FULLKEY = 'aifz-ws-full';
  function setFull(on, keepScroll) {
    document.body.classList.toggle('ws-full', !!on);
    try { if (on) localStorage.setItem(FULLKEY, '1'); else localStorage.removeItem(FULLKEY); } catch (e) { }
    if (!keepScroll) window.scrollTo(0, 0);
    if (on && window.FIGS) window.FIGS.mount(document);
  }
  (function () {
    var on = false; try { on = localStorage.getItem(FULLKEY) === '1'; } catch (e) { }
    if (on) document.body.classList.add('ws-full');
    var a = document.getElementById('ws-full-on'), b = document.getElementById('ws-full-off');
    if (a) a.addEventListener('click', function () { setFull(true); });
    if (b) b.addEventListener('click', function () { if (location.hash) history.replaceState(null, '', location.pathname + location.search); setFull(false); });
  })();

  /* plan weeks follow a restarted calendar */
  function startDate() {
    var v = S && S.routeStart, orig = document.body.getAttribute('data-start');
    return typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(Date.parse(v + 'T00:00:00Z')) ? v : orig;
  }
  function fmtDay(ms, year) { var o = { day: 'numeric', month: 'short', timeZone: 'UTC' }; if (year) o.year = 'numeric'; return new Date(ms).toLocaleDateString('en-GB', o); }
  function redate() {
    var s0 = Date.parse(startDate() + 'T00:00:00Z'), custom = startDate() !== document.body.getAttribute('data-start');
    $$('[data-w]').forEach(function (el) {
      if (!el.hasAttribute('data-orig')) el.setAttribute('data-orig', el.textContent);
      if (!custom) { el.textContent = el.getAttribute('data-orig'); return; }
      var n = +el.getAttribute('data-w'), x = s0 + (n - 1) * 7 * 86400000, y = x + 6 * 86400000;
      var cross = new Date(x).getUTCFullYear() !== new Date(y).getUTCFullYear();
      el.textContent = fmtDay(x, cross) + ' – ' + fmtDay(y, cross);
    });
  }

  /* ---------- your marks ---------- */
  var mine = { topics: {}, ticks: {} };
  function loadMine() {
    try { var s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && typeof s === 'object') mine = { topics: s.topics || {}, ticks: s.ticks || {} }; } catch (e) { }
  }
  function keep() { try { localStorage.setItem(KEY, JSON.stringify(mine)); } catch (e) { } }
  function merge(a, b) {
    var out = { topics: {}, ticks: {} };
    ['topics', 'ticks'].forEach(function (part) {
      var keys = {}; Object.keys(a[part] || {}).concat(Object.keys(b[part] || {})).forEach(function (k) { keys[k] = 1; });
      Object.keys(keys).forEach(function (k) {
        var x = (a[part] || {})[k], y = (b[part] || {})[k];
        out[part][k] = !x ? y : !y ? x : ((y.u || 0) >= (x.u || 0) ? y : x);
      });
    });
    return out;
  }
  function show() {
    $$('[data-tick]').forEach(function (el) { el.checked = !!(mine.ticks[el.getAttribute('data-tick')] || {}).on; });
    $$('[data-can]').forEach(function (el) {
      var t = el.getAttribute('data-can'), on = !!(mine.topics[t] || {}).can;
      el.checked = on;
      var badge = $('#' + t + ' .thead .tcan'); if (badge) badge.hidden = !on;
    });
    $$('[data-note]').forEach(function (el) { if (document.activeElement !== el) el.value = (mine.topics[el.getAttribute('data-note')] || {}).note || ''; });
  }
  var signedIn = false, putT = null;
  /* Who you are signed in as, or a way to sign in. The link goes to the page
     you are on afterwards, so signing in never costs you your place. */
  function acct(user) {
    var a = $('#ws-acct'); if (!a) return;
    if (user) { a.hidden = false; a.classList.add('on'); a.textContent = fill(L.signedIn, { u: user.login }); a.href = base + 'app/#/data'; return; }
    call('api/health').then(function (h) { if (h.status === 200 && h.body && h.body.signIn) a.hidden = false; }, function () { });
  }
  function saved(msg) { var el = $('#ws-saved'); if (el) el.textContent = msg; }
  function edit(part, key, fields) {
    var cur = mine[part][key] || {}, next = {};
    Object.keys(cur).forEach(function (k) { next[k] = cur[k]; });
    Object.keys(fields).forEach(function (k) { next[k] = fields[k]; });
    next.u = Date.now(); mine[part][key] = next; keep();
    saved(signedIn ? L.saved + '…' : L.savedHere);
    if (signedIn) { clearTimeout(putT); putT = setTimeout(send, 900); }
    paint(); show();
  }
  function call(path, opts) {
    opts = opts || {};
    return fetch(base + path, { method: opts.method || 'GET', credentials: 'same-origin',
      headers: opts.body ? { 'content-type': 'application/json', 'x-aifz': '1' } : { 'x-aifz': '1' },
      body: opts.body ? JSON.stringify(opts.body) : undefined })
      .then(function (r) { return r.json().catch(function () { return null; }).then(function (b) { return { status: r.status, body: b }; }); });
  }
  function send() {
    return call('api/plan', { method: 'PUT', body: { data: { topics: mine.topics, ticks: mine.ticks } } }).then(function (r) {
      if (r.status === 200 && r.body && r.body.data) { mine = merge(mine, r.body.data); keep(); show(); paint(); saved(L.savedAcct); }
      else saved(L.savedHere);
    }, function () { saved(L.savedHere); });
  }
  function sync() {
    return call('api/me').then(function (r) {
      if (!(r.status === 200 && r.body && r.body.user)) { saved(L.savedHere); acct(null); return; }
      signedIn = true; acct(r.body.user);
      return call('api/plan').then(function (g) {
        if (g.status !== 200 || !g.body || !g.body.data) return;
        var srv = { topics: g.body.data.topics || {}, ticks: g.body.data.ticks || {} };
        var both = merge(mine, srv);
        /* merge keeps the winning entry itself, so anything not the server's own object is newer here */
        var newer = ['topics', 'ticks'].some(function (part) { return Object.keys(both[part]).some(function (k) { return both[part][k] !== srv[part][k]; }); });
        mine = both; keep(); show(); paint();
        if (newer) send(); else saved(L.savedAcct);
      });
    }, function () { saved(L.savedHere); });
  }

  /* ---------- events ---------- */
  document.addEventListener('change', function (e) {
    var el = e.target;
    if (el.hasAttribute('data-tick')) edit('ticks', el.getAttribute('data-tick'), { on: el.checked });
    else if (el.hasAttribute('data-can')) edit('topics', el.getAttribute('data-can'), { can: el.checked });
  });
  var noteT = {};
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (!el.hasAttribute('data-note')) return;
    var t = el.getAttribute('data-note');
    clearTimeout(noteT[t]);
    noteT[t] = setTimeout(function () { edit('topics', t, { note: el.value.slice(0, 2000) }); }, 500);
  });
  document.addEventListener('focusout', function (e) {
    var el = e.target;
    if (!el.hasAttribute || !el.hasAttribute('data-note')) return;
    var t = el.getAttribute('data-note');
    if (noteT[t]) { clearTimeout(noteT[t]); noteT[t] = null; if (((mine.topics[t] || {}).note || '') !== el.value) edit('topics', t, { note: el.value.slice(0, 2000) }); }
  });
  /* a link to a topic, or to anything inside one, opens that topic */
  function openHash() {
    var id = location.hash.slice(1), el = id && document.getElementById(id);
    if (!el) return;
    var sec = el.closest && el.closest('section.topic');
    /* a link into the whole course opens the whole course */
    if (el.closest && el.closest('#ws-full') && !document.body.classList.contains('ws-full')) setFull(true, true);
    if (sec) { picked = true; select(sec.id); }
    var d = el.closest && el.closest('details'); if (d) d.open = true;
    /* a whole topic: keep the map in view above it, so the next tap is right there */
    var to = sec === el ? (document.getElementById('ws-map') || el) : el;
    var go = function () { to.scrollIntoView({ block: 'start' }); };
    go(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(go);
    if (sec !== el) { el.classList.add('flash'); setTimeout(function () { el.classList.remove('flash'); }, 1400); }
  }
  window.addEventListener('hashchange', openHash);
  /* every topic at once, for those who want the whole course on one page */
  var every = false;
  $('#ws-open').addEventListener('click', function () {
    every = !every;
    document.body.classList.toggle('ws-every', every);
    this.textContent = every ? L.collapse : L.expand;
  });

  /* Save as PDF: every topic open, notes printed as text, the date printed */
  var was = [];
  function beforePrint() {
    was = $$('details').map(function (d) { return d.open; });
    $$('details').forEach(function (d) { d.open = true; });
    $$('textarea[data-note]').forEach(function (ta) {
      var pn = ta.nextElementSibling;
      if (!pn || !pn.classList.contains('pnote')) { pn = document.createElement('div'); pn.className = 'pnote'; pn.hidden = true; ta.parentNode.insertBefore(pn, ta.nextSibling); }
      pn.textContent = ta.value;
    });
    if (window.FIGS) window.FIGS.mount(document, { now: true });
    var pd = $('#ws-printed'); pd.textContent = fill(L.print_note, { d: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) }); pd.hidden = false;
  }
  function afterPrint() { $$('details').forEach(function (d, i) { if (i < was.length) d.open = was[i]; }); $('#ws-printed').hidden = true; }
  window.addEventListener('beforeprint', beforePrint);
  window.addEventListener('afterprint', afterPrint);
  $('#ws-print').addEventListener('click', function () { beforePrint(); window.print(); });

  /* Download as a spreadsheet: one row per thing to do, with its status */
  $('#ws-csv').addEventListener('click', function () {
    var rows = [L.csvHead], q = function (v) { v = String(v == null ? '' : v); return /[",\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    var abs = function (h) { try { return new URL(h, location.href).href; } catch (e) { return h; } };
    $$('section.topic').forEach(function (sec) {
      var tname = $('.thead .tn', sec).textContent + '. ' + $('.thead .tt', sec).textContent;
      $$('[data-tick]', sec).forEach(function (el) {
        var kind = el.getAttribute('data-tick').indexOf('pre-') === 0 ? L.kPre : L.kMake;
        rows.push([tname, kind, el.parentNode.textContent.trim(), el.checked ? L.done : L.notYet, '']);
      });
      $$('[data-steps]', sec).forEach(function (el) {
        var k = el.getAttribute('data-k'), a = $('a', el);
        var kind = k === 'chapter' ? L.kDo : k === 'read' ? L.kRead : k === 'try' ? L.kTry : L.kLook;
        rows.push([tname, kind, a ? a.textContent : '', el.classList.contains('done') ? L.done : el.classList.contains('half') ? L.half : L.notYet, a ? abs(a.getAttribute('href')) : '']);
      });
      var t = sec.getAttribute('data-topic'), m = mine.topics[t] || {};
      rows.push([tname, L.kCan, '', m.can ? L.yes : L.no, '']);
      if (m.note) rows.push([tname, L.kNote, m.note, '', '']);
    });
    var csv = '﻿' + rows.map(function (r) { return r.map(q).join(','); }).join('\r\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = 'ai-from-zero-worksheet' + (document.body.getAttribute('data-lang') === 'hi' ? '-hinglish' : '') + '.csv';
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  });

  $('#theme').addEventListener('click', function () {
    var r = document.documentElement, cur = r.getAttribute('data-theme');
    var dark = cur ? cur === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    var next = dark ? 'light' : 'dark'; r.setAttribute('data-theme', next);
    try { localStorage.setItem('aipm-plan-theme', next); } catch (e) { }
  });

  /* ---------- the reading panel ----------
     A link to the app, the book or the plan opens beside the worksheet
     instead of replacing it, so you can read and come straight back. The
     page in the panel is the real page: its links work, and a chapter marked
     complete there ticks here at once (it writes the shared progress record,
     and this page hears it). A click with Ctrl, Cmd or Shift, or the middle
     button, still opens a new tab as usual.

     History: opening adds one entry, so Back (a phone's system back) closes
     the panel. The frame is made fresh for each opening and removed on
     closing, so pages read inside it never leave entries behind that a later
     Back would step through invisibly. */
  var reader = document.getElementById('ws-reader'), lastRow = null, hashAtOpen = '';
  var PORTAL = /\/(app|book|plan)\//;
  function readerOpen() { return reader && !reader.hidden; }
  function frameEl() { return reader.querySelector('.rd-frame'); }
  function showReader(href, title, row) {
    if (!reader) return false;
    if (lastRow) lastRow.classList.remove('reading');
    lastRow = row || null; if (lastRow) lastRow.classList.add('reading');
    reader.querySelector('.rd-title').textContent = title || '';
    reader.querySelector('.rd-new').href = href;
    var fr = frameEl();
    if (readerOpen() && fr) {
      /* already reading: change page in place, without a new history entry */
      fr._first = true;
      try { fr.contentWindow.location.replace(href); } catch (e) { fr.src = href; }
    } else {
      hashAtOpen = location.hash;
      try { history.pushState({ wsReader: true }, ''); } catch (e) { }
      if (fr) fr.remove();
      fr = document.createElement('iframe');
      fr.className = 'rd-frame'; fr.title = reader.getAttribute('aria-label') || '';
      fr._first = true;
      fr.addEventListener('load', function () {
        try {
          var w = fr.contentWindow, t = w.document.title;
          if (w.location.href === 'about:blank') return;
          reader.querySelector('.rd-new').href = w.location.href;
          /* the link's own words name the first page; a page reached inside the panel names itself */
          if (t && !fr._first) reader.querySelector('.rd-title').textContent = t.replace(/\s*[—|]\s*AI From Zero.*$/, '');
          fr._first = false;
          /* Links followed inside the panel replace its page rather than add to
             the browser's history, so Back always means "close the panel". A
             link back to the worksheet just closes it. */
          var doc = w.document;
          if (!doc._wsHooked) {
            doc._wsHooked = true;
            doc.addEventListener('click', function (ev) {
              if (ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
              var a = ev.target.closest && ev.target.closest('a[href]');
              if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
              var u; try { u = new URL(a.getAttribute('href'), w.location.href); } catch (er) { return; }
              /* GitHub will not load inside a frame, so signing in from the panel has
                 to happen in the whole window. It comes back to this worksheet. */
              if (u.origin === location.origin && /\/api\/auth\/login/.test(u.pathname)) {
                ev.preventDefault();
                location.href = base + 'api/auth/login?next=' + location.pathname;
                return;
              }
              if (u.origin !== location.origin || /\/api\//.test(u.pathname)) return;
              ev.preventDefault();
              if (/\/worksheet\//.test(u.pathname)) { hideReader(false); return; }
              w.location.replace(u.href);
            });
          }
        } catch (e) { }
      });
      fr.src = href;
      reader.appendChild(fr);
      reader.hidden = false; document.body.classList.add('reading');
    }
    reader.querySelector('.rd-close').focus({ preventScroll: true });
    return true;
  }
  function hideReader(fromHistory) {
    if (!readerOpen()) return;
    var fr = frameEl(); if (fr) fr.remove();
    reader.hidden = true; document.body.classList.remove('reading');
    if (!fromHistory && history.state && history.state.wsReader) history.back();
    if (P) { S = P.load(); paint(); }
    if (lastRow) { var r = lastRow; setTimeout(function () { r.classList.remove('reading'); }, 1600); var a = r.querySelector('a'); if (a) a.focus({ preventScroll: true }); }
  }
  if (reader) {
    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a || reader.contains(a) || a.target === '_blank' || a.hasAttribute('download') || a.classList.contains('tr-go')) return;
      var u; try { u = new URL(a.getAttribute('href'), location.href); } catch (er) { return; }
      if (u.origin !== location.origin || !PORTAL.test(u.pathname) || /\/api\//.test(u.pathname)) return;
      e.preventDefault();
      showReader(u.href, a.getAttribute('data-title') || a.textContent.trim(), a.closest('.it') || document.querySelector('.it.now'));
    });
    reader.querySelector('.rd-close').addEventListener('click', function () { hideReader(false); });
    /* Back closes the panel. Jumping to a topic on the worksheet while reading
       also moves through history; that keeps it open. */
    window.addEventListener('popstate', function () {
      if (readerOpen() && !(history.state && history.state.wsReader) && location.hash === hashAtOpen) hideReader(true);
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && readerOpen()) { e.preventDefault(); hideReader(false); } });
  }

  /* ---------- simpler topics (Dec 2026) ----------
     Each topic shows its drawing beside its number; a step's one-line
     description opens with a tap on the row; the finish block opens itself
     once every step of the topic is done. */
  function topicIcons() {
    if (!window.FIGS || !window.FIGS.iconSvg) return;
    $$('.thead .tic[data-ic-for]').forEach(function (el) { if (!el.firstChild) el.innerHTML = window.FIGS.iconSvg(window.FIGS.pick(el.getAttribute('data-ic-for')), 'tic-svg'); });
  }
  document.addEventListener('click', function (e) {
    var row = e.target.closest && e.target.closest('.path .it');
    if (!row || e.target.closest('a,button,input,label')) return;
    row.classList.toggle('open');
  });
  var finOpened = {};
  function openFinished() {
    Object.keys(lastPer).forEach(function (t) {
      var x = lastPer[t], d = document.querySelector('#' + t + ' details.finish');
      if (d && x.n && x.d === x.n && !finOpened[t]) { finOpened[t] = 1; d.open = true; }
    });
  }

  /* ---------- start ---------- */
  loadMine(); show(); paint(); openHash(); topicIcons(); openFinished();
  if (P) P.onChange(function () { setTimeout(openFinished, 0); });
  if (P) {
    P.onChange(function (s) { S = s; paint(); });
    P.pull().then(function (s) { S = s || S; paint(); }, function () { });
  }
  window.addEventListener('storage', function (e) { if (e.key === KEY) { loadMine(); show(); paint(); } });
  sync();
})();
