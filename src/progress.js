/* Shared progress, for the pages that are not the playbook: the book and the
   plan. Served as /progress.js; build.js fills in STEP_DONE from the route
   (src/data/route.mjs), so every page decides "done" the same way.

   There is ONE progress record: the playbook's own saved state. It lives in
   this browser under the key the playbook uses, and in your account when you
   are signed in. These pages read it, and write to it only to tick what they
   own: a book chapter read (read[file]) and a route step done (steps[id]).

   Writing safely next to the playbook's own sync:
   - if this device has nothing else waiting to be sent, the tick is added to
     the server's copy and saved there at once, and this device takes that copy;
   - if the playbook has unsent work here, the tick is saved on this device and
     the playbook sends it with everything else on its next open.
   Either way nothing is overwritten and no "another device wrote first"
   question is raised for a tick. */
(function () {
  if (window.AIFZ_PROGRESS) return;
  var KEY = 'aifz2027', MKEY = KEY + ':srv';
  var stepDone = /*STEP_DONE*/null;
  /* both routes' steps ([id, kind, chapter or book file]) and the one rule that
     counts them, from src/data/route.mjs, filled in by build.js */
  var ROUTE_STEPS = /*ROUTE_STEPS*/null, progressOf = /*PROGRESS_OF*/null;
  function stepsOf(list) { return (list || []).map(function (x) { return { id: x[0], kind: x[1], ch: x[1] === 'chapter' ? x[2] : undefined, book: x[1] === 'read' ? x[2] : undefined }; }); }
  var FULL = stepsOf(ROUTE_STEPS && ROUTE_STEPS.full), EXP = stepsOf(ROUTE_STEPS && ROUTE_STEPS.experienced), TC = stepsOf(ROUTE_STEPS && ROUTE_STEPS.trackc);
  /* The same progress the learner home shows: steps done on your route. */
  function summary(S) {
    S = S || load();
    var r = progressOf(S, S.route === 'experienced' ? EXP : FULL);
    r.route = S.route === 'experienced' ? 'experienced' : 'full';
    if (r.route === 'full') { var t = progressOf(S, TC); r.trackc = { d: t.done, n: t.total }; }
    return r;
  }

  function get(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  /* stories that changed their number (src/data/moved.mjs): old ticks count under the new name */
  var MOVED = /*MOVED*/{}, moveTicks = /*MOVE_TICKS*/null;
  function fix(S) { if (moveTicks && S && typeof S === 'object') moveTicks(S, MOVED); return S; }
  function load() { var S = get(KEY, {}); return S && typeof S === 'object' ? fix(S) : {}; }
  function meta() { return get(MKEY, {}) || {}; }

  /* The book used to keep its own list ("en/08-….html"). Fold it in once. */
  function migrate(S) {
    var old = get('aifz-book-read', null), changed = false;
    if (Array.isArray(old) && old.length) {
      S.read = S.read || {};
      old.forEach(function (k) {
        var f = String(k).split('/').pop();
        if (/^\d\d-.*\.html$/.test(f) && !S.read[f]) { S.read[f] = Date.now(); changed = true; }
      });
      try { localStorage.removeItem('aifz-book-read'); } catch (e) {}
    }
    return changed;
  }
  /* Anything the playbook would want to send: more than reading ticks. */
  function hasWork(S) {
    return Object.keys(S || {}).some(function (k) {
      if (k === 'read' || k === 'steps' || k === 'updatedAt' || k === 'lang' || k === 'theme') return false;
      var v = S[k];
      if (Array.isArray(v)) return v.length > 0;
      if (v && typeof v === 'object') return Object.keys(v).length > 0;
      return false;
    });
  }
  function unsent(S, m) {
    if (m.version == null) return hasWork(S);
    return (S.updatedAt || 0) !== (m.marker || 0);
  }
  function union(a, b) {
    var out = JSON.parse(JSON.stringify(b || {}));
    ['read', 'steps', 'done'].forEach(function (k) {
      out[k] = out[k] || {};
      Object.keys((a || {})[k] || {}).forEach(function (x) { if (a[k][x] && !out[k][x]) out[k][x] = a[k][x]; });
    });
    return out;
  }

  function call(path, opts) {
    opts = opts || {};
    var h = { 'x-aifz': '1' };
    if (opts.body) h['content-type'] = 'application/json';
    return fetch(path, { method: opts.method || 'GET', credentials: 'same-origin', headers: h,
      body: opts.body ? JSON.stringify(opts.body) : undefined })
      .then(function (r) { return r.json().catch(function () { return null; }).then(function (b) { return { status: r.status, body: b }; }); });
  }
  var who = null;
  function me() {
    if (!who) who = call('/api/me').then(function (r) { return r.status === 200 && r.body && r.body.user ? r.body.user : null; }, function () { return null; });
    return who;
  }
  function device() {
    var ua = navigator.userAgent || '';
    return (/Android/.test(ua) ? 'Android' : /iPhone|iPad/.test(ua) ? 'iPhone/iPad' : /Mac OS X/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows' : 'device') + ' · book or plan';
  }

  /* The freshest copy this page can show. Takes the server's copy when it is
     newer and this device has nothing waiting; otherwise shows both merged. */
  function pull() {
    var S = load();
    if (migrate(S)) { S.updatedAt = Date.now(); put(KEY, S); }
    return me().then(function (u) {
      if (!u) return S;
      return call('/api/state').then(function (r) {
        if (r.status !== 200 || !r.body || !r.body.data) return S;
        var srv = r.body, m = meta(), L = load();
        fix(srv.data);
        if (!unsent(L, m)) {
          if (srv.version > (m.version || 0) || m.version == null) {
            put(KEY, srv.data); put(MKEY, { version: srv.version, marker: srv.data.updatedAt || 0 });
            /* ticks made here before signing in still count */
            if (L.read || L.steps) { var both = union(L, srv.data); if (JSON.stringify(both) !== JSON.stringify(srv.data)) return mark(function () {}, both); }
            return srv.data;
          }
          return L;
        }
        return union(L, srv.data);
      }, function () { return S; });
    });
  }

  /* Apply a tick, save it here, and send it if that is safe. */
  /* Same content, ignoring key order (the database reorders keys) and the clock. */
  function canon(v) {
    if (Array.isArray(v)) return '[' + v.map(canon).join(',') + ']';
    if (v && typeof v === 'object') return '{' + Object.keys(v).filter(function (k) { return k !== 'updatedAt'; }).sort()
      .map(function (k) { return JSON.stringify(k) + ':' + canon(v[k]); }).join(',') + '}';
    return JSON.stringify(v);
  }
  function same(a, b) { return canon(a) === canon(b); }
  function mark(fn, base) {
    var S = base || load(), m = meta(), waiting = unsent(S, m), before = JSON.parse(JSON.stringify(S));
    fn(S); S.updatedAt = Date.now(); put(KEY, S);
    emit(S);
    return me().then(function (u) {
      if (!u) return S;
      if (waiting) {
        /* the playbook has its own unsent work here: try to send all of it on
           the version it was based on. If the server moved on only because the
           playbook's last save (sent as the page closed) arrived, the server's
           copy is this device's copy: add the tick to it and save. Anything
           else is a real conflict, and the playbook shows it. */
        if (m.version == null) return S;
        return call('/api/state', { method: 'PUT', body: { baseVersion: m.version, data: S, device: device() } }).then(function (r) {
          if (r.status === 200) { put(MKEY, { version: r.body.version, marker: S.updatedAt }); return S; }
          if (r.status === 409 && r.body && r.body.data && same(r.body.data, before)) {
            var next = union(S, r.body.data); fn(next); next.updatedAt = Date.now();
            return call('/api/state', { method: 'PUT', body: { baseVersion: r.body.version, data: next, device: device() } }).then(function (w) {
              if (w.status === 200) { put(KEY, next); put(MKEY, { version: w.body.version, marker: next.updatedAt }); emit(next); return next; }
              return S;
            });
          }
          return S;
        }, function () { return S; });
      }
      return call('/api/state').then(function (r) {
        if (r.status !== 200 || !r.body) return S;
        var srv = r.body, next = union(S, srv.data || {});
        fn(next); next.updatedAt = Date.now();
        return call('/api/state', { method: 'PUT', body: { baseVersion: srv.version, data: next, device: device() } }).then(function (w) {
          if (w.status === 200) { put(KEY, next); put(MKEY, { version: w.body.version, marker: next.updatedAt }); emit(next); return next; }
          return S;
        });
      }).catch(function () { return S; });
    });
  }

  var listeners = [];
  /* A first visit: week 1 starts on the Monday of this week, the same rule the
     course app applies (window.ROUTE.isFresh / mondayOf). A device that has
     synced before, or holds any progress, keeps its dates; signing in later
     brings an older record's dates back, because an empty device yields. */
  (function firstDay() {
    var S = load();
    if (S.routeStart || meta().version != null) return;
    var busy = Object.keys(S).some(function (k) {
      if (k === 'lang' || k === 'theme' || k === 'updatedAt') return false;
      var v = S[k];
      if (v == null || v === false || v === '') return false;
      return typeof v === 'object' ? Object.keys(v).length > 0 : true;
    });
    if (busy) return;
    var d = new Date(Date.now() + 19800000), back = (d.getUTCDay() + 6) % 7;
    S.routeStart = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - back * 864e5).toISOString().slice(0, 10);
    put(KEY, S);
  })();

  function emit(S) { listeners.forEach(function (f) { try { f(S); } catch (e) {} }); }
  window.addEventListener('storage', function (e) { if (e.key === KEY) emit(load()); });

  /* The signpost at the top of the book, the plan and the worksheet: one line
     saying what the page is for (written into the page), then the same
     progress number as the learner home, which it links to. */
  var SP = {
    en: { of: '{n} of {of} steps done', parts: 'App chapters {a} of {an} · book chapters {b} of {bn} · tasks and look-backs {t} of {tn}', home: 'Your home' },
    hi: { of: '{of} mein se {n} steps ho gaye', parts: 'App ke chapters {an} mein se {a} · kitaab ke chapters {bn} mein se {b} · tasks aur look-backs {tn} mein se {t}', home: 'Aapka home' }
  };
  function fillT(t, o) { return String(t).replace(/\{(\w+)\}/g, function (_, k) { return o[k] != null ? o[k] : ''; }); }
  function signposts(S) {
    var els = document.querySelectorAll('[data-signpost]');
    if (!els.length) return;
    var r = summary(S);
    for (var i = 0; i < els.length; i++) {
      var el = els[i], L = SP[el.getAttribute('data-lang') === 'hi' ? 'hi' : 'en'];
      var box = el.querySelector('.sp-prog');
      if (!box) { box = document.createElement('a'); box.className = 'sp-prog'; el.appendChild(document.createTextNode(' ')); el.appendChild(box); }
      box.href = el.getAttribute('data-home') || '/app/#/';
      box.title = fillT(L.parts, { a: r.chapters.d, an: r.chapters.n, b: r.book.d, bn: r.book.n, t: r.tasks.d, tn: r.tasks.n });
      box.innerHTML = '';
      var bar = document.createElement('span'); bar.className = 'sp-bar'; bar.setAttribute('aria-hidden', 'true');
      var fillEl = document.createElement('i'); fillEl.style.width = r.pct + '%'; bar.appendChild(fillEl);
      var txt = document.createElement('span'); txt.className = 'sp-n'; txt.textContent = fillT(L.of, { n: r.done, of: r.total });
      /* a page that already shows this number (the worksheet) keeps only the link */
      if (el.hasAttribute('data-noprog')) { box.appendChild(document.createTextNode(L.home + ' \u2192')); continue; }
      box.appendChild(bar); box.appendChild(txt); box.appendChild(document.createTextNode(' · ' + L.home + ' \u2192'));
    }
  }
  function signpostStyle() {
    if (document.getElementById('sp-style')) return;
    var st = document.createElement('style'); st.id = 'sp-style';
    st.textContent = '.signpost{display:flex;flex-wrap:wrap;align-items:center;gap:var(--rj-s1) var(--rj-s3);margin:var(--rj-s2) 0 var(--rj-s4);padding:var(--rj-s3) var(--rj-s5);border:0;border-radius:var(--rj-r-l);background:var(--rj-surface);font-size:var(--rj-t-s);line-height:1.45}' +
      '.signpost .sp-what{flex:1 1 22rem;min-width:0}.signpost .sp-prog{display:inline-flex;flex-wrap:wrap;align-items:center;gap:var(--rj-s1) var(--rj-s2);min-width:0;max-width:100%;color:inherit;text-decoration:none;font-weight:600}.signpost .sp-n{white-space:nowrap}' +
      '.signpost .sp-prog:hover .sp-n{text-decoration:underline}.signpost .sp-bar{display:inline-block;width:5.5rem;height:.45rem;border-radius:var(--rj-r-pill);background:var(--rj-surface-2);overflow:hidden}' +
      '.signpost .sp-bar i{display:block;height:100%;background:var(--rj-accent)}';
    (document.head || document.documentElement).appendChild(st);
  }
  function startSignposts() {
    if (!document.querySelector('[data-signpost]')) return;
    signpostStyle(); signposts(load());
    listeners.push(signposts);
  }
  /* Draw it now when the signpost is already on the page (it sits above this
     script), so the line has its full height before a page scrolls to an
     anchor; otherwise once the page has loaded. */
  if (document.readyState !== 'loading' || document.querySelector('[data-signpost]')) startSignposts();
  else document.addEventListener('DOMContentLoaded', startSignposts);

  window.AIFZ_PROGRESS = {
    summary: summary,
    load: load, pull: function () { return pull().then(function (s) { try { signposts(s); } catch (e) {} return s; }); }, stepDone: stepDone, signedIn: function () { return me().then(function (u) { return !!u; }); },
    moved: MOVED,
    markRead: function (file) { return mark(function (S) { S.read = S.read || {}; if (!S.read[file]) S.read[file] = Date.now(); }); },
    unmarkRead: function (file, id) { return mark(function (S) { if (S.read) delete S.read[file]; if (S.steps && id) delete S.steps[id]; }); },
    /* a chapter marked done from the worksheet's "I've done it" (same field the app uses) */
    markDone: function (ch, on) { return mark(function (S) { S.done = S.done || {}; if (on === false) delete S.done[ch]; else S.done[ch] = true; }); },
    tick: function (id, on) { return mark(function (S) { S.steps = S.steps || {}; if (on === false) delete S.steps[id]; else if (!S.steps[id]) S.steps[id] = Date.now(); }); },
    /* restart the calendar: week 1 starts on day (YYYY-MM-DD); null goes back to the route's own dates */
    setStart: function (day) { return mark(function (S) { if (day) S.routeStart = day; else delete S.routeStart; }); },
    onChange: function (f) { listeners.push(f); }
  };
})();
