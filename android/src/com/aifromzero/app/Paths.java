package com.aifromzero.app;

import java.util.Locale;

/**
 * Which file inside the app answers a request. Plain Java with no Android
 * classes, so android/test/PathsTest.java can check every rule on a normal JVM.
 *
 * The whole site is packed into the app under assets/site/, and the WebView
 * loads it from https://appassets.androidplatform.net/, an address Android
 * reserves for exactly this (it never reaches the internet). So:
 *   /app/            -> site/app/index.html
 *   /book/01-x.html  -> site/book/01-x.html
 *   /worksheet       -> site/worksheet, then site/worksheet/index.html
 *   /api/...         -> no backend in the app: a quick "not here" answer
 * and Python, which the site asks for from its CDN when online, comes from
 * site/pyodide/ inside the app instead.
 */
final class Paths {
    static final String HOST = "appassets.androidplatform.net";
    static final String ORIGIN = "https://" + HOST;
    static final String HOME = ORIGIN + "/app/";
    /** The answer for /api/...: the app has no server, and the site falls back to this phone. */
    static final String API = "#api";

    private Paths() { }

    /**
     * The files to try, in order, for one request; an empty array for a
     * request of ours that can never be answered; null when the request is not
     * ours and may go to the network.
     */
    static String[] candidates(String host, String path) {
        if (host == null) return null;
        host = host.toLowerCase(Locale.ROOT);
        if (path == null || path.isEmpty()) path = "/";
        if (HOST.equals(host)) {
            if (!safe(path)) return new String[0];
            if (path.startsWith("/api/") || path.equals("/api")) return new String[] { API };
            String p = path.substring(1);
            if (p.isEmpty() || p.endsWith("/")) return new String[] { "site/" + p + "index.html" };
            String last = p.substring(p.lastIndexOf('/') + 1);
            if (last.indexOf('.') < 0) return new String[] { "site/" + p, "site/" + p + "/index.html" };
            return new String[] { "site/" + p };
        }
        /* Python from the CDN: https://cdn.jsdelivr.net/pyodide/v0.27.7/full/<file> */
        if ("cdn.jsdelivr.net".equals(host) && path.startsWith("/pyodide/v")) {
            int i = path.indexOf("/full/");
            if (i < 0 || !safe(path)) return null;
            String f = path.substring(i + 6);
            if (f.isEmpty() || f.indexOf('/') >= 0) return null;
            return new String[] { "site/pyodide/" + f };
        }
        return null;
    }

    /** No way out of the app's files: no "..", no backslashes, no empty segments that hide them. */
    static boolean safe(String path) {
        return path.startsWith("/") && path.indexOf("..") < 0 && path.indexOf('\\') < 0 && path.indexOf('\0') < 0;
    }

    static String mime(String asset) {
        int dot = asset.lastIndexOf('.');
        String e = dot < 0 ? "" : asset.substring(dot + 1).toLowerCase(Locale.ROOT);
        switch (e) {
            case "html": case "htm": return "text/html";
            case "js": case "mjs": return "text/javascript";
            case "css": return "text/css";
            case "json": case "map": return "application/json";
            case "webmanifest": return "application/manifest+json";
            case "svg": return "image/svg+xml";
            case "png": return "image/png";
            case "jpg": case "jpeg": return "image/jpeg";
            case "webp": return "image/webp";
            case "gif": return "image/gif";
            case "ico": return "image/x-icon";
            case "woff2": return "font/woff2";
            case "woff": return "font/woff";
            case "ttf": return "font/ttf";
            case "wasm": return "application/wasm";
            case "zip": case "whl": return "application/zip";
            case "csv": return "text/csv";
            case "txt": case "md": return "text/plain";
            case "xml": return "application/xml";
            case "mp3": return "audio/mpeg";
            case "ogg": case "opus": return "audio/ogg";
            case "m4a": return "audio/mp4";
            case "pdf": return "application/pdf";
            default: return "application/octet-stream";
        }
    }

    /** Text types are sent as UTF-8; everything else as bytes. */
    static String encoding(String mime) {
        return mime.startsWith("text/") || mime.endsWith("json") || mime.endsWith("+xml") || mime.equals("application/xml")
            || mime.equals("text/javascript") ? "utf-8" : null;
    }

    /** The token goes into every page of ours, so only our pages can use the app's bridge. */
    /** The focus card opens an in-app address such as #/ch/a3#sec-x, never anything that could load another page. */
    static String safeHash(String h) {
        if (h == null || !h.matches("#/[A-Za-z0-9_#/?=&%.\\-]{0,200}")) return "#/focus";
        return h;
    }

    /** Also the phone's own text size: the pages are laid out in rem, so they grow with the root size and wrap where they must. */
    static String withToken(String html, String token, float textScale) {
        int percent = Math.round(100 * Math.max(0.85f, Math.min(1.5f, textScale)));
        String tag = "<script>window.__AIFZ_TOKEN=" + quote(token) + ";"
            + (percent == 100 ? "" : "document.documentElement.style.fontSize='" + percent + "%';") + "</script>";
        int i = html.toLowerCase(Locale.ROOT).indexOf("<head>");
        return i < 0 ? tag + html : html.substring(0, i + 6) + tag + html.substring(i + 6);
    }

    static String quote(String s) {
        StringBuilder b = new StringBuilder("\"");
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c == '"' || c == '\\') b.append('\\').append(c);
            else if (c < 32 || c == '<' || c == '>') b.append(String.format(Locale.ROOT, "\\u%04x", (int) c));
            else b.append(c);
        }
        return b.append('"').toString();
    }

    /** A file name that is safe to show and to save: letters, digits, dot, dash, underscore and space. */
    static String fileName(String name) {
        String s = name == null ? "" : name.replaceAll("[^A-Za-z0-9._ -]", "_").trim();
        while (s.startsWith(".")) s = s.substring(1);
        if (s.length() > 120) s = s.substring(s.length() - 120);
        return s.isEmpty() ? "download" : s;
    }
}
