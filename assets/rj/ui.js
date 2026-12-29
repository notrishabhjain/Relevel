/* RJ design system: behaviour. No dependencies. Load with <script src="ui.js" defer></script>. It starts itself.
   After adding markup later call RJ.init(element), or RJ.watch() once and it finds new parts alone (or write data-watch on <html>).
   RJ.toast(text, {label, run}) | RJ.fieldError(field, text) | RJ.clearError(field) | RJ.show(id) opens the view, pane or fold an element is in
   RJ.tour([{at, text}]) | RJ.say(text) tells a screen reader. RJ.look({colour, text, space}) changes the look. Types and the events of every part: ui.d.ts */
(function () {
  'use strict';
  if (typeof document === 'undefined') return; /* rendered on a server: nothing to do */
  var d = document, root = d.documentElement, KEY = root.getAttribute('data-theme-key') || 'rj-theme';
  var all = function (s, el) { return [].slice.call((el || d).querySelectorAll(s)); };
  var once = function (el, name) { if (el['_rj' + name]) return false; el['_rj' + name] = true; return true; };
  var calm = function () { return matchMedia('(prefers-reduced-motion: reduce)').matches; };
  root.classList.add('rj-js');

  /* theme: light unless the visitor chose dark */
  function setTheme(t) { root.setAttribute('data-theme', t); all('.rj-theme-btn').forEach(function (b) { b.setAttribute('aria-pressed', String(t === 'dark')); }); }
  var saved = null; try { saved = localStorage.getItem(KEY); } catch (e) { /* private mode */ }
  setTheme(saved === 'dark' ? 'dark' : 'light');

  /* tabs: arrows, Home and End move; only the chosen tab is in the Tab order */
  function wireTabs(tabs, choose) {
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { choose(i, 'click'); });
      t.addEventListener('keydown', function (e) {
        var n = tabs.length, to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: n - 1 }[e.key];
        if (to == null) return;
        e.preventDefault(); to = (to + n) % n; choose(to, 'key'); tabs[to].focus({ preventScroll: true });
      });
    });
  }
  function mark(tabs, i) {
    tabs.forEach(function (t, k) { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; });
    var bar = tabs[i].parentNode;
    if (bar.scrollWidth > bar.clientWidth + 2) bar.scrollLeft = tabs[i].offsetLeft - bar.offsetLeft - 16;
  }
  function panelsOf(tabs) { return tabs.map(function (t) { return d.getElementById(t.getAttribute('aria-controls')) || d.createElement('div'); }); }

  /* .rj-tabs: one view at a time. data-hash writes the view to the address */
  function tabsBox(box) {
    var tabs = all('[role="tab"]', box).filter(function (t) { return t.closest('.rj-tabs') === box; });
    var panels = panelsOf(tabs); if (!tabs.length) return;
    function show(i, how) {
      mark(tabs, i);
      panels.forEach(function (p, k) { p.hidden = k !== i; p.tabIndex = 0; });
      if (how && box.hasAttribute('data-hash')) { try { history.replaceState(null, '', '#' + panels[i].id); } catch (e) { /* file: */ } }
    }
    box._rjReveal = function (el) { panels.forEach(function (p, k) { if (p.contains(el)) show(k); }); };
    wireTabs(tabs, show);
    box.addEventListener('click', function (e) {
      var g = e.target.closest('[data-go]'); if (!g || g.closest('.rj-tabs') !== box) return;
      panels.forEach(function (p, k) { if (p.id === g.getAttribute('data-go')) { show(k, 'go'); tabs[k].focus({ preventScroll: true }); box.scrollIntoView(); } });
    });
    show(Math.max(0, tabs.findIndex(function (t) { return t.getAttribute('aria-selected') === 'true'; })));
  }

  /* .rj-app: panes side by side; with no room for that, one at a time behind tabs */
  function panesBox(app) {
    var tabs = all('.rj-panes-seg [role="tab"]', app), panels = panelsOf(tabs), narrow = matchMedia('(max-width:1100px)'); if (!tabs.length) return;
    function show(i, how) { mark(tabs, i); panels.forEach(function (p, k) { p.classList.toggle('is-active', k === i); }); if (how) scrollTo(0, 0); }
    app._rjReveal = function (el) { panels.forEach(function (p, k) { if (p.contains(el)) show(k, narrow.matches && 'go'); }); };
    wireTabs(tabs, show);
    function roles() { panels.forEach(function (p) { if (narrow.matches) { p.setAttribute('role', 'tabpanel'); p.tabIndex = 0; } else { p.removeAttribute('role'); p.removeAttribute('tabindex'); } }); }
    roles(); narrow.addEventListener('change', roles); show(0);
  }

  function show(id) {
    var t = typeof id === 'string' ? d.getElementById(id) : id; if (!t) return;
    for (var x = t; x && x !== d; x = x.parentNode) { if (x.tagName === 'DETAILS') x.open = true; if (x._rjReveal) x._rjReveal(t); }
    return t;
  }

  /* .rj-filters: buttons with data-f; items carry data-tags (or data-<facet>). Several groups combine.
     A [data-group] with nothing left in it hides, heading and all */
  function filterGroup(g) {
    var scope = g.closest('[data-filter-scope]') || d;
    g.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-f]'); if (!b) return;
      all('button', g).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      var picks = all('.rj-filters', scope).map(function (x) { var on = x.querySelector('[aria-pressed="true"]'); return [x.getAttribute('data-facet') || 'tags', on ? on.getAttribute('data-f') : 'all']; });
      var n = 0;
      all('[data-tags]', scope).forEach(function (c) {
        c.hidden = !picks.every(function (p) { return p[1] === 'all' || (' ' + (c.getAttribute('data-' + p[0]) || '') + ' ').indexOf(' ' + p[1] + ' ') > -1; });
        if (!c.hidden) n++;
      });
      all('[data-group]', scope).forEach(function (m) { m.hidden = !m.querySelector('[data-tags]:not([hidden])'); });
      all('[data-no-match]', scope).forEach(function (m) { m.hidden = n > 0; });
      all('[data-count]', scope).forEach(function (m) { m.textContent = n; });
    });
  }

  /* messages */
  var timer;
  function toast(text, act) {
    var t = d.querySelector('.rj-toast');
    if (!t) { t = d.createElement('div'); t.className = 'rj-toast'; t.setAttribute('role', 'status'); (d.querySelector('dialog[open]') || d.querySelector('.rj') || d.body).appendChild(t); void t.offsetWidth; }
    var host = d.querySelector('dialog[open]') || d.querySelector('.rj') || d.body; if (!host.contains(t) || t.closest('dialog:not([open])')) host.appendChild(t); /* never behind an open dialog or inside a closed one */
    t.textContent = text; if (act) { var b = d.createElement('button'); b.type = 'button'; b.textContent = act.label; b.onclick = function () { t.classList.remove('is-on'); act.run(); }; t.appendChild(b); }
    t.classList.add('is-on'); clearTimeout(timer);
    timer = setTimeout(function bye() { if (t.contains(d.activeElement) || t.matches(':hover')) { timer = setTimeout(bye, 2000); return; } t.classList.remove('is-on'); }, act ? 10000 : 5000);
  }
  /* a problem with a field is said beside it and stays until the field changes */
  var n = 0;
  function ids(el, add, drop) {
    var l = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter(function (x) { return x && x !== drop; }); if (add) l.push(add);
    if (l.length) el.setAttribute('aria-describedby', l.join(' ')); else el.removeAttribute('aria-describedby');
  }
  function clearError(el) {
    var id = el.getAttribute('data-err'); if (!id) return;
    var m = d.getElementById(id); if (m) m.remove();
    el.removeAttribute('data-err'); el.removeAttribute('aria-invalid'); ids(el, null, id);
  }
  function fieldError(el, text, quiet) {
    clearError(el);
    var m = d.createElement('p'); m.className = 'rj-error'; m.id = 'rj-err-' + (++n); m.setAttribute('role', 'alert'); m.textContent = text;
    (el.closest('.rj-date,.rj-affix,.rj-search,.rj-combo,.rj-stepper,.rj-drop,.rj-parts,.rj-options,.rj-slots,.rj-stars,.rj-check,.rj-edit') || el).after(m); el.setAttribute('aria-invalid', 'true'); el.setAttribute('data-err', m.id); ids(el, m.id);
    var off = function () { clearError(el); el.removeEventListener('input', off); el.removeEventListener('change', off); };
    el.addEventListener('input', off); el.addEventListener('change', off);
    if (!quiet) { show(el); el.focus(); }
  }
  /* <form data-check>: the browser's own rules, our own words. data-msg on a field replaces the browser's text */
  function checkForm(f) {
    f.noValidate = true;
    f.addEventListener('submit', function (e) {
      var bad = all('input,select,textarea', f).filter(function (x) { return !x.checkValidity(); }), sum = f.querySelector('.rj-errors');
      if (sum) { sum.hidden = !bad.length; var ul = sum.querySelector('ul'); if (!ul) { var h = d.createElement('h2'); h.textContent = sum.getAttribute('data-title') || 'Some answers need another look'; if (!sum.querySelector('h2,h3')) sum.appendChild(h); ul = sum.appendChild(d.createElement('ul')); } ul.textContent = ''; bad.forEach(function (x) { var li = d.createElement('li'), a = d.createElement('a'); x.id = x.id || 'rj-f-' + (++n); a.href = '#' + x.id; a.textContent = x.getAttribute('data-msg') || x.validationMessage; a.addEventListener('click', function (ev) { ev.preventDefault(); show(x); x.focus(); }); li.appendChild(a); ul.appendChild(li); }); }
      if (!bad.length) return;
      e.preventDefault(); e.stopImmediatePropagation();
      bad.slice().reverse().forEach(function (x) { fieldError(x, x.getAttribute('data-msg') || x.validationMessage, !!sum || x !== bad[0]); });
      if (sum) { sum.tabIndex = -1; sum.focus(); }
    }, true);
  }

  /* menus, popovers and tips: a button with aria-controls and data-pop opens the .rj-pop after it */
  function popOf(b) { return d.getElementById(b.getAttribute('aria-controls')); }
  function closePops(but, back) {
    all('[data-pop][aria-expanded="true"]').forEach(function (b) { if (b === but) return; popOf(b).hidden = true; b.setAttribute('aria-expanded', 'false'); if (back) b.focus(); });
  }
  function items(p) { return all('[role^="menuitem"]:not(:disabled)', p); }
  function openPop(b, last) {
    closePops(b); var p = popOf(b); p.classList.remove('is-end', 'is-up'); p.style.translate = ''; p.hidden = false; b.setAttribute('aria-expanded', 'true');
    var r = p.getBoundingClientRect(); if (r.right > innerWidth - 8 || r.left < 8) p.classList.add('is-end');
    r = p.getBoundingClientRect(); p.style.translate = r.left < 8 ? (8 - r.left) + 'px' : r.right > innerWidth - 8 ? (innerWidth - 8 - r.right) + 'px' : '';
    if (r.bottom > innerHeight - 8 && b.getBoundingClientRect().top > r.height + 16) p.classList.add('is-up');
    var l = items(p); if (l.length) l[last ? l.length - 1 : 0].focus();
  }
  d.addEventListener('keydown', function (e) {
    var t = e.target, b = t.closest && t.closest('[data-pop]'), m = t.closest && t.closest('.rj-pop[role="menu"]');
    if (b && !m && popOf(b).getAttribute('role') === 'menu' && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); openPop(b, e.key === 'ArrowUp'); return; }
    if (e.key === 'Escape' && d.querySelector('[data-pop][aria-expanded="true"]')) { e.preventDefault(); closePops(null, true); return; }
    if (m) {
      if (e.key === 'Tab') { closePops(); return; }
      var l = items(m), i = l.indexOf(d.activeElement), to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: l.length - 1 }[e.key];
      if (to == null && e.key.length === 1) { var k = l.concat(l).slice(i + 1).find(function (x) { return x.textContent.trim().toLowerCase().indexOf(e.key.toLowerCase()) === 0; }); if (k) k.focus(); return; }
      if (to != null) { e.preventDefault(); l[(to + l.length) % l.length].focus(); }
    }
    /* a toolbar is one stop for Tab; arrows move inside it */
    var bar = t.closest && t.closest('.rj-tools[role="toolbar"]');
    if (bar && /^(Arrow(Left|Right)|Home|End)$/.test(e.key)) { var c = all('button:not(:disabled)', bar), n = c.indexOf(t), g = { ArrowRight: n + 1, ArrowLeft: n - 1, Home: 0, End: c.length - 1 }[e.key]; e.preventDefault(); g = (g + c.length) % c.length; c.forEach(function (x, y) { x.tabIndex = y === g ? 0 : -1; }); c[g].focus(); }
  });
  d.addEventListener('click', function (e) {
    var t = e.target, x;
    if ((x = t.closest('[data-pop]'))) { x.getAttribute('aria-expanded') === 'true' ? closePops() : openPop(x); return; }
    if ((x = t.closest('.rj-pop [role^="menuitem"]'))) {
      if (x.getAttribute('role') === 'menuitemradio') all('[role="menuitemradio"]', x.closest('.rj-pop')).forEach(function (y) { y.setAttribute('aria-checked', String(y === x)); });
      closePops(null, true);
    } else if (!t.closest('.rj-pop')) closePops();
    if ((x = t.closest('[data-dismiss]'))) { x = x.closest('.rj-banner'); x.dispatchEvent(new CustomEvent('rj-dismiss', { bubbles: true })); x.remove(); }
    else if ((x = t.closest('[data-remove]'))) { var next = x.nextElementSibling || x.previousElementSibling; x.dispatchEvent(new CustomEvent('rj-remove', { bubbles: true, detail: x.textContent.trim() })); x.remove(); if (next && next.focus) next.focus(); }
    else if ((x = t.closest('[data-step]'))) { var f = x.parentNode.querySelector('input'); x.getAttribute('data-step') < 0 ? f.stepDown() : f.stepUp(); f.dispatchEvent(new Event('input', { bubbles: true })); f.dispatchEvent(new Event('change', { bubbles: true })); }
    else if ((x = t.closest('[data-reveal]'))) { var pw = d.getElementById(x.getAttribute('data-reveal')), on = pw.type === 'password'; pw.type = on ? 'text' : 'password'; x.setAttribute('aria-pressed', String(on)); }
    else if ((x = t.closest('[data-deck]'))) { var dk = d.getElementById(x.getAttribute('data-deck')); dk._rjStep ? dk._rjStep(+x.getAttribute('data-by')) : dk.scrollBy({ left: +x.getAttribute('data-by') * (dk.firstElementChild.offsetWidth + 16) }); }
    else if ((x = t.closest('.rj-grab')) && !x._rjDragged) { x.closest('.rj-sheet').classList.toggle('is-tall'); }
  });

  /* .rj-combo: type to narrow a list. The value must be one of the list unless data-free is set */
  function combo(box) {
    var f = box.querySelector('input'), l = box.querySelector('[role="listbox"]'), opts = all('[role="option"]', l), at = -1, none = d.createElement('li');
    none.className = 'rj-small'; none.style.padding = '12px'; none.textContent = l.getAttribute('data-none') || 'Nothing matches'; none.hidden = true; none.setAttribute('role', 'presentation'); l.appendChild(none);
    var live = d.createElement('p'); live.className = 'rj-sr'; live.setAttribute('role', 'status'); box.appendChild(live);
    var name = function (o) { return o.getAttribute('data-value') || o.textContent.trim(); };
    f.setAttribute('role', 'combobox'); f.setAttribute('aria-autocomplete', 'list'); f.setAttribute('aria-expanded', 'false'); f.setAttribute('aria-controls', l.id); f.autocomplete = 'off'; l.hidden = true;
    opts.forEach(function (o, i) { o.id = o.id || l.id + '-' + i; o.setAttribute('aria-selected', 'false'); });
    function seen() { return all('[role="option"]', l).filter(function (o) { return !o.hidden; }); }
    function mark(i) { var s = seen(); at = i; opts.forEach(function (o) { o.classList.toggle('is-on', o === s[i]); o.setAttribute('aria-selected', String(o === s[i])); }); if (s[i]) { f.setAttribute('aria-activedescendant', s[i].id); s[i].scrollIntoView({ block: 'nearest' }); } else f.removeAttribute('aria-activedescendant'); }
    /* with data-words the best match comes first: its own name, then a whole word, then a part of one */
    var ranked = opts.some(function (o) { return o.hasAttribute('data-words'); });
    function rank(o, q) { var t = o.textContent.trim().toLowerCase(), w = ' ' + (o.getAttribute('data-words') || '').toLowerCase() + ' '; return t.indexOf(q) === 0 ? 0 : t.indexOf(q) > -1 ? 1 : w.indexOf(' ' + q + ' ') > -1 ? 2 : w.indexOf(q) > -1 ? 3 : 9; }
    function open(q) { q = (q || '').toLowerCase(); opts.forEach(function (o) { o.hidden = !!q && rank(o, q) > 8; }); if (ranked) opts.slice().sort(function (a, b) { return (q ? rank(a, q) - rank(b, q) : 0) || opts.indexOf(a) - opts.indexOf(b); }).forEach(function (o) { l.insertBefore(o, none); }); var n = seen().length; none.hidden = n > 0; l.hidden = false; f.setAttribute('aria-expanded', 'true'); live.textContent = n === 1 ? '1 match' : n + ' matches'; mark(-1); }
    function shut() { l.hidden = true; f.setAttribute('aria-expanded', 'false'); mark(-1); }
    function pick(o) { f.value = name(o); shut(); clearError(f); box.dispatchEvent(new CustomEvent('rj-pick', { bubbles: true, detail: o })); f.dispatchEvent(new Event('change', { bubbles: true })); }
    f.addEventListener('input', function () { open(f.value.trim()); });
    f.addEventListener('click', function () { if (l.hidden) open(''); });
    f.addEventListener('keydown', function (e) {
      var n = seen().length;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (l.hidden) open(''); n = seen().length; if (n) mark(e.key === 'ArrowDown' ? (at + 1) % n : (at - 1 + n) % n); }
      else if (e.key === 'Enter' && !l.hidden && at > -1) { e.preventDefault(); pick(seen()[at]); }
      else if (e.key === 'Escape' && !l.hidden) { e.preventDefault(); e.stopPropagation(); shut(); }
    });
    l.addEventListener('mousedown', function (e) { e.preventDefault(); });
    l.addEventListener('click', function (e) { var o = e.target.closest('[role="option"]'); if (o) pick(o); });
    f.addEventListener('blur', function () { shut(); if (!box.hasAttribute('data-free') && f.value) { var hit = opts.find(function (o) { return name(o).toLowerCase() === f.value.trim().toLowerCase(); }); if (hit) f.value = name(hit); else f.value = ''; } });
  }

  /* .rj-drop: choose or drop files; the list below names them, says what is wrong, and lets each go */
  function drop(box) {
    var f = box.querySelector('input[type="file"]'), list = d.getElementById(box.getAttribute('data-list')), max = +(f.getAttribute('data-max-mb') || 0), held = [];
    function draw() {
      list.textContent = '';
      held.forEach(function (x, i) {
        var li = d.createElement('li'), s = d.createElement('span'), b = d.createElement('button'), mb = x.size / 1048576;
        s.textContent = x.name + ', ' + (mb < 1 ? Math.max(1, Math.round(x.size / 1024)) + ' KB' : mb.toFixed(1) + ' MB'); b.type = 'button'; b.className = 'rj-btn rj-btn--quiet rj-btn--small'; b.textContent = 'Remove'; b.setAttribute('aria-label', 'Remove ' + x.name);
        b.addEventListener('click', function () { held.splice(i, 1); sync(); draw(); var o = list.querySelectorAll('button'); (o[Math.min(i, o.length - 1)] || f).focus(); }); li.append(s, b); list.appendChild(li);
      });
    }
    function sync() { try { var t = new DataTransfer(); held.forEach(function (x) { t.items.add(x); }); f.files = t.files; } catch (e) { /* old browser: keeps the last choice */ } }
    function take(l) {
      l = [].slice.call(l); var ok = l.filter(function (x) { return !max || x.size <= max * 1048576; }), big = l.filter(function (x) { return ok.indexOf(x) < 0; });
      held = f.multiple ? held.concat(ok) : ok.slice(-1).concat(ok.length ? [] : held); sync(); draw();
      if (big.length) fieldError(f, big[0].name + ' is larger than ' + max + ' MB. Choose a smaller file.', true);
    }
    f.addEventListener('change', function () { take(f.files); });
    ['dragenter', 'dragover'].forEach(function (n) { box.addEventListener(n, function (e) { e.preventDefault(); box.classList.add('is-over'); }); });
    ['dragleave', 'drop'].forEach(function (n) { box.addEventListener(n, function (e) { e.preventDefault(); if (n === 'drop' || !box.contains(e.relatedTarget)) box.classList.remove('is-over'); }); });
    box.addEventListener('drop', function (e) { take(e.dataTransfer.files); });
  }

  /* data-count-of="field": how many characters are left. Said aloud only when it gets close */
  function counter(m) {
    var f = d.getElementById(m.getAttribute('data-count-of')), max = +(m.getAttribute('data-max') || f.maxLength), s = d.createElement('span'); s.className = 'rj-sr'; s.setAttribute('role', 'status'); m.after(s); var timer;
    function say() { var left = max - f.value.length; m.textContent = left >= 0 ? left + ' characters left' : -left + ' characters too many'; f.setCustomValidity(left < 0 ? 'Shorten this by ' + -left + ' characters.' : ''); clearTimeout(timer); if (left < 20) timer = setTimeout(function () { s.textContent = m.textContent; }, 800); }
    f.addEventListener('input', say); say();
  }

  /* .rj-sheet: the grabber can be tapped to resize or pulled down to close. A close button does the same */
  function grab(g) {
    var s = g.closest('.rj-sheet'), y0 = null;
    g.addEventListener('pointerdown', function (e) { y0 = e.clientY; g._rjDragged = false; g.setPointerCapture(e.pointerId); });
    g.addEventListener('pointermove', function (e) { if (y0 == null) return; var dy = e.clientY - y0; if (Math.abs(dy) > 6) g._rjDragged = true; s.style.transform = dy > 0 ? 'translateY(' + dy + 'px)' : ''; });
    function end(e) { if (y0 == null) return; var dy = e.clientY - y0; y0 = null; s.style.transform = ''; if (dy > 96) s.close(); else if (dy < -40) s.classList.add('is-tall'); }
    g.addEventListener('pointerup', end); g.addEventListener('pointercancel', function () { y0 = null; s.style.transform = ''; });
    s.addEventListener('close', function () { s.classList.remove('is-tall'); });
  }

  /* .rj-screen[data-views]: a phone app in one page. Each [data-view] is a screen; links are #name, so Back works */
  function screens(app) {
    var views = all('[data-view]', app), tops = {}, was = null;
    function go(first) {
      var id = decodeURIComponent(location.hash.slice(1)), v = views.find(function (x) { return x.id === id; }) || (first || !id ? views[0] : null); if (!v) return;
      if (was) tops[was.id] = scrollY;
      views.forEach(function (x) { x.hidden = x !== v; });
      var tab = v.getAttribute('data-tab') || v.id;
      all('.rj-dock a', app).forEach(function (a) { if (a.getAttribute('href') === '#' + tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
      var h = v.querySelector('h1'); if (h) d.title = h.textContent.trim() + (app.getAttribute('data-title') ? ' - ' + app.getAttribute('data-title') : '');
      if (!first) { scrollTo(0, v.hasAttribute('data-keep') ? tops[v.id] || 0 : 0); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
      was = v; app.dispatchEvent(new CustomEvent('rj-view', { detail: v.id }));
    }
    addEventListener('hashchange', function () { go(false); }); go(true);
  }

  /* ===== more parts ===== */
  function el(tag, cls, text) { var x = d.createElement(tag); if (cls) x.className = cls; if (text != null) x.textContent = text; return x; }
  function fire(x, name, detail) { return x.dispatchEvent(new CustomEvent(name, { bubbles: true, cancelable: true, detail: detail })); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* private mode */ } return null; }
  function lang(x) { return (x.closest('[lang]') || root).lang || undefined; }
  function say(text) { var s = d.getElementById('rj-say'); if (!s) { s = el('p', 'rj-sr'); s.id = 'rj-say'; s.setAttribute('role', 'status'); (d.querySelector('.rj') || d.body).appendChild(s); } s.textContent = ''; setTimeout(function () { s.textContent = text; }, 60); }

  /* .rj-deck with buttons: one card per press, per sideways swipe, per arrow key. Anything steeper belongs to the page */
  function deck(k) {
    var x0 = null, y0, from, rest = 0; k.classList.add('is-stepped');
    function wide() { return k.firstElementChild.getBoundingClientRect().width + (parseFloat(getComputedStyle(k).columnGap) || 0); }
    function to(i) { var rtl = getComputedStyle(k).direction === 'rtl' ? -1 : 1; k.style.scrollSnapType = ''; k.scrollTo({ left: rtl * Math.max(0, Math.min(k.children.length - 1, i)) * wide(), behavior: calm() ? 'auto' : 'smooth' }); }
    function at() { return Math.round(Math.abs(k.scrollLeft) / wide()); }
    k._rjStep = function (n) { to(at() + n); };
    k.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' || !e.isPrimary) return; x0 = e.clientX; y0 = e.clientY; from = at(); });
    k.addEventListener('pointermove', function (e) { if (x0 == null || !e.isPrimary) return; var dx = e.clientX - x0; if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - y0)) { k.style.scrollSnapType = 'none'; k.scrollLeft = (getComputedStyle(k).direction === 'rtl' ? -1 : 1) * from * wide() - dx; } });
    function end(e) { if (x0 == null) return; var dx = e.clientX - x0, rtl = getComputedStyle(k).direction === 'rtl' ? -1 : 1; x0 = null; if (k.style.scrollSnapType) to(e.type === 'pointerup' && Math.abs(dx) > 40 ? from - rtl * Math.sign(dx) : from); }
    k.addEventListener('pointerup', end); k.addEventListener('pointercancel', end);
    k.addEventListener('wheel', function (e) { if (e.ctrlKey || Math.abs(e.deltaX) < 2 * Math.abs(e.deltaY)) return; e.preventDefault(); if (Math.abs(e.deltaX) < 6 || Date.now() - rest < 450) return; rest = Date.now(); to(at() + (e.deltaX > 0 ? 1 : -1) * (getComputedStyle(k).direction === 'rtl' ? -1 : 1)); }, { passive: false });
    k.addEventListener('keydown', function (e) { var n = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!n || e.target !== k) return; e.preventDefault(); k._rjStep(getComputedStyle(k).direction === 'rtl' ? -n : n); });
  }

  /* .rj-data: a table people sort, search, pick from and page through. data-per: rows on a page. data-remote: only events, the server does the work */
  function dataTable(box) {
    var t = box.querySelector('table'), body = t.tBodies[0], rows = all('tr', body), far = box.hasAttribute('data-remote'), per = +box.getAttribute('data-per') || 0, page = 1, q = '';
    var find = box.querySelector('[data-find-rows]'), whole = t.tHead.querySelector('.rj-tick input'), bar = box.querySelector('.rj-data-pick'), count = box.querySelector('[data-picked]'), info = box.querySelector('[data-shown]'), none = box.querySelector('[data-no-match]');
    function tick(r) { return r.querySelector('.rj-tick input'); }
    function hits() { return rows.filter(function (r) { return !q || r.textContent.toLowerCase().indexOf(q) > -1; }); }
    function draw() {
      if (far) return; var h = hits(), pages = per ? Math.max(1, Math.ceil(h.length / per)) : 1; page = Math.min(page, pages);
      rows.forEach(function (r) { var i = h.indexOf(r); r.hidden = i < 0 || (per && (i < (page - 1) * per || i >= page * per)); });
      if (none) none.hidden = h.length > 0;
      if (info) info.textContent = h.length ? ((page - 1) * per + 1) + ' to ' + (per ? Math.min(page * per, h.length) : h.length) + ' of ' + h.length : '0 of ' + rows.length;
      all('[data-page]', box).forEach(function (b) { b.disabled = b.getAttribute('data-page') < 0 ? page < 2 : page >= pages; }); picked();
    }
    function picked() {
      if (!whole) return; var seen = rows.filter(function (r) { return !r.hidden; }), on = seen.filter(function (r) { return tick(r).checked; }), n = rows.filter(function (r) { return tick(r).checked; }).length;
      whole.checked = on.length > 0 && on.length === seen.length; whole.indeterminate = on.length > 0 && on.length < seen.length;
      if (bar) bar.hidden = !n; if (count) count.textContent = n;
    }
    all('thead th>button', t).forEach(function (b) {
      b.addEventListener('click', function () {
        var th = b.parentNode, i = th.cellIndex, up = th.getAttribute('aria-sort') !== 'ascending', way = up ? 1 : -1;
        all('th', t.tHead).forEach(function (x) { x.removeAttribute('aria-sort'); }); th.setAttribute('aria-sort', up ? 'ascending' : 'descending');
        fire(box, 'rj-sort', { column: b.textContent.trim(), direction: up ? 'ascending' : 'descending' }); if (far) return;
        var key = function (r) { var c = r.cells[i]; return c.getAttribute('data-value') || c.textContent.trim(); };
        rows.sort(function (a, c) { var x = key(a), y = key(c), nx = parseFloat(x), ny = parseFloat(y); return way * (/^-?[\d.]/.test(x) && /^-?[\d.]/.test(y) && nx !== ny ? nx - ny : x.localeCompare(y, lang(t), { numeric: true })); });
        rows.forEach(function (r) { body.appendChild(r); }); draw(); say('Sorted by ' + b.textContent.trim() + ', ' + (up ? 'lowest first' : 'highest first'));
      });
    });
    if (find) find.addEventListener('input', function () { q = find.value.trim().toLowerCase(); page = 1; draw(); });
    box.addEventListener('change', function (e) { if (!e.target.closest('.rj-tick')) return; if (e.target === whole) rows.forEach(function (r) { if (!r.hidden) tick(r).checked = whole.checked; }); picked(); fire(box, 'rj-select', rows.filter(function (r) { return tick(r).checked; })); });
    box.addEventListener('click', function (e) { var b = e.target.closest('[data-page]'); if (b) { page += +b.getAttribute('data-page'); far ? fire(box, 'rj-page', page) : draw(); } if (e.target.closest('[data-unpick]')) { rows.forEach(function (r) { tick(r).checked = false; }); picked(); (whole || t).focus(); } });
    draw();
  }

  /* a month to choose from. Days are local dates; values are written YYYY-MM-DD */
  function iso(x) { return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); }
  function day(s) { var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); if (!m) return null; var x = new Date(+m[1], m[2] - 1, +m[3]); return x.getMonth() === m[2] - 1 ? x : null; }
  function add(x, n) { return new Date(x.getFullYear(), x.getMonth(), x.getDate() + n); }
  function calendar(box, opt) {
    var L = lang(box), range = box.hasAttribute('data-range'), min = day(box.getAttribute('data-min')), max = day(box.getAttribute('data-max')), off = (box.getAttribute('data-off') || '').split(' '), first = box.hasAttribute('data-sunday') ? 0 : 1;
    var a = day(box.getAttribute('data-value')), b = day(box.getAttribute('data-to')), at = a || (min && min > new Date() ? min : new Date()); at = add(at, 0);
    box.setAttribute('role', 'group'); if (!box.hasAttribute('aria-label')) box.setAttribute('aria-label', 'Calendar');
    var no = function (x) { return (min && x < min) || (max && x > max) || off.indexOf(iso(x)) > -1; };
    function draw(focus) {
      box.textContent = ''; var y = at.getFullYear(), m = at.getMonth(), head = el('div', 'rj-cal-head'), t = el('table'), cap = t.createCaption(), h = t.createTHead().insertRow(), start = new Date(y, m, 1); start = add(start, -((start.getDay() - first + 7) % 7));
      cap.className = 'rj-sr'; cap.textContent = at.toLocaleDateString(L, { month: 'long', year: 'numeric' });
      [[-1, 'Previous month', 'M15 6l-6 6 6 6'], 0, [1, 'Next month', 'M9 6l6 6-6 6']].forEach(function (p) {
        if (!p) { var n = el('b', '', new Date(y, m, 1).toLocaleDateString(L, { month: 'long', year: 'numeric' })); n.setAttribute('aria-live', 'polite'); head.appendChild(n); return; }
        var c = el('button', 'rj-icon-btn'); c.type = 'button'; c.setAttribute('aria-label', p[1]); c.innerHTML = '<svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="' + p[2] + '"/></svg>'; c.onclick = function () { move(new Date(y, m + p[0], Math.min(at.getDate(), new Date(y, m + p[0] + 1, 0).getDate()))); draw(); box.querySelectorAll('.rj-cal-head button')[p[0] < 0 ? 0 : 1].focus(); }; head.appendChild(c);
      });
      for (var i = 0; i < 7; i++) { var w = add(start, i), th = el('th'); th.scope = 'col'; th.innerHTML = '<span aria-hidden="true"></span><span class="rj-sr"></span>'; th.firstChild.textContent = w.toLocaleDateString(L, { weekday: 'short' }).slice(0, 3); th.lastChild.textContent = w.toLocaleDateString(L, { weekday: 'long' }); h.appendChild(th); }
      var tb = t.createTBody();
      for (var r = 0; r < 6; r++) {
        var wk = add(start, r * 7); if (r && wk.getMonth() !== m) break; var row = tb.insertRow();
        for (var k = 0; k < 7; k++) {
          var x = add(wk, k), td = row.insertCell(); if (x.getMonth() !== m) continue;
          var c2 = el('button', '', x.getDate()), v = iso(x), on = (a && v === iso(a)) || (b && v === iso(b)); c2.type = 'button'; c2.setAttribute('data-day', v); c2.setAttribute('aria-label', x.toLocaleDateString(L, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })); c2.setAttribute('aria-pressed', String(!!on));
          c2.disabled = no(x); c2.tabIndex = v === iso(at) ? 0 : -1; if (v === iso(new Date())) { c2.classList.add('is-today'); c2.setAttribute('aria-current', 'date'); } if (a && b && x > a && x < b) c2.classList.add('is-in'); td.appendChild(c2);
        }
      }
      if (!t.querySelector('[tabindex="0"]:not(:disabled)')) { var f = t.querySelector('td button:not(:disabled)'); if (f) f.tabIndex = 0; }
      box.append(head, t); if (focus) { var g = box.querySelector('[data-day="' + iso(at) + '"]'); if (g) g.focus(); }
    }
    function move(x) { if (min && x < min) x = min; if (max && x > max) x = max; at = x; }
    box.onkeydown = function (e) {
      if (!e.target.hasAttribute('data-day')) return; at = day(e.target.getAttribute('data-day')); var rtl = getComputedStyle(box).direction === 'rtl' ? -1 : 1, w = (at.getDay() - first + 7) % 7, y = at.getFullYear(), m = at.getMonth();
      var to = { ArrowLeft: add(at, -rtl), ArrowRight: add(at, rtl), ArrowUp: add(at, -7), ArrowDown: add(at, 7), Home: add(at, -w), End: add(at, 6 - w), PageUp: new Date(y, m - 1, Math.min(at.getDate(), new Date(y, m, 0).getDate())), PageDown: new Date(y, m + 1, Math.min(at.getDate(), new Date(y, m + 2, 0).getDate())) }[e.key]; if (!to) return;
      e.preventDefault(); var dir = to < at ? -1 : 1, i = 0; move(to); while (no(at) && i++ < 60) { to = add(at, dir); if ((min && to < min) || (max && to > max)) break; at = to; } draw(true);
    };
    box.onclick = function (e) {
      var c = e.target.closest('[data-day]'); if (!c) return; var x = day(c.getAttribute('data-day')); at = x;
      if (!range) a = x; else if (!a || b || x < a) { a = x; b = null; } else b = x;
      box.setAttribute('data-value', iso(a)); if (b) box.setAttribute('data-to', iso(b)); else box.removeAttribute('data-to'); draw(true);
      fire(box, 'rj-date', { from: iso(a), to: b ? iso(b) : null }); if (opt && (!range || b)) opt(a, b);
    };
    box._rjSet = function (x, y) { a = x; b = y || null; if (x) at = x; draw(); }; box._rjFocus = function () { draw(true); if (!box.contains(d.activeElement)) { var f = box.querySelector('td [tabindex="0"]'); if (f) f.focus(); } }; draw();
  }
  /* .rj-date: a typed date with the calendar behind a button. A hidden field carries YYYY-MM-DD */
  function dateField(box) {
    var f = box.querySelector('input:not([type="hidden"])'), hid = box.querySelector('input[type="hidden"]'), b = box.querySelector('button'), cal = box.querySelector('.rj-cal'), us = box.getAttribute('data-order') === 'mdy';
    var show = function (x) { var p = [('0' + x.getDate()).slice(-2), ('0' + (x.getMonth() + 1)).slice(-2)]; return (us ? p.reverse() : p).concat(x.getFullYear()).join('/'); };
    function open(on) { cal.hidden = !on; b.setAttribute('aria-expanded', String(on)); if (on) { var r = cal.getBoundingClientRect(); if (r.right > innerWidth - 8) cal.style.insetInlineStart = Math.min(0, innerWidth - 16 - r.right) + 'px'; cal._rjFocus(); } }
    calendar(cal, function (x) { f.value = show(x); if (hid) hid.value = iso(x); clearError(f); open(false); b.focus(); f.dispatchEvent(new Event('change', { bubbles: true })); }); cal.hidden = true; b.setAttribute('aria-expanded', 'false');
    var v = hid && day(hid.value); if (v) { f.value = show(v); cal._rjSet(v); }
    f.addEventListener('input', function () { var m = /^\s*(\d{1,2})[\/.\- ](\d{1,2})[\/.\- ](\d{4})\s*$/.exec(f.value), x = m && day(m[3] + '-' + ('0' + m[us ? 1 : 2]).slice(-2) + '-' + ('0' + m[us ? 2 : 1]).slice(-2)); f.setCustomValidity(f.value && !x ? 'Write the date as ' + (us ? 'month/day/year' : 'day/month/year') + ', like ' + (us ? '03/27/2030' : '27/03/2030') + '.' : ''); if (hid) hid.value = x ? iso(x) : ''; if (x) cal._rjSet(x); });
    b.addEventListener('click', function () { open(cal.hidden); });
    box.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !cal.hidden) { e.stopPropagation(); e.preventDefault(); open(false); b.focus(); } });
    d.addEventListener('pointerdown', function (e) { if (!cal.hidden && !box.contains(e.target)) open(false); });
  }

  /* .rj-dual: a lowest and a highest value on one line */
  function dual(box) {
    var r = all('input', box), min = +r[0].min, max = +r[0].max, o = d.querySelector('[data-dual="' + box.id + '"]'), gap = +box.getAttribute('data-gap') || 0;
    function draw(e) { var a = +r[0].value, b = +r[1].value; if (a > b - gap) { if (e && e.target === r[1]) r[1].value = b = a + gap; else r[0].value = a = b - gap; } box.style.setProperty('--a', (a - min) / (max - min) * 100 + '%'); box.style.setProperty('--b', (b - min) / (max - min) * 100 + '%'); if (o) { var u = o.getAttribute('data-unit') || '', p = o.getAttribute('data-before') || ''; o.textContent = p + a.toLocaleString(lang(box)) + u + ' to ' + p + b.toLocaleString(lang(box)) + u; } }
    r.forEach(function (x) { x.addEventListener('input', draw); }); draw();
  }

  /* .rj-combo[data-many]: each choice becomes a chip that can be taken away; hidden fields carry the values */
  function many(box) {
    var out = d.getElementById(box.getAttribute('data-many')), name = box.getAttribute('data-name'), f = box.querySelector('input');
    box.addEventListener('rj-pick', function (e) { var v = e.detail.getAttribute('data-value') || e.detail.textContent.trim(); f.value = ''; if (all('button', out).some(function (b) { return b.getAttribute('data-value') === v; })) return; var b = el('button', 'rj-chip', v); b.type = 'button'; b.setAttribute('data-remove', ''); b.setAttribute('data-value', v); b.setAttribute('aria-label', 'Remove ' + v); if (name) { var h = el('input'); h.type = 'hidden'; h.name = name; h.value = v; b.appendChild(h); } out.appendChild(b); say(v + ' added'); });
    out.addEventListener('rj-remove', function () { setTimeout(function () { if (!out.children.length) f.focus(); }); });
    f.addEventListener('keydown', function (e) { if (e.key === 'Backspace' && !f.value && out.lastElementChild) { var x = out.lastElementChild; say(x.getAttribute('data-value') + ' removed'); x.remove(); } });
  }

  /* .rj-checks: a box that stands for the boxes under it */
  function nested(box) {
    function kids(li) { return all(':scope>ul input[type="checkbox"]', li); }
    function up() { all('li', box).reverse().forEach(function (li) { var k = kids(li).filter(function (x) { return !x.closest('li').querySelector('ul'); }); if (!k.length) return; var n = k.filter(function (x) { return x.checked; }).length, p = li.querySelector('input'); p.checked = n === k.length; p.indeterminate = n > 0 && n < k.length; }); }
    box.addEventListener('change', function (e) { var li = e.target.closest('li'); if (li.querySelector('input') === e.target) kids(li).forEach(function (x) { if (!x.disabled) x.checked = e.target.checked; }); up(); }); up();
  }

  /* .rj-repeat: one more of the same. Names and ids are numbered again after every change */
  function repeat(box) {
    var add = box.querySelector('[data-add]'), max = +box.getAttribute('data-max') || 99, word = box.getAttribute('data-word') || 'Item', blank = box.querySelector('fieldset').cloneNode(true);
    all('input,textarea,select', blank).forEach(function (x) { if (/checkbox|radio/.test(x.type)) x.checked = false; else x.value = ''; x.removeAttribute('value'); });
    function sets() { return all(':scope>fieldset', box); }
    function number() { sets().forEach(function (s, i) { s.querySelector('legend').textContent = word + ' ' + (i + 1); all('[id],[for],[name],[aria-describedby]', s).forEach(function (x) { ['id', 'for', 'name', 'aria-describedby'].forEach(function (a) { var v = x.getAttribute(a); if (v) x.setAttribute(a, v.replace(/-?\d*$/, '-' + (i + 1))); }); }); var b = s.querySelector('[data-drop]'); if (b) b.setAttribute('aria-label', 'Remove ' + word.toLowerCase() + ' ' + (i + 1)); }); add.hidden = sets().length >= max; }
    box.addEventListener('click', function (e) {
      if (e.target.closest('[data-add]')) { var s = blank.cloneNode(true); add.before(s); number(); init(s); var f = s.querySelector('input,select,textarea'); if (f) f.focus(); }
      var b = e.target.closest('[data-drop]'); if (b) { var x = b.closest('fieldset'), n = x.nextElementSibling, p = x.previousElementSibling; x.remove(); number(); var g = (n && n.tagName === 'FIELDSET' ? n : p || box).querySelector('input,select,textarea,button'); if (g) g.focus(); say(word + ' removed'); }
    }); number();
  }

  /* data-mask="0000 0000 0000": groups digits while typing; the spaces are only for reading. data-raw names a hidden field without them */
  function mask(f) {
    var m = f.getAttribute('data-mask'), raw = d.getElementById(f.getAttribute('data-raw') || '-');
    function put() { var end = f.selectionStart, before = f.value.slice(0, end).replace(/[^0-9A-Za-z]/g, '').length, c = f.value.replace(/[^0-9A-Za-z]/g, '').toUpperCase(), o = '', k = 0; for (var i = 0; i < m.length && k < c.length; i++) { if (/[0A*]/.test(m[i])) { while (k < c.length && !(m[i] === '0' ? /\d/ : m[i] === 'A' ? /[A-Z]/ : /./).test(c[k])) k++; if (k < c.length) o += c[k++]; } else o += m[i]; } f.value = o; if (raw) raw.value = o.replace(/[^0-9A-Za-z]/g, ''); if (d.activeElement === f) { var p = 0, s = 0; while (p < o.length && s < before) { if (/[0-9A-Za-z]/.test(o[p])) s++; p++; } f.setSelectionRange(p, p); } }
    f.addEventListener('input', put); if (f.value) put();
  }
  /* data-ticks="list": each li has data-rule, a pattern the field must match */
  function ticks(f) { var l = all('[data-rule]', d.getElementById(f.getAttribute('data-ticks'))); function run() { var bad = 0; l.forEach(function (x) { var ok = new RegExp(x.getAttribute('data-rule')).test(f.value), s = x.querySelector('.rj-sr') || x.appendChild(el('span', 'rj-sr')); x.classList.toggle('is-done', ok); s.textContent = ok ? ', done' : ', still needed'; if (!ok) bad++; }); f.setCustomValidity(bad ? 'This needs to follow every point in the list.' : ''); } f.addEventListener('input', run); run(); }

  /* .rj-sign: draw with a finger, a pen or a mouse. The typed name beside it is always enough */
  function sign(box) {
    var c = box.querySelector('canvas'), g = c.getContext('2d'), out = box.querySelector('input[type="hidden"]'), on = false, any = false;
    function fit() { var r = c.getBoundingClientRect(), p = devicePixelRatio || 1; if (!r.width || (c.width === Math.round(r.width * p) && any)) return; c.width = Math.round(r.width * p); c.height = Math.round(r.height * p); g.scale(p, p); g.lineWidth = 2.6; g.lineCap = g.lineJoin = 'round'; any = false; }
    function at(e) { var r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    c.addEventListener('pointerdown', function (e) { if (!any) fit(); on = true; c.setPointerCapture(e.pointerId); g.strokeStyle = getComputedStyle(c).color; g.beginPath(); g.moveTo.apply(g, at(e)); });
    c.addEventListener('pointermove', function (e) { if (!on) return; g.lineTo.apply(g, at(e)); g.stroke(); any = true; });
    function end() { if (!on) return; on = false; if (out && any) out.value = c.toDataURL('image/png'); fire(box, 'rj-sign', any); }
    c.addEventListener('pointerup', end); c.addEventListener('pointercancel', end);
    box.addEventListener('click', function (e) { if (e.target.closest('[data-clear]')) { g.clearRect(0, 0, c.width, c.height); any = false; if (out) out.value = ''; say('Signature cleared'); } });
  }
  function photo(box) { var f = box.querySelector('input[type="file"]'), o = box.querySelector('output'), was = o.innerHTML, b = box.querySelector('[data-clear]'); f.addEventListener('change', function () { var x = f.files[0]; if (!x) return; var i = el('img'); i.alt = 'The photo you chose'; i.src = URL.createObjectURL(x); i.onload = function () { URL.revokeObjectURL(i.src); }; o.textContent = ''; o.appendChild(i); if (b) b.hidden = false; }); if (b) b.addEventListener('click', function () { f.value = ''; o.innerHTML = was; b.hidden = true; f.focus(); }); }

  /* .rj-editor: bold, italic, headings, lists, links. Pasting brings words, not styles. The textarea carries the HTML; clean it on the server too */
  function editor(box) {
    var a = box.querySelector('[contenteditable]'), t = box.querySelector('textarea'); if (t.value) a.innerHTML = t.value;
    function sync() { t.value = a.textContent.trim() ? a.innerHTML : ''; all('[data-do]', box).forEach(function (b) { var c = b.getAttribute('data-do'); try { if (/^(bold|italic|underline|insert)/.test(c)) b.setAttribute('aria-pressed', String(d.queryCommandState(c))); else if (c === 'h3') b.setAttribute('aria-pressed', String(/h3/i.test(d.queryCommandValue('formatBlock')))); } catch (e) { /* not known here */ } }); }
    try { d.execCommand('defaultParagraphSeparator', false, 'p'); } catch (e) { /* old browser */ }
    box.addEventListener('mousedown', function (e) { if (e.target.closest('[data-do]')) e.preventDefault(); });
    box.addEventListener('click', function (e) { var b = e.target.closest('[data-do]'); if (!b) return; var c = b.getAttribute('data-do'); a.focus(); if (c === 'h3') d.execCommand('formatBlock', false, /h3/i.test(d.queryCommandValue('formatBlock')) ? 'p' : 'h3'); else d.execCommand(c, false, null); sync(); });
    a.addEventListener('paste', function (e) { e.preventDefault(); d.execCommand('insertText', false, e.clipboardData.getData('text/plain')); });
    a.addEventListener('input', sync); a.addEventListener('keyup', sync); a.addEventListener('mouseup', sync); sync();
  }

  /* .rj-toc: marks the heading being read */
  function toc(nav) {
    var l = all('a[href^="#"]', nav), h = l.map(function (a) { return d.getElementById(a.getAttribute('href').slice(1)); }), wait;
    function look() { wait = 0; var at = 0; h.forEach(function (x, i) { if (x && x.getBoundingClientRect().top < 140) at = i; }); if (innerHeight + scrollY >= root.scrollHeight - 4) at = l.length - 1; l.forEach(function (a, i) { if (i === at) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); }
    addEventListener('scroll', function () { if (!wait) wait = requestAnimationFrame(look); }, { passive: true }); look();
  }

  /* .rj-tree: arrows walk it, right opens, left closes, a letter jumps */
  function tree(t) {
    var its = all('[role="treeitem"]', t); function seen() { return its.filter(function (x) { return !x.parentNode.closest('[aria-expanded="false"]'); }); }
    function go(x) { if (!x) return; its.forEach(function (y) { y.tabIndex = y === x ? 0 : -1; }); x.focus(); } function pick(x) { its.forEach(function (y) { y.setAttribute('aria-selected', String(y === x)); }); fire(x, 'rj-pick', x); }
    function flip(x, on) { if (x.hasAttribute('aria-expanded')) x.setAttribute('aria-expanded', String(on)); }
    its.forEach(function (x) { x.tabIndex = -1; if (!x.hasAttribute('aria-selected')) x.setAttribute('aria-selected', 'false'); }); (its.find(function (x) { return x.getAttribute('aria-selected') === 'true'; }) || its[0]).tabIndex = 0;
    t.addEventListener('click', function (e) { var x = e.target.closest('[role="treeitem"]'); if (!x) return; flip(x, x.getAttribute('aria-expanded') !== 'true'); pick(x); go(x); });
    t.addEventListener('keydown', function (e) {
      var x = d.activeElement, s = seen(), i = s.indexOf(x), o = x.getAttribute('aria-expanded'), k = e.key; if (i < 0) return;
      if (k === 'ArrowDown') go(s[i + 1]); else if (k === 'ArrowUp') go(s[i - 1]); else if (k === 'Home') go(s[0]); else if (k === 'End') go(s[s.length - 1]);
      else if (k === 'ArrowRight') { if (o === 'false') flip(x, true); else if (o === 'true') go(s[i + 1]); } else if (k === 'ArrowLeft') { if (o === 'true') flip(x, false); else go(x.parentNode.closest('[role="treeitem"]')); }
      else if (k === 'Enter' || k === ' ') { if (o) flip(x, o !== 'true'); pick(x); } else if (k.length === 1 && !e.ctrlKey && !e.metaKey) { go(s.slice(i + 1).concat(s.slice(0, i + 1)).find(function (y) { return y.textContent.trim().toLowerCase().indexOf(k.toLowerCase()) === 0; })); return; } else return;
      e.preventDefault();
    });
  }

  /* .rj-sortable: drag by the handle, or use the two buttons */
  function sortable(l) {
    function told(li) { var i = all(':scope>li', l).indexOf(li) + 1; edges(); say((li.getAttribute('data-name') || li.children[1].textContent.trim()) + ' is now number ' + i); fire(l, 'rj-order', all(':scope>li', l)); }
    function edges() { var x = all(':scope>li', l); x.forEach(function (li, i) { var b = all('[data-move]', li); if (b[0]) b[0].disabled = !i; if (b[1]) b[1].disabled = i === x.length - 1; }); }
    l.addEventListener('click', function (e) { var b = e.target.closest('[data-move]'); if (!b) return; var li = b.closest('li'), up = b.getAttribute('data-move') < 0; if (up && li.previousElementSibling) li.previousElementSibling.before(li); else if (!up && li.nextElementSibling) li.nextElementSibling.after(li); told(li); (b.disabled ? all('[data-move]:not(:disabled)', li)[0] : b).focus(); });
    l.addEventListener('pointerdown', function (e) {
      var h = e.target.closest('.rj-handle'); if (!h) return; e.preventDefault(); var li = h.closest('li'), y = e.clientY; li.classList.add('is-held'); h.setPointerCapture(e.pointerId);
      function mv(ev) { var dy = ev.clientY - y, p = li.previousElementSibling, n = li.nextElementSibling; if (n && dy > n.offsetHeight / 2 + 4) { y += n.offsetHeight + 8; n.after(li); dy = ev.clientY - y; } else if (p && dy < -p.offsetHeight / 2 - 4) { y -= p.offsetHeight + 8; p.before(li); dy = ev.clientY - y; } li.style.transform = 'translateY(' + dy + 'px)'; }
      function up() { h.removeEventListener('pointermove', mv); h.removeEventListener('pointerup', up); h.removeEventListener('pointercancel', up); li.classList.remove('is-held'); li.style.transform = ''; told(li); }
      h.addEventListener('pointermove', mv); h.addEventListener('pointerup', up); h.addEventListener('pointercancel', up);
    }); edges();
  }

  /* .rj-splitter: pull the bar, or use the arrow keys on it */
  function splitter(box) {
    var s = box.querySelector('[role="separator"]'), v = +s.getAttribute('aria-valuenow') || 40; s.tabIndex = 0;
    function set(x) { v = Math.max(20, Math.min(80, x)); box.style.setProperty('--at', v + '%'); s.setAttribute('aria-valuenow', Math.round(v)); } s.setAttribute('aria-valuemin', 20); s.setAttribute('aria-valuemax', 80); set(v);
    s.addEventListener('pointerdown', function (e) { e.preventDefault(); s.setPointerCapture(e.pointerId); var r = box.getBoundingClientRect(), rtl = getComputedStyle(box).direction === 'rtl'; function mv(ev) { var x = (ev.clientX - r.left) / r.width * 100; set(rtl ? 100 - x : x); } s.addEventListener('pointermove', mv); s.addEventListener('lostpointercapture', function () { s.removeEventListener('pointermove', mv); }, { once: true }); });
    s.addEventListener('keydown', function (e) { var n = { ArrowLeft: v - 4, ArrowRight: v + 4, Home: 20, End: 80 }[e.key]; if (n != null) { e.preventDefault(); set(n); } });
  }

  /* .rj-gallery: a picture opens large; arrows go on */
  function gallery(box) {
    var b = all('button', box), dlg = d.getElementById(box.getAttribute('data-viewer')), fig = dlg.querySelector('figure'), at = 0;
    function show(i) { at = (i + b.length) % b.length; var p = b[at].firstElementChild.cloneNode(true), c = fig.querySelector('figcaption'); if (p.tagName === 'IMG' && b[at].getAttribute('data-full')) p.src = b[at].getAttribute('data-full'); fig.firstElementChild.replaceWith(p); c.textContent = b[at].getAttribute('data-caption') || ''; dlg.querySelector('[data-at]').textContent = (at + 1) + ' of ' + b.length; }
    b.forEach(function (x, i) { x.addEventListener('click', function () { show(i); dlg.showModal(); }); });
    dlg.addEventListener('click', function (e) { var n = e.target.closest('[data-by]'); if (n) show(at + +n.getAttribute('data-by')); if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') show(at + 1); if (e.key === 'ArrowLeft') show(at - 1); }); dlg.addEventListener('close', function () { b[at].focus(); });
  }

  /* .rj-edit: a value that turns into a field where it stands */
  function edit(box) {
    var v = box.querySelector('[data-value]'), b = box.querySelector('button'), label = b.textContent;
    b.addEventListener('click', function () { var f = box.querySelector('input'); if (f) { done(true); return; } f = el('input', 'rj-input'); f.value = v.textContent; f.setAttribute('aria-label', box.getAttribute('data-label')); v.hidden = true; v.after(f); b.textContent = 'Save'; f.focus(); f.select(); f.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); done(true); } if (e.key === 'Escape') { e.stopPropagation(); done(false); } }); });
    function done(keep) { var f = box.querySelector('input'); if (keep && !f.value.trim()) { fieldError(f, 'Write something, or press Escape to keep it as it was.'); return; } clearError(f); if (keep && f.value !== v.textContent) { v.textContent = f.value; fire(box, 'rj-save', f.value); say('Saved'); } f.remove(); v.hidden = false; b.textContent = label; b.focus(); }
  }

  /* .rj-prefs: how someone wants to read. Kept in this browser and used on every page */
  var PREFS = ['colour', 'text', 'space', 'spacing', 'contrast', 'links', 'motion'];
  function usePrefs() { PREFS.forEach(function (k) { var v = store('rj-' + k); if (v) root.setAttribute('data-' + k, v); else root.removeAttribute('data-' + k); }); }
  function prefs(box) {
    function read() { all('[data-pref]', box).forEach(function (x) { var v = store('rj-' + x.getAttribute('data-pref')) || ''; x.checked = x.type === 'radio' ? x.value === v : !!v; }); }
    box.addEventListener('change', function (e) { var x = e.target, k = x.getAttribute('data-pref'); if (!k) return; store('rj-' + k, (x.type === 'radio' ? x.value : x.checked && x.value) || null); usePrefs(); });
    box.addEventListener('click', function (e) { if (e.target.closest('[data-reset]')) { PREFS.forEach(function (k) { store('rj-' + k, null); }); usePrefs(); read(); say('Back to the usual look'); } }); read();
  }
  usePrefs();
  /* RJ.look() tells the choices, RJ.look({ colour: 'teal' }) makes them; '' is the usual one. Settings on the page follow */
  function look(change) {
    if (change) { PREFS.forEach(function (k) { if (k in change) store('rj-' + k, change[k] || null); }); usePrefs(); all('.rj-prefs [data-pref]').forEach(function (x) { var v = store('rj-' + x.getAttribute('data-pref')) || ''; x.checked = x.type === 'radio' ? x.value === v : !!v; }); }
    var now = {}; PREFS.forEach(function (k) { now[k] = store('rj-' + k) || ''; }); return now;
  }

  /* .rj-cookies[data-key]: asked once. The answer is told to the page as rj-consent, now and on every later visit */
  function cookies(box) { var k = box.getAttribute('data-key'), was = k && store(k); if (was) { box.hidden = true; setTimeout(function () { fire(d, 'rj-consent', was); }); } box.addEventListener('click', function (e) { var b = e.target.closest('[data-consent]'); if (!b) return; if (k) store(k, b.getAttribute('data-consent')); box.hidden = true; fire(d, 'rj-consent', b.getAttribute('data-consent')); }); }

  /* a dialog that warns before someone is signed out: data-session is the seconds of quiet, data-warn the seconds of warning */
  function session(dlg) {
    var quiet = +dlg.getAttribute('data-session') * 1000, warn = (+dlg.getAttribute('data-warn') || 60) * 1000, left = dlg.querySelector('[data-left]'), last = Date.now(), told = 0;
    function alive() { if (!dlg.open) last = Date.now(); } ['pointerdown', 'keydown', 'scroll'].forEach(function (n) { addEventListener(n, alive, { passive: true }); });
    dlg.addEventListener('close', function () { last = Date.now(); told = 0; fire(dlg, 'rj-stay'); });
    var t = setInterval(function () { var gone = Date.now() - last, rest = Math.ceil((quiet - gone) / 1000); if (rest * 1000 <= warn && !dlg.open) dlg.showModal(); if (dlg.open) { left.textContent = rest > 60 ? Math.ceil(rest / 60) + ' minutes' : Math.max(0, rest) + ' seconds'; if (!told || (rest <= 20 && told < 2)) { told++; say('You will be signed out in ' + left.textContent); } } if (rest <= 0) { clearInterval(t); fire(dlg, 'rj-timeout'); } }, 1000);
  }

  /* RJ.tour([{at: '#id', text: '…'}]) points at one thing after another. It can always be left */
  function tour(list) {
    var i = 0, from = d.activeElement, box = el('div', 'rj-coach'); box.setAttribute('role', 'dialog'); box.tabIndex = -1; (d.querySelector('.rj') || d.body).appendChild(box);
    function end() { all('.is-coached').forEach(function (x) { x.classList.remove('is-coached'); }); box.remove(); removeEventListener('keydown', key); if (from && from.focus) from.focus(); }
    function key(e) { if (e.key === 'Escape') end(); }
    function show() { all('.is-coached').forEach(function (x) { x.classList.remove('is-coached'); }); var s = list[i], t = d.querySelector(s.at); if (!t) { end(); return; } t.classList.add('is-coached'); t.scrollIntoView({ block: 'center' }); box.textContent = ''; box.setAttribute('aria-label', 'Tip ' + (i + 1) + ' of ' + list.length); box.appendChild(el('p', '', s.text)); var f = el('footer'), n = el('button', 'rj-btn rj-btn--small', i + 1 < list.length ? 'Next' : 'Done'), q = el('button', 'rj-btn rj-btn--small rj-btn--quiet', 'Leave the tour'); n.type = q.type = 'button'; n.onclick = function () { if (++i < list.length) show(); else end(); }; q.onclick = end; f.append(el('span', '', (i + 1) + ' of ' + list.length)); if (i + 1 < list.length) f.append(q); f.append(n); box.appendChild(f);
      var r = t.getBoundingClientRect(), h = box.offsetHeight, up = r.bottom + h + 24 > innerHeight && r.top > h + 24; box.style.top = scrollY + (up ? r.top - h - 16 : r.bottom + 16) + 'px'; box.style.left = Math.max(16, Math.min(r.left, innerWidth - box.offsetWidth - 16)) + 'px'; box.focus({ preventScroll: true }); }
    addEventListener('keydown', key); show();
  }

  /* .rj-plot: draws the table inside it. data-plot: line, columns, stack, share or bars. The table stays, folded, for everyone who wants the numbers */
  var NS = 'http://www.w3.org/2000/svg';
  function shape(p, tag, at, text) { var x = d.createElementNS(NS, tag); for (var k in at) x.setAttribute(k, at[k]); if (text != null) x.textContent = text; p.appendChild(x); return x; }
  function nice(max) { var p = Math.pow(10, Math.floor(Math.log10(max || 1))), s = [1, 1.5, 2, 3, 4, 5, 6, 8, 10]; for (var i = 0; i < s.length; i++) if (s[i] * p >= max) return s[i] * p; return max; }
  function plot(fig) {
    var kind = fig.getAttribute('data-plot'), t = fig.querySelector('table'), unit = fig.getAttribute('data-unit') || '', heads = all('thead th', t).slice(1).map(function (x) { return x.textContent.trim(); }), rows = all('tbody tr', t).map(function (r) { return { name: r.cells[0].textContent.trim(), v: all('td', r).map(function (c) { return parseFloat((c.getAttribute('data-value') || c.textContent).replace(/[^\d.\-]/g, '')); }) }; });
    var svg = d.createElementNS(NS, 'svg'), tip = el('div', 'rj-plot-tip'), many = heads.length > 1; svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', fig.getAttribute('data-says') || fig.querySelector('figcaption').firstChild.textContent.trim() + '. The numbers are in the table below.'); tip.hidden = true;
    var cap = fig.querySelector('figcaption'), fold = t.closest('details'); if (!fold) { fold = el('details'); fold.appendChild(el('summary', '', 'See the numbers')); var tw = t.closest('.rj-table-wrap') || t; tw.replaceWith(fold); fold.appendChild(tw); }
    cap.after(svg); fig.appendChild(tip); var names = kind === 'share' ? rows.map(function (r) { return r.name; }) : heads;
    if (names.length > 1 && kind !== 'share') { var ul = el('ul', 'rj-key'); names.forEach(function (n, i) { var li = el('li'), c = el('i'); c.style.setProperty('--c', 'var(--c' + (i % 4 + 1) + ')'); li.append(c, n); ul.appendChild(li); }); cap.after(ul); }
    var fmt = function (n) { return (+n).toLocaleString(lang(fig)) + unit; };
    function hint(x, y, lines) { tip.textContent = ''; lines.forEach(function (l, i) { tip.appendChild(el(i ? 'div' : 'b', '', l)); }); tip.hidden = false; var r = svg.getBoundingClientRect(), f = fig.getBoundingClientRect(), w = tip.offsetWidth; tip.style.left = Math.max(8, Math.min(f.width - w - 8, r.left - f.left + x - w / 2)) + 'px'; tip.style.top = Math.max(4, r.top - f.top + y - tip.offsetHeight - 14) + 'px'; }
    function lines(r) { return [r.name].concat(many ? heads.map(function (h, i) { return h + ': ' + fmt(r.v[i]); }) : [fmt(r.v[0])]); }
    var was = 0;
    function draw() {
      var W = svg.clientWidth || fig.clientWidth - 48; if (!(W > 0) || W === was) return; was = W; svg.textContent = ''; var H = kind === 'share' ? 0 : Math.min(300, Math.max(210, W * .42)), n = rows.length;
      if (kind === 'share') {
        var sum = rows.reduce(function (a, r) { return a + r.v[0]; }, 0), R = Math.min(100, W / 2 - 4), side = W > 420, cx = R + 2, cy = R + 2, a0 = -Math.PI / 2, rowsH = rows.length * 34; H = side ? Math.max(2 * R + 4, rowsH) : 2 * R + 24 + rowsH; if (!side) cx = W / 2;
        rows.forEach(function (r, i) { var a1 = a0 + r.v[0] / sum * Math.PI * 2, big = a1 - a0 > Math.PI ? 1 : 0, p = function (rad, a) { return (cx + rad * Math.cos(a)).toFixed(2) + ' ' + (cy + rad * Math.sin(a)).toFixed(2); }, seg = shape(svg, 'path', { d: 'M' + p(R, a0) + 'A' + R + ' ' + R + ' 0 ' + big + ' 1 ' + p(R, a1) + 'L' + p(R * .62, a1) + 'A' + R * .62 + ' ' + R * .62 + ' 0 ' + big + ' 0 ' + p(R * .62, a0) + 'Z', fill: 'var(--c' + (i % 4 + 1) + ')', stroke: 'var(--rj-surface)', 'stroke-width': 2 }), mid = (a0 + a1) / 2; a0 = a1; seg.addEventListener('pointermove', function () { hint(cx + R * .8 * Math.cos(mid), cy + R * .8 * Math.sin(mid), [r.name, fmt(r.v[0]) + ', ' + Math.round(r.v[0] / sum * 100) + '%']); });
          var lx = side ? 2 * R + 40 : 0, ly = side ? (H - rowsH) / 2 + i * 34 + 22 : 2 * R + 24 + i * 34 + 22; shape(svg, 'rect', { x: lx, y: ly - 12, width: 14, height: 14, rx: 4, fill: 'var(--c' + (i % 4 + 1) + ')' }); shape(svg, 'text', { x: lx + 24, y: ly, 'class': 'is-strong' }, Math.round(r.v[0] / sum * 100) + '%'); shape(svg, 'text', { x: lx + 74, y: ly }, r.name); });
        shape(svg, 'text', { x: cx, y: cy + 6, 'text-anchor': 'middle', 'class': 'is-strong' }, fmt(sum)); svg.setAttribute('height', H); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); return;
      }
      var top = nice(Math.max.apply(null, rows.map(function (r) { return kind === 'stack' ? r.v.reduce(function (a, b) { return a + b; }, 0) : Math.max.apply(null, r.v); }))), dip = kind === 'line' ? Math.min.apply(null, rows.map(function (r) { return Math.min.apply(null, r.v); })) : 0, low = dip < 0 ? -nice(-dip) : 0, L = Math.max.apply(null, [fmt(top).length, low ? fmt(low).length : 0, 2]) * 8.6 + 12, ends = kind === 'line' && many, Rr = ends && W > 460 ? Math.max.apply(null, heads.map(function (h) { return h.length; })) * 8 + 16 : 16, B = 34, T = 22, y = function (v) { return H - B - (v - low) / (top - low) * (H - B - T); }, band = (W - L - Rr) / n, x = function (i) { return kind === 'line' ? L + 8 + (n > 1 ? i * (W - L - Rr - 16) / (n - 1) : 0) : L + band * (i + .5); };
      (low ? [low, low / 2, 0, top] : [0, top / 2, top]).forEach(function (f) { shape(svg, 'line', { x1: L, x2: W - Rr, y1: y(f), y2: y(f), stroke: f ? 'var(--rj-line)' : 'var(--rj-line-strong)' }); shape(svg, 'text', { x: L - 10, y: y(f) + 5, 'text-anchor': 'end' }, fmt(f)); });
      var widest = Math.max.apply(null, rows.map(function (r) { return r.name.length; })) * 8.6 + 8, step = Math.max(1, Math.ceil(widest / (kind === 'line' ? (W - L - Rr) / Math.max(1, n - 1) : band)));
      rows.forEach(function (r, i) { if (i % step === 0 && !(kind === 'line' && step > 1 && n - 1 - i < step && i !== n - 1)) shape(svg, 'text', { x: x(i), y: H - 10, 'text-anchor': 'middle' }, r.name); });
      if (kind === 'line') {
        var guide = shape(svg, 'line', { y1: T, y2: H - B, stroke: 'var(--rj-line-strong)', visibility: 'hidden' }), last = [];
        heads.forEach(function (h, s) {
          var pts = rows.map(function (r, i) { return x(i).toFixed(1) + ' ' + y(r.v[s]).toFixed(1); }), c = 'var(--c' + (s % 4 + 1) + ')'; if (!many) shape(svg, 'path', { d: 'M' + pts.join('L') + 'L' + x(n - 1) + ' ' + y(0) + 'L' + x(0) + ' ' + y(0) + 'Z', fill: c, opacity: .1 });
          shape(svg, 'path', { d: 'M' + pts.join('L'), fill: 'none', stroke: c, 'stroke-width': 2.5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }); var v = rows[n - 1].v[s]; shape(svg, 'circle', { cx: x(n - 1), cy: y(v), r: 5, fill: c, stroke: 'var(--rj-surface)', 'stroke-width': 2 }); last.push([y(v), h, v]);
        });
        if (ends && Rr > 16) { last.sort(function (a, b) { return a[0] - b[0]; }); var ly = -99; last.forEach(function (l) { ly = Math.max(l[0] + 5, ly + 19); shape(svg, 'text', { x: W - Rr + 6, y: ly, 'class': 'is-strong' }, l[1]); }); } else if (!many) rows.forEach(function (r, i) { if (n > 5 && i < n - 1) return; if (i < n - 1) shape(svg, 'circle', { cx: x(i), cy: y(r.v[0]), r: 5, fill: 'var(--c1)', stroke: 'var(--rj-surface)', 'stroke-width': 2 }); if (!i && (r.v[0] === low || !r.v[0])) return; /* the axis says it */ shape(svg, 'text', { x: i ? x(i) : x(i) + 12, y: y(r.v[0]) - 12, 'text-anchor': i === n - 1 ? 'end' : i ? 'middle' : 'start', 'class': 'is-strong' }, fmt(r.v[0])); });
        svg.onpointermove = function (e) { var r = svg.getBoundingClientRect(), i = Math.max(0, Math.min(n - 1, Math.round((e.clientX - r.left - x(0)) / ((x(n - 1) - x(0)) / Math.max(1, n - 1))))); guide.setAttribute('x1', x(i)); guide.setAttribute('x2', x(i)); guide.setAttribute('visibility', 'visible'); hint(x(i), Math.min.apply(null, rows[i].v.map(y)), lines(rows[i])); };
      } else {
        var k = kind === 'stack' ? 1 : heads.length, bw = Math.min(28, (band - 12) / k - 2), bestV = Math.max.apply(null, rows.map(function (r) { return r.v[0]; }));
        rows.forEach(function (r, i) {
          var base = 0; r.v.forEach(function (v, s) { var c = 'var(--c' + (s % 4 + 1) + ')', px = kind === 'stack' ? x(i) - bw / 2 : x(i) - (bw + 2) * k / 2 + s * (bw + 2) + 1, y1 = y(base + v), y0 = y(base) - (kind === 'stack' && base ? 2 : 0), rr = kind !== 'stack' || s === r.v.length - 1 ? Math.min(4, Math.max(0, y0 - y1)) : 0; if (kind === 'stack') base += v; if (y0 - y1 > 0) shape(svg, 'path', { d: 'M' + px + ' ' + y0 + 'V' + (y1 + rr) + 'q0 -' + rr + ' ' + rr + ' -' + rr + 'H' + (px + bw - rr) + 'q' + rr + ' 0 ' + rr + ' ' + rr + 'V' + y0 + 'Z', fill: !many && fig.hasAttribute('data-key') && v !== bestV ? 'color-mix(in oklab,' + c + ' 40%,var(--rj-surface-2))' : c }); });
          if (!many && (n < 9 || r.v[0] === bestV)) shape(svg, 'text', { x: x(i), y: y(r.v[0]) - 8, 'text-anchor': 'middle', 'class': 'is-strong' }, fmt(r.v[0]));
          var hit = shape(svg, 'rect', { x: L + band * i, y: T, width: band, height: H - B - T, fill: 'transparent' }); hit.addEventListener('pointermove', function () { hint(x(i), y(kind === 'stack' ? base : Math.max.apply(null, r.v)), lines(r)); });
        });
      }
      svg.setAttribute('height', H); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    }
    svg.addEventListener('pointerleave', function () { tip.hidden = true; all('line[visibility]', svg).forEach(function (x) { x.setAttribute('visibility', 'hidden'); }); });
    draw(); if (window.ResizeObserver) new ResizeObserver(function () { requestAnimationFrame(draw); }).observe(fig);
  }
  /* .rj-spark[data-values="3 5 4 8"]: a line the size of a word */
  function spark(s) { var v = s.getAttribute('data-values').trim().split(/[\s,]+/).map(Number), lo = Math.min.apply(null, v), hi = Math.max.apply(null, v) || 1, p = v.map(function (n, i) { return (4 + i * 112 / (v.length - 1)).toFixed(1) + ' ' + (28 - (n - lo) / (hi - lo || 1) * 24).toFixed(1); }); s.setAttribute('viewBox', '0 0 120 32'); shape(s, 'path', { d: 'M' + p.join('L'), fill: 'none', stroke: 'var(--rj-c1)', 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }); var e = p[p.length - 1].split(' '); shape(s, 'circle', { cx: e[0], cy: e[1], r: 4, fill: 'var(--rj-c1)' }); }

  function more(x) {
    var each = function (sel, name, fn) { (x.matches && x.matches(sel) ? [x] : []).concat(all(sel, x)).forEach(function (y) { if (once(y, name)) fn(y); }); };
    each('.rj-data', 'Data', dataTable); each('.rj-date', 'Date', dateField); each('.rj-cal', 'Cal', function (c) { if (!c.closest('.rj-date')) calendar(c); }); each('.rj-dual', 'Dual', dual); each('.rj-combo[data-many]', 'Many', many); each('.rj-checks', 'Nest', nested); each('.rj-repeat', 'Repeat', repeat);
    each('[data-mask]', 'Mask', mask); each('[data-ticks]', 'Ticks', ticks); each('.rj-sign', 'Sign', sign); each('.rj-photo', 'Photo', photo); each('.rj-editor', 'Editor', editor); each('.rj-toc', 'Toc', toc); each('.rj-tree', 'Tree', tree); each('.rj-sortable', 'Sort', sortable); each('.rj-splitter', 'Split', splitter);
    each('.rj-gallery', 'Gallery', gallery); each('.rj-edit', 'Edit', edit); each('.rj-prefs', 'Prefs', prefs); each('.rj-cookies', 'Cookies', cookies); each('dialog[data-session]', 'Session', session); each('.rj-plot', 'Plot', plot); each('.rj-spark', 'Spark', spark);
    each('.rj-top', 'Top', function (b) { var f = function () { b.classList.toggle('is-on', scrollY > innerHeight); }; f(); addEventListener('scroll', f, { passive: true }); b.addEventListener('click', function () { scrollTo(0, 0); var h = d.querySelector('h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }); });
    each('[data-offline]', 'Offline', function (b) { var f = function () { b.hidden = navigator.onLine !== false; }; f(); addEventListener('online', f); addEventListener('offline', f); });
    each('[data-share]', 'Share', function (b) { b.addEventListener('click', function () { var o = { title: b.getAttribute('data-title') || d.title, url: b.getAttribute('data-share') || location.href }; if (navigator.share) navigator.share(o).catch(function () { /* closed without sharing */ }); else if (navigator.clipboard) navigator.clipboard.writeText(o.url).then(function () { toast('Address copied'); }, function () { toast('Copy was blocked by the browser'); }); }); });
  }
  d.addEventListener('click', function (e) {
    var t = e.target, x;
    if ((x = t.closest('[data-exit]'))) { e.preventDefault(); d.documentElement.style.visibility = 'hidden'; location.replace(x.getAttribute('data-exit')); }
    else if ((x = t.closest('[data-read-all]'))) { all('.is-new', d.getElementById(x.getAttribute('data-read-all'))).forEach(function (n) { n.classList.remove('is-new'); all('[data-new]', n).forEach(function (y) { y.remove(); }); }); x.disabled = true; fire(x, 'rj-read'); say('All marked as read'); }
    else if ((x = t.closest('[data-answer]'))) { var h = x.closest('.rj-helpful'); fire(h, 'rj-answer', x.getAttribute('data-answer')); h.textContent = ''; var p = el('p', '', h.getAttribute('data-thanks') || 'Thank you.'); p.tabIndex = -1; h.appendChild(p); p.focus(); }
    else if ((x = t.closest('.rj-btns>[aria-pressed]'))) { if (x.parentNode.hasAttribute('data-one')) all('[aria-pressed]', x.parentNode).forEach(function (y) { y.setAttribute('aria-pressed', String(y === x)); }); else x.setAttribute('aria-pressed', String(x.getAttribute('aria-pressed') !== 'true')); fire(x, 'rj-toggle'); }
    else if ((x = t.closest('[data-toast]'))) toast(x.getAttribute('data-toast'), x.hasAttribute('data-undo') ? { label: 'Undo', run: function () { fire(x, 'rj-undo'); toast('Put back'); } } : null);
  });
  /* a dialog with data-hotkey="k" opens with Ctrl or Command and that key */
  d.addEventListener('keydown', function (e) { if (!(e.ctrlKey || e.metaKey) || e.altKey || e.key.length !== 1) return; var x = d.querySelector('dialog[data-hotkey="' + e.key.toLowerCase().replace(/["\\]/g, '') + '"]'); if (x && !x.open) { e.preventDefault(); x.showModal(); } });
  d.addEventListener('rj-pick', function (e) { var o = e.detail && e.detail.getAttribute && e.detail.getAttribute('data-href'); if (o && e.target.closest('.rj-palette')) { e.target.closest('dialog').close(); location.href = o; } });

  function init(el) {
    el = el || d;
    var all = function (sel, e) { return (e.matches && e.matches(sel) ? [e] : []).concat([].slice.call(e.querySelectorAll(sel))); };
    all('.rj-tabs', el).forEach(function (x) { if (once(x, 'Tabs')) tabsBox(x); });
    all('.rj-app', el).forEach(function (x) { if (once(x, 'Panes')) panesBox(x); });
    all('.rj-filters', el).forEach(function (x) { if (once(x, 'Filter')) filterGroup(x); });
    all('.rj-combo', el).forEach(function (x) { if (once(x, 'Combo')) combo(x); });
    all('.rj-drop', el).forEach(function (x) { if (once(x, 'Drop')) drop(x); });
    all('[data-count-of]', el).forEach(function (x) { if (once(x, 'Count')) counter(x); });
    all('.rj-deck[id]', el).forEach(function (x) { if (d.querySelector('[data-deck="' + x.id + '"]') && once(x, 'Deck')) deck(x); });
    all('.rj-grab', el).forEach(function (x) { if (once(x, 'Grab')) grab(x); });
    all('.rj-screen[data-views]', el).forEach(function (x) { if (once(x, 'Views')) screens(x); });
    all('.rj-tools[role="toolbar"]', el).forEach(function (x) { if (once(x, 'Tools')) all('button', x).forEach(function (b, i) { b.tabIndex = i ? -1 : 0; }); });
    all('.rj-range', el).forEach(function (x) { if (once(x, 'Range')) { var o = d.querySelector('output[for="' + x.id + '"]'), say = function () { if (o) o.textContent = x.value + (o.getAttribute('data-unit') || ''); }; x.addEventListener('input', say); say(); } });
    all('.rj-appbar', el).forEach(function (x) { if (once(x, 'Bar')) { var u = function () { x.classList.toggle('is-under', scrollY > 8); }; u(); addEventListener('scroll', u, { passive: true }); } });
    all('form[data-check]', el).forEach(function (x) { if (once(x, 'Check')) checkForm(x); });
    more(el);
    setTheme(root.getAttribute('data-theme'));
    /* white text on the bar only at the very top, where plum is behind it */
    all('.rj-nav--on-hero', el).forEach(function (nav) {
      if (!once(nav, 'Hero')) return;
      var past = function () { nav.classList.toggle('is-past', scrollY > 24); };
      past(); addEventListener('scroll', past, { passive: true });
    });
  }

  function menu(nav, open) { nav.classList.toggle('is-open', open); var b = nav.querySelector('.rj-menu-btn'); if (b) b.setAttribute('aria-expanded', String(open)); }
  d.addEventListener('click', function (e) {
    var t = e.target, x;
    all('.rj-nav.is-open').forEach(function (nav) { if (!nav.contains(t) || t.closest('.rj-nav li a')) menu(nav, false); });
    if ((x = t.closest('.rj-menu-btn'))) { x = x.closest('.rj-nav'); menu(x, !x.classList.contains('is-open')); }
    else if ((x = t.closest('.rj-theme-btn'))) { var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'; setTheme(next); try { localStorage.setItem(KEY, next); } catch (err) { /* private mode */ } }
    else if ((x = t.closest('[data-dialog]'))) { d.getElementById(x.getAttribute('data-dialog')).showModal(); }
    else if ((x = t.closest('dialog [data-close]'))) { x.closest('dialog').close(); }
    else if (t.matches('dialog.rj-dialog,dialog.rj-sheet')) { var r = t.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) t.close(); }
    else if ((x = t.closest('[data-copy]'))) {
      navigator.clipboard ? navigator.clipboard.writeText(x.getAttribute('data-copy') || location.href).then(function () { toast('Copied'); }, function () { toast('Copy was blocked by the browser'); }) : toast('Copy was blocked by the browser');
    }
  });
  d.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') all('.rj-nav.is-open').forEach(function (nav) { menu(nav, false); nav.querySelector('.rj-menu-btn').focus(); });
  });

  /* a link to something folded away opens it first */
  function fromHash() {
    var id; try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) { return; }
    var t = id && show(id); if (t) setTimeout(function () { (t.getAttribute('role') === 'tabpanel' && t.closest('.rj-tabs') || t).scrollIntoView(); /* straight there: sliding past everything in between feels like a page that slips */
      if (d.activeElement === t) t.blur(); /* the browser focuses a panel it was sent to; a ring round the whole view helps nobody */ }, 30);
  }
  addEventListener('hashchange', fromHash);

  /* paper has no buttons: print with every fold open, then put it back */
  var shut = [];
  addEventListener('beforeprint', function () { shut = all('details:not([open])').map(function (x) { var name = x.getAttribute('name'); x.removeAttribute('name'); return [x, name]; }); shut.forEach(function (s) { s[0].open = true; }); });
  addEventListener('afterprint', function () { shut.forEach(function (s) { s[0].open = false; if (s[1]) s[0].setAttribute('name', s[1]); }); shut = []; });

  /* for React, Vue, Angular and anything else that adds markup later: RJ.watch() wires up new parts by itself */
  var eye; function watch() { if (eye || !window.MutationObserver) return; eye = new MutationObserver(function (l) { l.forEach(function (m) { [].forEach.call(m.addedNodes, function (x) { if (x.nodeType === 1 && x.isConnected && x.id !== 'rj-say') init(x); }); }); }); eye.observe(d.body, { childList: true, subtree: true }); }
  window.RJ = { init: init, watch: watch, toast: toast, fieldError: fieldError, clearError: clearError, show: show, tour: tour, say: say, look: look };
  function start() { init(); fromHash(); if (root.hasAttribute('data-watch')) watch(); }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', start); else start();
})();
