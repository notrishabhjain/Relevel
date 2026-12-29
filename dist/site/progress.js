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
  var stepDone = (function stepDone(step, S) {
  S = S || {};
  if (step.kind === 'chapter') return !!(S.done && S.done[step.ch]);
  if (step.kind === 'read' && S.read && S.read[step.book]) return true;
  return !!(S.steps && S.steps[step.id]);
});
  /* both routes' steps ([id, kind, chapter or book file]) and the one rule that
     counts them, from src/data/route.mjs, filled in by build.js */
  var ROUTE_STEPS = {"full":[["c:ch0","chapter","ch0"],["b:preface.html","read","preface.html"],["b:01-the-number-in-the-chat.html","read","01-the-number-in-the-chat.html"],["c:a1","chapter","a1"],["c:a1g","chapter","a1g"],["t:review-1","look",""],["b:02-four-questions-before-building.html","read","02-four-questions-before-building.html"],["c:a2","chapter","a2"],["b:03-asking-about-yesterday.html","read","03-asking-about-yesterday.html"],["c:a3","chapter","a3"],["t:tokens","try",""],["t:review-2","look",""],["b:04-who-else-is-standing-here.html","read","04-who-else-is-standing-here.html"],["c:a4s","chapter","a4s"],["c:a4","chapter","a4"],["b:05-choosing-what-not-to-do.html","read","05-choosing-what-not-to-do.html"],["c:a5","chapter","a5"],["t:conversation","try",""],["t:review-3","look",""],["b:06-a-plan-others-can-believe.html","read","06-a-plan-others-can-believe.html"],["c:a6","chapter","a6"],["b:07-writing-it-down.html","read","07-writing-it-down.html"],["c:a7","chapter","a7"],["t:postings","try",""],["t:review-4","look",""],["b:08-what-the-machine-is.html#1","read","08-what-the-machine-is.html"],["b:08-what-the-machine-is.html#2","read","08-what-the-machine-is.html"],["c:a8","chapter","a8"],["c:ch05","chapter","ch05"],["t:setup","try",""],["t:review-5","look",""],["b:09-the-first-conversation.html","read","09-the-first-conversation.html"],["c:chpy","chapter","chpy"],["c:ch1","chapter","ch1"],["t:review-6","look",""],["b:10-a-mind-with-no-memory.html","read","10-a-mind-with-no-memory.html"],["c:ch15b","chapter","ch15b"],["b:11-giving-instructions.html","read","11-giving-instructions.html"],["c:ch2","chapter","ch2"],["c:ch21","chapter","ch21"],["t:review-7","look",""],["b:12-knowing-whether-it-works.html","read","12-knowing-whether-it-works.html"],["c:ch22","chapter","ch22"],["c:ch23","chapter","ch23"],["b:13-sorting-and-summarising.html","read","13-sorting-and-summarising.html"],["c:ch24","chapter","ch24"],["t:post-key","try",""],["t:review-8","look",""],["c:ch25","chapter","ch25"],["b:14-too-long-to-read-at-once.html","read","14-too-long-to-read-at-once.html"],["c:ch3","chapter","ch3"],["b:15-finding-by-words.html","read","15-finding-by-words.html"],["c:ch4","chapter","ch4"],["t:gov-project","try",""],["t:review-9","look",""],["b:16-finding-by-meaning.html","read","16-finding-by-meaning.html"],["c:ch5","chapter","ch5"],["t:review-10","look",""],["b:17-how-good-is-good.html","read","17-how-good-is-good.html"],["c:ch6","chapter","ch6"],["t:review-11","look",""],["b:18-the-whole-machine.html","read","18-the-whole-machine.html"],["c:ch7","chapter","ch7"],["c:ch75","chapter","ch75"],["b:19-answers-a-program-can-use.html","read","19-answers-a-program-can-use.html"],["c:ch8","chapter","ch8"],["t:publish-v0","try",""],["t:review-12","look",""],["c:ch85","chapter","ch85"],["b:20-giving-the-machine-hands.html","read","20-giving-the-machine-hands.html"],["c:ch9","chapter","ch9"],["b:21-long-windows-careful-rooms.html","read","21-long-windows-careful-rooms.html"],["c:ch10","chapter","ch10"],["t:aloud-1","try",""],["t:review-13","look",""],["b:22-machines-that-think-first.html","read","22-machines-that-think-first.html"],["c:ch11","chapter","ch11"],["c:ch115","chapter","ch115"],["b:23-searching-better.html","read","23-searching-better.html"],["c:ch12","chapter","ch12"],["t:review-14","look",""],["b:24-when-the-page-gives-orders.html","read","24-when-the-page-gives-orders.html"],["c:ch13","chapter","ch13"],["b:25-grading-a-thousand-answers.html","read","25-grading-a-thousand-answers.html"],["c:ch14","chapter","ch14"],["c:ch145","chapter","ch145"],["t:post-attack","try",""],["t:review-15","look",""],["b:26-what-it-really-costs.html","read","26-what-it-really-costs.html"],["c:ch15","chapter","ch15"],["b:27-paper-photos-and-scans.html","read","27-paper-photos-and-scans.html"],["c:ch16","chapter","ch16"],["b:28-what-you-may-send.html","read","28-what-you-may-send.html"],["c:ch165","chapter","ch165"],["t:cv-lines","try",""],["t:review-16","look",""],["b:29-rules-risk-and-responsibility.html","read","29-rules-risk-and-responsibility.html"],["c:ch17","chapter","ch17"],["b:30-the-spec-for-a-thing-that-varies.html","read","30-the-spec-for-a-thing-that-varies.html"],["c:ch18","chapter","ch18"],["b:31-the-department-wants-it-too.html","read","31-the-department-wants-it-too.html"],["c:c1","chapter","c1"],["c:c2","chapter","c2"],["t:review-17","look",""],["b:32-build-buy-or-teach-it.html","read","32-build-buy-or-teach-it.html"],["c:ch185","chapter","ch185"],["c:c5","chapter","c5"],["c:ch19","chapter","ch19"],["b:33-designing-for-the-wrong-answer.html","read","33-designing-for-the-wrong-answer.html"],["c:ch20","chapter","ch20"],["c:ch205","chapter","ch205"],["t:conversations","try",""],["t:review-18","look",""],["b:34-the-plumbing-under-the-magic.html","read","34-the-plumbing-under-the-magic.html"],["c:ch8f","chapter","ch8f"],["c:ch9t","chapter","ch9t"],["b:35-choosing-a-model-on-your-own-cases.html","read","35-choosing-a-model-on-your-own-cases.html"],["c:ch9m","chapter","ch9m"],["t:review-19","look",""],["c:ch9g","chapter","ch9g"],["c:ch10c","chapter","ch10c"],["b:36-retrieval-that-survives-a-review.html","read","36-retrieval-that-survives-a-review.html"],["c:ch11r","chapter","ch11r"],["t:review-20","look",""],["b:37-workflows-agents-and-the-standard-plug.html","read","37-workflows-agents-and-the-standard-plug.html"],["c:ch12t","chapter","ch12t"],["c:ch13a","chapter","ch13a"],["c:ch13s","chapter","ch13s"],["c:ch13u","chapter","ch13u"],["t:post-agent","try",""],["t:review-21","look",""],["c:ch14p","chapter","ch14p"],["b:38-pages-pictures-and-voices.html","read","38-pages-pictures-and-voices.html"],["c:ch15mm","chapter","ch15mm"],["b:39-gates-traces-and-rollbacks.html","read","39-gates-traces-and-rollbacks.html"],["c:ch16e","chapter","ch16e"],["c:ch17o","chapter","ch17o"],["t:review-22","look",""],["b:40-assuming-the-worst.html","read","40-assuming-the-worst.html"],["c:ch18s","chapter","ch18s"],["b:41-a-product-not-a-demo.html","read","41-a-product-not-a-demo.html"],["c:ch19pm","chapter","ch19pm"],["c:ch20d","chapter","ch20d"],["c:c3","chapter","c3"],["t:aloud-2","try",""],["t:timed-prd","try",""],["t:review-23","look",""],["b:42-shipping-the-whole-thing.html","read","42-shipping-the-whole-thing.html"],["t:capstone-plan","try",""],["t:capstone-build","try",""],["t:review-24","look",""],["c:ch21cap","chapter","ch21cap"],["t:review-25","look",""],["b:43-who-pays-and-how-much.html","read","43-who-pays-and-how-much.html"],["c:b1","chapter","b1"],["b:44-how-people-find-it-and-stay.html","read","44-how-people-find-it-and-stay.html"],["c:b2","chapter","b2"],["b:45-counting-what-matters.html","read","45-counting-what-matters.html"],["c:b3","chapter","b3"],["b:46-tools-and-harness.html","read","46-tools-and-harness.html"],["c:b4","chapter","b4"],["c:b5","chapter","b5"],["b:47-real-people-real-use.html","read","47-real-people-real-use.html"],["c:b6","chapter","b6"],["b:48-the-night-it-leaked.html","read","48-the-night-it-leaked.html"],["c:c6","chapter","c6"],["t:portfolio","try",""],["t:review-26","look",""],["b:49-the-file-that-moves.html","read","49-the-file-that-moves.html"],["c:c7","chapter","c7"],["b:50-the-job.html","read","50-the-job.html"],["c:b7","chapter","b7"],["t:role-matrix","try",""],["t:case-study","try",""],["t:finish","try",""],["t:review-27","look",""],["t:exit-test","try",""],["t:interviews","try",""],["t:retro","try",""],["t:review-28","look",""]],"experienced":[["c:ch0","chapter","ch0"],["c:a1","chapter","a1"],["c:a1g","chapter","a1g"],["c:a2","chapter","a2"],["c:a3","chapter","a3"],["t:xreview-1","look",""],["c:a4s","chapter","a4s"],["c:a4","chapter","a4"],["c:a5","chapter","a5"],["c:a6","chapter","a6"],["c:a7","chapter","a7"],["t:xreview-2","look",""],["c:a8","chapter","a8"],["c:ch05","chapter","ch05"],["t:setup","try",""],["c:chpy","chapter","chpy"],["c:ch1","chapter","ch1"],["t:xreview-3","look",""],["c:ch15b","chapter","ch15b"],["c:ch2","chapter","ch2"],["c:ch21","chapter","ch21"],["c:ch22","chapter","ch22"],["c:ch23","chapter","ch23"],["t:xreview-4","look",""],["c:ch24","chapter","ch24"],["c:ch25","chapter","ch25"],["c:ch3","chapter","ch3"],["c:ch4","chapter","ch4"],["t:post-key","try",""],["t:xreview-5","look",""],["c:ch5","chapter","ch5"],["c:ch6","chapter","ch6"],["c:ch7","chapter","ch7"],["c:ch75","chapter","ch75"],["t:xreview-6","look",""],["c:ch8","chapter","ch8"],["c:ch85","chapter","ch85"],["c:ch9","chapter","ch9"],["c:ch10","chapter","ch10"],["t:xreview-7","look",""],["c:ch11","chapter","ch11"],["c:ch115","chapter","ch115"],["c:ch12","chapter","ch12"],["c:ch13","chapter","ch13"],["t:post-attack","try",""],["t:xreview-8","look",""],["c:ch14","chapter","ch14"],["c:ch145","chapter","ch145"],["c:ch15","chapter","ch15"],["c:ch16","chapter","ch16"],["c:ch165","chapter","ch165"],["c:c1","chapter","c1"],["t:xreview-9","look",""],["c:ch17","chapter","ch17"],["c:ch18","chapter","ch18"],["c:ch185","chapter","ch185"],["c:ch19","chapter","ch19"],["c:ch20","chapter","ch20"],["c:ch205","chapter","ch205"],["c:c2","chapter","c2"],["t:xreview-10","look",""],["c:ch8f","chapter","ch8f"],["c:ch9t","chapter","ch9t"],["c:ch9m","chapter","ch9m"],["c:ch9g","chapter","ch9g"],["c:ch10c","chapter","ch10c"],["c:ch11r","chapter","ch11r"],["c:c4","chapter","c4"],["t:xreview-11","look",""],["c:ch12t","chapter","ch12t"],["c:ch13a","chapter","ch13a"],["c:ch13s","chapter","ch13s"],["c:ch13u","chapter","ch13u"],["c:ch14p","chapter","ch14p"],["c:ch15mm","chapter","ch15mm"],["c:c7","chapter","c7"],["t:post-agent","try",""],["t:xreview-12","look",""],["c:ch16e","chapter","ch16e"],["c:ch17o","chapter","ch17o"],["c:ch18s","chapter","ch18s"],["c:ch19pm","chapter","ch19pm"],["c:ch20d","chapter","ch20d"],["c:c3","chapter","c3"],["t:xreview-13","look",""],["t:capstone-plan","try",""],["t:capstone-build","try",""],["c:c5","chapter","c5"],["t:xreview-14","look",""],["c:ch21cap","chapter","ch21cap"],["c:b1","chapter","b1"],["c:b2","chapter","b2"],["c:b3","chapter","b3"],["c:b4","chapter","b4"],["c:b5","chapter","b5"],["c:b6","chapter","b6"],["c:c6","chapter","c6"],["t:xreview-15","look",""],["c:b7","chapter","b7"],["c:c8","chapter","c8"],["t:role-matrix","try",""],["t:case-study","try",""],["t:exit-test","try",""],["t:interviews","try",""],["t:retro","try",""],["t:xreview-16","look",""]],"trackc":[["c:c4","chapter","c4"],["c:c8","chapter","c8"]]}, progressOf = (function progressOf(S, steps) {
  steps = steps || routeOf(S).STEPS;
  const g = { chapters: { d: 0, n: 0 }, book: { d: 0, n: 0 }, tasks: { d: 0, n: 0 } };
  let d = 0;
  steps.forEach(s => {
    const k = s.kind === 'chapter' ? 'chapters' : s.kind === 'read' ? 'book' : 'tasks';
    g[k].n++;
    if (stepDone(s, S)) { g[k].d++; d++; }
  });
  return { done: d, total: steps.length, pct: steps.length ? Math.round(d * 100 / steps.length) : 0, chapters: g.chapters, book: g.book, tasks: g.tasks };
});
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
  var MOVED = {"48-the-department-wants-it-too.html":"31-the-department-wants-it-too.html","31-build-buy-or-teach-it.html":"32-build-buy-or-teach-it.html","32-designing-for-the-wrong-answer.html":"33-designing-for-the-wrong-answer.html","33-the-plumbing-under-the-magic.html":"34-the-plumbing-under-the-magic.html","34-choosing-a-model-on-your-own-cases.html":"35-choosing-a-model-on-your-own-cases.html","35-retrieval-that-survives-a-review.html":"36-retrieval-that-survives-a-review.html","36-workflows-agents-and-the-standard-plug.html":"37-workflows-agents-and-the-standard-plug.html","37-pages-pictures-and-voices.html":"38-pages-pictures-and-voices.html","38-gates-traces-and-rollbacks.html":"39-gates-traces-and-rollbacks.html","39-assuming-the-worst.html":"40-assuming-the-worst.html","40-a-product-not-a-demo.html":"41-a-product-not-a-demo.html","41-shipping-the-whole-thing.html":"42-shipping-the-whole-thing.html","42-who-pays-and-how-much.html":"43-who-pays-and-how-much.html","43-how-people-find-it-and-stay.html":"44-how-people-find-it-and-stay.html","44-counting-what-matters.html":"45-counting-what-matters.html","45-tools-and-harness.html":"46-tools-and-harness.html","46-real-people-real-use.html":"47-real-people-real-use.html","49-the-night-it-leaked.html":"48-the-night-it-leaked.html","50-the-file-that-moves.html":"49-the-file-that-moves.html","47-the-job.html":"50-the-job.html"}, moveTicks = (function moveTicks(S, MOVED) {
  var moved = false;
  [['read', ''], ['steps', 'b:']].forEach(function (x) {
    var o = S && S[x[0]]; if (!o || typeof o !== 'object') return;
    Object.keys(MOVED).forEach(function (f) {
      var a = x[1] + f, b = x[1] + MOVED[f];
      if (!(a in o)) return;
      if (o[a] && !o[b]) o[b] = o[a];
      delete o[a]; moved = true;
    });
  });
  return moved;
});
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
