package com.aifromzero.app;

import android.Manifest;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.graphics.drawable.ColorDrawable;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.view.View;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.security.SecureRandom;

/**
 * AI From Zero for Android: the whole course in one app that needs no
 * internet. One WebView shows the site, which is packed inside the app
 * (AssetServer); the pages add the app's bottom bar themselves (src/dock.js).
 *
 * Links to other websites open in the phone's browser. The Back button walks
 * back through the course, after giving the page a chance to close a sheet.
 */
public final class MainActivity extends Activity {
    private static final int REQ_FILE = 41;
    private static final int REQ_MIC = 42;
    private static final int REQ_NOTIFY = 43;
    private static final String POST_NOTIFICATIONS = "android.permission.POST_NOTIFICATIONS";

    private WebView web;
    private ValueCallback<Uri[]> fileCallback;
    private PermissionRequest pendingMic;
    private boolean shown;

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        String token = newToken();
        String version = versionName();
        AssetServer server = new AssetServer(getAssets(), token);

        web = new WebView(this);
        web.setBackgroundColor(night() ? 0xFF0F0F11 : 0xFFFAFAFA);
        web.setVisibility(View.INVISIBLE);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setSupportMultipleWindows(false);
        s.setUserAgentString(s.getUserAgentString() + " AIFZApp/" + version);
        web.addJavascriptInterface(new Bridge(this, token, version), "AIFZAndroid");
        web.setWebViewClient(new Client(server));
        web.setWebChromeClient(new Chrome());
        setContentView(web);

