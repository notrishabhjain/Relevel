/* The week trail: what to study now, and nothing else (Dec 2026).

   The learner's ask: "focus on what is there to study at this point of time,
   depicted in an illustrative manner, not as a list, interactive at every
   step". So the home of the app and the worksheet both open on this one
   picture of the current week:

     - a winding trail with one stop per step of the week, each stop a drawing
       (lesson, story, try, look back), ticked when done, with a pin on the
       stop you are at;
     - under it, the stop you picked, worked in place: the things you will be
       able to do (tap the ones you can already do), the stop's own figure to
       step through, a warm-up question that answers back, or your guess
       before you read, or three short look-back answers;
     - one button to open the lesson, one to say it is done and walk on.

   Future weeks, the topic map and the chapter outline stay out of sight
   until asked for. Both pages give it the same shape of data:

     TRAIL.mount(box, {
       lang: 'en' | 'hi',
       week: { n, title, why, ship },
       stops: [{ id, kind: chapter|read|try|look, title, mins, what, done, href }],
       info: stop -> { goals: [html], fig: id, quiz: { q, opts, a, why }, pred: { ask, reveal }, summary },
       onDone: (stop, on) -> void      // the page marks it, then mounts again
       goClass, doneClass              // extra classes for the two buttons
       compact                         // the app's Today page: a slim strip of stops and one
                                       // "Up next" card; the worksheet keeps the full trail
     })

   Goal ticks, warm-up answers and notes are this browser's own: they help
   you, they are not progress, so they never move a count. */
