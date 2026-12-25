/* Install the book or the plan as an app of its own. Served as /install.js and
   loaded by every book page and the plan.

   - Registers the site's service worker (scope "/"), which keeps pages for
     reading offline and delivers the 12:00 reminder.
   - Fills any [data-install] button: on Android and desktop Chrome it opens
     the browser's own install prompt; where there is none (iPhone Safari,
     Firefox) it opens short instructions for this phone instead.
   - Hides itself inside the installed app. */
(function () {
  if (window.__aifzInstall) return; window.__aifzInstall = 1;
  var hi = document.body && document.body.getAttribute('data-lang') === 'hi';
  var app = /^\/plan\//.test(location.pathname) ? 'plan' : /^\/worksheet\//.test(location.pathname) ? 'worksheet' : 'book';
  var NAME = { book: 'AFZ Book', plan: 'AI PM Plan', worksheet: 'AFZ Worksheet' }[app];
  var L = hi ? {
    btn: 'App banaiye', title: { book: 'Kitaab ko app ki tarah rakhiye', plan: 'Plan ko app ki tarah rakhiye', worksheet: 'Worksheet ko app ki tarah rakhiye' }[app],
    why: 'Yeh home screen par apne icon ke saath khulta hai, bina address bar ke, aur padhe hue page bina internet ke bhi khulte hain.',
    ios: ['Ise <b>Safari</b> mein kholiye.', '<b>Share</b> button dabaiye (upar teer wala chaukor).', '<b>Add to Home Screen</b> chuniye, phir <b>Add</b>.'],
    and: ['Ise <b>Chrome</b> mein kholiye.', '<b>⋮</b> menu kholiye.', '<b>Install app</b> (ya <b>Add to Home screen</b>) chuniye.'],
    desk: ['<b>Chrome</b> ya <b>Edge</b> mein address bar ke daayein install icon dabaiye, ya menu mein <b>Install</b> chuniye.'],
    sync: 'iPhone par installed app ka storage alag hota hai: app ke andar ek baar sign in kar lijiye, taaki ticks har jagah ek jaise rahein.',
    close: 'Band kijiye', done: 'Yeh app installed hai.',
    have: 'Installed ✓', haveTitle: { book: 'Kitaab ka app pehle se installed hai', plan: 'Plan ka app pehle se installed hai', worksheet: 'Worksheet ka app pehle se installed hai' }[app],
    haveWhy: 'Aap abhi browser mein hain. App kholne ke liye:',
    haveSteps: ['Home screen ya app list mein <b>' + NAME + '</b> dhoondhiye aur use tap kijiye.', 'Ya Chrome ke <b>⋮</b> menu mein <b>Open in app</b> chuniye.'],
    lost: 'App list mein nahi dikh raha? Phone ki Settings → Apps → Chrome → Other permissions mein <b>Home screen shortcuts</b> allow kijiye, phir Chrome ke menu se dobara install kijiye.',
    old: 'Chrome phir bhi “This app is already installed” bole, aur phone par sirf <b>AI From Zero</b> ka app ho? To woh 27 October se pehle ka install hai, jo poori site ko apna maanta tha, kitaab aur plan samet. Use ek baar hataiye (icon ko der tak dabaiye → App info → Uninstall), yeh page reload kijiye aur yahin se install kijiye. Phir AI From Zero ko bhi uske apne page se dobara install kar lijiye. Chaaron app ek hi progress dikhate hain.'
  } : {
    btn: 'Install app', title: { book: 'Keep the book as an app', plan: 'Keep the plan as an app', worksheet: 'Keep the worksheet as an app' }[app],
    why: 'It opens from its own icon on your home screen, without the address bar, and pages you have read open without internet.',
    ios: ['Open this page in <b>Safari</b>.', 'Tap <b>Share</b> (the square with an arrow).', 'Choose <b>Add to Home Screen</b>, then <b>Add</b>.'],
    and: ['Open this page in <b>Chrome</b>.', 'Open the <b>⋮</b> menu.', 'Choose <b>Install app</b> (or <b>Add to Home screen</b>).'],
    desk: ['In <b>Chrome</b> or <b>Edge</b>, use the install icon at the right of the address bar, or choose <b>Install</b> in the menu.'],
    sync: 'On an iPhone an installed app keeps its own storage: sign in once inside the app so your ticks stay the same everywhere.',
    close: 'Close', done: 'This is installed as an app.',
    have: 'Installed ✓', haveTitle: { book: 'The book app is already installed', plan: 'The plan app is already installed', worksheet: 'The worksheet app is already installed' }[app],
    haveWhy: 'You are reading it in the browser right now. To open the app:',
    haveSteps: ['Find <b>' + NAME + '</b> on your home screen or in the app list, and tap it.', 'Or choose <b>Open in app</b> in Chrome’s <b>⋮</b> menu.'],
    lost: 'Not in the app list? In the phone’s Settings → Apps → Chrome → Other permissions, allow <b>Home screen shortcuts</b>, then install again from Chrome’s menu.',
    old: 'Chrome still says “This app is already installed”, and the only app on your phone is <b>AI From Zero</b>? That is an install from before 27 October, which claimed the whole site, the book and the plan included. Remove it once (long-press its icon → App info → Uninstall), reload this page and install from here. Then install AI From Zero again from its own page. All four apps show the same progress.'
  };

  /* Inside the Android app everything is already on the phone: no service
     worker, and no "install" button for an app you are already in. */
  if (/AIFZApp\//.test(navigator.userAgent)) return;
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(function () {});

  var installed = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  var prompt = null;
  /* Installed already, but this is a browser tab: the browser can tell us
     (the manifest names itself in related_applications). Then the button
     says so and explains how to open the app, instead of offering an install
     the browser will refuse with "This app is already installed". */
  var have = false;
  if (!installed && navigator.getInstalledRelatedApps) {
    navigator.getInstalledRelatedApps().then(function (apps) {
      if (apps && apps.length) { have = true; prompt = null; paint(); }
    }).catch(function () {});
  }
  var buttons = function () { return Array.prototype.slice.call(document.querySelectorAll('[data-install]')); };
  var paint = function () {
    buttons().forEach(function (b) {
      b.hidden = installed;
      b.textContent = have ? L.have : L.btn;
      b.classList.toggle('ready', !!prompt && !have);
      b.classList.toggle('have', have);
    });
  };
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); if (!have) { prompt = e; paint(); } });
  /* installed from this tab: the tab stays a tab, so it now "has" the app */
  window.addEventListener('appinstalled', function () { have = true; prompt = null; paint(); });

  var ua = navigator.userAgent || '';
  var platform = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && 'ontouchend' in document) ? 'ios' : /Android/.test(ua) ? 'and' : 'desk';
  function help() {
    var old = document.getElementById('aifz-install'); if (old) { old.remove(); return; }
    var d = document.createElement('div');
    d.id = 'aifz-install'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', L.title);
    var li = function (a) { return a.map(function (x) { return '<li>' + x + '</li>'; }).join(''); };
    d.innerHTML = '<div class="ai-card"><button type="button" class="ai-x" aria-label="' + L.close + '">&times;</button>' +
      (have
        ? '<p class="ai-t">' + L.haveTitle + '</p><p>' + L.haveWhy + '</p><ol>' + li(L.haveSteps) + '</ol>' + (platform === 'and' ? '<p class="ai-n">' + L.lost + '</p>' : '')
        : '<p class="ai-t">' + L.title + '</p><p>' + L.why + '</p><ol>' + li(L[platform]) + '</ol>' + (platform === 'ios' ? '<p class="ai-n">' + L.sync + '</p>' : '')) +
      /* Until 27 Oct 2026 the playbook's app was scoped to the whole site, so
         Chrome counted the book and the plan as part of it: on such a phone the
         browser reports this app as installed and refuses to install it. */
      (platform !== 'ios' ? '<p class="ai-n ai-old">' + L.old + '</p>' : '') +
      '</div>';
    d.addEventListener('click', function (e) { if (e.target === d || e.target.classList.contains('ai-x')) d.remove(); });
    document.body.appendChild(d);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-install]');
    if (!b) return;
    e.preventDefault();
    if (prompt && !have) {
      prompt.prompt();
      prompt.userChoice.then(function (c) { if (c && c.outcome === 'accepted') installed = true; prompt = null; paint(); });
    } else help();
  });

  var css = document.createElement('style');
  css.textContent =
    '#aifz-install{position:fixed;inset:0;z-index:95;background:rgb(9 9 11/.45);display:flex;align-items:flex-end;justify-content:center;padding:12px;padding-bottom:calc(12px + env(safe-area-inset-bottom,0px))}' +
    '#aifz-install .ai-card{position:relative;max-width:26rem;width:100%;background:#F8F8F9;color:#151518;border-radius:14px;padding:16px 18px;font:400 15px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;box-shadow:0 10px 30px rgb(9 9 11/.3)}' +
    '#aifz-install p{margin:0 0 .6rem}#aifz-install ol{margin:0 0 .6rem;padding-left:1.2rem}#aifz-install li{margin:.2rem 0}' +
    '#aifz-install .ai-t{font-weight:600;font-size:16px}#aifz-install .ai-n{font-size:13px;color:#3F3F46}' +
    '#aifz-install .ai-x{position:absolute;top:6px;right:10px;border:0;background:none;font-size:22px;line-height:1;cursor:pointer;color:#3F3F46}' +
    '@media (prefers-color-scheme:dark){#aifz-install .ai-card{background:#18181B;color:#E4E4E7}#aifz-install .ai-n,#aifz-install .ai-x{color:#7696E8}}';
  document.head.appendChild(css);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', paint); else paint();
})();