        if (saved != null) web.restoreState(saved);
        String hash = getIntent() == null ? null : getIntent().getStringExtra("hash");
        if (hash != null) web.loadUrl(Paths.HOME + Paths.safeHash(hash));
        else if (saved == null || web.getUrl() == null) web.loadUrl(Paths.HOME);
        /* the focus card comes back if it was swiped away */
        FocusNotice.restore(this);
        Reminder.schedule(this);
        Updater.check(this, false);
    }

    /* A tap on the focus card while the app is open: go to the step it names. */
    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        String hash = intent == null ? null : intent.getStringExtra("hash");
        if (hash != null && web != null) web.loadUrl(Paths.HOME + Paths.safeHash(hash));
    }


    String notifyState() {
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            return shouldShowRequestPermissionRationale(POST_NOTIFICATIONS) || !askedNotify() ? "ask" : "off";
        }
        return FocusNotice.enabled(this) && !FocusNotice.channelBlocked(this) ? "on" : "off";
    }

    private boolean askedNotify() {
        return getSharedPreferences("focus", MODE_PRIVATE).getBoolean("asked", false);
    }

    void askNotify() {
        /* asked before and Android will not ask again: only the settings screen can turn it on */
        boolean refused = Build.VERSION.SDK_INT >= 33 && askedNotify() && !shouldShowRequestPermissionRationale(POST_NOTIFICATIONS)
            && checkSelfPermission(POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED;
        if (Build.VERSION.SDK_INT >= 33 && !refused && checkSelfPermission(POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            getSharedPreferences("focus", MODE_PRIVATE).edit().putBoolean("asked", true).apply();
            requestPermissions(new String[] { POST_NOTIFICATIONS }, REQ_NOTIFY);
            return;
        }
        boolean app = refused || !FocusNotice.enabled(this), channel = !app && FocusNotice.channelBlocked(this);
        if (app || channel) {
            /* blocked in settings: open this app's notification settings, or the focus card's own channel */
            try {
                Intent i = new Intent(channel ? "android.settings.CHANNEL_NOTIFICATION_SETTINGS" : "android.settings.APP_NOTIFICATION_SETTINGS")
                    .putExtra("android.provider.extra.APP_PACKAGE", getPackageName());
                if (channel) i.putExtra("android.provider.extra.CHANNEL_ID", FocusNotice.CHANNEL);
                startActivity(i);
            } catch (ActivityNotFoundException e) {
                Toast.makeText(this, "Turn on notifications for AI From Zero in the phone's settings.", Toast.LENGTH_LONG).show();
            }
            return;
        }
        tellPage("on");
    }

    /* the two places a reminder gets switched off */
    void openSettings(boolean notifications) {
        try {
            Intent i = notifications
                ? new Intent("android.settings.APP_NOTIFICATION_SETTINGS").putExtra("android.provider.extra.APP_PACKAGE", getPackageName())
                : new Intent("android.settings.APPLICATION_DETAILS_SETTINGS", Uri.parse("package:" + getPackageName()));
            startActivity(i);
        } catch (ActivityNotFoundException e) {
            Toast.makeText(this, "Open the phone's settings, then Apps, then AI From Zero.", Toast.LENGTH_LONG).show();
        }
    }

    private void tellPage(String state) {
        if (web != null) web.evaluateJavascript("window.__aifzNotify&&window.__aifzNotify('" + state + "')", null);
    }

    private static String newToken() {
        byte[] b = new byte[18];
        new SecureRandom().nextBytes(b);
        StringBuilder s = new StringBuilder();
        for (byte x : b) s.append(String.format("%02x", x & 0xff));
        return s.toString();
    }

    private String versionName() {
        try {
            String v = getPackageManager().getPackageInfo(getPackageName(), 0).versionName;
            return v == null ? "0" : v.replaceAll("[^\\w.\\-]", "");
        } catch (PackageManager.NameNotFoundException e) {
            return "0";
        }
    }

    private boolean night() {
        return (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
    }

    /** The splash stays until the first page has drawn, so there is no white flash. */
    private void reveal() {
        if (shown) return;
        shown = true;
        web.setVisibility(View.VISIBLE);
        getWindow().setBackgroundDrawable(new ColorDrawable(night() ? 0xFF0F0F11 : 0xFFFAFAFA));
    }

    private final class Client extends WebViewClient {
        private final AssetServer server;

        Client(AssetServer server) {
            this.server = server;
        }

        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            return server.serve(request.getUrl());
        }

        /* Android 7 and later. Only a click in the page itself may leave the app, never a frame inside it. */
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            if (Build.VERSION.SDK_INT >= 24 && !request.isForMainFrame()) return false;
            return leave(request.getUrl());
        }

        @Override
        @SuppressWarnings("deprecation")
        public boolean shouldOverrideUrlLoading(WebView view, String url) {
            return leave(Uri.parse(url));
        }

        @Override
        public void onPageCommitVisible(WebView view, String url) {
            reveal();
        }

        @Override
        public void onPageFinished(WebView view, String url) {
            reveal();
        }
    }

    /** true when the link opens outside the app (another website, mail, a phone number). */
    private boolean leave(Uri u) {
        if (u == null) return false;
        String scheme = u.getScheme() == null ? "" : u.getScheme().toLowerCase();
        if ((scheme.equals("https") || scheme.equals("http")) && Paths.HOST.equalsIgnoreCase(u.getHost())) return false;
        if (scheme.equals("about") || scheme.equals("javascript") || scheme.equals("data") || scheme.equals("blob")) return false;
        Intent i = new Intent(Intent.ACTION_VIEW, u);
        i.addCategory(Intent.CATEGORY_BROWSABLE);
        try {
            startActivity(i);
        } catch (ActivityNotFoundException e) {
            Toast.makeText(this, "No app on this phone can open that link.", Toast.LENGTH_SHORT).show();
        }
        return true;
    }

    private final class Chrome extends WebChromeClient {
        /* "Restore a backup" and the files panel of the Python notebooks. */
        @Override
        public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
            if (fileCallback != null) fileCallback.onReceiveValue(null);
            fileCallback = callback;
            Intent i;
            try {
                i = params.createIntent();
            } catch (RuntimeException e) {
                i = new Intent(Intent.ACTION_GET_CONTENT).setType("*/*").addCategory(Intent.CATEGORY_OPENABLE);
            }
            if (params.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE) i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
            try {
                startActivityForResult(i, REQ_FILE);
                return true;
            } catch (ActivityNotFoundException e) {
                fileCallback = null;
                return false;
            }
        }

        /* The microphone, for interview practice. Only our own pages may ask. */
        @Override
        public void onPermissionRequest(final PermissionRequest request) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    Uri origin = request.getOrigin();
                    boolean ours = origin != null && Paths.HOST.equalsIgnoreCase(origin.getHost());
                    boolean audio = false;
                    for (String r : request.getResources()) if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(r)) audio = true;
                    if (!ours || !audio) { request.deny(); return; }
                    if (Build.VERSION.SDK_INT >= 23 && checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
                        if (pendingMic != null) pendingMic.deny();
                        pendingMic = request;
                        requestPermissions(new String[] { Manifest.permission.RECORD_AUDIO }, REQ_MIC);
                        return;
                    }
                    request.grant(new String[] { PermissionRequest.RESOURCE_AUDIO_CAPTURE });
                }
            });
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        if (requestCode == REQ_FILE && fileCallback != null) {
            Uri[] result = null;
            if (resultCode == RESULT_OK && data != null) {
                if (data.getClipData() != null && data.getClipData().getItemCount() > 0) {
                    int n = data.getClipData().getItemCount();
                    result = new Uri[n];
                    for (int i = 0; i < n; i++) result[i] = data.getClipData().getItemAt(i).getUri();
                } else if (data.getData() != null) {
                    result = new Uri[] { data.getData() };
                }
            }
            fileCallback.onReceiveValue(result);
            fileCallback = null;
            return;
        }
        super.onActivityResult(requestCode, resultCode, data);
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] results) {
        if (requestCode == REQ_NOTIFY) {
            tellPage(results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED ? "on" : "off");
            return;
        }
        if (requestCode == REQ_MIC && pendingMic != null) {
            if (results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED) {
                pendingMic.grant(new String[] { PermissionRequest.RESOURCE_AUDIO_CAPTURE });
            } else {
                pendingMic.deny();
            }
            pendingMic = null;
        }
    }

    /** Back: close the page's sheet first, then go back a page, then leave the app. */
    @Override
    public void onBackPressed() {
        web.evaluateJavascript("(window.__aifzBack&&window.__aifzBack())?'1':'0'", new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String v) {
                if (v != null && v.indexOf('1') >= 0) return;
                if (web.canGoBack()) web.goBack();
                else MainActivity.super.onBackPressed();
            }
        });
    }

    /* Called by Bridge.saveFile on the bridge's thread. */
    void saveFile(final String name, final String mime, final byte[] data) {
        try {
            if (Build.VERSION.SDK_INT >= 29) {
                ContentResolver cr = getContentResolver();
                ContentValues v = new ContentValues();
                v.put("_display_name", name);
                v.put("mime_type", mime);
                v.put("relative_path", "Download/AI From Zero");
                v.put("is_pending", 1);
                Uri uri = cr.insert(Uri.parse("content://media/external/downloads"), v);
                if (uri == null) throw new IOException("no place to save");
                OutputStream out = cr.openOutputStream(uri);
                if (out == null) throw new IOException("no place to save");
                try {
                    out.write(data);
                } finally {
                    out.close();
                }
                ContentValues done = new ContentValues();
                done.put("is_pending", 0);
                cr.update(uri, done, null, null);
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        Toast.makeText(MainActivity.this, "Saved to Downloads/AI From Zero: " + name, Toast.LENGTH_LONG).show();
                        web.evaluateJavascript("window.__aifzSaved&&window.__aifzSaved(" + Paths.quote(name) + ")", null);
                    }
                });
            } else {
                File dir = new File(getCacheDir(), "share");
                if (!dir.isDirectory() && !dir.mkdirs()) throw new IOException("no place to save");
                File f = new File(dir, name);
                FileOutputStream out = new FileOutputStream(f);
                try {
                    out.write(data);
                } finally {
                    out.close();
                }
                final Uri uri = Uri.parse("content://" + getPackageName() + ".files/" + Uri.encode(name));
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        Intent send = new Intent(Intent.ACTION_SEND).setType(mime).putExtra(Intent.EXTRA_STREAM, uri)
                            .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                        try {
                            startActivity(Intent.createChooser(send, name));
                        } catch (ActivityNotFoundException e) {
                            Toast.makeText(MainActivity.this, "No app on this phone can keep the file.", Toast.LENGTH_LONG).show();
                        }
                    }
                });
            }
        } catch (final IOException e) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    Toast.makeText(MainActivity.this, "Could not save " + name + ": " + e.getMessage(), Toast.LENGTH_LONG).show();
                }
            });
        }
    }

    /* Called by Bridge.print on the main thread. */
    void printPage(String title) {
        PrintManager pm = (PrintManager) getSystemService(PRINT_SERVICE);
        if (pm == null) return;
        String name = title == null || title.isEmpty() ? "AI From Zero" : title;
        PrintDocumentAdapter adapter = web.createPrintDocumentAdapter(name);
        pm.print(name, adapter, new PrintAttributes.Builder().build());
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    protected void onPause() {
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
        /* back from the phone's settings: the focus card's switch shows the new state */
        tellPage(notifyState());
    }

    @Override
    protected void onDestroy() {
        if (web != null) {
            web.stopLoading();
            web.destroy();
        }
        super.onDestroy();
    }
}
