/* The app shell (Dec 2026): one app for every module.

   Inside the Android app (android/, which adds "AIFZApp/<version>" to the
   browser's user agent) the course, the story book, the worksheet and the plan
   are one app, so every page gets the same bottom bar: Today, Course, Story,
   Worksheet and More. More opens a sheet with the rest: the plan, practice,
   the labs, the glossary, your project, notes, backups and the language.

   The same file also makes the web pages behave like an app there:
   - downloads (backups, notes, CSV, notebooks) go through the app, because a
     WebView cannot save a blob: link by itself;
   - "Save as PDF" prints through Android's print service;
   - the phone's Back button closes the sheet before it leaves the page.

   In a browser this file does nothing at all. */
(function () {
  'use strict';
  var UA = navigator.userAgent || '';
  if (!/AIFZApp\//.test(UA) || window.__aifzDock) return;
  window.__aifzDock = true;
  var root = document.documentElement;
  var NATIVE = window.AIFZAndroid || null;
  var VERSION = (UA.match(/AIFZApp\/([\w.\-]+)/) || [])[1] || '';
  window.AIFZ_APP = { version: VERSION, native: !!NATIVE };
  root.classList.add('aifz-app');

  /* the language: Hinglish pages live under /hi/; the app keeps it in its store */
  function lang() {
    if (/\/hi\//.test(location.pathname)) return 'hi';
    try { var s = JSON.parse(localStorage.getItem('aifz2027') || 'null'); if (s && s.lang === 'hi') return 'hi'; } catch (e) { }
    return 'en';
  }
  var L = {
    en: { today: 'Today', course: 'Course', story: 'Story', worksheet: 'Worksheet', more: 'More',
      plan: 'The plan', practice: 'Practice', labs: 'Labs', glossary: 'Glossary', project: 'Your project',
      interview: 'Interview', notes: 'My notes', data: 'Backups', language: 'Language', look: 'Look', paths: 'Paths by goal',
      listen: 'Listen', offline: 'Works offline: every chapter, story, lab and Python are on this phone.', version: 'Version',
      latest: 'Get the latest app', check: 'Check for updates', close: 'Close', saved: 'Saved', nav: 'Main sections' },
    hi: { today: 'Aaj', course: 'Course', story: 'Kahani', worksheet: 'Worksheet', more: 'Aur',
      plan: 'Plan', practice: 'Practice', labs: 'Labs', glossary: 'Glossary', project: 'Aapka project',
      interview: 'Interview', notes: 'Mere notes', data: 'Backup', language: 'Bhasha', look: 'Look', paths: 'Goal se path',
      listen: 'Suniye', offline: 'Offline chalta hai: har chapter, kahani, lab aur Python isi phone par hai.', version: 'Version',
      latest: 'Naya app lijiye', check: 'Update dekhein', close: 'Band kijiye', saved: 'Save ho gaya', nav: 'Mukhya hisse' }
  };
  var lg = lang(), T = L[lg];
  var IC = {
    today: 'M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
    course: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14',
    story: 'M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5zM5 19.5A1.5 1.5 0 0 0 6.5 21H19M9 7h6',
    worksheet: 'M10 6h10M10 12h10M10 18h10M4 6l1.2 1.2L7.5 5M4 12l1.2 1.2L7.5 11M4 18l1.2 1.2L7.5 17',
    more: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
    plan: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
    practice: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 4a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 4a1 1 0 1 0 0 2 1 1 0 0 0 0-2z',
    labs: 'M9 3h6M10 3v6l-5.5 9.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3M7 15h10',
    glossary: 'M5 19 10.5 5h1L17 19M7.3 14h7.4',
    project: 'M12 3c3.5 2 5 5.5 5 9l-2 3H9l-2-3c0-3.5 1.5-7 5-9zM9 15l-2 4 3-1M15 15l2 4-3-1M12 9.5a1.2 1.2 0 1 0 0 .01',
    interview: 'M4 5h16v10H9l-5 4z',
    notes: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
    data: 'M7 4v13M4 14l3 3 3-3M17 20V7M14 10l3-3 3 3',
    language: 'M4 5h9M8.5 3v2M6 5c1 4 3.5 6.5 7 8M11 5c-1 4-3.5 6.5-7 8M14 21l3.5-8 3.5 8M15.2 18h4.6',
    look: 'M12 3a9 9 0 1 0 0 18c1.7 0 2-1.2 1.3-2.2-.8-1.2 0-2.8 1.5-2.8H17a4 4 0 0 0 4-4c0-5-4-9-9-9zM7.500 12v.01M9.500 8v.01M14.500 8v.01',
    paths: 'M5 19c4 0 4-6 8-6s4-6 8-6M5 19a2 2 0 1 0 0 .01M19 7a2 2 0 1 0 0 .01',
    listen: 'M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v6H4zM17 14h3v6h-3z'
  };
  function svg(k) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + IC[k] + '"/></svg>'; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  var BOOK = lg === 'hi' ? '/book/hi/' : '/book/', WS = lg === 'hi' ? '/worksheet/hi/' : '/worksheet/';
  var TABS = [['today', '/app/#/'], ['course', '/app/#/start'], ['story', BOOK], ['worksheet', WS], ['more', null]];
  var SHEET = [['listen', '/app/#/listen'], ['plan', lg === 'hi' ? '/plan/hi/' : '/plan/'], ['practice', '/app/#/practice'], ['labs', '/app/#/labs'], ['glossary', '/app/#/glossary'],
    ['project', '/app/#/project'], ['interview', '/app/#/interview'], ['notes', '/app/#/notebook'], ['paths', '/app/#/paths'],
    ['data', '/app/#/data'], ['language', '/app/#/language'], ['look', '/app/#/look']];

  function current() {
    var p = location.pathname, h = location.hash || '';
    if (/^\/book\//.test(p)) return 'story';
    if (/^\/worksheet\//.test(p)) return 'worksheet';
    if (/^\/plan\//.test(p)) return 'more';
    if (!h || h === '#' || h === '#/') return 'today';
    if (/^#\/(start|library|ch\/|paths|later)/.test(h)) return 'course';
    return 'more';
  }

  /* light or dark comes with the page's own tokens */
  /* the design system asks for 48px on Android, whatever spacing was chosen */
  var CSS = 'html.aifz-app.aifz-app{--rj-tap:48px;--rj-tap-l:48px}:root{--dk-bg:var(--rj-glass);--dk-sheet:var(--rj-surface);--dk-ink:var(--rj-text);--dk-mute:var(--rj-muted);--dk-pill:var(--rj-accent-soft);--dk-acc:var(--rj-accent);--dk-rule:var(--rj-line);--dk-tile:var(--rj-bg);--dk-h:64px}' +
    'html.aifz-app body{padding-bottom:calc(var(--dk-h) + env(safe-area-inset-bottom,0px))!important}' +
    'html.aifz-app .nextbar,html.aifz-app .player,html.aifz-app .lbar{bottom:calc(var(--dk-h) + env(safe-area-inset-bottom,0px))!important}' +
    'html.aifz-app .to-top{bottom:calc(var(--dk-h) + 1rem + env(safe-area-inset-bottom,0px))!important}' +
    'html.aifz-app .cheer{bottom:calc(var(--dk-h) + 1.2rem + env(safe-area-inset-bottom,0px))!important}' +
    'html.aifz-app [data-install],html.aifz-app .acct,html.aifz-app #ws-acct{display:none!important}' +
    '.aifz-dock{position:fixed;left:0;right:0;bottom:0;z-index:45;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));height:var(--dk-h);padding:0 4px env(safe-area-inset-bottom,0px);box-sizing:content-box;background:var(--dk-bg);-webkit-backdrop-filter:saturate(1.4) blur(14px);backdrop-filter:saturate(1.4) blur(14px);border-top:1px solid var(--dk-rule);box-shadow:none}' +
    '.aifz-dock a,.aifz-dock button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-width:0;padding:0;border:0;background:none;color:var(--dk-mute);font:600 clamp(11px,.75rem,13px)/1.15 var(--rj-font);letter-spacing:-.01em;text-decoration:none;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '.aifz-dock .dk-ic{display:grid;place-items:center;width:min(58px,100%);height:30px;border-radius:var(--rj-r-pill);transition:background .2s,color .2s}' +
    '.aifz-dock svg,.aifz-sheet svg{width:23px;height:23px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}' +
    '.aifz-dock .on{color:var(--dk-ink)}.aifz-dock .on .dk-ic{background:var(--dk-pill);color:var(--dk-acc)}' +
    '.aifz-dock a:focus-visible,.aifz-dock button:focus-visible,.aifz-sheet a:focus-visible,.aifz-sheet button:focus-visible{outline:3px solid var(--dk-acc);outline-offset:2px;border-radius:var(--rj-r-l)}' +
    '.aifz-dock .dk-l{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.aifz-sheet{position:fixed;inset:0;z-index:95;display:flex;align-items:flex-end;justify-content:center;background:var(--rj-backdrop);opacity:0;pointer-events:none;transition:opacity .2s}' +
    '.aifz-sheet.open{opacity:1;pointer-events:auto}' +
    '.aifz-sheet .dk-pan{width:100%;max-width:560px;max-height:85vh;overflow:auto;box-sizing:border-box;background:var(--dk-sheet);color:var(--dk-ink);border-radius:var(--rj-r-xl) var(--rj-r-xl) 0 0;padding:8px 16px calc(18px + env(safe-area-inset-bottom,0px));transform:translateY(100%);transition:transform .26s cubic-bezier(.2,.8,.2,1);font:400 var(--rj-t-s)/1.4 var(--rj-font)}' +
    '.aifz-sheet.open .dk-pan{transform:none}' +
    '.aifz-sheet .dk-grab{width:42px;height:4px;border-radius:var(--rj-r-s);background:var(--dk-rule);margin:var(--rj-s1) auto var(--rj-s3)}' +
    '.aifz-sheet .dk-head{display:flex;align-items:center;gap:var(--rj-s3);margin:0 2px var(--rj-s3)}' +
    '.aifz-sheet .dk-logo{flex:none;width:42px;height:42px;border-radius:var(--rj-r-l);display:grid;place-items:center;background:var(--rj-accent-soft);color:var(--rj-accent)}' +
    '.aifz-sheet .dk-logo svg{width:24px;height:24px}' +
    '.aifz-sheet .dk-foot .dk-upd{flex-direction:row;font:600 var(--rj-t-s)/1.2 var(--rj-font);color:var(--dk-acc);background:var(--rj-surface-2);border:0;min-height:var(--rj-tap);border-radius:var(--rj-r-pill);padding:var(--rj-s2) var(--rj-s5);cursor:pointer}' +
    '.aifz-sheet .dk-name{font:600 var(--rj-t-m)/1.2 var(--rj-font)}.aifz-sheet .dk-off{font-size:var(--rj-t-s);color:var(--dk-mute);margin-top:2px}' +
    '.aifz-sheet .dk-x{flex:none;margin-left:auto;width:var(--rj-tap);height:var(--rj-tap);border-radius:50%;border:0;background:var(--rj-surface-2);color:var(--dk-ink);font:500 var(--rj-t-l)/1 system-ui;cursor:pointer}' +
    '.aifz-sheet .dk-tiles{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--rj-s2)}' +
    '.aifz-sheet .dk-tile{display:flex;flex-direction:column;align-items:center;gap:var(--rj-s2);padding:var(--rj-s3) var(--rj-s1) var(--rj-s3);border-radius:var(--rj-r-l);background:var(--dk-tile);border:0;min-height:var(--rj-tap);color:var(--dk-ink);text-decoration:none;font:500 var(--rj-t-s)/1.25 var(--rj-font);text-align:center}' +
    '.aifz-sheet .dk-tile .dk-ti{display:grid;place-items:center;width:var(--rj-tap);height:var(--rj-tap);border-radius:var(--rj-r-l);background:var(--rj-accent-soft);color:var(--rj-accent)}' +
    '.aifz-sheet .dk-tile.on{background:var(--rj-accent-soft);color:var(--dk-acc)}' +
    '.aifz-sheet .dk-foot{display:flex;flex-wrap:wrap;justify-content:space-between;gap:var(--rj-s1) var(--rj-s3);margin:var(--rj-s3) 2px 0;font-size:var(--rj-t-s);color:var(--dk-mute)}' +
    '.aifz-sheet .dk-foot a{color:var(--dk-acc);font-weight:600}' +
    '.aifz-toast{position:fixed;left:50%;bottom:calc(var(--dk-h) + 16px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:96;max-width:86vw;padding:var(--rj-s2) var(--rj-s4);border-radius:var(--rj-r-pill);background:var(--rj-accent);color:var(--rj-accent-ink);font:500 var(--rj-t-s)/1.3 var(--rj-font);box-shadow:none}' +
    '@media (min-width:900px){.aifz-dock{left:50%;right:auto;width:560px;transform:translateX(-50%);bottom:12px;border-radius:var(--rj-r-xl);border:1px solid var(--dk-rule);padding-bottom:0}html.aifz-app body{padding-bottom:calc(var(--dk-h) + 24px)!important}}' +
    '@media print{.aifz-dock,.aifz-sheet,.aifz-toast{display:none!important}}' +
    '@media (prefers-reduced-motion:reduce){.aifz-sheet,.aifz-sheet .dk-pan,.aifz-dock .dk-ic{transition:none}}';

  var dock, sheet;
  function build() {
    if (document.querySelector('.aifz-dock')) return;
    var st = document.createElement('style'); st.id = 'aifz-dock-css'; st.textContent = CSS; document.head.appendChild(st);
    dock = document.createElement('nav'); dock.className = 'aifz-dock'; dock.setAttribute('aria-label', T.nav);
    dock.innerHTML = TABS.map(function (t) {
      var inner = '<span class="dk-ic">' + svg(t[0]) + '</span><span class="dk-l">' + esc(T[t[0]]) + '</span>';
      return t[1] ? '<a href="' + t[1] + '" data-tab="' + t[0] + '">' + inner + '</a>' : '<button type="button" data-tab="' + t[0] + '" aria-haspopup="dialog">' + inner + '</button>';
    }).join('');
    document.body.appendChild(dock);
    sheet = document.createElement('div'); sheet.className = 'aifz-sheet'; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-label', T.more);
    sheet.innerHTML = '<div class="dk-pan"><div class="dk-grab"></div><div class="dk-head"><span class="dk-logo">' + svg('paths') + '</span><div><div class="dk-name">AI From Zero</div>' +
      '<div class="dk-off">' + esc(T.offline) + '</div></div><button type="button" class="dk-x" aria-label="' + esc(T.close) + '">×</button></div>' +
      '<div class="dk-tiles">' + SHEET.map(function (t) { return '<a class="dk-tile" href="' + t[1] + '" data-tile="' + t[0] + '"><span class="dk-ti">' + svg(t[0]) + '</span>' + esc(T[t[0]]) + '</a>'; }).join('') + '</div>' +
      '<div class="dk-foot"><span>' + esc(T.version) + ' ' + esc(VERSION) + '</span>' +
      (NATIVE && NATIVE.update ? '<button type="button" class="dk-upd">' + esc(T.check) + '</button>'
        : '<a href="https://github.com/notrishabhjain/Relevel/releases/latest">' + esc(T.latest) + ' ↗</a>') + '</div></div>';
    document.body.appendChild(sheet);
    var upd = sheet.querySelector('.dk-upd');
    if (upd) upd.addEventListener('click', function () { open(false); try { NATIVE.update(window.__AIFZ_TOKEN || ''); } catch (e) { } });
    dock.querySelector('[data-tab="more"]').addEventListener('click', function () { open(true); });
    sheet.addEventListener('click', function (e) { if (e.target === sheet || e.target.closest('.dk-x') || e.target.closest('.dk-tile')) open(false); });
    /* the bar's links are plain page changes: the worksheet's reading panel must not catch them */
    dock.addEventListener('click', function (e) { e.stopPropagation(); });
    sheet.addEventListener('click', function (e) { e.stopPropagation(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && sheet.classList.contains('open')) open(false); });
    mark();
    addEventListener('hashchange', mark);
  }
  function mark() {
    var c = current();
    Array.prototype.forEach.call(dock.querySelectorAll('[data-tab]'), function (a) {
      var on = a.getAttribute('data-tab') === c; a.classList.toggle('on', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    var here = location.pathname + (location.hash || '');
    Array.prototype.forEach.call(sheet.querySelectorAll('[data-tile]'), function (a) { a.classList.toggle('on', here.indexOf(a.getAttribute('href')) === 0); });
  }
  function open(on) {
    sheet.classList.toggle('open', !!on);
    if (on) { var x = sheet.querySelector('.dk-x'); setTimeout(function () { x && x.focus(); }, 60); }
    else { var m = dock.querySelector('[data-tab="more"]'); m && m.focus({ preventScroll: true }); }
  }
  /* the phone's Back button asks the page first (android/MainActivity.java) */
  window.__aifzBack = function () {
    if (sheet && sheet.classList.contains('open')) { open(false); return true; }
    /* then whatever the page itself has open: the app's sidebar, the book's contents */
    try { if (typeof window.__aifzPageBack === 'function' && window.__aifzPageBack()) return true; } catch (e) { }
    return false;
  };

  /* ---- downloads: remember each blob a link is made from, so the app can save it ---- */
  var blobs = {};
  var mk = URL.createObjectURL;
  URL.createObjectURL = function (b) { var u = mk.apply(URL, arguments); try { if (b instanceof Blob) blobs[u] = b; } catch (e) { } return u; };
  function toast(msg) {
    var t = document.createElement('div'); t.className = 'aifz-toast'; t.setAttribute('role', 'status'); t.textContent = msg;
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2600);
  }
  function hand(name, blob) {
    var fr = new FileReader();
    fr.onload = function () {
      var s = String(fr.result), i = s.indexOf(',');
      try { NATIVE.saveFile(window.__AIFZ_TOKEN || '', name, blob.type || 'application/octet-stream', s.slice(i + 1)); } catch (e) { toast(String(e && e.message || e)); }
    };
    fr.readAsDataURL(blob);
  }
  function save(a) {
    if (!NATIVE || !NATIVE.saveFile) return false;
    var href = a.href || '', name = a.getAttribute('download') || href.split('/').pop() || 'download';
    if (blobs[href]) { hand(name, blobs[href]); return true; }
    if (/^(blob|data):/.test(href) || href.indexOf(location.origin + '/') === 0) {
      fetch(href).then(function (r) { return r.blob(); }).then(function (b) { hand(name, b); }).catch(function () { toast('Could not save ' + name); });
      return true;
    }
    return false;
  }
  var click = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () { if (this.hasAttribute('download') && save(this)) return; return click.apply(this, arguments); };
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[download]') : null;
    if (a && save(a)) e.preventDefault();
  }, true);
  window.__aifzSaved = function (name) { toast(T.saved + ': ' + name); };

  /* ---- print: "Save as PDF" goes to Android's print service ---- */
  if (NATIVE && NATIVE.print) window.print = function () { try { NATIVE.print(window.__AIFZ_TOKEN || '', document.title || 'AI From Zero'); } catch (e) { } };

  if (document.body) build(); else document.addEventListener('DOMContentLoaded', build);
})();
