/* Client script for /plan/. Inlined into the page by plan/build.mjs.

   Three jobs:
   1. Tabs: Plan, Build, Curriculum are panels of one page. Any #anchor opens the panel it lives in.
   2. Route progress: every step on the week cards is a step of the route
      (src/data/route.mjs). Its tick comes from the one shared progress record
      (/progress.js): chapters marked complete in the playbook, book chapters
      read in the book, and tries and look-backs ticked here or there.
   3. Notes: a link and a note per week, the monthly reviews and the parking
      lot. Saved in this browser always; also to your account when signed in. */
(function () {
  'use strict';
  var KEY = 'aipm-plan-v1', P = window.AIFZ_PROGRESS || null;
  var LEVELS = [
    'On schedule. Do the step marked next.',
    'About a week behind the dates. That is fine: carry on from the first open step, and never miss twice.',
    'About two weeks behind. Keep going from the first open step; make the days small rather than skipping any.',
    'Three or more weeks behind. Decide on purpose: carry on and move the end date, or do the next month on a first pass only. Do not drift quietly.'
  ];
  var LEVEL_NAMES = ['On schedule', '1 week behind', '2 weeks behind', '3+ weeks behind'];

  /* the same script runs on /plan/ and /plan/hi/ */
  var HI = /^hi/.test(document.documentElement.lang);
  function L(en, hi) { return HI ? hi : en; }
  if (HI) {
    LEVELS = ['Samay par. Jis step par “next” likha hai, woh kijiye.',
      'Tareekhon se lagbhag ek hafta peechhe. Koi baat nahi: pehle khule step se aage badhiye, aur do baar kabhi mat chookiye.',
      'Lagbhag do hafte peechhe. Pehle khule step se chalte rahiye; din chhote kijiye, step mat chhodiye.',
      'Teen ya zyaada hafte peechhe. Soch-samajhkar tay kijiye: chalte rahiye aur ant badhaiye, ya agla mahina sirf first pass. Chupchaap mat bhatakiye.'];
    LEVEL_NAMES = ['Samay par', '1 hafta peechhe', '2 hafte peechhe', '3+ hafte peechhe'];
  }

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---------- tabs and anchors ---------- */
  var TABS = { plan: 1, build: 1, curriculum: 1 };
  function activate(tab) {
    $$('[data-tab]').forEach(function (p) { var on = p.getAttribute('data-tab') === tab; p.classList.toggle('on', on); p.hidden = !on; });
    $$('header.bar a[data-go]').forEach(function (a) {
      if (a.getAttribute('data-go') === tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }
  function route(initial) {
    var id = ''; try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) { id = ''; }
    var tab = 'plan', el = null;
    if (TABS[id]) tab = id;
    else if (id) {
      el = document.getElementById(id);
      var p = el && el.closest('[data-tab]');
      if (p) tab = p.getAttribute('data-tab');
    }
    activate(tab);
    if (el) {
      var own = el.querySelector(':scope > details'); if (own) own.open = true;
      for (var d = el.closest('details'); d; d = d.parentElement && d.parentElement.closest('details')) d.open = true;
      el.scrollIntoView();
      el.classList.add('flash');
      setTimeout(function () { el.classList.remove('flash'); }, 1600);
    } else if (!initial || TABS[id]) window.scrollTo(0, 0);
  }

  /* ---------- notes, reviews and parking lot ---------- */
  var state = { weeks: {}, gates: {}, parking: {} };
  function load() {
    try { var s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.weeks) state = { weeks: s.weeks || {}, gates: s.gates || {}, parking: s.parking || {} }; } catch (e) { }
  }
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { } }
  function mergeInto(a, b) {
    var out = { weeks: {}, gates: {}, parking: {} };
    ['weeks', 'gates', 'parking'].forEach(function (part) {
      var keys = {}; Object.keys(a[part] || {}).concat(Object.keys(b[part] || {})).forEach(function (k) { keys[k] = 1; });
      Object.keys(keys).forEach(function (k) {
        var p = (a[part] || {})[k], q = (b[part] || {})[k];
        out[part][k] = !p ? q : !q ? p : ((q.u || 0) >= (p.u || 0) ? q : p);
      });
    });
    return out;
  }
  function wk(n) { return state.weeks[n] || {}; }

  /* ---------- route progress ---------- */
  var S = P ? P.load() : {};
  var WEEKS = $$('article.wk').length || 28;
  function stepOf(li) {
    return { id: li.getAttribute('data-step'), kind: li.getAttribute('data-kind'), ch: li.getAttribute('data-ch') || undefined,
      book: li.getAttribute('data-book') || undefined, part: li.getAttribute('data-part') ? +li.getAttribute('data-part') : undefined };
  }
  function isDone(li) { return P ? P.stepDone(stepOf(li), S) : false; }
  function weekDone(n) {
    var lis = $$('article.wk[data-week="' + n + '"] li.st'), d = 0;
    lis.forEach(function (li) { if (isDone(li)) d++; });
    return { done: d, of: lis.length };
  }
  function firstOpen() {
    var all = $$('li.st');
    for (var i = 0; i < all.length; i++) if (!isDone(all[i])) return all[i];
    return null;
  }

  /* ---------- dates and status ---------- */
  function istToday() { var d = new Date(Date.now() + 19800000); return d.toISOString().slice(0, 10); }
  /* Week 1 starts on the route's own date, or on the day you restarted the
     calendar from (routeStart in the shared progress record, set below, in the
     playbook's route page, or on another device). */
  function originalStart() { var a = $('article.wk[data-week="1"]'); return a ? a.getAttribute('data-start') : '2026-10-19'; }
  function startDate() {
    var v = S && S.routeStart;
    return typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(Date.parse(v + 'T00:00:00Z')) ? v : originalStart();
  }
  function currentWeek() {
    var idx = Math.floor((Date.parse(istToday()) - Date.parse(startDate())) / 86400000);
    return idx < 0 ? 0 : Math.min(WEEKS + 1, Math.floor(idx / 7) + 1);
  }
  function fmtDay(ms, year) {
    var o = { day: 'numeric', month: 'short', timeZone: 'UTC' }; if (year) o.year = 'numeric';
    return new Date(ms).toLocaleDateString('en-GB', o);
  }
  /* "4 Nov – 10 Nov" for weeks a..b; with the year for a month */
  function datesOf(a, b, withYear) {
    var s0 = Date.parse(startDate() + 'T00:00:00Z'), x = s0 + (a - 1) * 7 * 86400000, y = s0 + (b * 7 - 1) * 86400000;
    var ya = new Date(x).getUTCFullYear(), yb = new Date(y).getUTCFullYear();
    return withYear ? fmtDay(x) + (ya !== yb ? ' ' + ya : '') + ' – ' + fmtDay(y) + ' ' + yb : fmtDay(x, ya !== yb) + ' – ' + fmtDay(y, ya !== yb);
  }
  /* Put every printed date on the restart date, or back on the original ones. */
  function redate() {
    var custom = startDate() !== originalStart();
    function set(el, text) {
      if (!el.hasAttribute('data-orig')) el.setAttribute('data-orig', el.textContent);
      el.textContent = custom ? text : el.getAttribute('data-orig');
    }
    $$('[data-w]').forEach(function (el) { var n = +el.getAttribute('data-w'); set(el, datesOf(n, n)); });
    $$('[data-m]').forEach(function (el) { var r = el.getAttribute('data-m').split('-'); set(el, datesOf(+r[0], +r[1], true) + '.'); });
    $$('[data-g]').forEach(function (el) { var r = el.getAttribute('data-g').split('-'); set(el, datesOf(+r[0], +r[1], true).split(' – ')[1]); });
    /* the Plan tab's title carries the whole span: "(19 Oct 2026 – 2 May 2027)" */
    var h1 = $('[data-tab="plan"] h1');
    if (h1) { var t0 = h1.getAttribute('data-orig') || h1.textContent; set(h1, t0.replace(/\([^()]*\)\s*$/, '(' + datesOf(1, WEEKS, true) + ')')); }
    var box = $('#restart'); if (!box) return;
    if (!P) { box.hidden = true; return; }
    var sum = $('summary', box), undo = $('#rs-undo'), inp = $('#rs-date');
    if (sum) sum.textContent = L('Restart the calendar', 'Calendar dobara shuru kijiye') + (custom ? L(' · week 1 started on ', ' · week 1 shuru hua ') + fmtDay(Date.parse(startDate() + 'T00:00:00Z'), true) : '');
    if (undo) { undo.hidden = !custom; undo.textContent = L('Back to the original dates (', 'Purani tareekhein wapas (') + fmtDay(Date.parse(originalStart() + 'T00:00:00Z'), true) + ')'; }
    if (inp && !inp.value) inp.value = istToday();
  }
  function summary() {
    var cur = currentWeek(), complete = 0, stepsDone = 0, steps = 0, n;
    for (n = 1; n <= WEEKS; n++) { var w = weekDone(n); steps += w.of; stepsDone += w.done; if (w.of && w.done === w.of) complete++; }
    var fo = firstOpen(), at = fo ? +fo.closest('article.wk').getAttribute('data-week') : WEEKS + 1;
    var behind = cur >= 1 && cur <= WEEKS ? Math.max(0, cur - at) : 0;
    return { cur: cur, at: at, complete: complete, stepsDone: stepsDone, steps: steps, behind: behind, level: Math.min(3, behind), next: fo };
  }
  function DONE_MSG() { return L('Every step is done. Well done. Claim your certificate, then keep the three-hours-a-week loop from the Curriculum tab.', 'Har step ho gaya. Shabaash. Apna certificate lijiye, phir Curriculum tab wala hafte ke teen ghante ka loop rakhiye.'); }
  function renderStatus() {
    var box = $('#status'); if (!box) return;
    var s = summary(), cells = '', n, head, msg, lvl = s.level;
    for (n = 1; n <= WEEKS; n++) {
      var w = weekDone(n), cls = 'cell';
      if (w.of && w.done === w.of) cls += ' shipped'; else if (n < s.cur) cls += ' missed'; else if (w.done) cls += ' partial';
      if (n === s.cur) cls += ' current';
      cells += '<a class="' + cls + '" href="#w' + n + '" title="' + L('Week ' + n + ': ' + w.done + ' of ' + w.of + ' steps', 'Hafta ' + n + ': ' + w.of + ' mein se ' + w.done + ' steps') + '">' + n + '</a>';
    }
    if (s.cur === 0) {
      var sd = Date.parse(startDate() + 'T00:00:00Z');
      head = L('Starts ', 'Shuru: ') + fmtDay(sd);
      msg = L('The route starts on ', 'Route shuru hoga: ') + new Date(sd).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) + '.';
      lvl = 0;
    }
    else if (s.cur > WEEKS) { head = L('Route window over', 'Route ka samay poora'); msg = s.next ? L('The ' + WEEKS + ' weeks are over, but steps are still open. Carry on from the first one; the route never closes.', WEEKS + ' hafte poore ho gaye, par kuch steps khule hain. Pehle wale se aage badhiye; route kabhi band nahi hota.') : DONE_MSG(); lvl = 0; }
    else { head = L('Week ' + s.cur + ' of ' + WEEKS, 'Hafta ' + s.cur + ' / ' + WEEKS); msg = s.next ? LEVELS[lvl] : DONE_MSG(); }
    var nx = s.next ? s.next.querySelector('a, b') : null;
    var nextLine = s.next ? '<p class="msg">' + L('Next step (week ' + s.at + '): ', 'Agla step (hafta ' + s.at + '): ') + (nx && nx.tagName === 'A' ? '<a href="' + esc(nx.getAttribute('href')) + '">' + esc(nx.textContent) + '</a>' : esc(nx ? nx.textContent : '')) + '</p>' : '<p class="msg"><a href="../app/#/certificate">' + L('Open your certificate', 'Apna certificate kholiye') + '</a></p>';
    var jump = s.at >= 1 && s.at <= WEEKS ? '<a class="jump" href="#w' + s.at + '">' + L('Open the week you are on', 'Jis hafte par hain use kholiye') + '</a>' : '';
    box.innerHTML =
      '<div class="row"><div class="stat"><span class="v">' + esc(head) + '</span>' + jump + '</div>' +
      '<div class="stat"><span class="v">' + s.stepsDone + '<small> / ' + s.steps + '</small></span><span class="k">' + L('Steps done', 'Steps ho gaye') + '</span></div>' +
      '<div class="stat"><span class="v">' + s.complete + '</span><span class="k">' + L('Weeks complete', 'Hafte poore') + '</span></div>' +
      '<div class="stat"><span class="v">' + (s.at > WEEKS ? '–' : s.at) + '</span><span class="k">' + L('Week you are on', 'Aapka hafta') + '</span></div>' +
      '<span class="pill lvl-' + lvl + '">' + (s.cur >= 1 && s.cur <= WEEKS ? LEVEL_NAMES[lvl] : L('Not running', 'Chalu nahi')) + '</span></div>' +
      '<p class="msg lvl-' + lvl + '">' + esc(msg) + '</p>' + nextLine +
      '<div class="strip" aria-label="' + L('Weekly progress strip', 'Hafton ki progress') + '">' + cells + '</div>' +
      '<div class="legend"><span><i class="sh"></i>' + L('Complete', 'Poora') + '</span><span><i class="pa"></i>' + L('Started', 'Shuru') + '</span><span><i class="mi"></i>' + L('Behind the dates', 'Tareekh se peechhe') + '</span><span><i class="cu"></i>' + L('This week', 'Yeh hafta') + '</span></div>';
  }

  /* ---------- the controls on the page ---------- */
  function setVal(el, v) { if (document.activeElement !== el && el.value !== v) el.value = v; }
  function applyControls() {
    var cur = currentWeek(), fo = firstOpen();
    $$('li.st').forEach(function (li) {
      var d = isDone(li), box = $('input[data-step-box]', li);
      if (box) box.checked = d;
      li.classList.toggle('done', d);
      li.classList.toggle('next', li === fo);
    });
    $$('article.wk').forEach(function (a) {
      var n = +a.getAttribute('data-week'), d = wk(n), w = weekDone(n);
      $$('input[data-f]', a).forEach(function (i) { setVal(i, d[i.getAttribute('data-f')] || ''); });
      var complete = w.of && w.done === w.of;
      a.classList.toggle('shipped', complete);
      a.classList.toggle('current', n === cur);
      a.classList.toggle('missed', n < cur && !complete);
      var ws = $('.wstate', a); if (ws) ws.textContent = L(w.done + ' of ' + w.of + ' steps', w.of + ' mein se ' + w.done + ' steps');
      var lk = $('.shiplink', a);
      if (lk) lk.innerHTML = d.link && /^https?:\/\//i.test(d.link) ? '<a href="' + esc(d.link) + '" target="_blank" rel="noopener noreferrer">' + esc(d.link) + '</a>' : '';
    });
    $$('details.month').forEach(function (m) {
      var from = +m.getAttribute('data-from'), to = +m.getAttribute('data-to'), c = 0;
      for (var i = from; i <= to; i++) { var w = weekDone(i); if (w.of && w.done === w.of) c++; }
      var s = $('.count', m); if (s) s.textContent = L(c + ' of ' + (to - from + 1) + ' weeks complete', (to - from + 1) + ' mein se ' + c + ' hafte poore');
    });
    var passed = 0;
    $$('div.gate').forEach(function (g) {
      var id = g.getAttribute('data-gate'), d = state.gates[id] || {};
      if (d.passed) passed++;
      $$('input[data-f]', g).forEach(function (i) {
        var f = i.getAttribute('data-f');
        if (i.type === 'checkbox') i.checked = !!d[f]; else setVal(i, d[f] || '');
      });
    });
    var gc = $('#gate-count'); if (gc) gc.textContent = L(passed + ' of 6 reviewed', '6 mein se ' + passed + ' review ho gaye');
    renderParking();
    redate();
    renderStatus();
  }
  function renderParking() {
    var box = $('#parking-list'); if (!box) return;
    var items = Object.keys(state.parking).filter(function (k) { return !state.parking[k].del; })
      .map(function (k) { return { id: k, text: state.parking[k].text, u: state.parking[k].u || 0 }; })
      .sort(function (a, b) { return b.u - a.u; });
    box.innerHTML = items.length
      ? '<ul class="plist">' + items.map(function (p) { return '<li><span>' + esc(p.text) + '</span><button type="button" class="quiet" data-del="' + esc(p.id) + '">' + L('Remove', 'Hataiye') + '</button></li>'; }).join('') + '</ul>'
      : '<p class="empty">' + L('Nothing parked. When a new idea, course or tool shows up, write it here and go back to the route.', 'Yahan kuch nahi hai. Koi naya idea, course ya tool dikhe to yahan likhiye aur route par laut jaaiye.') + '</p>';
    var c = $('#parking-count'); if (c) c.textContent = items.length + L(' parked', ' rakhe hue');
  }

  function touch(part, key, patch) {
    var cur = state[part][key] || {};
    var next = {}; Object.keys(cur).forEach(function (k) { next[k] = cur[k]; });
    Object.keys(patch).forEach(function (k) { next[k] = patch[k]; });
    next.u = Date.now();
    state[part][key] = next;
    persist(); applyControls(); schedulePush();
  }
  document.addEventListener('change', function (ev) {
    var t = ev.target; if (!t || !t.getAttribute) return;
    if (t.hasAttribute('data-step-box')) {
      var li = t.closest('li.st'), st = stepOf(li);
      if (!P) return;
      var on = t.checked, done;
      if (st.kind === 'read' && !st.part) done = on ? P.markRead(st.book) : P.unmarkRead(st.book, st.id);
      else done = P.tick(st.id, on);
      S = P.load(); applyControls();
      done.then(function (x) { S = x || P.load(); applyControls(); });
      return;
    }
    var f = t.getAttribute('data-f');
    if (!f) return;
    var patch = {}; patch[f] = t.type === 'checkbox' ? t.checked : t.value.trim();
    var a = t.closest('article.wk'), g = t.closest('div.gate');
    if (a) touch('weeks', +a.getAttribute('data-week'), patch);
    else if (g) touch('gates', g.getAttribute('data-gate'), patch);
  });
  /* restart the calendar */
  document.addEventListener('click', function (ev) {
    var t = ev.target; if (!t || !P) return;
    if (t.id === 'rs-go') {
      var v = ($('#rs-date') || {}).value || '';
      if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return;
      if (!confirm(L('Week 1 will start on ', 'Week 1 shuru hoga: ') + fmtDay(Date.parse(v + 'T00:00:00Z'), true) + L('. Your ticks and notes stay as they are; only the dates move.', '. Aapke ticks aur notes waise hi rahenge; sirf tareekhein khisakengi.'))) return;
      var day = v === originalStart() ? null : v;
      P.setStart(day).then(function (x) { S = x || P.load(); applyControls(); });
      S = P.load(); applyControls();
    } else if (t.id === 'rs-undo') {
      P.setStart(null).then(function (x) { S = x || P.load(); applyControls(); });
      S = P.load(); applyControls();
    }
  });
  document.addEventListener('click', function (ev) {
    var t = ev.target; if (!t || !t.closest) return;
    var del = t.closest('[data-del]');
    if (del) { touch('parking', del.getAttribute('data-del'), { del: true }); return; }
    if (t.id === 'park-add') addParking();
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Enter' && ev.target && ev.target.id === 'park-input') { ev.preventDefault(); addParking(); }
  });
  function addParking() {
    var i = $('#park-input'); if (!i || !i.value.trim()) return;
    var id = 'p' + Date.now().toString(36);
    touch('parking', id, { text: i.value.trim().slice(0, 300) });
    i.value = '';
  }

  /* ---------- sync with the account (only when the site has an API) ---------- */
  var api = { ok: false, user: null, shareId: null, timer: null, busy: false, again: false };
  function setSync(text, cls) { var s = $('#sync-text'); if (s) { s.textContent = text; s.className = cls || ''; } }
  function call(path, opts) {
    opts = opts || {}; opts.credentials = 'same-origin';
    opts.headers = Object.assign({ 'x-aifz': '1' }, opts.headers || {});
    if (opts.body && typeof opts.body !== 'string') { opts.headers['content-type'] = 'application/json'; opts.body = JSON.stringify(opts.body); }
    return fetch(path, opts).then(function (r) { return r.json().catch(function () { return {}; }).then(function (b) { return { status: r.status, body: b }; }); });
  }
  function renderSync() {
    var bar = $('#sync'); if (!bar) return;
    var share = '';
    if (api.user) {
      var url = api.shareId ? location.origin + '/api/plan-status?id=' + api.shareId : '';
      share = '<label class="chk"><input type="checkbox" id="share-on"' + (api.shareId ? ' checked' : '') + '><span>' + L('Let my check-ins read a counts-only summary', 'Mere check-ins ko sirf ginti wala saar padhne dijiye') + '</span></label>' +
        (url ? '<p class="small">Link for the check-in: <code>' + esc(url) + '</code> It shows week numbers and step counts only, never your links or notes. Untick to turn it off.</p>' : '');
    }
    var who = api.user ? L('Synced to your account as @', 'Aapke account se juda: @') + esc(api.user.login) + '.' :
      api.ok ? (window.AIFZ_API ? 'To keep your route and notes on every device, sign in with GitHub from the app\u2019s <a href="../app/#/data">My data and backups</a> page.'
        : L('<a href="../api/auth/login?next=/plan/">Sign in with GitHub</a> to keep your route and notes on every device.', '<a href="../api/auth/login?next=/plan/hi/">GitHub se sign in kijiye</a>, taaki route aur notes har device par rahein.')) : '';
    bar.innerHTML = '<div class="row"><span id="sync-text">' + (api.user ? L('Saved.', 'Save ho gaya.') : L('Saved in this browser only.', 'Sirf is browser mein save hai.')) + '</span> <span>' + who + '</span></div>' + share +
      '<div class="row small"><button type="button" class="quiet" id="exp">' + L('Download backup', 'Backup download kijiye') + '</button> <label class="quiet filebtn">' + L('Restore backup', 'Backup wapas laaiye') + '<input type="file" id="imp" accept="application/json" hidden></label></div>';
  }

  /* (The daily 12:00 reminder was switched off on 10 Nov 2026; there is no bell.) */
  function schedulePush() {
    if (!api.user) return;
    setSync(L('Saving…', 'Save ho raha hai…'));
    clearTimeout(api.timer); api.timer = setTimeout(push, 700);
  }
  function push() {
    if (api.busy) { api.again = true; return; }
    api.busy = true;
    call('../api/plan', { method: 'PUT', body: { data: state } }).then(function (r) {
      api.busy = false;
      if (r.status === 200 && r.body.data) {
        state = mergeInto(state, r.body.data); persist(); applyControls(); setSync(L('Saved to your account.', 'Aapke account mein save ho gaya.'));
      } else setSync(L('Could not reach your account. Changes are kept in this browser.', 'Account tak nahi pahunch sake. Badlaav is browser mein rakhe hain.'), 'warn');
      if (api.again) { api.again = false; schedulePush(); }
    }, function () { api.busy = false; setSync(L('Offline. Changes are kept in this browser.', 'Offline. Badlaav is browser mein rakhe hain.'), 'warn'); });
  }
  document.addEventListener('change', function (ev) {
    var t = ev.target; if (!t) return;
    if (t.id === 'share-on') {
      call('../api/plan', { method: 'POST', body: { share: t.checked } }).then(function (r) {
        if (r.status === 200) { api.shareId = r.body.shareId || null; renderSync(); }
      });
    } else if (t.id === 'imp' && t.files && t.files[0]) {
      var fr = new FileReader();
      fr.onload = function () {
        try { var d = JSON.parse(fr.result); state = mergeInto(state, d); persist(); applyControls(); schedulePush(); setSync(L('Backup restored.', 'Backup wapas aa gaya.')); }
        catch (e) { setSync(L('That file is not a tracker backup.', 'Yeh file tracker ka backup nahi hai.'), 'warn'); }
      };
      fr.readAsText(t.files[0]);
    }
  });
  document.addEventListener('click', function (ev) {
    if (ev.target && ev.target.id === 'exp') {
      var b = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'ai-pm-plan-progress.json';
      document.body.appendChild(a); a.click(); a.remove();
    }
  });
  function startSync() {
    call('../api/me').then(function (r) {
      if (r.status !== 200 || !('user' in r.body)) { renderSync(); return; }
      api.ok = true; api.user = r.body.user;
      if (!api.user) { renderSync(); return; }
      call('../api/plan').then(function (g) {
        if (g.status === 200) {
          api.shareId = g.body.shareId || null;
          state = mergeInto(g.body.data || {}, state); persist(); applyControls();
        }
        renderSync(); push();
      });
    }, function () { renderSync(); });
  }

  /* ---------- go ---------- */
  load();
  document.documentElement.classList.add('js');
  applyControls(); renderSync(); route(true);
  /* the shared record may be newer in the account, or change in another tab */
  if (P) {
    P.pull().then(function (x) { S = x || P.load(); applyControls(); }, function () {});
    P.onChange(function (x) { S = x || P.load(); applyControls(); });
  }
  window.addEventListener('hashchange', function () { route(false); });
  var cm = $('details.month[data-from]');
  $$('details.month').forEach(function (m) {
    var c = summary().at; if (c > WEEKS) c = currentWeek();
    if (c >= +m.getAttribute('data-from') && c <= +m.getAttribute('data-to')) m.open = true;
  });
  if (cm && !$('details.month[open]')) cm.open = true;
  /* the week you are on is the one that is open */
  if (!location.hash || TABS[location.hash.slice(1)]) { var wk0 = $('#w' + Math.min(summary().at, WEEKS) + ' > details'); if (wk0) wk0.open = true; }
  startSync();
})();
