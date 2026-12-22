/* Inside the Android app, the site is served from the app's own address, which
   has no server behind it. This sends the calls that sign-in and sync need to
   the real site, carrying the session token the app keeps (see src/remote.js,
   "device sign-in") as a bearer header instead of a cookie.

   Only the account endpoints go: not the course content (the app has its own
   copy) and not the model relay. Offline, or before sign-in, a call just
   fails and the pages carry on with the progress kept on the phone.
   In a browser this file does nothing at all. */
(function () {
  'use strict';
  if (!/AIFZApp\//.test(navigator.userAgent || '') || window.__aifzApi) return;
  var BASE = 'https://aifromzero.vercel.app', TOKEN = 'aifz.token';
  if (BASE.indexOf('__') >= 0) return;                 // not built with an address: leave fetch alone
  window.__aifzApi = true;
  window.AIFZ_SITE = BASE;
  window.AIFZ_API = { base: BASE, tokenKey: TOKEN };
  var ACCOUNT = /^\/api\/(health|me|state|history|restore|plan|plan-status|auth\/(login|logout))$/;
  var real = window.fetch;
  window.fetch = function (input, init) {
    try {
      var url = new URL(typeof input === 'string' ? input : (input && input.url) || String(input), location.href);
      if (url.origin === location.origin && ACCOUNT.test(url.pathname)) {
        var h = new Headers((init && init.headers) || (typeof input !== 'string' && input && input.headers) || {});
        var t = null; try { t = localStorage.getItem(TOKEN); } catch (e) { }
        if (t) h.set('authorization', 'Bearer ' + t);
        var o = {}; for (var k in (init || {})) o[k] = init[k];
        o.headers = h; o.credentials = 'omit'; o.mode = 'cors';
        return real.call(window, BASE + url.pathname + url.search, o);
      }
    } catch (e) { }
    return real.apply(this, arguments);
  };
})();
