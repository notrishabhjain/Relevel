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
      keep: 'You keep', ask: 'Take it to work: three questions for your team',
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
      keep: 'Aapke paas rahega', ask: 'Kaam par le jaaiye: team ke liye teen sawaal',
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

  var cssDone = false;
  function injectCss() {
    if (cssDone) return; cssDone = true;
    var s = document.createElement('style'); s.id = 'trail-css'; s.textContent = CSS; document.head.appendChild(s);
  }
  var CSS = '.tr-week{--ta:var(--accent,#1F6F5C);--tw:var(--accent-wash,color-mix(in srgb,var(--ta) 12%,transparent));--tb:var(--raised,#fff);--ts:var(--sunk,#eef0ec);--tl:var(--rule,#d6d9d2);--tl2:var(--rule-soft,#e6e8e3);--ti:var(--ink,#1d2125);--ti2:var(--ink-2,#3b4146);--tm:var(--muted,#6b7268);--tg:var(--good,var(--verified,#2c7a4b));' +
    'position:relative;background:var(--tb);border:1px solid var(--tl2);border-radius:18px;padding:1.1rem 1.2rem 1rem;margin:0 0 1rem;box-shadow:0 1px 2px #1D21250A,0 14px 34px -20px #1D212540;color:var(--ti)}' +
    '.tr-head{display:grid;grid-template-columns:auto 1fr auto;gap:.9rem;align-items:center}' +
    '.tr-art{width:3.4rem;height:3.4rem;border-radius:16px;display:grid;place-items:center;background:var(--tw);color:var(--ta)}' +
    '.tr-art-svg,.tr-blob-svg{width:62%;height:62%;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}' +
    '.tr-kick{display:block;font:600 .74rem/1.3 var(--sans,system-ui);text-transform:uppercase;letter-spacing:.07em;color:var(--ta)}' +
    '.tr-week .tr-title{color:var(--ti);text-transform:none;letter-spacing:0;font:600 clamp(1.2rem,3vw,1.55rem)/1.2 var(--serif,Georgia,serif);margin:.15rem 0 .2rem}' +
    '.tr-why{margin:0;font-size:.92rem;line-height:1.5;color:var(--ti2);max-width:44rem}' +
    '.tr-ring{position:relative;width:4.4rem;text-align:center}.tr-ring svg{width:3.6rem;height:3.6rem;display:block;margin:0 auto}' +
    '.tr-ring circle{fill:none;stroke-width:6}.tr-ring .bg{stroke:var(--ts)}.tr-ring .fg{stroke:var(--tg);stroke-linecap:round;transition:stroke-dasharray .6s}' +
    '.tr-ring b{position:absolute;top:1.15rem;left:0;right:0;font:600 .95rem var(--sans,system-ui)}.tr-ring .tr-rl{display:block;font-size:.66rem;line-height:1.2;color:var(--tm);margin-top:.15rem}' +
    '@media (max-width:560px){.tr-week{padding:.9rem .85rem .85rem;border-radius:14px}.tr-head{grid-template-columns:auto 1fr;gap:.6rem}.tr-ring{grid-column:1/3;display:flex;align-items:center;gap:.5rem;width:auto;text-align:left}.tr-ring svg{width:2.4rem;height:2.4rem;margin:0}.tr-ring b{position:static;font-size:.85rem}.tr-ring .tr-rl{margin:0;font-size:.8rem}.tr-art{width:2.8rem;height:2.8rem;border-radius:12px}}' +
    '.tr-undo{margin:.7rem 0 0;font-size:.88rem;color:var(--ti2)}.tr-undo button{font:inherit;font-size:.82rem;margin-left:.3rem;background:none;border:1px solid var(--tl);border-radius:999px;padding:.1rem .6rem;cursor:pointer;color:var(--ti)}' +
    '.tr-fin{display:flex;gap:.7rem;align-items:center;margin:.9rem 0 0;padding:.7rem .9rem;border-radius:12px;background:color-mix(in srgb,var(--tg) 12%,var(--tb));font-size:.92rem}.tr-fin-ic{color:var(--tg)}.tr-fin-svg{width:2rem;height:2rem;fill:none;stroke:currentColor;stroke-width:1.7}' +
    '.tr-map{position:relative;margin:.9rem 0 .2rem}' +
    '.tr-line{position:absolute;inset:0;overflow:visible}.tr-road{fill:none;stroke:var(--tl);stroke-width:4;stroke-dasharray:2 9;stroke-linecap:round}.tr-walked{fill:none;stroke:var(--tg);stroke-width:4;stroke-linecap:round;transition:stroke-dasharray .7s}' +
    '.tr-stop{position:absolute;transform:translate(-50%,-26px);display:flex;flex-direction:column;align-items:center;gap:.3rem;background:none;border:0;padding:0;cursor:pointer;color:var(--ti);font:inherit;width:var(--lw,110px)}' +
    '.tr-dot{position:relative;width:52px;height:52px;border-radius:50%;display:grid;place-items:center;background:var(--tb);border:2.5px solid var(--tl);color:var(--tm);transition:transform .2s,border-color .2s,background .2s;box-shadow:0 2px 8px -4px #0004}' +
    '.tr-ic{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}' +
    '.tr-stop:hover .tr-dot{transform:scale(1.06)}.tr-stop:focus-visible{outline:none}.tr-stop:focus-visible .tr-dot{outline:3px solid var(--ta);outline-offset:3px}' +
    '.tr-stop.done .tr-dot{background:color-mix(in srgb,var(--tg) 14%,var(--tb));border-color:var(--tg);color:var(--tg)}' +
    '.tr-ok{position:absolute;right:-5px;bottom:-3px;width:20px;height:20px;border-radius:50%;background:var(--tg);color:#fff;font:700 12px/20px var(--sans,system-ui);font-style:normal;text-align:center;border:2px solid var(--tb)}' +
    '.tr-stop.now .tr-dot{border-color:var(--ta);color:var(--ta);background:var(--tw);animation:trpulse 2.2s ease-out infinite}' +
    '@keyframes trpulse{0%{box-shadow:0 0 0 0 color-mix(in srgb,var(--ta) 45%,transparent)}70%{box-shadow:0 0 0 12px transparent}100%{box-shadow:0 0 0 0 transparent}}' +
    '@media (prefers-reduced-motion:reduce){.tr-stop.now .tr-dot{animation:none}}' +
    '.tr-stop.sel .tr-dot{transform:scale(1.14);border-width:3px;border-color:var(--ta)}' +
    '.tr-pin{position:absolute;top:-1.55rem;white-space:nowrap;font:600 .66rem/1 var(--sans,system-ui);text-transform:uppercase;letter-spacing:.06em;color:#fff;background:var(--ta);border-radius:999px;padding:.28rem .5rem}' +
    '.tr-pin::after{content:"";position:absolute;left:50%;bottom:-4px;margin-left:-4px;border:4px solid transparent;border-bottom:0;border-top-color:var(--ta)}' +
    '.tr-lb{font-size:.76rem;line-height:1.25;text-align:center;color:var(--ti2);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}' +
    '.tr-lb em{display:block;font:600 .62rem/1.3 var(--sans,system-ui);font-style:normal;text-transform:uppercase;letter-spacing:.06em;color:var(--tm)}' +
    '.tr-stop.sel .tr-lb{color:var(--ti);font-weight:600}' +
    '.tr-map.vert .tr-stop{flex-direction:row;transform:translate(-26px,-26px);width:auto;right:0;gap:.75rem;text-align:left}' +
    '.tr-map.vert .tr-lb{text-align:left;font-size:.88rem;-webkit-line-clamp:2}.tr-map.vert .tr-pin{top:-.5rem;left:58px}' +
    '.tr-map.vert .tr-stop.now .tr-lb{margin-top:.7rem}' +
    '.tr-card{margin:.6rem 0 0;border:1px solid var(--tl2);border-radius:14px;background:color-mix(in srgb,var(--ts) 45%,var(--tb));padding:1rem 1.05rem;animation:trin .25s ease-out}' +
    '@keyframes trin{from{opacity:.4;transform:translateY(6px)}to{opacity:1;transform:none}}' +
    '.tr-ch{display:grid;grid-template-columns:auto 1fr;gap:.9rem;align-items:start}' +
    '.tr-blob{width:4.2rem;height:4.2rem;border-radius:42% 58% 55% 45%/48% 42% 58% 52%;display:grid;place-items:center;background:var(--tw);color:var(--ta)}' +
    '.tr-card.k-read .tr-blob{background:color-mix(in srgb,#3b6fd4 14%,var(--tb));color:#3b6fd4}.tr-card.k-try .tr-blob{background:color-mix(in srgb,#c98a12 16%,var(--tb));color:#a87310}.tr-card.k-look .tr-blob{background:color-mix(in srgb,#8a5cc4 14%,var(--tb));color:#8a5cc4}' +
    '.tr-meta{display:flex;flex-wrap:wrap;gap:.3rem .6rem;font-size:.8rem;color:var(--tm);align-items:center}' +
    '.tr-kind{font:600 .68rem/1.5 var(--sans,system-ui);text-transform:uppercase;letter-spacing:.06em;border-radius:4px;padding:0 .45rem;background:var(--tw);color:var(--ta)}' +
    '.tr-donetag{color:var(--tg);font-weight:600}' +
    '.tr-week .tr-ct{font:600 clamp(1.08rem,2.5vw,1.3rem)/1.3 var(--serif,Georgia,serif);margin:.25rem 0 .2rem;text-transform:none;letter-spacing:0;color:var(--ti)}' +
    '.tr-what{margin:0;font-size:.92rem;line-height:1.55;color:var(--ti2)}' +
    '.tr-sh{font-size:.8rem;color:var(--tm);margin:0 0 .45rem}.tr-sh b{font:600 .74rem/1.3 var(--sans,system-ui);text-transform:uppercase;letter-spacing:.06em;color:var(--ti2);margin-right:.35rem}' +
    '.tr-goals{margin:1rem 0 0}.tr-gl{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:.5rem}' +
    '.tr-goal{position:relative;width:100%;height:100%;display:flex;gap:.55rem;align-items:flex-start;text-align:left;font:inherit;font-size:.86rem;line-height:1.4;color:var(--ti);background:var(--tb);border:1.5px solid var(--tl2);border-radius:12px;padding:.6rem .7rem;cursor:pointer;transition:border-color .2s,background .2s}' +
    '.tr-goal:hover{border-color:var(--ta)}.tr-gi{flex:none;color:var(--ta)}.tr-gsvg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}' +
    '.tr-gk{position:absolute;top:-7px;right:-7px;width:20px;height:20px;border-radius:50%;background:var(--tg);color:#fff;font:700 11px/20px var(--sans,system-ui);font-style:normal;text-align:center;opacity:0;transform:scale(.4);transition:all .2s}' +
    '.tr-goal.on{border-color:var(--tg);background:color-mix(in srgb,var(--tg) 9%,var(--tb))}.tr-goal.on .tr-gk{opacity:1;transform:none}.tr-goal.on .tr-gi{color:var(--tg)}' +
    '.tr-duo{display:grid;gap:.8rem;margin:1rem 0 0}.tr-duo.two{grid-template-columns:repeat(auto-fit,minmax(300px,1fr));align-items:start}' +
    '.tr-figbox .fx{margin:0}.tr-quiz,.tr-pred,.tr-look,.tr-story{background:var(--tb);border:1px solid var(--tl2);border-radius:12px;padding:.8rem .9rem}' +
    '.tr-story blockquote{margin:0;font:1rem/1.6 var(--serif,Georgia,serif);color:var(--ti2);border-left:3px solid #3b6fd4;padding-left:.8rem}' +
    '.tr-q{margin:0 0 .6rem;font-size:.95rem;line-height:1.5}' +
    '.tr-opts{display:grid;gap:.4rem}.tr-opt{display:flex;gap:.6rem;align-items:flex-start;text-align:left;font:inherit;font-size:.88rem;line-height:1.4;background:var(--tb);color:var(--ti);border:1.5px solid var(--tl);border-radius:10px;padding:.5rem .65rem;cursor:pointer}' +
    '.tr-opt:hover:not(:disabled){border-color:var(--ta)}.tr-opt:disabled{cursor:default;opacity:.75}.tr-ol{flex:none;width:1.4rem;height:1.4rem;border-radius:50%;display:grid;place-items:center;background:var(--ts);font:600 .72rem var(--sans,system-ui)}' +
    '.tr-opt.right{border-color:var(--tg);background:color-mix(in srgb,var(--tg) 12%,var(--tb));opacity:1}.tr-opt.right .tr-ol{background:var(--tg);color:#fff}' +
    '.tr-opt.wrong{border-color:var(--red,#b33a2b);background:color-mix(in srgb,var(--red,#b33a2b) 9%,var(--tb));opacity:1}.tr-opt.wrong .tr-ol{background:var(--red,#b33a2b);color:#fff}' +
    '.tr-tip{font-size:.8rem;color:var(--tm);margin:.45rem 0 0}.tr-sh .tr-tip{margin:0}' +
    '.tr-fb{margin:.6rem 0 0;font-size:.88rem;line-height:1.5;padding:.55rem .7rem;border-radius:10px}.tr-fb:empty{display:none}.tr-fb.ok{background:color-mix(in srgb,var(--tg) 10%,var(--tb))}.tr-fb.no{background:color-mix(in srgb,var(--red,#b33a2b) 8%,var(--tb))}' +
    '.tr-again,.tr-reveal{font:inherit;font-size:.82rem;background:none;border:1px solid var(--tl);border-radius:999px;padding:.2rem .7rem;cursor:pointer;color:var(--ti);margin-top:.45rem}' +
    '.tr-pred textarea,.tr-look textarea{width:100%;font:inherit;font-size:.9rem;border:1px solid var(--tl);border-radius:8px;padding:.45rem .55rem;background:var(--tb);color:var(--ti);resize:vertical}' +
    '.tr-lq{display:block;margin:.5rem 0 0;font-size:.88rem}.tr-lq span{display:block;margin-bottom:.2rem}' +
    '.tr-act{display:flex;flex-wrap:wrap;align-items:center;gap:.6rem;margin:1rem 0 0}' +
    '.tr-go{display:inline-block;font:600 1rem/1.2 var(--sans,system-ui);color:#fff;background:var(--hot,var(--ta));border-radius:10px;padding:.75rem 1.15rem;text-decoration:none}.tr-go:hover{filter:brightness(1.07);text-decoration:none;color:#fff}' +
    '.tr-done{font:600 .92rem/1.2 var(--sans,system-ui);color:var(--ta);background:var(--tb);border:1.5px solid var(--ta);border-radius:10px;padding:.68rem 1rem;cursor:pointer}' +
    '.tr-done.undo{color:var(--tm);border-color:var(--tl);font-weight:500}' +
    '.tr-nav{margin-left:auto;display:flex;gap:.35rem}.tr-nav button{width:2.3rem;height:2.3rem;border-radius:50%;border:1px solid var(--tl);background:var(--tb);color:var(--ti);font-size:1.2rem;line-height:1;cursor:pointer;padding:0}.tr-nav button:disabled{opacity:.35;cursor:default}' +
    '@media (max-width:560px){.tr-ch{grid-template-columns:1fr}.tr-blob{width:3.2rem;height:3.2rem}.tr-act{gap:.5rem}.tr-go,.tr-done{flex:1 1 100%;text-align:center}.tr-nav{margin:0 auto}}' +
    '.tr-ship{display:flex;gap:.55rem;align-items:flex-start;margin:.9rem 0 0;font-size:.88rem;line-height:1.5;color:var(--ti2)}.tr-ship-svg{flex:none;width:20px;height:20px;fill:none;stroke:var(--ta);stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;margin-top:.1rem}' +
    '.tr-keep{display:flex;gap:.5rem;align-items:flex-start;margin:.9rem 0 0;font-size:.88rem;color:var(--ti2)}' +
    '.tr-ksvg{flex:none;width:18px;height:18px;fill:none;stroke:var(--ta);stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;margin-top:.1rem}' +
    '.tr-ask{margin:.6rem 0 0;font-size:.88rem}.tr-ask summary{display:flex;gap:.5rem;align-items:center;cursor:pointer;color:var(--ti2);list-style:none}.tr-ask summary::-webkit-details-marker{display:none}' +
    '.tr-ask summary span{text-decoration:underline;text-underline-offset:3px}.tr-ask ol{margin:.5rem 0 0;padding-left:1.6rem;color:var(--ti)}.tr-ask li{margin:.25rem 0}' +
    /* compact: the app's Today page and the worksheet's home (Dec 2026, "make it welcoming") */
    '.tr-week.compact{--th:var(--hot,var(--ta));border:0;border-radius:22px;padding:1.3rem 1.4rem 1.4rem;box-shadow:0 1px 2px #1D21250A,0 18px 40px -26px #1D212559}' +
    '.tr-week.compact .tr-head{display:flex;align-items:flex-end;justify-content:space-between;gap:1rem}' +
    '.tr-week.compact .tr-kick{color:var(--tm);text-transform:none;letter-spacing:.01em;font-size:.82rem}' +
    '.tr-week.compact .tr-title{font:600 1.12rem/1.3 var(--sans,system-ui);margin:.15rem 0 0}' +
    '.tr-prog{flex:none;font:500 .86rem/1 var(--sans,system-ui);color:var(--tm);white-space:nowrap}.tr-prog b{font-size:1.15rem;color:var(--ti)}' +
    '.tr-map.tr-strip{display:flex;align-items:flex-start;margin:1.1rem 0 0;height:auto!important}' +
    '.tr-strip .tr-stop{position:relative;transform:none;flex:1 1 0;min-width:0;width:auto;display:flex;flex-direction:column;align-items:center;gap:.4rem;padding:0 .2rem}' +
    '.tr-strip .tr-stop+.tr-stop::before{content:"";position:absolute;top:19px;right:calc(50% + 22px);left:calc(-50% + 22px);height:3px;border-radius:3px;background:var(--tl2)}' +
    '.tr-strip .tr-stop.done+.tr-stop::before{background:var(--tg)}' +
    '.tr-strip .tr-dot{width:40px;height:40px;border-width:2px;box-shadow:none}.tr-strip .tr-ic{width:19px;height:19px}' +
    '.tr-strip .tr-ok{position:static;width:auto;height:auto;background:none;border:0;color:var(--tg);font:700 1.05rem/1 var(--sans,system-ui)}' +
    '.tr-strip .tr-stop.done .tr-dot{background:color-mix(in srgb,var(--tg) 14%,var(--tb));border-color:var(--tg)}' +
    '.tr-strip .tr-stop.now .tr-dot{border-color:var(--th);color:var(--th);background:color-mix(in srgb,var(--th) 10%,var(--tb))}' +
    '.tr-strip .tr-stop.sel .tr-dot{transform:scale(1.12);border-width:2.5px}' +
    '.tr-strip .tr-lb{font-size:.76rem;line-height:1.3;color:var(--tm);-webkit-line-clamp:2;max-width:9rem}.tr-strip .tr-lb em{display:none}.tr-strip .tr-stop.sel .tr-lb{color:var(--ti);font-weight:600}' +
    '.tr-week.compact .tr-card{border:0;border-radius:18px;margin:1.1rem 0 0;padding:1.3rem 1.35rem 1.35rem;background:linear-gradient(160deg,color-mix(in srgb,var(--th) 7%,var(--tb)),var(--tb) 70%)}' +
    '.tr-week.compact .tr-ch{gap:1.1rem}.tr-week.compact .tr-blob{width:3.6rem;height:3.6rem}' +
    '.tr-lead{display:inline-block;margin:0 0 .45rem;padding:.25rem .65rem;border-radius:999px;font:600 .78rem/1.2 var(--sans,system-ui);background:var(--ts);color:var(--ti2)}.tr-lead.next{background:var(--th);color:#fff}' +
    '.tr-week.compact .tr-kind{background:none;padding:0;color:var(--ti2);text-transform:none;letter-spacing:0;font-size:.84rem}' +
    '.tr-week.compact .tr-ct{font:600 clamp(1.35rem,3.2vw,1.7rem)/1.22 var(--serif,Georgia,serif);margin:.3rem 0 .35rem}' +
    '.tr-week.compact .tr-what{font-size:1rem;line-height:1.6;max-width:38rem;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}' +
    '.tr-week.compact .tr-act{margin:1.1rem 0 0;gap:.4rem 1.1rem}' +
    '.tr-week.compact .tr-go{font-size:1.06rem;padding:.9rem 1.5rem;border-radius:14px;background:var(--th);box-shadow:0 8px 20px -10px color-mix(in srgb,var(--th) 70%,transparent)}' +
    '.tr-week.compact .tr-done{background:none;border:0;padding:.5rem 0;color:var(--tm);font-weight:500;font-size:.92rem;text-decoration:underline;text-underline-offset:3px;text-decoration-color:var(--tl)}.tr-week.compact .tr-done:hover{color:var(--ti)}' +
    '.tr-warm{margin:1rem 0 0;border-radius:14px;background:var(--tb);padding:.2rem .9rem}' +
    '.tr-warm>summary{display:flex;align-items:center;gap:.5rem;padding:.6rem 0;cursor:pointer;list-style:none;font:500 .94rem/1.3 var(--sans,system-ui);color:var(--ti2)}.tr-warm>summary::-webkit-details-marker{display:none}' +
    '.tr-warm>summary em{font-style:normal;font-size:.8rem;color:var(--tm);margin-left:auto}.tr-warm[open]>summary{border-bottom:1px solid var(--tl2);margin-bottom:.6rem}' +
    '.tr-warm .tr-quiz,.tr-warm .tr-pred{border:0;padding:0 0 .8rem;background:none}.tr-warm .tr-quiz>.tr-sh,.tr-warm .tr-pred>.tr-sh{display:none}' +
    '.tr-week.compact .tr-look{margin-top:1rem;border:0}.tr-week.compact .tr-look .tr-sh b{font:600 .95rem/1.3 var(--sans,system-ui);text-transform:none;letter-spacing:0;color:var(--ti)}' +
    '.tr-week.compact .tr-lq span{font:500 .95rem/1.4 var(--sans,system-ui);color:var(--ti2)}.tr-week.compact .tr-look textarea{border-radius:12px;border-color:var(--tl2)}' +
    '.tr-week.compact .tr-ship{margin-top:1rem;font-size:.9rem;color:var(--tm)}' +
    '.tr-week.compact .tr-undo{margin:.8rem 0 0;padding:.6rem .9rem;border-radius:12px;background:color-mix(in srgb,var(--tg) 10%,var(--tb))}' +
    '@media (max-width:640px){.tr-week.compact{padding:1.1rem 1rem 1.15rem;border-radius:18px}.tr-week.compact .tr-head{flex-direction:column;align-items:flex-start;gap:.2rem}.tr-week.compact .tr-title{font-size:1.02rem}' +
    '.tr-strip .tr-lb{display:none}.tr-map.tr-strip{margin-top:.8rem}.tr-strip .tr-dot{width:36px;height:36px}.tr-strip .tr-stop+.tr-stop::before{top:17px;right:calc(50% + 20px);left:calc(-50% + 20px)}' +
    '.tr-week.compact .tr-card{margin-top:.8rem;padding:1rem 1rem 1.05rem}.tr-week.compact .tr-ch{grid-template-columns:1fr}.tr-week.compact .tr-blob{display:none}.tr-week.compact .tr-ct{font-size:1.3rem}' +
    '.tr-week.compact .tr-what{font-size:.95rem;-webkit-line-clamp:2}.tr-week.compact .tr-act{margin-top:.85rem}.tr-week.compact .tr-go,.tr-week.compact .tr-done{flex:1 1 100%;text-align:center}}' +
    '.tr-week.compact .tr-what{-webkit-line-clamp:2}' +
    /* the story road */
    '.road{--th:var(--hot,var(--accent,#D25A10));--tg:var(--good,var(--verified,#2c7a4b));background:var(--raised,#fff);border-radius:22px;padding:1.1rem 0 1rem;box-shadow:0 1px 2px #1D21250A}' +
    '.road[hidden]{display:none}' +
    '.rdh{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:.2rem 1rem;padding:0 1.3rem}' +
    '.rdl{font:600 1rem/1.3 var(--serif,Georgia,serif);color:var(--ink,#1d2125)}.rdc{font:500 .84rem/1.3 var(--sans,system-ui);color:var(--muted,#6b7268)}' +
    '.rdrow{position:relative;list-style:none;margin:.8rem 0 0;padding:.2rem 1.3rem .5rem;display:flex;gap:.7rem;overflow-x:auto;scroll-snap-type:x proximity;scrollbar-width:thin}' +
    '.rdstop{position:relative;flex:0 0 12.5rem;scroll-snap-align:center}' +
    '.rdstop::before{content:"";position:absolute;top:1.05rem;left:-.7rem;width:.7rem;height:3px;background:var(--rule-soft,#e6e8e3)}.rdstop:first-child::before{display:none}' +
    '.rdstop.done::before,.rdstop.now::before{background:var(--tg)}' +
    '.rda{display:flex;flex-direction:column;gap:.3rem;height:100%;padding:.75rem .85rem .85rem;border-radius:16px;background:var(--paper,#faf7f2);color:var(--ink,#1d2125);text-decoration:none;border:2px solid transparent;transition:transform .15s,border-color .15s}' +
    'a.rda:hover{transform:translateY(-2px);border-color:var(--rule,#d6d9d2)}' +
    '.rdn{display:grid;place-items:center;width:1.7rem;height:1.7rem;border-radius:50%;font:700 .82rem/1 var(--sans,system-ui);background:var(--raised,#fff);color:var(--muted,#6b7268);border:2px solid var(--rule,#d6d9d2)}' +
    '.rdstop.done .rdn{background:var(--tg);border-color:var(--tg);color:#fff}' +
    '.rdstop.now .rda{border-color:var(--th);background:color-mix(in srgb,var(--th) 8%,var(--raised,#fff))}' +
    '.rdstop.now .rdn{background:var(--th);border-color:var(--th);color:#fff}' +
    '.rdtag{position:absolute;top:.8rem;right:.8rem;font:600 .68rem/1.5 var(--sans,system-ui);color:#fff;background:var(--th);border-radius:999px;padding:0 .5rem}' +
    '.rdt{font:600 .92rem/1.3 var(--sans,system-ui)}' +
    '.rdk{font:italic 400 .88rem/1.45 var(--serif,Georgia,serif);color:var(--ink-2,#3b4146);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}' +
    '.rdstop.next .rda{opacity:.78}' +
    '.rdend{display:flex;gap:.5rem;align-items:center;margin:.4rem 1.3rem 0;font:400 .9rem/1.45 var(--sans,system-ui);color:var(--ink-2,#3b4146)}.rdend .tr-ksvg{stroke:var(--th)}' +
    '@media (max-width:640px){.road{border-radius:18px;padding:.9rem 0 .85rem}.rdh,.rdend{padding:0 1rem}.rdend{margin:.3rem 1rem 0}.rdrow{padding:.2rem 1rem .5rem}.rdstop{flex-basis:11rem}}' +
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

  window.TRAIL = { mount: mount, road: road, UI: UI };
})();
