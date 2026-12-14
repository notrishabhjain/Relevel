package com.aifromzero.app;

import android.util.Base64;
import android.webkit.JavascriptInterface;

/**
 * What the pages may ask of the app, as window.AIFZAndroid (src/dock.js).
 * Every call carries the token the app puts into its own pages, so a page
 * from elsewhere (an embedded explainer, for instance) cannot use it.
 */
final class Bridge {
    private final MainActivity activity;
    private final String token;
    private final String version;

    Bridge(MainActivity activity, String token, String version) {
        this.activity = activity;
        this.token = token;
        this.version = version;
    }

    @JavascriptInterface
    public String version() {
        return version;
    }

    /** Save a file the page made (a backup, notes, a CSV, a notebook) to the phone. */
    @JavascriptInterface
    public void saveFile(String tok, String name, String mime, String base64) {
        if (!token.equals(tok) || base64 == null) return;
        final byte[] data;
        try {
            data = Base64.decode(base64, Base64.DEFAULT);
        } catch (IllegalArgumentException e) {
            return;
        }
        activity.saveFile(Paths.fileName(name), mime == null || mime.isEmpty() ? "application/octet-stream" : mime, data);
    }

    /** "Save as PDF": Android's print service, which can also print to a PDF file. */
    @JavascriptInterface
    public void print(String tok, final String title) {
        if (!token.equals(tok)) return;
        activity.runOnUiThread(new Runnable() {
            @Override
            public void run() {
                activity.printPage(title);
            }
        });
    }
}
