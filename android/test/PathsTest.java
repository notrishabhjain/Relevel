package com.aifromzero.app;

/** Checks the rules that decide which packed file answers which address (Paths.java). Plain JVM: run by tools/apk-test.mjs. */
public final class PathsTest {
    private static int pass, fail;

    private static void ok(boolean c, String what) {
        if (c) { pass++; System.out.println("  ok   " + what); }
        else { fail++; System.out.println("  FAIL " + what); }
    }

    private static String j(String[] a) {
        if (a == null) return "null";
        StringBuilder b = new StringBuilder("[");
        for (int i = 0; i < a.length; i++) b.append(i > 0 ? "," : "").append(a[i]);
        return b.append("]").toString();
    }

    public static void main(String[] args) {
        String H = Paths.HOST;
        ok(j(Paths.candidates(H, "/app/")).equals("[site/app/index.html]"), "a folder address opens its index page");
        ok(j(Paths.candidates(H, "/")).equals("[site/index.html]"), "the root opens the site's own index");
        ok(j(Paths.candidates(H, "/book/01-the-number-in-the-chat.html")).equals("[site/book/01-the-number-in-the-chat.html]"), "a page address is that file");
        ok(j(Paths.candidates(H, "/worksheet")).equals("[site/worksheet,site/worksheet/index.html]"), "an address with no dot is tried as a file, then as a folder");
        ok(j(Paths.candidates(H, "/api/health")).equals("[" + Paths.API + "]"), "the backend's addresses get the quick no-backend answer");
        ok(Paths.candidates(H, "/../secrets").length == 0 && Paths.candidates(H, "/app/..%2f").length == 0 || Paths.candidates(H, "/app/../x").length == 0, "no address climbs out of the packed site");
        ok(Paths.candidates("example.com", "/app/") == null, "another website is not answered from the app");
        ok(j(Paths.candidates("cdn.jsdelivr.net", "/pyodide/v0.27.7/full/pyodide.asm.wasm")).equals("[site/pyodide/pyodide.asm.wasm]"), "Python from the CDN comes from the app's copy");
        ok(Paths.candidates("cdn.jsdelivr.net", "/npm/some-lib@1/x.js") == null, "other CDN files are left to the network");
        ok(Paths.safeHash("#/ch/a3#sec-label-every-line").equals("#/ch/a3#sec-label-every-line"), "the focus card may open a chapter section");
        ok(Paths.safeHash("https://evil.example/").equals("#/focus") && Paths.safeHash("#/x\"><script>").equals("#/focus") && Paths.safeHash(null).equals("#/focus"), "but nothing outside the app, and nothing with markup");
        ok(Paths.candidates("APPASSETS.ANDROIDPLATFORM.NET", "/app/") != null, "the host is matched without regard to case");
        ok(Paths.mime("site/pyodide/pyodide.asm.wasm").equals("application/wasm"), "WebAssembly is sent as application/wasm, so it can stream");
        ok(Paths.mime("site/fonts/newsreader-latin-opsz-normal.woff2").equals("font/woff2"), "fonts are sent as fonts");
        ok(Paths.mime("site/app/index.html").equals("text/html") && "utf-8".equals(Paths.encoding("text/html")), "pages are UTF-8 HTML");
        ok(Paths.encoding("image/png") == null && "utf-8".equals(Paths.encoding("application/json")), "binary files have no text encoding, JSON does");
        String html = Paths.withToken("<!doctype html><html><head><title>x</title></head>", "abc", 1f);
        ok(html.indexOf("<head><script>window.__AIFZ_TOKEN=\"abc\";</script><title>") > 0, "every page of ours carries the bridge token, first thing in the head");
        ok(Paths.withToken("<head>", "a", 1.3f).contains("documentElement.style.fontSize='130%'") && Paths.withToken("<head>", "a", 9f).contains("'150%'") && !html.contains("fontSize"), "the phone's text size reaches the page, within limits");
        ok(Paths.quote("a\"</script>").equals("\"a\\\"\\u003c/script\\u003e\""), "a quoted value cannot close the script it sits in");
        ok(Paths.fileName("../../etc/passwd").equals("_.._etc_passwd") || Paths.fileName("../../etc/passwd").indexOf('/') < 0, "a saved file's name has no folders in it");
        ok(Paths.fileName("").equals("download") && Paths.fileName("notes (1).md").equals("notes _1_.md"), "a saved file always has a plain name");
        java.util.TimeZone ist = java.util.TimeZone.getTimeZone("Asia/Kolkata");
        long noon = 1798093800000L;   /* 24 Dec 2026, 12:00 in India */
        ok(When.next(noon - 60000, 12, 0, ist) == noon, "the daily reminder is set for today while the time is still ahead");
        ok(When.next(noon, 12, 0, ist) == noon + 86400000L, "and for tomorrow once it has passed");
        ok(Updates.newer(10, 11) && !Updates.newer(11, 11) && !Updates.newer(12, 11), "only a higher version number is offered as an update");
        ok((Updates.BASE + "download/app-2026-12-25.abc1234/ai-from-zero.apk").equals(Updates.apkUrl("2026-12-25.abc1234")), "the update is fetched from its own release");
        ok(Updates.apkUrl("../../evil") == null && Updates.apkUrl("a b") == null && Updates.apkUrl(null) == null, "a version name cannot steer the address elsewhere");
        ok(!Updates.sha256("abc") && !Updates.sha256(null), "a release with no proper checksum is ignored");
        System.out.println(pass + " passed, " + fail + " failed");
        if (fail > 0) System.exit(1);
    }
}
