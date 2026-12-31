package com.aifromzero.app;

import android.content.res.AssetManager;
import android.net.Uri;
import android.webkit.WebResourceResponse;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.Charset;
import java.util.HashMap;
import java.util.Map;

/**
 * Answers the WebView's requests from the files packed inside the app
 * (see Paths for which file answers which address). Runs on the WebView's
 * own background threads; AssetManager.open is safe to call from them.
 */
final class AssetServer {
    private static final Charset UTF8 = Charset.forName("UTF-8");
    private final AssetManager assets;
    private final String token;
    private final float textScale;

    AssetServer(AssetManager assets, String token, float textScale) {
        this.assets = assets;
        this.token = token;
        this.textScale = textScale;
    }

    /** null: not ours, let the network have it. */
    WebResourceResponse serve(Uri url) {
        if (url == null) return null;
        String scheme = url.getScheme();
        if (scheme == null || !(scheme.equals("https") || scheme.equals("http"))) return null;
        String[] files = Paths.candidates(url.getHost(), url.getPath());
        if (files == null) return null;
        if (files.length == 1 && Paths.API.equals(files[0])) {
            return text(404, "Not Found", "application/json", "{\"ok\":false,\"app\":true}");
        }
        for (String f : files) {
            InputStream in;
            try {
                in = assets.open(f);
            } catch (IOException e) {
                continue;
            }
            String mime = Paths.mime(f);
            try {
                if (mime.equals("text/html")) {
                    String html = new String(readAll(in), UTF8);
                    return response(200, "OK", mime, new ByteArrayInputStream(Paths.withToken(html, token, textScale).getBytes(UTF8)));
                }
                return response(200, "OK", mime, in);
            } catch (IOException e) {
                return text(500, "Error", "text/plain", "Could not read " + f);
            }
        }
        return text(404, "Not Found", "text/html",
            "<!doctype html><meta name=viewport content=\"width=device-width\"><body style=\"font:16px system-ui;padding:2rem\">"
            + "<p>This page is not in the app.</p><p><a href=\"/app/\">Back to the course</a></p></body>");
    }

    private static byte[] readAll(InputStream in) throws IOException {
        try {
            ByteArrayOutputStream out = new ByteArrayOutputStream(64 * 1024);
            byte[] buf = new byte[16 * 1024];
            int n;
            while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
            return out.toByteArray();
        } finally {
            in.close();
        }
    }

    private static WebResourceResponse response(int code, String reason, String mime, InputStream body) {
        Map<String, String> h = new HashMap<String, String>();
        /* Never for pages: they carry the bridge's token, and a frame from
           another site must not be able to read it. */
        if (!"text/html".equals(mime)) h.put("Access-Control-Allow-Origin", "*");
        h.put("Cache-Control", "no-cache");
        h.put("X-Content-Type-Options", "nosniff");
        return new WebResourceResponse(mime, Paths.encoding(mime), code, reason, h, body);
    }

    private static WebResourceResponse text(int code, String reason, String mime, String body) {
        return response(code, reason, mime, new ByteArrayInputStream(body.getBytes(UTF8)));
    }
}