(function () {
  'use strict';
  if (window.TRAIL) return;
  var KEY = 'aifz-trail-v1';
  var UI = {
    en: {
      thisWeek: 'This week', week: 'Week', stopOf: 'Stop {i} of {n}', here: 'You are here',
      kinds: { chapter: 'Lesson', read: 'Story', try: 'Try it', look: 'Look back' },
      open: { chapter: 'Open the lesson', read: 'Read the story', try: 'Open it', look: 'Open this week' },
      doneNext: 'I’ve done it: next stop', notDone: 'Mark as not done', doneTag: 'Done',
      goals: 'After this stop you can', goalsTip: 'Tap each one you can already do.', goalsGot: 'You can already do {n} of {of}.',
      warm: 'Warm-up: one question', warmTip: 'Pick an answer. A wrong guess is fine: it shows what to watch for.',
      right: 'Right.', wrong: 'Not quite.', why: 'Why', again: 'Try again',
      pred: 'Before you start: your guess', predPh: 'Your guess, in a line or two', reveal: 'Show what most people find',
      pic: 'The idea in one picture', story: 'What happens in this story',
      look: ['What made sense this week?', 'What did not, yet?', 'One question to carry into next week'], lookTip: 'Three short answers. They stay on this device.',
      ship: 'By the end of this week you will have', progress: '{d} of {n} stops done',
      weekDone: 'Week {n} is done. Well done.', weekDoneTip: 'Your next week opens as soon as you start its first stop.',
      marked: 'Marked as done:', undo: 'Undo', prev: 'Previous stop', next: 'Next stop', min: 'min', h: 'h', trail: 'The stops of this week',
      keep: 'You keep', fresh: 'New in this topic', freshGo: 'Open in the app', ask: 'Take it to work: three questions for your team',
      upNext: 'Up next', later: 'Later this week', lookUp: 'Write your three lines here', warmUp: 'Warm up with one question first', predUp: 'Before you start, make a guess', optional: 'optional'
    },
    hi: {
      thisWeek: 'Is hafte', week: 'Hafta', stopOf: 'Stop {i} / {n}', here: 'Aap yahan hain',
      kinds: { chapter: 'Lesson', read: 'Kahani', try: 'Karke dekhiye', look: 'Peechhe dekhiye' },
      open: { chapter: 'Lesson kholiye', read: 'Kahani padhiye', try: 'Kholiye', look: 'Yeh hafta kholiye' },
      doneNext: 'Ho gaya: agla stop', notDone: 'Abhi nahi hua', doneTag: 'Ho gaya',
      goals: 'Is stop ke baad aap kar payenge', goalsTip: 'Jo aap pehle se kar sakte hain, us par tap kijiye.', goalsGot: '{of} mein se {n} aap pehle se kar sakte hain.',
      warm: 'Warm-up: ek sawaal', warmTip: 'Ek jawab chuniye. Galat guess bhi theek hai: usse pata chalta hai kis cheez par dhyan dena hai.',
      right: 'Sahi.', wrong: 'Poora sahi nahi.', why: 'Kyon', again: 'Phir se try kijiye',
      pred: 'Shuru karne se pehle: aapka guess', predPh: 'Aapka guess, ek-do line mein', reveal: 'Dekhiye zyada log kya paate hain',
      pic: 'Idea ek picture mein', story: 'Is kahani mein kya hota hai',
      look: ['Is hafte kya samajh aaya?', 'Kya abhi tak samajh nahi aaya?', 'Agle hafte ke liye ek sawaal'], lookTip: 'Teen chhote jawab. Yeh isi device par rehte hain.',
      ship: 'Is hafte ke end tak aapke paas hoga', progress: '{n} mein se {d} stop ho gaye',
      weekDone: 'Hafta {n} poora hua. Shabaash.', weekDoneTip: 'Agla hafta uska pehla stop shuru karte hi khul jaata hai.',
      marked: 'Ho gaya mark kiya:', undo: 'Undo', prev: 'Pichhla stop', next: 'Agla stop', min: 'min', h: 'ghante', trail: 'Is hafte ke stop',
      keep: 'Aapke paas rahega', fresh: 'Is topic mein naya', freshGo: 'App mein kholiye', ask: 'Kaam par le jaaiye: team ke liye teen sawaal',
      upNext: 'Aage yeh', later: 'Is hafte baad mein', lookUp: 'Apni teen lines yahan likhiye', warmUp: 'Pehle ek sawaal se warm-up kijiye', predUp: 'Shuru karne se pehle ek guess lagaiye', optional: 'optional'
    }
  };
  var KIND_IC = { read: 'book', look: 'loop' };

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  /* course text keeps a little inline markup (<strong>, <em>, <code>) and nothing else */
  function rich(s) { return String(s == null ? '' : s).replace(/<(?!\/?(strong|em|code|b|i)>)[^>]*>/g, ''); }
  function fill(s, o) { return String(s).replace(/\{(\w+)\}/g, function (_, k) { return o[k] != null ? o[k] : ''; }); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function store() { try { var s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && typeof s === 'object') return { g: s.g || {}, q: s.q || {}, n: s.n || {} }; } catch (e) { } return { g: {}, q: {}, n: {} }; }
  function keep(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { } }
  function icon(name, cls) { return window.FIGS && window.FIGS.iconSvg ? window.FIGS.iconSvg(name, cls) : ''; }
  function pickIcon(st) { return KIND_IC[st.kind] || (window.FIGS && window.FIGS.pick ? window.FIGS.pick(st.title) : 'idea'); }
  function mins(m, L) { return !m ? '' : m >= 90 ? (Math.round(m / 30) / 2) + ' ' + L.h : m + ' ' + L.min; }
  function r1(x) { return Math.round(x * 10) / 10; }

  /* a smooth line through the stops (Catmull-Rom as cubic curves) */
  function curve(pts) {
    if (!pts.length) return '';
    var d = 'M' + r1(pts[0].x) + ' ' + r1(pts[0].y);
    for (var i = 1; i < pts.length; i++) {
      var p0 = pts[i - 2] || pts[i - 1], p1 = pts[i - 1], p2 = pts[i], p3 = pts[i + 1] || p2;
      d += 'C' + r1(p1.x + (p2.x - p0.x) / 6) + ' ' + r1(p1.y + (p2.y - p0.y) / 6) + ' ' + r1(p2.x - (p3.x - p1.x) / 6) + ' ' + r1(p2.y - (p3.y - p1.y) / 6) + ' ' + r1(p2.x) + ' ' + r1(p2.y);
    }
    return d;
  }

  function mount(box, cfg) {
    if (!box || !cfg) return;
    injectCss();
    var L = UI[cfg.lang === 'hi' ? 'hi' : 'en'], stops = cfg.stops || [], n = stops.length;
    var st = box._tr || (box._tr = { sel: null, mem: store() });
    st.cfg = cfg;
    var firstOpen = -1;
    for (var i = 0; i < n; i++) if (!stops[i].done) { firstOpen = i; break; }
    var sel = st.sel != null && stops[st.sel] ? st.sel : (firstOpen >= 0 ? firstOpen : n - 1);
    st.sel = sel;
    var doneN = stops.filter(function (s) { return s.done; }).length;

    var compact = !!cfg.compact;
    box.innerHTML = '';
    box.classList.add('tr-week');
    box.classList.toggle('compact', compact);
    box.setAttribute('data-week', cfg.week ? cfg.week.n : '');

    /* the head: the week as a drawing, its name, why it matters, and a ring for how far */
    var wk = cfg.week || {}, pct = n ? doneN / n : 0, R = 22, C = 2 * Math.PI * R;
    var head = el('div', 'tr-head');
    if (compact) {
      /* the page above already says hello and why; the strip only names the week and how far */
      var hc = el('div', 'tr-hm');
      hc.appendChild(el('span', 'tr-kick', esc(L.thisWeek + ' · ' + L.week + ' ' + (wk.n || ''))));
      hc.appendChild(el('h2', 'tr-title', esc(wk.title || '')));
      head.appendChild(hc);
      head.appendChild(el('span', 'tr-prog', '<b>' + doneN + '</b>/' + n + ' <span>' + esc(fill(L.progress, { d: doneN, n: n }).replace(/^\d+\s*(of|mein se)?\s*\d+\s*/, '')) + '</span>'));
    } else {
    head.appendChild(el('div', 'tr-art', icon(window.FIGS && window.FIGS.pick ? window.FIGS.pick(wk.title || '') : 'flag', 'tr-art-svg')));
    var hm = el('div', 'tr-hm');
    hm.appendChild(el('span', 'tr-kick', esc(L.thisWeek + ' · ' + L.week + ' ' + (wk.n || ''))));
    hm.appendChild(el('h2', 'tr-title', esc(wk.title || '')));
    if (wk.why) hm.appendChild(el('p', 'tr-why', esc(wk.why)));
    head.appendChild(hm);
    head.appendChild(el('div', 'tr-ring', '<svg viewBox="0 0 56 56" aria-hidden="true"><circle class="bg" cx="28" cy="28" r="' + R + '"/>' +
      '<circle class="fg" cx="28" cy="28" r="' + R + '" stroke-dasharray="' + r1(C * pct) + ' ' + r1(C) + '" transform="rotate(-90 28 28)"/></svg>' +
      '<b>' + doneN + '/' + n + '</b><span class="tr-rl">' + esc(fill(L.progress, { d: doneN, n: n })) + '</span>'));
    }
    box.appendChild(head);

    if (st.flash) {
      var u = el('p', 'tr-undo'); u.setAttribute('role', 'status');
      u.appendChild(document.createTextNode(L.marked + ' ' + st.flash.title + ' '));
      var ub = el('button', 'tr-undob', esc(L.undo)); ub.type = 'button';
      var was = st.flash.stop;
      ub.addEventListener('click', function () { st.flash = null; st.sel = null; cfg.onDone && cfg.onDone(was, false); });
      u.appendChild(ub); box.appendChild(u);
    }

    /* the trail */
    var map = el('div', 'tr-map'); map.setAttribute('role', 'tablist'); map.setAttribute('aria-label', L.trail);
    box.appendChild(map);
    var card = el('div', 'tr-card'); card.setAttribute('role', 'tabpanel'); card.id = (box.id || 'tr') + '-card';
    box.appendChild(card);

    function strip() {
      map.classList.add('tr-strip');
      stops.forEach(function (s, idx) {
        var b = el('button', 'tr-stop k-' + s.kind + (s.done ? ' done' : '') + (idx === firstOpen ? ' now' : '') + (idx === sel ? ' sel' : ''));
        b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(idx === sel));
        b.setAttribute('aria-controls', card.id); b.setAttribute('data-stop', s.id); b.tabIndex = idx === sel ? 0 : -1;
        b.setAttribute('aria-label', fill(L.stopOf, { i: idx + 1, n: n }) + ': ' + s.title + (s.done ? ' (' + L.doneTag + ')' : ''));
        b.title = (L.kinds[s.kind] || '') + ': ' + s.title;
        b.innerHTML = '<span class="tr-dot">' + (s.done ? '<i class="tr-ok">✓</i>' : icon(pickIcon(s), 'tr-ic')) + '</span>' +
          '<span class="tr-lb"><em>' + esc(L.kinds[s.kind] || '') + '</em>' + esc(s.title) + '</span>';
        b.addEventListener('click', function () { choose(idx, true); });
        b.addEventListener('keydown', function (e) {
          var to = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? idx + 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? idx - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : null;
          if (to == null || to < 0 || to >= n) return;
          e.preventDefault(); choose(to, true); var nb = map.querySelectorAll('.tr-stop')[to]; if (nb) nb.focus();
        });
        map.appendChild(b);
      });
    }
    function layout() {
      var W = Math.max(260, map.clientWidth || box.clientWidth || 600), vert = W / Math.max(n, 1) < 96, pts = [], H;
      map.classList.toggle('vert', vert);
      if (vert) {
        var rowH = 74; H = n * rowH + 10;
        for (var j = 0; j < n; j++) pts.push({ x: j % 2 ? 66 : 34, y: 38 + j * rowH });
      } else {
        H = 150; var pad = Math.min(70, W / n / 2);
        for (var k = 0; k < n; k++) pts.push({ x: n === 1 ? W / 2 : pad + k * (W - 2 * pad) / (n - 1), y: k % 2 ? 78 : 46 });
      }
      var reach = firstOpen < 0 ? 1 : n > 1 ? firstOpen / (n - 1) : 0, d = curve(pts);
      map.style.height = H + 'px';
      var svg = '<svg class="tr-line" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" aria-hidden="true">' +
        '<path class="tr-road" d="' + d + '"/><path class="tr-walked" pathLength="100" stroke-dasharray="' + r1(reach * 100) + ' 100" d="' + d + '"/></svg>';
      map.innerHTML = svg;
      var span = vert ? 0 : (n > 1 ? (W - 2 * Math.min(70, W / n / 2)) / (n - 1) : W);
      stops.forEach(function (s, idx) {
        var b = el('button', 'tr-stop k-' + s.kind + (s.done ? ' done' : '') + (idx === firstOpen ? ' now' : '') + (idx === sel ? ' sel' : ''));
        b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(idx === sel));
        b.setAttribute('aria-controls', card.id); b.setAttribute('data-stop', s.id); b.tabIndex = idx === sel ? 0 : -1;
        b.setAttribute('aria-label', fill(L.stopOf, { i: idx + 1, n: n }) + ': ' + s.title + (s.done ? ' (' + L.doneTag + ')' : ''));
        b.style.left = r1(pts[idx].x) + 'px'; b.style.top = r1(pts[idx].y) + 'px';
        if (!vert) b.style.setProperty('--lw', Math.max(70, Math.min(150, span - 8)) + 'px');
        b.innerHTML = '<span class="tr-dot">' + icon(pickIcon(s), 'tr-ic') + (s.done ? '<i class="tr-ok">✓</i>' : '') + '</span>' +
          (idx === firstOpen ? '<span class="tr-pin">' + esc(L.here) + '</span>' : '') +
          '<span class="tr-lb"><em>' + esc(L.kinds[s.kind] || '') + '</em>' + esc(s.title) + '</span>';
        b.addEventListener('click', function () { choose(idx, true); });
        b.addEventListener('keydown', function (e) {
          var to = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? idx + 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? idx - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : null;
          if (to == null || to < 0 || to >= n) return;
          e.preventDefault(); choose(to, true); var nb = map.querySelectorAll('.tr-stop')[to]; if (nb) nb.focus();
        });
        map.appendChild(b);
      });
    }
    function choose(idx, user) {
      st.sel = idx; sel = idx;
      Array.prototype.forEach.call(map.querySelectorAll('.tr-stop'), function (b, j) {
        b.classList.toggle('sel', j === idx); b.setAttribute('aria-selected', String(j === idx)); b.tabIndex = j === idx ? 0 : -1;
      });
      drawCard(card, cfg, stops, idx, firstOpen, st, L, choose);
      if (user && card.getBoundingClientRect().top > window.innerHeight - 120) card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    if (compact) strip(); else layout();
    choose(sel, false);
    if (!compact && window.ResizeObserver && !box._ro) {
      var last = map.clientWidth;
      box._ro = new ResizeObserver(function () { var w = map.clientWidth; if (w && Math.abs(w - last) > 30) { last = w; if (box._tr && box._tr.cfg) mount(box, box._tr.cfg); } });
      box._ro.observe(box);
    }

    /* the week's one deliverable, and the week finished */
    if (firstOpen < 0 && n) {
      var fin = el('div', 'tr-fin', '<span class="tr-fin-ic">' + icon('star', 'tr-fin-svg') + '</span><span><b>' + esc(fill(L.weekDone, { n: wk.n })) + '</b><br>' + esc(L.weekDoneTip) + '</span>');
      box.insertBefore(fin, map);
    }
    if (wk.ship && !compact) box.appendChild(el('p', 'tr-ship', icon('flag', 'tr-ship-svg') + '<span><b>' + esc(L.ship) + ':</b> ' + esc(wk.ship) + '</span>'));
  }

  function drawCard(card, cfg, stops, idx, firstOpen, st, L, choose) {
    var s = stops[idx], n = stops.length, inf = (cfg.info && cfg.info(s)) || {}, mem = st.mem;
    card.innerHTML = '';
    card.className = 'tr-card k-' + s.kind + (s.done ? ' done' : '');
    card.setAttribute('aria-label', s.title);
    var top = el('div', 'tr-ch');
    top.appendChild(el('div', 'tr-blob', icon(pickIcon(s), 'tr-blob-svg')));
    var cm = el('div', 'tr-cm');
    cm.appendChild(el('div', 'tr-meta', '<span class="tr-kind">' + esc(L.kinds[s.kind] || '') + '</span>' +
      (s.mins ? ' <span>~' + esc(mins(s.mins, L)) + '</span>' : '') + ' <span>' + esc(fill(L.stopOf, { i: idx + 1, n: n })) + '</span>' +
      (s.done ? ' <span class="tr-donetag">✓ ' + esc(L.doneTag) + '</span>' : '')));
    cm.appendChild(el('h3', 'tr-ct', esc(s.title)));
    if (s.what) cm.appendChild(el('p', 'tr-what', esc(s.what)));
    top.appendChild(cm);
    card.appendChild(top);
    if (cfg.compact) { slimCard(card, cfg, s, idx, firstOpen, st, L, inf, mem, cm); return; }

    /* what you will be able to do: cards you tick when you already can */
    var goals = (inf.goals || []).slice(0, 4);
    if (goals.length) {
      var got = (mem.g[s.id] || []).filter(function (x) { return x < goals.length; });
      var gb = el('div', 'tr-goals');
      var gh = el('div', 'tr-sh', '<b>' + esc(L.goals) + '</b> <span class="tr-tip"></span>');
      var tip = gh.querySelector('.tr-tip');
      var setTip = function () { tip.textContent = got.length ? fill(L.goalsGot, { n: got.length, of: goals.length }) : L.goalsTip; };
      setTip(); gb.appendChild(gh);
      var ul = el('ul', 'tr-gl');
      goals.forEach(function (g, gi) {
        var li = el('li'), b = el('button', 'tr-goal' + (got.indexOf(gi) >= 0 ? ' on' : ''));
        b.type = 'button'; b.setAttribute('aria-pressed', String(got.indexOf(gi) >= 0));
        var txt = String(g).replace(/<[^>]+>/g, '');
        b.innerHTML = '<span class="tr-gi">' + icon(window.FIGS && window.FIGS.pick ? window.FIGS.pick(txt) : 'check', 'tr-gsvg') + '</span><span class="tr-gt">' + rich(g) + '</span><i class="tr-gk" aria-hidden="true">✓</i>';
        b.addEventListener('click', function () {
          var at = got.indexOf(gi); if (at >= 0) got.splice(at, 1); else got.push(gi);
          mem.g[s.id] = got.slice(); keep(mem);
          b.classList.toggle('on', at < 0); b.setAttribute('aria-pressed', String(at < 0)); setTip();
        });
        li.appendChild(b); ul.appendChild(li);
      });
      gb.appendChild(ul); card.appendChild(gb);
    }

    /* the stop's picture, and one thing to do with your hands: side by side when there is room */
    var duo = el('div', 'tr-duo');
    if (inf.fig && window.FIGS && window.FIGS.has && window.FIGS.has(inf.fig)) {
      var fb = el('div', 'tr-figbox');
      fb.appendChild(el('div', 'tr-sh', '<b>' + esc(L.pic) + '</b>'));
      var fx = el('div', 'tr-fig'); fb.appendChild(fx); duo.appendChild(fb);
      setTimeout(function () { window.FIGS.render(fx, inf.fig, { lang: cfg.lang }); }, 0);
    }
    if (inf.summary) duo.appendChild(el('div', 'tr-story', '<div class="tr-sh"><b>' + esc(L.story) + '</b></div><blockquote>' + rich(inf.summary) + '</blockquote>'));
    if (inf.quiz && inf.quiz.opts && inf.quiz.opts.length) duo.appendChild(quiz(s, inf.quiz, mem, L));
    else if (inf.pred && inf.pred.ask) duo.appendChild(pred(s, inf.pred, mem, L));
    if (s.kind === 'look') duo.appendChild(look(s, mem, L));
    if (duo.childNodes.length) { if (duo.childNodes.length > 1) duo.classList.add('two'); card.appendChild(duo); }

    /* what you keep, and three questions to take to work (Dec 2026) */
    if (inf.fresh && inf.fresh.length) card.appendChild(freshBox(inf.fresh, L));
    if (inf.keep) card.appendChild(el('p', 'tr-keep', icon('doc', 'tr-ksvg') + '<span><b>' + esc(L.keep) + ':</b> ' + rich(inf.keep) + '</span>'));
    if (inf.ask && inf.ask.length) card.appendChild(el('details', 'tr-ask', '<summary>' + icon('chat', 'tr-ksvg') + '<span>' + esc(L.ask) + '</span></summary><ol>' + inf.ask.map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('') + '</ol>'));

    /* one button to go, one to say done */
    var act = el('div', 'tr-act');
    if (s.href) {
      var go = el('a', 'tr-go' + (cfg.goClass ? ' ' + cfg.goClass : ''), esc((L.open[s.kind] || L.open.chapter) + ' →'));
      go.href = s.href; go.setAttribute('data-title', s.title); act.appendChild(go);
    }
    if (cfg.onDone) {
      var db = el('button', 'tr-done' + (s.done ? ' undo' : '') + (cfg.doneClass ? ' ' + cfg.doneClass : ''), esc(s.done ? L.notDone : L.doneNext));
      db.type = 'button';
      db.addEventListener('click', function () {
        if (s.done) { st.flash = null; st.sel = idx; cfg.onDone(s, false); return; }
        st.flash = { stop: s, title: s.title }; st.sel = null; cfg.onDone(s, true);
      });
      act.appendChild(db);
    }
    var nav = el('span', 'tr-nav');
    var pv = el('button', 'tr-pv', '‹'), nx = el('button', 'tr-nx', '›');
    pv.type = nx.type = 'button'; pv.setAttribute('aria-label', L.prev); nx.setAttribute('aria-label', L.next);
    pv.disabled = idx === 0; nx.disabled = idx === n - 1;
    pv.addEventListener('click', function () { choose(idx - 1, false); });
    nx.addEventListener('click', function () { choose(idx + 1, false); });
    nav.appendChild(pv); nav.appendChild(nx); act.appendChild(nav);
    card.appendChild(act);
  }

  /* The Today page's card: what this stop is, in a sentence that invites rather
     than instructs, one big button, a quiet "done", and the warm-up folded
     away for whoever wants it. Everything else is inside the lesson. */
  function slimCard(card, cfg, s, idx, firstOpen, st, L, inf, mem, cm) {
    var lead = el('span', 'tr-lead' + (idx === firstOpen ? ' next' : ''), esc(s.done ? '✓ ' + L.doneTag : idx === firstOpen ? L.upNext : L.later));
    cm.insertBefore(lead, cm.firstChild);
    /* the strip above already says which stop this is */
    var meta = cm.querySelector('.tr-meta');
    if (meta) meta.innerHTML = '<span class="tr-kind">' + esc(L.kinds[s.kind] || '') + '</span>' + (s.mins ? ' <span>· ~' + esc(mins(s.mins, L)) + '</span>' : '');
    var w = cm.querySelector('.tr-what');
    if (inf.blurb) { if (w) w.innerHTML = rich(inf.blurb); else cm.appendChild(el('p', 'tr-what', rich(inf.blurb))); }
    var act = el('div', 'tr-act');
    if (s.href) {
      var go = el('a', 'tr-go' + (cfg.goClass ? ' ' + cfg.goClass : ''), esc((L.open[s.kind] || L.open.chapter) + ' →'));
      go.href = s.href; go.setAttribute('data-title', s.title); act.appendChild(go);
    }
    if (cfg.onDone) {
      var db = el('button', 'tr-done' + (s.done ? ' undo' : '') + (cfg.doneClass ? ' ' + cfg.doneClass : ''), esc(s.done ? L.notDone : L.doneNext));
      db.type = 'button';
      db.addEventListener('click', function () {
        if (s.done) { st.flash = null; st.sel = idx; cfg.onDone(s, false); return; }
        st.flash = { stop: s, title: s.title }; st.sel = null; cfg.onDone(s, true);
      });
      act.appendChild(db);
    }
    cm.appendChild(act);
    /* the look-back's three boxes wait behind one line, so the start page stays light */
    if (s.kind === 'look') {
      var lk = el('details', 'tr-warm tr-lookfold');
      if ([0, 1, 2].some(function (i) { return mem.n['l:' + s.id + ':' + i]; })) lk.open = true;
      lk.appendChild(el('summary', null, icon('pen', 'tr-ksvg') + '<span>' + esc(L.lookUp) + '</span><em>' + esc(L.optional) + '</em>'));
      lk.appendChild(look(s, mem, L)); card.appendChild(lk);
    }
    /* the worksheet is the page you print and take to work: it keeps what you keep, and the team questions, one line each */
    if (cfg.extras) {
      if (inf.fresh && inf.fresh.length) card.appendChild(freshBox(inf.fresh, L));
      if (inf.keep) card.appendChild(el('p', 'tr-keep', icon('doc', 'tr-ksvg') + '<span><b>' + esc(L.keep) + ':</b> ' + rich(inf.keep) + '</span>'));
      if (inf.ask && inf.ask.length) card.appendChild(el('details', 'tr-ask', '<summary>' + icon('chat', 'tr-ksvg') + '<span>' + esc(L.ask) + '</span></summary><ol>' + inf.ask.map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('') + '</ol>'));
    }
    var warm = inf.quiz && inf.quiz.opts && inf.quiz.opts.length ? quiz(s, inf.quiz, mem, L) : inf.pred && inf.pred.ask ? pred(s, inf.pred, mem, L) : null;
    if (warm) {
      var d = el('details', 'tr-warm');
      if (mem.q[s.id] != null) d.open = true;
      d.appendChild(el('summary', null, icon('bolt', 'tr-ksvg') + '<span>' + esc(inf.quiz ? L.warmUp : L.predUp) + '</span><em>' + esc(L.optional) + '</em>'));
      d.appendChild(warm); card.appendChild(d);
    }
  }

  /* a warm-up question that answers back at once */
  /* what was added to this chapter lately, each with one thing to do (Dec 2026) */
  function freshBox(items, L) {
    var box = el('div', 'tr-fresh', '<b class="tr-fh">' + icon('bolt', 'tr-ksvg') + '<span>' + esc(L.fresh) + '</span></b>');
    var ul = el('ul'); items.forEach(function (x) { ul.appendChild(el('li', null, '<a href="' + esc(x.href) + '"><b>' + esc(x.h) + '</b></a><span> ' + esc(x.d) + '</span>')); });
    box.appendChild(ul); return box;
  }
  function quiz(s, q, mem, L) {
    var box = el('div', 'tr-quiz');
    box.appendChild(el('div', 'tr-sh', '<b>' + esc(L.warm) + '</b>'));
    box.appendChild(el('p', 'tr-q', rich(q.q)));
    var ol = el('div', 'tr-opts'), fb = el('p', 'tr-fb'); fb.setAttribute('role', 'status');
    var tip = el('p', 'tr-tip', esc(L.warmTip));
    function show(pick) {
      Array.prototype.forEach.call(ol.children, function (b, j) {
        b.classList.toggle('right', pick != null && j === q.a); b.classList.toggle('wrong', pick != null && j === pick && j !== q.a);
        b.disabled = pick != null; b.setAttribute('aria-pressed', String(j === pick));
      });
      tip.hidden = pick != null;
      if (pick == null) { fb.innerHTML = ''; return; }
      fb.className = 'tr-fb ' + (pick === q.a ? 'ok' : 'no');
      fb.innerHTML = '<b>' + esc(pick === q.a ? L.right : L.wrong) + '</b> ' + (q.why ? '<span>' + rich(q.why) + '</span>' : '');
      if (pick !== q.a) {
        var again = el('button', 'tr-again', esc(L.again)); again.type = 'button';
        again.addEventListener('click', function () { delete mem.q[s.id]; keep(mem); show(null); });
        fb.appendChild(document.createTextNode(' ')); fb.appendChild(again);
      }
    }
    q.opts.forEach(function (o, j) {
      var b = el('button', 'tr-opt', '<span class="tr-ol">' + String.fromCharCode(65 + j) + '</span><span>' + rich(o) + '</span>'); b.type = 'button';
      b.addEventListener('click', function () { mem.q[s.id] = j; keep(mem); show(j); });
      ol.appendChild(b);
    });
    box.appendChild(ol); box.appendChild(tip); box.appendChild(fb);
    show(mem.q[s.id] != null ? mem.q[s.id] : null);
    return box;
  }

  /* guess first, then see what most people find */
  function pred(s, p, mem, L) {
    var box = el('div', 'tr-pred');
    box.appendChild(el('div', 'tr-sh', '<b>' + esc(L.pred) + '</b>'));
    box.appendChild(el('p', 'tr-q', rich(p.ask)));
    var ta = el('textarea'); ta.rows = 2; ta.placeholder = L.predPh; ta.value = mem.n['p:' + s.id] || '';
    ta.setAttribute('aria-label', L.pred);
    ta.addEventListener('input', function () { mem.n['p:' + s.id] = ta.value.slice(0, 1000); keep(mem); });
    box.appendChild(ta);
    var rv = el('button', 'tr-reveal', esc(L.reveal)); rv.type = 'button';
    var out = el('p', 'tr-fb ok'); out.hidden = true; out.innerHTML = rich(p.reveal);
    rv.addEventListener('click', function () { out.hidden = false; rv.hidden = true; });
    box.appendChild(rv); box.appendChild(out);
    return box;
  }

  /* three short look-back answers */
  function look(s, mem, L) {
    var box = el('div', 'tr-look');
    box.appendChild(el('div', 'tr-sh', '<b>' + esc(L.kinds.look) + '</b> <span class="tr-tip">' + esc(L.lookTip) + '</span>'));
    L.look.forEach(function (q, i) {
      var lab = el('label', 'tr-lq'), k = 'l:' + s.id + ':' + i;
      lab.appendChild(el('span', null, esc(q)));
      var ta = el('textarea'); ta.rows = 2; ta.value = mem.n[k] || '';
      ta.addEventListener('input', function () { mem.n[k] = ta.value.slice(0, 1000); keep(mem); });
      lab.appendChild(ta); box.appendChild(lab);
    });
    return box;
  }

  /* the optional extra of one stop, for a page that draws its own card: a warm-up
     question, a guess, or the three look-back lines. null when there is none. */
  function warmUp(s, inf, lang) {
    var L = UI[lang === 'hi' ? 'hi' : 'en'], mem = store();
    if (s.kind === 'look') return { title: L.lookUp, optional: L.optional, node: look(s, mem, L), open: [0, 1, 2].some(function (i) { return mem.n['l:' + s.id + ':' + i]; }) };
    if (inf.quiz && inf.quiz.opts && inf.quiz.opts.length) return { title: L.warmUp, optional: L.optional, node: quiz(s, inf.quiz, mem, L), open: mem.q[s.id] != null };
    if (inf.pred && inf.pred.ask) return { title: L.predUp, optional: L.optional, node: pred(s, inf.pred, mem, L), open: !!mem.n['p:' + s.id] };
    return null;
  }

  var cssDone = false;
  function injectCss() {
    if (cssDone) return; cssDone = true;
    var s = document.createElement('style'); s.id = 'trail-css'; s.textContent = CSS + STORY_CSS; document.head.appendChild(s);
  }
  var CSS = '.tr-week{--ta:var(--accent,var(--rj-accent));--tw:var(--accent-wash,color-mix(in srgb,var(--ta) 12%,transparent));--tb:var(--raised,var(--rj-surface));--ts:var(--sunk,var(--rj-surface-2));--tl:var(--rule,var(--rj-line));--tl2:var(--rule-soft,var(--rj-line));--ti:var(--ink,var(--rj-text));--ti2:var(--ink-2,var(--rj-muted));--tm:var(--muted,var(--rj-muted));--tg:var(--good,var(--verified,var(--rj-ok)));' +
    'position:relative;background:var(--tb);border:0;border-radius:var(--rj-r-xl);padding:var(--rj-s4) var(--rj-s5) var(--rj-s4);margin:0 0 var(--rj-s4);box-shadow:none;color:var(--ti)}' +
    '.tr-head{display:grid;grid-template-columns:auto 1fr auto;gap:var(--rj-s4);align-items:center}' +
    '.tr-art{width:3.4rem;height:3.4rem;border-radius:var(--rj-r-l);display:grid;place-items:center;background:var(--tw);color:var(--ta)}' +
    '.tr-art-svg,.tr-blob-svg{width:62%;height:62%;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}' +
    '.tr-kick{display:block;font:600 var(--rj-t-s)/1.3 var(--sans,system-ui);text-transform:none;letter-spacing:0;color:var(--ta)}' +
    '.tr-week .tr-title{color:var(--ti);text-transform:none;letter-spacing:0;font:600 var(--rj-t-xl)/1.2 var(--serif,Georgia,serif);margin:.15rem 0 var(--rj-s1)}' +
    '.tr-why{margin:0;font-size:var(--rj-t-s);line-height:1.5;color:var(--ti2);max-width:44rem}' +
    '.tr-ring{position:relative;width:4.4rem;text-align:center}.tr-ring svg{width:3.6rem;height:3.6rem;display:block;margin:0 auto}' +
    '.tr-ring circle{fill:none;stroke-width:6}.tr-ring .bg{stroke:var(--ts)}.tr-ring .fg{stroke:var(--tg);stroke-linecap:round;transition:stroke-dasharray .6s}' +
    '.tr-ring b{position:absolute;top:1.15rem;left:0;right:0;font:600 var(--rj-t-s) var(--sans,system-ui)}.tr-ring .tr-rl{display:block;font-size:var(--rj-t-s);line-height:1.2;color:var(--tm);margin-top:.15rem}' +
    '@media (max-width:560px){.tr-week{padding:var(--rj-s4) var(--rj-s3) var(--rj-s3);border-radius:var(--rj-r-l)}.tr-head{grid-template-columns:auto 1fr;gap:var(--rj-s2)}.tr-ring{grid-column:1/3;display:flex;align-items:center;gap:var(--rj-s2);width:auto;text-align:left}.tr-ring svg{width:2.4rem;height:2.4rem;margin:0}.tr-ring b{position:static;font-size:var(--rj-t-s)}.tr-ring .tr-rl{margin:0;font-size:var(--rj-t-s)}.tr-art{width:2.8rem;height:2.8rem;border-radius:var(--rj-r-l)}}' +
    '.tr-undo{margin:var(--rj-s3) 0 0;font-size:var(--rj-t-s);color:var(--ti2)}.tr-undo button{font:inherit;font-size:var(--rj-t-s);margin-left:var(--rj-s1);background:none;border:1px solid var(--tl);border-radius:var(--rj-r-pill);padding:.1rem var(--rj-s2);cursor:pointer;color:var(--ti)}' +
    '.tr-fin{display:flex;gap:var(--rj-s3);align-items:center;margin:var(--rj-s4) 0 0;padding:var(--rj-s3) var(--rj-s4);border-radius:var(--rj-r-l);background:color-mix(in srgb,var(--tg) 12%,var(--tb));font-size:var(--rj-t-s)}.tr-fin-ic{color:var(--tg)}.tr-fin-svg{width:2rem;height:2rem;fill:none;stroke:currentColor;stroke-width:1.7}' +
    '.tr-map{position:relative;margin:var(--rj-s4) 0 var(--rj-s1)}' +
    '.tr-line{position:absolute;inset:0;overflow:visible}.tr-road{fill:none;stroke:var(--tl);stroke-width:4;stroke-dasharray:2 9;stroke-linecap:round}.tr-walked{fill:none;stroke:var(--tg);stroke-width:4;stroke-linecap:round;transition:stroke-dasharray .7s}' +
    '.tr-stop{position:absolute;transform:translate(-50%,-26px);display:flex;flex-direction:column;align-items:center;gap:var(--rj-s1);background:none;border:0;padding:0;cursor:pointer;color:var(--ti);font:inherit;width:var(--lw,110px)}' +
    '.tr-dot{position:relative;width:52px;height:52px;border-radius:50%;display:grid;place-items:center;background:var(--tb);border:2.5px solid var(--tl);color:var(--tm);transition:transform .2s,border-color .2s,background .2s;box-shadow:none}' +
    '.tr-ic{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}' +
    '.tr-stop:hover .tr-dot{transform:scale(1.06)}.tr-stop:focus-visible{outline:none}.tr-stop:focus-visible .tr-dot{outline:3px solid var(--ta);outline-offset:3px}' +
    '.tr-stop.done .tr-dot{background:color-mix(in srgb,var(--tg) 14%,var(--tb));border-color:var(--tg);color:var(--tg)}' +
    '.tr-ok{position:absolute;right:-5px;bottom:-3px;width:20px;height:20px;border-radius:50%;background:var(--tg);color:var(--rj-accent-ink);font:700 var(--rj-t-s)/20px var(--sans,system-ui);font-style:normal;text-align:center;border:2px solid var(--tb)}' +
    '.tr-stop.now .tr-dot{border-color:var(--ta);color:var(--ta);background:var(--tw);animation:trpulse 2.2s ease-out infinite}' +
    '@keyframes trpulse{0%{box-shadow:0 0 0 0 color-mix(in srgb,var(--ta) 45%,transparent)}70%{box-shadow:0 0 0 12px transparent}100%{box-shadow:0 0 0 0 transparent}}' +
    '@media (prefers-reduced-motion:reduce){.tr-stop.now .tr-dot{animation:none}}' +
    '.tr-stop.sel .tr-dot{transform:scale(1.14);border-width:3px;border-color:var(--ta)}' +
    '.tr-pin{position:absolute;top:-1.55rem;white-space:nowrap;font:600 var(--rj-t-s)/1 var(--sans,system-ui);text-transform:none;letter-spacing:0;color:var(--rj-accent-ink);background:var(--ta);border-radius:var(--rj-r-pill);padding:var(--rj-s1) var(--rj-s2)}' +
    '.tr-pin::after{content:"";position:absolute;left:50%;bottom:-4px;margin-left:calc(-1*var(--rj-s1));border:4px solid transparent;border-bottom:0;border-top-color:var(--ta)}' +
    '.tr-lb{font-size:var(--rj-t-s);line-height:1.25;text-align:center;color:var(--ti2);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}' +
    '.tr-lb em{display:block;font:600 var(--rj-t-s)/1.3 var(--sans,system-ui);font-style:normal;text-transform:none;letter-spacing:0;color:var(--tm)}' +
    '.tr-stop.sel .tr-lb{color:var(--ti);font-weight:600}' +
    '.tr-map.vert .tr-stop{flex-direction:row;transform:translate(-26px,-26px);width:auto;right:0;gap:var(--rj-s3);text-align:left}' +
    '.tr-map.vert .tr-lb{text-align:left;font-size:var(--rj-t-s);-webkit-line-clamp:2}.tr-map.vert .tr-pin{top:-.5rem;left:58px}' +
    '.tr-map.vert .tr-stop.now .tr-lb{margin-top:var(--rj-s3)}' +
    '.tr-card{margin:var(--rj-s2) 0 0;border:1px solid var(--tl2);border-radius:var(--rj-r-l);background:color-mix(in srgb,var(--ts) 45%,var(--tb));padding:var(--rj-s4) var(--rj-s4);animation:trin .25s ease-out}' +
    '@keyframes trin{from{opacity:.4;transform:translateY(6px)}to{opacity:1;transform:none}}' +
    '.tr-ch{display:grid;grid-template-columns:auto 1fr;gap:var(--rj-s4);align-items:start}' +
    '.tr-blob{width:4.2rem;height:4.2rem;border-radius:42% 58% 55% 45%/48% 42% 58% 52%;display:grid;place-items:center;background:var(--tw);color:var(--ta)}' +
    '.tr-card.k-read .tr-blob{background:color-mix(in srgb,var(--rj-accent) 14%,var(--tb));color:var(--rj-accent)}.tr-card.k-try .tr-blob{background:color-mix(in srgb,var(--rj-accent) 16%,var(--tb));color:var(--rj-accent)}.tr-card.k-look .tr-blob{background:color-mix(in srgb,var(--rj-accent) 14%,var(--tb));color:var(--rj-accent)}' +
    '.tr-meta{display:flex;flex-wrap:wrap;gap:var(--rj-s1) var(--rj-s2);font-size:var(--rj-t-s);color:var(--tm);align-items:center}' +
    '.tr-kind{font:600 var(--rj-t-s)/1.5 var(--sans,system-ui);text-transform:none;letter-spacing:0;border-radius:var(--rj-r-s);padding:0 var(--rj-s2);background:var(--tw);color:var(--ta)}' +
    '.tr-donetag{color:var(--tg);font-weight:600}' +
    '.tr-week .tr-ct{font:600 var(--rj-t-l)/1.3 var(--serif,Georgia,serif);margin:var(--rj-s1) 0 var(--rj-s1);text-transform:none;letter-spacing:0;color:var(--ti)}' +
    '.tr-what{margin:0;font-size:var(--rj-t-s);line-height:1.55;color:var(--ti2)}' +
    '.tr-sh{font-size:var(--rj-t-s);color:var(--tm);margin:0 0 var(--rj-s2)}.tr-sh b{font:600 var(--rj-t-s)/1.3 var(--sans,system-ui);text-transform:none;letter-spacing:0;color:var(--ti2);margin-right:var(--rj-s1)}' +
    '.tr-goals{margin:var(--rj-s4) 0 0}.tr-gl{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:var(--rj-s2)}' +
    '.tr-goal{position:relative;width:100%;height:100%;display:flex;gap:var(--rj-s2);align-items:flex-start;text-align:left;font:inherit;font-size:var(--rj-t-s);line-height:1.4;color:var(--ti);background:var(--tb);border:1.5px solid var(--tl2);border-radius:var(--rj-r-l);padding:var(--rj-s2) var(--rj-s3);cursor:pointer;transition:border-color .2s,background .2s}' +
    '.tr-goal:hover{border-color:var(--ta)}.tr-gi{flex:none;color:var(--ta)}.tr-gsvg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}' +
    '.tr-gk{position:absolute;top:-7px;right:-7px;width:20px;height:20px;border-radius:50%;background:var(--tg);color:var(--rj-accent-ink);font:700 var(--rj-t-s)/20px var(--sans,system-ui);font-style:normal;text-align:center;opacity:0;transform:scale(.4);transition:all .2s}' +
    '.tr-goal.on{border-color:var(--tg);background:color-mix(in srgb,var(--tg) 9%,var(--tb))}.tr-goal.on .tr-gk{opacity:1;transform:none}.tr-goal.on .tr-gi{color:var(--tg)}' +
    '.tr-duo{display:grid;gap:var(--rj-s3);margin:var(--rj-s4) 0 0}.tr-duo.two{grid-template-columns:repeat(auto-fit,minmax(300px,1fr));align-items:start}' +
    '.tr-figbox .fx{margin:0}.tr-quiz,.tr-pred,.tr-look,.tr-story{background:var(--tb);border:0;border-radius:var(--rj-r-l);padding:var(--rj-s3) var(--rj-s4)}' +
    '.tr-story blockquote{margin:0;font:var(--rj-t-m)/1.6 var(--serif,Georgia,serif);color:var(--ti2);border-left:3px solid var(--rj-accent);padding-left:var(--rj-s3)}' +
    '.tr-q{margin:0 0 var(--rj-s2);font-size:var(--rj-t-s);line-height:1.5}' +
    '.tr-opts{display:grid;gap:var(--rj-s2)}.tr-opt{display:flex;gap:var(--rj-s2);align-items:flex-start;text-align:left;font:inherit;font-size:var(--rj-t-s);line-height:1.4;background:var(--tb);color:var(--ti);border:1.5px solid var(--tl);border-radius:var(--rj-r-l);padding:var(--rj-s2) var(--rj-s3);cursor:pointer}' +
    '.tr-opt:hover:not(:disabled){border-color:var(--ta)}.tr-opt:disabled{cursor:default;opacity:.75}.tr-ol{flex:none;width:1.4rem;height:1.4rem;border-radius:50%;display:grid;place-items:center;background:var(--ts);font:600 var(--rj-t-s) var(--sans,system-ui)}' +
    '.tr-opt.right{border-color:var(--tg);background:color-mix(in srgb,var(--tg) 12%,var(--tb));opacity:1}.tr-opt.right .tr-ol{background:var(--tg);color:var(--rj-accent-ink)}' +
    '.tr-opt.wrong{border-color:var(--red);background:color-mix(in srgb,var(--red) 9%,var(--tb));opacity:1}.tr-opt.wrong .tr-ol{background:var(--red);color:var(--rj-accent-ink)}' +
    '.tr-tip{font-size:var(--rj-t-s);color:var(--tm);margin:var(--rj-s2) 0 0}.tr-sh .tr-tip{margin:0}' +
    '.tr-fb{margin:var(--rj-s2) 0 0;font-size:var(--rj-t-s);line-height:1.5;padding:var(--rj-s2) var(--rj-s3);border-radius:var(--rj-r-l)}.tr-fb:empty{display:none}.tr-fb.ok{background:color-mix(in srgb,var(--tg) 10%,var(--tb))}.tr-fb.no{background:color-mix(in srgb,var(--red) 8%,var(--tb))}' +
    '.tr-again,.tr-reveal{font:inherit;font-size:var(--rj-t-s);background:none;border:1px solid var(--tl);border-radius:var(--rj-r-pill);padding:var(--rj-s1) var(--rj-s3);cursor:pointer;color:var(--ti);margin-top:var(--rj-s2)}' +
    '.tr-pred textarea,.tr-look textarea{width:100%;font:inherit;font-size:var(--rj-t-s);border:1px solid var(--tl);border-radius:var(--rj-r-m);padding:var(--rj-s2) var(--rj-s2);background:var(--tb);color:var(--ti);resize:vertical}' +
    '.tr-lq{display:block;margin:var(--rj-s2) 0 0;font-size:var(--rj-t-s)}.tr-lq span{display:block;margin-bottom:var(--rj-s1)}' +
    '.tr-act{display:flex;flex-wrap:wrap;align-items:center;gap:var(--rj-s2);margin:var(--rj-s4) 0 0}' +
    '.tr-go{display:inline-block;font:600 var(--rj-t-m)/1.2 var(--sans,system-ui);color:var(--rj-accent-ink);background:var(--accent-fill);border-radius:var(--rj-r-l);padding:var(--rj-s3) var(--rj-s5);text-decoration:none}.tr-go:hover{filter:brightness(1.07);text-decoration:none;color:var(--rj-accent-ink)}' +
    '.tr-done{font:600 var(--rj-t-s)/1.2 var(--sans,system-ui);color:var(--ta);background:var(--tb);border:1.5px solid var(--ta);border-radius:var(--rj-r-l);padding:var(--rj-s3) var(--rj-s4);cursor:pointer}' +
    '.tr-done.undo{color:var(--tm);border-color:var(--tl);font-weight:500}' +
    '.tr-nav{margin-left:auto;display:flex;gap:var(--rj-s1)}.tr-nav button{width:2.3rem;height:2.3rem;border-radius:50%;border:1px solid var(--tl);background:var(--tb);color:var(--ti);font-size:var(--rj-t-l);line-height:1;cursor:pointer;padding:0}.tr-nav button:disabled{opacity:.35;cursor:default}' +
    '@media (max-width:560px){.tr-ch{grid-template-columns:1fr}.tr-blob{width:3.2rem;height:3.2rem}.tr-act{gap:var(--rj-s2)}.tr-go,.tr-done{flex:1 1 100%;text-align:center}.tr-nav{margin:0 auto}}' +
    '.tr-ship{display:flex;gap:var(--rj-s2);align-items:flex-start;margin:var(--rj-s4) 0 0;font-size:var(--rj-t-s);line-height:1.5;color:var(--ti2)}.tr-ship-svg{flex:none;width:20px;height:20px;fill:none;stroke:var(--ta);stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;margin-top:.1rem}' +
    '.tr-fresh{margin:var(--rj-s4) 0 0;padding:var(--rj-s2) var(--rj-s3);border:1px solid var(--ta);border-left-width:4px;border-radius:var(--rj-r-l);background:var(--tsunk,rgba(194,65,12,.06));font-size:var(--rj-t-s)}.tr-fh{display:flex;gap:var(--rj-s2);align-items:center;margin-bottom:var(--rj-s1)}.tr-fresh ul{margin:0;padding-left:var(--rj-s4);display:grid;gap:var(--rj-s1)}.tr-fresh a{color:inherit}' +
    '.tr-keep{display:flex;gap:var(--rj-s2);align-items:flex-start;margin:var(--rj-s4) 0 0;font-size:var(--rj-t-s);color:var(--ti2)}' +
    '.tr-ksvg{flex:none;width:18px;height:18px;fill:none;stroke:var(--ta);stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;margin-top:.1rem}' +
    '.tr-ask{margin:var(--rj-s2) 0 0;font-size:var(--rj-t-s)}.tr-ask summary{display:flex;gap:var(--rj-s2);align-items:center;cursor:pointer;color:var(--ti2);list-style:none}.tr-ask summary::-webkit-details-marker{display:none}' +
    '.tr-ask summary span{text-decoration:underline;text-underline-offset:3px}.tr-ask ol{margin:var(--rj-s2) 0 0;padding-left:var(--rj-s6);color:var(--ti)}.tr-ask li{margin:var(--rj-s1) 0}' +
    /* compact: the app's Today page and the worksheet's home (Dec 2026, "make it welcoming") */
    '.tr-week.compact{--th:var(--hot,var(--ta));border:0;border-radius:var(--rj-r-xl);padding:var(--rj-s5) var(--rj-s6) var(--rj-s6);box-shadow:none}' +
    '.tr-week.compact .tr-head{display:flex;align-items:flex-end;justify-content:space-between;gap:var(--rj-s4)}' +
    '.tr-week.compact .tr-kick{color:var(--tm);text-transform:none;letter-spacing:0;font-size:var(--rj-t-s)}' +
    '.tr-week.compact .tr-title{font:600 var(--rj-t-m)/1.3 var(--sans,system-ui);margin:.15rem 0 0}' +
    '.tr-prog{flex:none;font:500 var(--rj-t-s)/1 var(--sans,system-ui);color:var(--tm);white-space:nowrap}.tr-prog b{font-size:var(--rj-t-m);color:var(--ti)}' +
    '.tr-map.tr-strip{display:flex;align-items:flex-start;margin:var(--rj-s4) 0 0;height:auto!important}' +
    '.tr-strip .tr-stop{position:relative;transform:none;flex:1 1 0;min-width:0;min-height:var(--rj-tap);width:auto;display:flex;flex-direction:column;align-items:center;gap:var(--rj-s2);padding:0 var(--rj-s1)}' +
    '.tr-strip .tr-stop+.tr-stop::before{content:"";position:absolute;top:19px;right:calc(50% + 22px);left:calc(-50% + 22px);height:3px;border-radius:var(--rj-r-s);background:var(--tl2)}' +
    '.tr-strip .tr-stop.done+.tr-stop::before{background:var(--tg)}' +
    '.tr-strip .tr-dot{width:40px;height:40px;border-width:2px;box-shadow:none}.tr-strip .tr-ic{width:19px;height:19px}' +
    '.tr-strip .tr-ok{position:static;width:auto;height:auto;background:none;border:0;color:var(--tg);font:700 var(--rj-t-m)/1 var(--sans,system-ui)}' +
    '.tr-strip .tr-stop.done .tr-dot{background:color-mix(in srgb,var(--tg) 14%,var(--tb));border-color:var(--tg)}' +
    '.tr-strip .tr-stop.now .tr-dot{border-color:var(--th);color:var(--th);background:color-mix(in srgb,var(--th) 10%,var(--tb))}' +
    '.tr-strip .tr-stop.sel .tr-dot{transform:scale(1.12);border-width:2.5px}' +
    '.tr-strip .tr-lb{font-size:var(--rj-t-s);line-height:1.3;color:var(--tm);-webkit-line-clamp:2;max-width:9rem}.tr-strip .tr-lb em{display:none}.tr-strip .tr-stop.sel .tr-lb{color:var(--ti);font-weight:600}' +
    '.tr-week.compact .tr-card{border:0;border-radius:var(--rj-r-xl);margin:var(--rj-s4) 0 0;padding:var(--rj-s5) var(--rj-s5) var(--rj-s5);background:var(--rj-accent-soft)}' +
    '.tr-week.compact .tr-ch{gap:var(--rj-s4)}.tr-week.compact .tr-blob{width:3.6rem;height:3.6rem}' +
    '.tr-lead{display:inline-block;margin:0 0 var(--rj-s2);padding:var(--rj-s1) var(--rj-s3);border-radius:var(--rj-r-pill);font:600 var(--rj-t-s)/1.2 var(--sans,system-ui);background:var(--ts);color:var(--ti2)}.tr-lead.next{background:var(--accent-fill);color:var(--rj-accent-ink)}' +
    '.tr-week.compact .tr-kind{background:none;padding:0;color:var(--ti2);text-transform:none;letter-spacing:0;font-size:var(--rj-t-s)}' +
    '.tr-week.compact .tr-ct{font:600 var(--rj-t-2xl)/1.22 var(--serif,Georgia,serif);margin:var(--rj-s1) 0 var(--rj-s1)}' +
    '.tr-week.compact .tr-what{font-size:var(--rj-t-m);line-height:1.6;max-width:38rem;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}' +
    '.tr-week.compact .tr-act{margin:var(--rj-s4) 0 0;gap:var(--rj-s2) var(--rj-s4)}' +
    '.tr-week.compact .tr-go{font-size:var(--rj-t-m);padding:var(--rj-s4) var(--rj-s6);border-radius:var(--rj-r-l);background:var(--accent-fill);box-shadow:none}' +
    '.tr-week.compact .tr-done{background:none;border:0;padding:var(--rj-s2) 0;color:var(--tm);font-weight:500;font-size:var(--rj-t-s);text-decoration:underline;text-underline-offset:3px;text-decoration-color:var(--tl)}.tr-week.compact .tr-done:hover{color:var(--ti)}' +
    '.tr-warm{margin:var(--rj-s4) 0 0;border-radius:var(--rj-r-l);background:var(--tb);padding:var(--rj-s1) var(--rj-s4)}' +
    '.tr-warm>summary{display:flex;align-items:center;gap:var(--rj-s2);padding:var(--rj-s2) 0;cursor:pointer;list-style:none;font:500 var(--rj-t-s)/1.3 var(--sans,system-ui);color:var(--ti2)}.tr-warm>summary::-webkit-details-marker{display:none}' +
    '.tr-warm>summary em{font-style:normal;font-size:var(--rj-t-s);color:var(--tm);margin-left:auto}.tr-warm[open]>summary{border-bottom:1px solid var(--tl2);margin-bottom:var(--rj-s2)}' +
    '.tr-warm .tr-quiz,.tr-warm .tr-pred{border:0;padding:0 0 var(--rj-s3);background:none}.tr-warm .tr-quiz>.tr-sh,.tr-warm .tr-pred>.tr-sh{display:none}' +
    '.tr-week.compact .tr-look{margin-top:var(--rj-s4);border:0}.tr-week.compact .tr-look .tr-sh b{font:600 var(--rj-t-s)/1.3 var(--sans,system-ui);text-transform:none;letter-spacing:0;color:var(--ti)}' +
    '.tr-week.compact .tr-lq span{font:500 var(--rj-t-s)/1.4 var(--sans,system-ui);color:var(--ti2)}.tr-week.compact .tr-look textarea{border-radius:var(--rj-r-l);border-color:var(--tl2)}' +
    '.tr-week.compact .tr-ship{margin-top:var(--rj-s4);font-size:var(--rj-t-s);color:var(--tm)}' +
    '.tr-week.compact .tr-undo{margin:var(--rj-s3) 0 0;padding:var(--rj-s2) var(--rj-s4);border-radius:var(--rj-r-l);background:color-mix(in srgb,var(--tg) 10%,var(--tb))}' +
    '@media (max-width:640px){.tr-week.compact{padding:var(--rj-s4) var(--rj-s4) var(--rj-s5);border-radius:var(--rj-r-xl)}.tr-week.compact .tr-head{flex-direction:column;align-items:flex-start;gap:var(--rj-s1)}.tr-week.compact .tr-title{font-size:var(--rj-t-m)}' +
    '.tr-strip .tr-lb{display:none}.tr-map.tr-strip{margin-top:var(--rj-s3)}.tr-strip .tr-dot{width:36px;height:36px}.tr-strip .tr-stop+.tr-stop::before{top:17px;right:calc(50% + 20px);left:calc(-50% + 20px)}' +
    '.tr-week.compact .tr-card{margin-top:var(--rj-s3);padding:var(--rj-s4) var(--rj-s4) var(--rj-s4)}.tr-week.compact .tr-ch{grid-template-columns:1fr}.tr-week.compact .tr-blob{display:none}.tr-week.compact .tr-ct{font-size:var(--rj-t-l)}' +
    '.tr-week.compact .tr-what{font-size:var(--rj-t-s);-webkit-line-clamp:2}.tr-week.compact .tr-act{margin-top:var(--rj-s3)}.tr-week.compact .tr-go,.tr-week.compact .tr-done{flex:1 1 100%;text-align:center}}' +
    '.tr-week.compact .tr-what{-webkit-line-clamp:2}' +
    /* the story road */
    '.road{--th:var(--hot,var(--accent,var(--rj-accent)));--tg:var(--good,var(--verified,var(--rj-ok)));background:var(--raised);border-radius:var(--rj-r-xl);padding:var(--rj-s4) 0 var(--rj-s4);box-shadow:none}' +
    '.road[hidden]{display:none}' +
    '.rdh{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:var(--rj-s1) var(--rj-s4);padding:0 var(--rj-s5)}' +
    '.rdl{font:600 var(--rj-t-m)/1.3 var(--serif,Georgia,serif);color:var(--ink)}.rdc{font:500 var(--rj-t-s)/1.3 var(--sans,system-ui);color:var(--muted)}' +
    '.rdrow{position:relative;list-style:none;margin:var(--rj-s3) 0 0;padding:var(--rj-s1) var(--rj-s5) var(--rj-s2);display:flex;gap:var(--rj-s3);overflow-x:auto;scroll-snap-type:x proximity;scrollbar-width:thin}' +
    '.rdstop{position:relative;flex:0 0 12.5rem;scroll-snap-align:center}' +
    '.rdstop::before{content:"";position:absolute;top:1.05rem;left:-.7rem;width:.7rem;height:3px;background:var(--rule-soft)}.rdstop:first-child::before{display:none}' +
    '.rdstop.done::before,.rdstop.now::before{background:var(--tg)}' +
    '.rda{display:flex;flex-direction:column;gap:var(--rj-s1);height:100%;padding:var(--rj-s3) var(--rj-s3) var(--rj-s3);border-radius:var(--rj-r-l);background:var(--paper);color:var(--ink);text-decoration:none;border:2px solid transparent;transition:transform .15s,border-color .15s}' +
    'a.rda:hover{transform:translateY(-2px);border-color:var(--rule)}' +
    '.rdn{display:grid;place-items:center;width:1.7rem;height:1.7rem;border-radius:50%;font:700 var(--rj-t-s)/1 var(--sans,system-ui);background:var(--raised);color:var(--muted);border:2px solid var(--rule)}' +
    '.rdstop.done .rdn{background:var(--tg);border-color:var(--tg);color:var(--rj-accent-ink)}' +
    '.rdstop.now .rda{border-color:var(--th);background:color-mix(in srgb,var(--th) 8%,var(--raised))}' +
    '.rdstop.now .rdn{background:var(--th);border-color:var(--th);color:var(--rj-accent-ink)}' +
    '.rdtag{position:absolute;top:.8rem;right:.8rem;font:600 var(--rj-t-s)/1.5 var(--sans,system-ui);color:var(--rj-accent-ink);background:var(--th);border-radius:var(--rj-r-pill);padding:0 var(--rj-s2)}' +
    '.rdt{font:600 var(--rj-t-s)/1.3 var(--sans,system-ui)}' +
    '.rdk{font:400 var(--rj-t-s)/1.45 var(--serif,Georgia,serif);color:var(--ink-2);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}' +
    '.rdstop.next .rda{opacity:.78}' +
    '.rdend{display:flex;gap:var(--rj-s2);align-items:center;margin:var(--rj-s2) var(--rj-s5) 0;font:400 var(--rj-t-s)/1.45 var(--sans,system-ui);color:var(--ink-2)}.rdend .tr-ksvg{stroke:var(--th)}' +
    '@media (max-width:640px){.road{border-radius:var(--rj-r-xl);padding:var(--rj-s4) 0 var(--rj-s3)}.rdh,.rdend{padding:0 var(--rj-s4)}.rdend{margin:var(--rj-s1) var(--rj-s4) 0}.rdrow{padding:var(--rj-s1) var(--rj-s4) var(--rj-s2)}.rdstop{flex-basis:11rem}}' +
    '@media print{.tr-week,.road{display:none}}';

  /* The story road (Dec 2026, "the topics should follow a storyline"): the whole course as
     one row of story stops, each with the line of the story it opens on, the ones you have
     finished ticked, the one you are in lit, the rest waiting. Shared by the app's Today
     page (the book's parts) and the worksheet (its topics).
       TRAIL.road(box, { label, count, end, here, stops: [{ n, title, hook, state: done|now|next, href, onPick }] }) */
  function road(box, cfg) {
    if (!box || !cfg) return;
    injectCss();
    var stops = cfg.stops || [];
    box.innerHTML = '';
    box.classList.add('road');
    var hd = el('div', 'rdh');
    hd.appendChild(el('span', 'rdl', esc(cfg.label || '')));
    if (cfg.count) hd.appendChild(el('span', 'rdc', esc(cfg.count)));
    box.appendChild(hd);
    var ol = el('ol', 'rdrow');
    var nowEl = null;
    stops.forEach(function (s, i) {
      var li = el('li', 'rdstop ' + (s.state || 'next'));
      var a = el(s.href || s.onPick ? 'a' : 'div', 'rda');
      if (s.href) a.href = s.href;
      if (s.onPick) a.addEventListener('click', function (e) { e.preventDefault(); s.onPick(s); });
      a.innerHTML = '<span class="rdn" aria-hidden="true">' + (s.state === 'done' ? '\u2713' : esc(s.n != null ? s.n : i + 1)) + '</span>' +
        (s.state === 'now' && cfg.here ? '<span class="rdtag">' + esc(cfg.here) + '</span>' : '') +
        '<span class="rdt">' + esc(s.title) + '</span>' + (s.hook ? '<span class="rdk">' + esc(s.hook) + '</span>' : '');
      a.setAttribute('aria-label', (s.n != null ? s.n + '. ' : '') + s.title + (s.state === 'done' ? ' (\u2713)' : '') + (s.state === 'now' && cfg.here ? ' (' + cfg.here + ')' : ''));
      li.appendChild(a); ol.appendChild(li);
      if (s.state === 'now') nowEl = li;
    });
    box.appendChild(ol);
    if (cfg.end) box.appendChild(el('p', 'rdend', icon('flag', 'tr-ksvg') + '<span>' + cfg.end + '</span>'));
    /* the stop you are in starts in view */
    if (nowEl) setTimeout(function () { var x = nowEl.offsetLeft - (ol.clientWidth - nowEl.offsetWidth) / 2; if (x > 0) ol.scrollLeft = x; }, 0);
  }


  /* ---------- The story on the start page (Dec 2026) ----------
     The learner's words: "the start page and the worksheet should be visually engaging,
     with proper storytelling". So both open the same way:
       TRAIL.hero(box, cfg)  a dark, drawn opening scene: where the story is, one line of
                             it, one button to carry on, and the five people in it;
       TRAIL.cast(box, lang) the cast, like the cast list on a film poster;
       TRAIL.map(box, cfg)   the story as a winding road: done stops ticked, yours lit and
                             pulsing, a tap on any stop tells what happens there.
     The people and the case are the book's own (book/preface.md, "The people"). */
  var STORY = {
    en: {
      premiseKick: 'A story in {p} parts · {w} weeks · your first step takes {m} minutes',
      wsKick: 'Your worksheet · {p} topics · {w} weeks · your first step takes {m} minutes',
      premiseTitle: 'Customers keep typing their Aadhaar numbers into a chatbot.',
      premise: 'Sahaj is a small company in Pune. One day in March, its product manager Anaya sees the numbers in the chat, and decides they must go no further. Follow her team as they build the fix, and build it with them, one small step at a time.',
      start: 'Begin the journey', cont: 'Carry on', next: 'Next', partOf: 'Part {n} of {m}', topicOf: 'Topic {n} of {m}',
      cast: 'Meet the team', castSub: 'Five people you will work beside, chapter after chapter.', castBtn: 'Meet Anaya and her team',
      mapLabel: 'Your story map', tapHint: 'Tap a stop to see what happens there.', open: 'Open it', doneTag: 'Done', comingUp: 'Coming up', here: 'You are here',
      finTitle: 'You finished the story.', fin: 'Every step on your route is done. Now claim your certificate, send your published project to five people, and go and get the job.', finCta: 'Get your certificate', part: 'Part', topic: 'Topic'
    },
    hi: {
      premiseKick: 'Kahani {p} hisson mein · {w} hafte · pehla step sirf {m} minute ka',
      wsKick: 'Aapki worksheet · {p} topics · {w} hafte · pehla step sirf {m} minute ka',
      premiseTitle: 'Customers ek chatbot mein apna Aadhaar number type kar rahe hain.',
      premise: 'Sahaj, Pune ki ek chhoti company hai. March ke ek din uski product manager Anaya chat mein yeh numbers dekhti hai, aur tay karti hai ki yeh aage nahi jaayenge. Unki team ke saath chaliye jab woh iska hal banati hai, aur ek-ek chhote step mein khud bhi banaiye.',
      start: 'Safar shuru kijiye', cont: 'Aage badhiye', next: 'Agla', partOf: 'Hissa {n} / {m}', topicOf: 'Topic {n} / {m}',
      cast: 'Team se miliye', castSub: 'Paanch log jinke saath aap har chapter mein kaam karenge.', castBtn: 'Anaya aur unki team se miliye',
      mapLabel: 'Aapki kahani ka naksha', tapHint: 'Kisi stop par tap kijiye: dekhiye wahan kya hota hai.', open: 'Kholiye', doneTag: 'Ho gaya', comingUp: 'Aage aayega', here: 'Aap yahan hain',
      finTitle: 'Aapne kahani poori kar li.', fin: 'Aapke route ka har step ho gaya. Ab apna certificate lijiye, apna published project paanch logon ko bhejiye, aur naukri paaiye.', finCta: 'Apna certificate lijiye', part: 'Hissa', topic: 'Topic'
    }
  };
  var CAST = [
    { name: 'Anaya Deshmukh', role: ['Product manager', 'Product manager'], line: ['Checks the facts first. This is her story.', 'Pehle facts check karti hain. Yeh unki kahani hai.'],
      bg: '#DCE4FA', skin: '#B9784F', hair: '#2A1A14', shirt: '#2B55C9', style: 'long' },
    { name: 'Imran Qureshi', role: ['Lead engineer', 'Lead engineer'], line: ['Does not trust any plan with the word “just” in it.', '“Bas itna sa” wale kisi plan par bharosa nahi karte.'],
      bg: '#D8EDE4', skin: '#A86B45', hair: '#1E1A18', shirt: '#17704F', style: 'beard' },
    { name: 'Lakshmi Iyer', role: ['Head of compliance', 'Compliance ki head'], line: ['Twenty years in banking. Always asks: how would we know?', 'Banking mein bees saal. Hamesha poochti hain: humein kaise pata chalega?'],
      bg: '#E7E5F4', skin: '#8E5A3C', hair: '#18120F', shirt: '#5B4B9A', style: 'bun' },
    { name: 'Farah Sheikh', role: ['Support lead', 'Support lead'], line: ['Reads more customer messages than anyone else.', 'Sabse zyada customer messages wahi padhti hain.'],
      bg: '#F3E1E6', skin: '#C08660', hair: '#3B2418', shirt: '#B4436C', style: 'bob' },
    { name: 'Dr. Meenakshi Rao', role: ['Retired linguist', 'Retired bhasha expert'], line: ['Anaya’s old teacher. Advice on Sunday mornings.', 'Anaya ki purani teacher. Itwaar subah salah deti hain.'],
      bg: '#F1E3B5', skin: '#9C6644', hair: '#BDB8B2', shirt: '#7A5C2E', style: 'grey' }
  ];
  var faceN = 0;
  /* a drawn portrait, one per person: flat shapes on a soft ground, told apart
     by hair, glasses and beard rather than by decoration */
  function face(p) {
    if (typeof p === 'number') p = CAST[p];
    var id = 'tf' + (++faceN), s = p.style, hr = p.hair, ink = '#18181B';
    var back = s === 'long' ? '<path d="M17 34c0-13 6-21 15-21s15 8 15 21v22H17z" fill="' + hr + '"/>'
      : s === 'bob' ? '<path d="M18 33c0-12 6-19.5 14-19.5S46 21 46 33v11c0 2-2 3-4 3H22c-2 0-4-1-4-3z" fill="' + hr + '"/>' : '';
    var bun = s === 'bun' || s === 'grey' ? '<circle cx="32" cy="13" r="6" fill="' + hr + '"/>' : '';
    var beard = s === 'beard' ? '<path d="M21 29v4c0 8 5 13 11 13s11-5 11-13v-4c-2 5-5 6-11 6s-9-1-11-6z" fill="' + hr + '"/>' : '';
    var specs = s === 'grey' ? '<g fill="none" stroke="' + ink + '" stroke-width="1.3"><rect x="23.6" y="27" width="7.4" height="6" rx="2.6"/><rect x="33" y="27" width="7.4" height="6" rx="2.6"/><path d="M31 29.4h2"/></g>' : '';
    var top = s === 'beard' ? 'M21 29c-1-11 4-16 11-16s12 5 11 16c-2-5-3-7-5-8-4 2-10 2-14 0-1 2-2 4-3 8z'
      : 'M21 30c-1-11 4-17 11-17s12 6 11 17c-3-2-5-5-6-9-4 4-9 6-16 9z';
    return '<svg class="sfc" viewBox="0 0 64 64" aria-hidden="true"><defs><clipPath id="' + id + '"><circle cx="32" cy="32" r="32"/></clipPath></defs><g clip-path="url(#' + id + ')">' +
      '<rect width="64" height="64" fill="' + p.bg + '"/>' + back + bun +
      '<path d="M9 66c0-12 10-18 23-18s23 6 23 18z" fill="' + p.shirt + '"/>' +
      '<path d="M27.5 39h9v9a4.5 4.5 0 0 1-9 0z" fill="' + p.skin + '"/><path d="M27.5 41c2.5 2 6.5 2 9 0v3c-2.5 2-6.5 2-9 0z" fill="#000" opacity=".1"/>' +
      '<rect x="21" y="17" width="22" height="27" rx="11" fill="' + p.skin + '"/>' +
      '<path d="' + top + '" fill="' + hr + '"/>' + beard +
      '<circle cx="27.4" cy="30" r="1.3" fill="' + ink + '"/><circle cx="36.6" cy="30" r="1.3" fill="' + ink + '"/>' +
      '<path d="M29 37q3 2 6 0" fill="none" stroke="' + (s === 'beard' ? '#F4F4F5' : ink) + '" stroke-width="1.4" stroke-linecap="round"/>' + specs + '</g></svg>';
  }
  /* the opening scene: a support chat, an identity number caught and hidden, and
     the guard that did it. Colours come from the page, so it works in the dark. */
  function heroArt() {
    var dots = '';
    for (var y = 12; y < 240; y += 24) for (var x = 12; x < 300; x += 24) dots += '<circle cx="' + x + '" cy="' + y + '" r="1"/>';
    var bar = function (x, y, w, o) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="7" rx="3.5" style="fill:var(--muted)" opacity="' + o + '"/>'; };
    return '<svg class="sh-art" viewBox="26 18 256 198" aria-hidden="true">' +
      '<g style="fill:var(--muted)" opacity=".22">' + dots + '</g>' +
      '<rect x="34" y="28" width="220" height="180" rx="14" style="fill:var(--raised);stroke:var(--rule)"/>' +
      '<circle cx="58" cy="52" r="10" style="fill:var(--sunk);stroke:var(--rule)"/>' + bar(76, 44, 68, '.55') + bar(76, 56, 40, '.25') +
      '<path d="M34 74h220" style="stroke:var(--rule)"/>' +
      '<rect x="50" y="88" width="166" height="62" rx="10" style="fill:var(--sunk)"/>' + bar(64, 100, 112, '.45') +
      '<rect x="64" y="118" width="138" height="20" rx="5" style="fill:var(--raised);stroke:var(--accent)" stroke-width="1.2"/>' +
      '<text x="133" y="132" text-anchor="middle" font-size="11" font-weight="600" letter-spacing="1" font-family="Geist Mono,ui-monospace,monospace" style="fill:var(--accent)">•••• •••• 4821</text>' +
      '<rect x="112" y="162" width="126" height="30" rx="10" style="fill:var(--accent-fill)"/><rect x="126" y="173" width="84" height="7" rx="3.5" fill="#fff" opacity=".85"/>' +
      '<g class="sh-shield"><circle cx="246" cy="92" r="27" style="fill:var(--raised);stroke:var(--rule)"/>' +
      '<path d="M246 76l13 5v10c0 9-5.500 14.500-13 17.500-7.500-3-13-8.500-13-17.500V81z" fill="none" style="stroke:var(--accent)" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M240 91l4.500 4.500 8-8.500" fill="none" style="stroke:var(--accent)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g>' +
      '</svg>';
  }
  function hero(box, cfg) {
    if (!box || !cfg) return;
    injectCss();
    var S2 = STORY[cfg.lang === 'hi' ? 'hi' : 'en'];
    box.className = 'shero' + (cfg.fresh ? ' fresh' : '') + (cfg.cls ? ' ' + cfg.cls : '');
    box.hidden = false;
    box.innerHTML = '';
    var tx = el('div', 'sh-text');
    if (cfg.kicker) tx.appendChild(el('p', 'sh-kick', esc(cfg.kicker)));
    tx.appendChild(el('h1', 'sh-title', esc(cfg.title)));
    if (cfg.lead) tx.appendChild(el('p', 'sh-lead', esc(cfg.lead)));
    var row = el('div', 'sh-go');
    if (cfg.cta) {
      var a = el('a', 'sh-cta' + (cfg.cta.cls ? ' ' + cfg.cta.cls : ''), esc(cfg.cta.label) + ' <span aria-hidden="true">→</span>');
      a.href = cfg.cta.href || '#'; row.appendChild(a);
    }
    if (cfg.meta) row.appendChild(el('span', 'sh-meta', esc(cfg.meta)));
    tx.appendChild(row);
    var foot = el('div', 'sh-foot');
    foot.appendChild(el('span', 'sh-faces', CAST.map(function (p) { return '<span class="sh-face" title="' + esc(p.name + ', ' + p.role[cfg.lang === 'hi' ? 1 : 0]) + '">' + face(p) + '</span>'; }).join('')));
    if (cfg.castId) {
      var mb = el('button', 'sh-flabel', esc(S2.castBtn) + ' <span aria-hidden="true">↓</span>');
      mb.type = 'button';
      mb.addEventListener('click', function () { var c = document.getElementById(cfg.castId); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'center' }); });
      foot.appendChild(mb);
    }
    if (cfg.chips && cfg.chips.length) foot.appendChild(el('span', 'sh-chips', cfg.chips.join('')));
    tx.appendChild(foot);
    box.appendChild(tx);
    box.appendChild(el('div', 'sh-pic', heroArt()));
  }
  function chip(ic, html, cls) { return '<span class="sh-chip' + (cls ? ' ' + cls : '') + '">' + icon(ic, 'sh-csvg') + '<span>' + html + '</span></span>'; }
  function cast(box, lang) {
    if (!box) return;
    injectCss();
    var k = lang === 'hi' ? 1 : 0, S2 = STORY[k ? 'hi' : 'en'];
    box.className = 'scast'; box.hidden = false;
    box.innerHTML = '<div class="sc-h"><h2>' + esc(S2.cast) + '</h2><p class="sc-sub">' + esc(S2.castSub) + '</p></div><ul class="sc-row" tabindex="0">' +
      CAST.map(function (p) { return '<li class="sc-p">' + face(p) + '<span class="sc-n">' + esc(p.name) + '</span><span class="sc-r">' + esc(p.role[k]) + '</span><span class="sc-l">' + esc(p.line[k]) + '</span></li>'; }).join('') + '</ul>';
  }
  /* the story map: one winding road through every stop. Wide: rows that snake, with the stop
     you pick told underneath. Narrow: one road down the page, each stop with its line. */
  function storyMap(box, cfg) {
    if (!box || !cfg) return;
    injectCss();
    var S2 = STORY[cfg.lang === 'hi' ? 'hi' : 'en'], stops = cfg.stops || [], n = stops.length;
    var cur = -1; stops.forEach(function (s, i) { if (s.state === 'now') cur = i; });
    if (cur < 0) { cur = 0; stops.forEach(function (s, i) { if (s.state === 'done') cur = i; }); }
    var sel = cur;
    box.classList.add('smap'); box.hidden = false; box.innerHTML = '';
    var hd = el('div', 'sm-h');
    hd.appendChild(el('h2', 'sm-l', esc(cfg.label || S2.mapLabel)));
    if (cfg.count) hd.appendChild(el('span', 'sm-c', esc(cfg.count)));
    box.appendChild(hd);
    var wrap = el('div', 'sm-w'); box.appendChild(wrap);
    var card = el('div', 'sm-card'); box.appendChild(card);
    var nodes = [];
    function go(s) { if (s.onPick) s.onPick(s); else if (s.href) location.href = s.href; }
    function tag(s) { return s.state === 'now' ? S2.here : s.state === 'done' ? S2.doneTag + ' ✓' : S2.comingUp; }
    function nodeHtml(s, i) { return s.state === 'done' ? icon('check', 'sm-svg') : s.state === 'now' ? icon(s.icon || 'idea', 'sm-svg') : '<b>' + esc(s.n != null ? s.n : i + 1) + '</b>'; }
    function label(s) { return (s.kind ? s.kind + ' ' : '') + (s.n != null ? s.n : ''); }
    function drawCard() {
      var s = stops[sel]; if (!s) { card.hidden = true; return; }
      card.hidden = false;
      card.className = 'sm-card ' + s.state;
      card.innerHTML = '<span class="sm-cic">' + icon(s.icon || 'idea', 'sm-svg') + '</span><div class="sm-cb"><p class="sm-ck">' + esc(label(s)) + ' · <b>' + esc(tag(s)) + '</b></p>' +
        '<p class="sm-ct">' + esc(s.title) + '</p>' + (s.hook ? '<p class="sm-ch">' + esc(s.hook) + '</p>' : '') + '</div>';
      var b = el(s.href ? 'a' : 'button', 'sm-open', esc(S2.open) + ' <span aria-hidden="true">→</span>');
      if (s.href) b.href = s.href; else { b.type = 'button'; b.addEventListener('click', function () { go(s); }); }
      card.appendChild(b);
    }
    function pick(i) {
      if (i === sel) { go(stops[i]); return; }
      sel = i;
      nodes.forEach(function (b, j) { b.classList.toggle('sel', j === i); b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
      drawCard();
    }
    function wide(w) {
      var m = n + (cfg.end ? 1 : 0), maxPer = Math.max(3, Math.floor(w / 112)), rows = Math.ceil(m / maxPer), per = Math.ceil(m / rows), sp = w / per, top = 54, rh = 142;
      var pts = stops.concat(cfg.end ? [{}] : []).map(function (s, i) {
        var r = Math.floor(i / per), c = i % per; if (r % 2) c = per - 1 - c;
        return { x: sp / 2 + c * sp, y: top + r * rh, r: r };
      });
      var H = top + (rows - 1) * rh + 92;
      wrap.style.height = H + 'px';
      function path(to) {
        var d = 'M' + r1(pts[0].x) + ' ' + pts[0].y;
        for (var i = 1; i <= to; i++) {
          var a = pts[i - 1], b = pts[i];
          if (a.r === b.r) { var mx = (a.x + b.x) / 2, my = a.y + (i % 2 ? -14 : 14); d += ' Q' + r1(mx) + ' ' + my + ' ' + r1(b.x) + ' ' + b.y; }
          else { var dir = a.r % 2 ? -1 : 1, bx = a.x + dir * sp * 0.72; d += ' C' + r1(bx) + ' ' + a.y + ' ' + r1(bx) + ' ' + b.y + ' ' + r1(b.x) + ' ' + b.y; }
        }
        return d;
      }
      var full = path(m - 1), walked = cur > 0 ? path(cur) : '';
      wrap.innerHTML = '<svg class="sm-roadsvg" viewBox="0 0 ' + r1(w) + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true"><path class="sm-road base" d="' + full + '"/><path class="sm-road dots" d="' + full + '"/>' +
        (walked ? '<path class="sm-road walked" d="' + walked + '"/>' : '') + '</svg>';
      var ol = el('ol', 'sm-nodes');
      stops.forEach(function (s, i) {
        var p = pts[i], li = el('li', 'sm-st ' + s.state);
        var b = el('button', 'sm-node ' + s.state + (i === sel ? ' sel' : ''), nodeHtml(s, i));
        b.type = 'button'; b.style.left = r1(p.x) + 'px'; b.style.top = p.y + 'px';
        b.setAttribute('aria-pressed', i === sel ? 'true' : 'false');
        b.setAttribute('aria-label', label(s) + ': ' + s.title + ' (' + tag(s) + ')');
        b.addEventListener('click', function () { pick(i); });
        li.appendChild(b);
        var lb = el('span', 'sm-lab ' + s.state, esc(s.title)); lb.style.left = r1(p.x) + 'px'; lb.style.top = (p.y + (s.state === 'now' ? 36 : 30)) + 'px'; lb.style.width = r1(sp - 10) + 'px';
        li.appendChild(lb);
        if (s.state === 'now') { var pin = el('span', 'sm-pin', esc(S2.here)); pin.style.left = r1(p.x) + 'px'; pin.style.top = (p.y - 36) + 'px'; li.appendChild(pin); }
        ol.appendChild(li); nodes.push(b);
      });
      if (cfg.end) { var fp = pts[n], fl = el('li', 'sm-st fin');
        fl.innerHTML = '<span class="sm-node fin" style="left:' + r1(fp.x) + 'px;top:' + fp.y + 'px">' + icon('flag', 'sm-svg') + '</span><span class="sm-lab fin" style="left:' + r1(fp.x) + 'px;top:' + (fp.y + 30) + 'px;width:' + r1(sp - 10) + 'px">' + cfg.end + '</span>';
        ol.appendChild(fl); }
      wrap.appendChild(ol);
      drawCard();
    }
    function narrow() {
      wrap.style.height = '';
      card.hidden = true;
      var ol = el('ol', 'sm-v');
      stops.forEach(function (s, i) {
        var li = el('li', 'sm-vi sm-st ' + s.state);
        var b = el('button', 'sm-vb');
        b.type = 'button';
        b.innerHTML = '<span class="sm-node ' + s.state + '">' + nodeHtml(s, i) + '</span><span class="sm-vtx"><span class="sm-vk2">' + esc(label(s)) + (s.state === 'now' ? ' <em class="sm-vtag">' + esc(S2.here) + '</em>' : s.state === 'done' ? ' · ' + esc(S2.doneTag) : '') + '</span>' +
          '<span class="sm-vt">' + esc(s.title) + '</span>' + (s.hook && (s.state === 'now' || i === cur + 1 || n <= 8) ? '<span class="sm-vk">' + esc(s.hook) + '</span>' : '') + '</span>';
        b.addEventListener('click', function () { go(s); });
        li.appendChild(b); ol.appendChild(li);
      });
      if (cfg.end) ol.appendChild(el('li', 'sm-vi sm-st fin', '<span class="sm-vb"><span class="sm-node fin">' + icon('flag', 'sm-svg') + '</span><span class="sm-vtx"><span class="sm-vt">' + cfg.end + '</span></span></span>'));
      wrap.appendChild(ol);
    }
    var lastW = 0;
    function layout() {
      var w = wrap.clientWidth || box.clientWidth || 0; if (!w) return;
      lastW = w; nodes = []; wrap.innerHTML = '';
      box.classList.toggle('narrow', w < 600);
      if (w < 600) narrow(); else wide(w);
    }
    layout();
    if (!lastW) setTimeout(layout, 0);
    if (window.ResizeObserver) {
      if (box._smro) box._smro.disconnect();
      box._smro = new ResizeObserver(function () { var w = wrap.clientWidth; if (w && Math.abs(w - lastW) > 24) layout(); });
      box._smro.observe(box);
    }
  }
  var STORY_CSS = '.shero{position:relative;overflow:hidden;display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,.85fr);align-items:center;gap:var(--rj-s6);margin:0;padding:var(--rj-s8) var(--rj-s8) var(--rj-s6);border-radius:var(--rj-r-l);' +
      'color:var(--ink);background:var(--raised);border:1px solid var(--rule);box-shadow:none}' +
    '.shero[hidden]{display:none}' +
    '.sh-kick{display:inline-block;margin:0 0 var(--rj-s4);padding:var(--rj-s1) var(--rj-s2);border-radius:var(--rj-r-s);background:var(--sunk);font:500 var(--rj-t-s)/1.4 var(--sans,system-ui);color:var(--ink-2)}' +
    '.sh-title{margin:0;font:600 var(--rj-t-2xl)/1.1 var(--sans,system-ui);letter-spacing:-.03em;color:var(--ink);text-wrap:balance}' +
    '.sh-lead{margin:var(--rj-s4) 0 0;max-width:37rem;font:400 var(--rj-t-m)/1.6 var(--sans,system-ui);color:var(--ink-2)}' +
    '.sh-go{display:flex;flex-wrap:wrap;align-items:center;gap:var(--rj-s2) var(--rj-s4);margin-top:var(--rj-s6)}' +
    '.sh-cta,.sh-cta.fopen{display:inline-flex;align-items:center;gap:var(--rj-s2);padding:var(--rj-s3) var(--rj-s6);border:0;border-radius:var(--rj-r-m);background:var(--accent-fill);color:var(--rj-accent-ink);font:600 var(--rj-t-m)/1 var(--sans,system-ui);text-decoration:none;box-shadow:none}' +
    '.sh-cta:hover{color:var(--rj-accent-ink);filter:brightness(1.08)}.sh-cta:active{transform:translateY(1px)}.sh-cta:focus-visible{outline:2px solid var(--accent);outline-offset:3px}' +
    '.sh-meta{font:400 var(--rj-t-s)/1.45 var(--sans,system-ui);color:var(--muted)}' +
    '.sh-foot{display:flex;flex-wrap:wrap;align-items:center;gap:var(--rj-s2) var(--rj-s4);margin-top:var(--rj-s6);padding-top:var(--rj-s4);border-top:1px solid var(--rule-soft)}' +
    '.sh-faces{display:inline-flex}.sh-face{width:34px;height:34px;border-radius:50%;border:2px solid var(--raised);margin-left:calc(-1*var(--rj-s2));overflow:hidden;display:inline-block;background:var(--rj-surface)}.sh-face:first-child{margin-left:0}.sh-face .sfc{width:100%;height:100%;display:block}' +
    '.sh-flabel{border:0;background:none;padding:0;cursor:pointer;font:500 var(--rj-t-s)/1.3 var(--sans,system-ui);color:var(--accent);text-decoration:underline;text-underline-offset:3px}' +
    '.sh-chips{display:inline-flex;flex-wrap:wrap;gap:var(--rj-s2)}.sh-chip,.sh-chip.fstreak{display:inline-flex;align-items:center;gap:var(--rj-s1);margin:0;padding:var(--rj-s1) var(--rj-s2);border-radius:var(--rj-r-s);background:var(--sunk);font:500 var(--rj-t-s)/1.3 var(--sans,system-ui);color:var(--ink-2)}' +
    '.sh-chip b{font-weight:600;color:var(--ink)}.sh-csvg{width:15px;height:15px;fill:none;stroke:var(--muted);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}' +
    '.sh-pic{display:flex;align-items:center;justify-content:center;background:var(--sunk);border-radius:var(--rj-r-l);padding:var(--rj-s4)}.sh-art{width:100%;max-width:310px;height:auto;overflow:visible}' +
    '.sh-shield{animation:shfloat 3.2s ease-in-out infinite}.sh-spark{animation:shtw 2.6s ease-in-out infinite}.sh-dots circle{animation:shdot 1.4s ease-in-out infinite}.sh-dots circle:nth-child(2){animation-delay:.2s}.sh-dots circle:nth-child(3){animation-delay:.4s}' +
    '@keyframes shfloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}@keyframes shtw{0%,100%{opacity:.3}50%{opacity:1}}@keyframes shdot{0%,100%{opacity:.35}50%{opacity:1}}' +
    '@media (max-width:720px){.shero{grid-template-columns:1fr;gap:0;padding:var(--rj-s5);border-radius:var(--rj-r-l)}.sh-pic{order:-1;height:122px;margin:0 0 var(--rj-s4);padding:var(--rj-s2)}.sh-art{height:112px;width:auto}' +
      '.sh-title{font-size:var(--rj-t-xl)}.sh-lead{font-size:var(--rj-t-s);line-height:1.55;margin-top:var(--rj-s2)}.sh-go{margin-top:var(--rj-s4)}.sh-cta{flex:1 1 100%;justify-content:center}.sh-foot{margin-top:var(--rj-s4)}}' +
    '.scast{margin:0;padding:var(--rj-s6) var(--rj-s6) var(--rj-s6);border-radius:var(--rj-r-xl);background:var(--raised);border:0;box-shadow:none}.scast[hidden]{display:none}' +
    '.sc-h h2{margin:0;font:600 var(--rj-t-l)/1.2 var(--serif,Georgia,serif);color:var(--ink)}.sc-sub{margin:var(--rj-s1) 0 var(--rj-s4);font:400 var(--rj-t-s)/1.45 var(--sans,system-ui);color:var(--muted)}' +
    '.sc-row{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:var(--rj-s3)}' +
    '.sc-p{display:flex;flex-direction:column;align-items:center;text-align:center;gap:.15rem;padding:var(--rj-s4) var(--rj-s3) var(--rj-s4);border-radius:var(--rj-r-l);background:color-mix(in srgb,var(--hot) 5%,var(--raised));border:1px solid var(--rule-soft)}' +
    '.sc-p .sfc{width:68px;height:68px;border-radius:50%;margin-bottom:var(--rj-s2);box-shadow:none}' +
    '.sc-n{font:600 var(--rj-t-s)/1.25 var(--sans,system-ui);color:var(--ink)}.sc-r{font:600 var(--rj-t-s)/1.3 var(--sans,system-ui);color:var(--hot)}.sc-l{margin-top:var(--rj-s1);font:400 var(--rj-t-s)/1.42 var(--serif,Georgia,serif);color:var(--ink-2)}' +
    '@media (max-width:860px){.sc-row{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:var(--rj-s1);scrollbar-width:thin}.sc-p{flex:0 0 10rem;scroll-snap-align:start}}' +
    '@media (max-width:560px){.scast{padding:var(--rj-s4) var(--rj-s4) var(--rj-s4);border-radius:var(--rj-r-xl)}.sc-p{flex-basis:8.8rem}}' +
    '.smap{--sa:var(--verified,var(--rj-accent));--so:var(--hot,var(--rj-accent));margin:0;padding:var(--rj-s6) var(--rj-s6) var(--rj-s5);border-radius:var(--rj-r-xl);background:var(--raised);border:0;box-shadow:none}.smap[hidden]{display:none}' +
    '.sm-h{display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:var(--rj-s1) var(--rj-s4)}.sm-l{margin:0;font:600 var(--rj-t-l)/1.2 var(--serif,Georgia,serif);color:var(--ink)}.sm-c{font:500 var(--rj-t-s)/1.3 var(--sans,system-ui);color:var(--muted)}' +
    '.sm-w{position:relative;margin-top:var(--rj-s2)}.sm-roadsvg{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible}' +
    '.sm-road{fill:none;stroke-linecap:round;stroke-linejoin:round}.sm-road.base{stroke:color-mix(in srgb,var(--ink) 7%,var(--raised));stroke-width:18}.sm-road.dots{stroke:var(--rule);stroke-width:4;stroke-dasharray:.1 11}.sm-road.walked{stroke:var(--sa);stroke-width:6}' +
    '.sm-nodes{list-style:none;margin:0;padding:0}' +
    '.sm-node{position:absolute;box-sizing:border-box;width:46px;height:46px;margin:calc(-1*var(--rj-s6)) 0 0 calc(-1*var(--rj-s6));border-radius:50%;display:grid;place-items:center;border:2.5px solid var(--rule);background:var(--raised);color:var(--muted);font:700 var(--rj-t-s)/1 var(--sans,system-ui);cursor:pointer;padding:0;transition:transform .15s,box-shadow .2s;z-index:1}' +
    '.sm-node:hover{transform:scale(1.08)}.sm-node:focus-visible{outline:3px solid var(--so);outline-offset:3px}' +
    '.sm-svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}' +
    '.sm-node.done{background:var(--sa);border-color:var(--sa);color:var(--rj-accent-ink)}' +
    '.sm-node.now{width:60px;height:60px;margin:calc(-1*var(--rj-s8)) 0 0 calc(-1*var(--rj-s8));background:var(--so);border-color:var(--so);color:var(--rj-accent-ink);animation:smpulse 2.4s ease-in-out infinite}.sm-node.now .sm-svg{width:27px;height:27px}' +
    '.sm-node.sel:not(.now){box-shadow:0 0 0 5px color-mix(in srgb,var(--sa) 28%,transparent)}' +
    '@keyframes smpulse{0%,100%{box-shadow:0 0 0 6px color-mix(in srgb,var(--so) 24%,transparent)}50%{box-shadow:0 0 0 14px color-mix(in srgb,var(--so) 6%,transparent)}}' +
    '.sm-pin{position:absolute;transform:translate(-50%,-100%);background:var(--so);color:var(--rj-accent-ink);font:700 var(--rj-t-s)/1 var(--sans,system-ui);padding:var(--rj-s1) var(--rj-s2);border-radius:var(--rj-r-pill);white-space:nowrap;z-index:2}' +
    '.sm-pin::after{content:"";position:absolute;left:50%;bottom:-5px;margin-left:calc(-1*var(--rj-s1));border:5px solid transparent;border-top-color:var(--so);border-bottom:0}' +
    '.sm-lab{position:absolute;transform:translateX(-50%);box-sizing:border-box;padding:0 2px;text-align:center;font:600 var(--rj-t-s)/1.3 var(--sans,system-ui);color:var(--ink-2);pointer-events:none;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}' +
    '.sm-lab.now{color:var(--so);font-weight:700}.sm-lab.next{color:var(--muted);font-weight:500}' +
    '.sm-card{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:var(--rj-s2) var(--rj-s4);margin-top:var(--rj-s2);padding:var(--rj-s4) var(--rj-s5);border-radius:var(--rj-r-l);background:color-mix(in srgb,var(--hot) 5%,var(--raised));border:1px solid var(--rule-soft)}.sm-card[hidden]{display:none}' +
    '.sm-cic{width:50px;height:50px;border-radius:var(--rj-r-l);display:grid;place-items:center;background:color-mix(in srgb,var(--sa) 14%,transparent);color:var(--sa)}.sm-card.now .sm-cic{background:color-mix(in srgb,var(--so) 15%,transparent);color:var(--so)}' +
    '.sm-ck{margin:0;font:500 var(--rj-t-s)/1.3 var(--sans,system-ui);color:var(--muted)}.sm-ck b{color:var(--sa)}.sm-card.now .sm-ck b{color:var(--so)}' +
    '.sm-ct{margin:.1rem 0 0;font:600 var(--rj-t-l)/1.28 var(--serif,Georgia,serif);color:var(--ink)}.sm-ch{margin:var(--rj-s1) 0 0;font:400 var(--rj-t-s)/1.5 var(--serif,Georgia,serif);color:var(--ink-2)}' +
    '.sm-open{padding:var(--rj-s2) var(--rj-s4);border-radius:var(--rj-r-l);border:1.5px solid var(--sa);color:var(--sa);background:transparent;font:600 var(--rj-t-s)/1 var(--sans,system-ui);cursor:pointer;white-space:nowrap;text-decoration:none}.sm-open:hover{background:var(--sa);color:var(--rj-accent-ink)}' +
    '.sm-node.fin{background:var(--rj-warn-soft);border-color:var(--rj-warn);color:var(--rj-warn);cursor:default}.sm-node.fin:hover{transform:none}.sm-lab.fin{color:var(--ink);font-weight:500}.sm-lab.fin b{font-weight:700}.sm-vi.fin .sm-vt{font-weight:500}.sm-vi.fin .sm-vb{cursor:default}' +
    '.sm-v{list-style:none;margin:var(--rj-s2) 0 0;padding:0}.sm-vi{position:relative;padding:0 0 var(--rj-s4)}.sm-vi::before{content:"";position:absolute;left:21px;top:30px;bottom:-14px;width:4px;border-radius:var(--rj-r-s);background:repeating-linear-gradient(to bottom,var(--rule) 0 5px,transparent 5px 11px)}' +
    '.sm-vi.done::before{background:var(--sa)}.sm-vi:last-child::before{display:none}' +
    '.sm-vb{display:flex;gap:var(--rj-s3);align-items:flex-start;width:100%;text-align:left;background:none;border:0;padding:0;font:inherit;color:inherit;cursor:pointer}' +
    '.sm-vb .sm-node{position:relative;flex:none;margin:0;animation:none}.sm-vb .sm-node.now{width:46px;height:46px;margin:0;box-shadow:0 0 0 5px color-mix(in srgb,var(--so) 20%,transparent)}.sm-vb .sm-node.now .sm-svg{width:22px;height:22px}' +
    '.sm-vtx{display:flex;flex-direction:column;padding-top:.1rem;min-width:0}.sm-vk2{font:500 var(--rj-t-s)/1.3 var(--sans,system-ui);color:var(--muted)}.sm-vtag{font-style:normal;font-weight:700;color:var(--rj-accent-ink);background:var(--accent-fill);border-radius:var(--rj-r-pill);padding:.05rem var(--rj-s2);margin-left:var(--rj-s1)}' +
    '.sm-vt{font:600 var(--rj-t-m)/1.3 var(--sans,system-ui);color:var(--ink)}.sm-vi.next .sm-vt{color:var(--ink-2);font-weight:500}.sm-vi.now .sm-vt{color:var(--so)}' +
    '.sm-vk{margin-top:.15rem;font:400 var(--rj-t-s)/1.45 var(--serif,Georgia,serif);color:var(--ink-2);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}' +
    '@media (max-width:560px){.smap{padding:var(--rj-s4) var(--rj-s4) var(--rj-s4);border-radius:var(--rj-r-xl)}}' +
    '@media (max-width:640px){.sm-card{grid-template-columns:auto minmax(0,1fr)}.sm-open{grid-column:1/-1;justify-self:start}}' +
    '@media (prefers-reduced-motion:reduce){.sh-shield,.sh-spark,.sh-dots circle,.sm-node.now{animation:none}}' +
    '@media print{.shero,.scast,.smap{display:none}}';

  window.TRAIL = { warm: warmUp, art: heroArt, stopIcon: pickIcon, mount: mount, road: road, UI: UI, hero: hero, cast: cast, map: storyMap, face: face, chip: chip, STORY: STORY, CAST: CAST };
})();
