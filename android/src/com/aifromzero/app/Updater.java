package com.aifromzero.app;

import android.app.Activity;
import android.app.AlertDialog;
import android.app.PendingIntent;
import android.app.ProgressDialog;
import android.content.DialogInterface;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInstaller;
import android.os.Build;
import android.widget.Toast;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;

/**
 * Updating from inside the app. It reads the latest release's version from
 * GitHub, offers it, downloads the APK, checks it against the published SHA-256
 * and hands it to Android's installer. Android asks the reader to confirm, and
 * refuses any file not signed with the same key as this app.
 */
final class Updater {
    private static final long HALF_DAY = 12L * 60 * 60 * 1000;
    private static volatile boolean busy;

    private Updater() { }

    /** asked: the reader pressed the button, so say something even when there is nothing new. */
    static void check(final Activity a, final boolean asked) {
        final SharedPreferences p = a.getSharedPreferences("update", Activity.MODE_PRIVATE);
        if (busy || (!asked && System.currentTimeMillis() - p.getLong("checked", 0) < HALF_DAY)) return;
        busy = true;
        new Thread(new Runnable() {
            @Override
            public void run() {
                try {
                    JSONObject info = new JSONObject(new String(read(Updates.INFO, 64 * 1024), "UTF-8"));
                    p.edit().putLong("checked", System.currentTimeMillis()).apply();
                    final String name = info.getString("versionName");
                    final String sha = info.getString("sha256");
                    final String url = Updates.apkUrl(name);
                    int installed = a.getPackageManager().getPackageInfo(a.getPackageName(), 0).versionCode;
                    if (url == null || !Updates.sha256(sha) || !Updates.newer(installed, info.getInt("versionCode"))) {
                        busy = false;
                        if (asked) say(a, "You have the latest version.");
                        return;
                    }
                    final int mb = Math.round(info.optLong("bytes") / 1048576f);
                    a.runOnUiThread(new Runnable() {
                        @Override
                        public void run() {
                            offer(a, name, url, sha, mb);
                        }
                    });
                } catch (Exception e) {
                    busy = false;
                    if (asked) say(a, "Could not check. Are you online?");
                }
            }
        }).start();
    }

    private static void offer(final Activity a, String name, final String url, final String sha, int mb) {
        if (a.isFinishing()) { busy = false; return; }
        new AlertDialog.Builder(a)
            .setTitle("Update available")
            .setMessage("Version " + name + (mb > 0 ? " (" + mb + " MB)" : "") + ". Your progress is kept.")
            .setPositiveButton("Update", new DialogInterface.OnClickListener() {
                @Override
                public void onClick(DialogInterface d, int w) {
                    download(a, url, sha);
                }
            })
            .setNegativeButton("Later", new DialogInterface.OnClickListener() {
                @Override
                public void onClick(DialogInterface d, int w) {
                    busy = false;
                }
            })
            .setOnCancelListener(new DialogInterface.OnCancelListener() {
                @Override
                public void onCancel(DialogInterface d) {
                    busy = false;
                }
            })
            .show();
    }

    private static void download(final Activity a, final String url, final String sha) {
        final ProgressDialog wait = ProgressDialog.show(a, "Updating", "Downloading the new version…", true, false);
        new Thread(new Runnable() {
            @Override
            public void run() {
                File file = new File(a.getCacheDir(), "update.apk");
                try {
                    MessageDigest md = MessageDigest.getInstance("SHA-256");
                    InputStream in = open(url);
                    OutputStream out = new FileOutputStream(file);
                    try {
                        byte[] buf = new byte[65536];
                        for (int n; (n = in.read(buf)) > 0; ) {
                            md.update(buf, 0, n);
                            out.write(buf, 0, n);
                        }
                    } finally {
                        out.close();
                        in.close();
                    }
                    StringBuilder got = new StringBuilder();
                    for (byte b : md.digest()) got.append(String.format("%02x", b));
                    if (!got.toString().equals(sha)) throw new IOException("checksum");
                    install(a, file);
                } catch (Exception e) {
                    say(a, "The update did not download. Please try again.");
                } finally {
                    file.delete();
                    busy = false;
                    a.runOnUiThread(new Runnable() {
                        @Override
                        public void run() {
                            if (!a.isFinishing() && wait.isShowing()) wait.dismiss();
                        }
                    });
                }
            }
        }).start();
    }

    private static void install(Activity a, File file) throws IOException {
        PackageInstaller installer = a.getPackageManager().getPackageInstaller();
        PackageInstaller.SessionParams params =
            new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
        params.setAppPackageName(a.getPackageName());
        int id = installer.createSession(params);
        PackageInstaller.Session session = installer.openSession(id);
        try {
            OutputStream out = session.openWrite("app.apk", 0, file.length());
            InputStream in = new FileInputStream(file);
            try {
                byte[] buf = new byte[65536];
                for (int n; (n = in.read(buf)) > 0; ) out.write(buf, 0, n);
                session.fsync(out);
            } finally {
                in.close();
                out.close();
            }
            /* the installer fills in what happened, so this one has to stay changeable (Android 12+) */
            int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? 0x02000000 /* FLAG_MUTABLE */ : 0);
            PendingIntent done = PendingIntent.getBroadcast(a, id, new Intent(a, UpdateReceiver.class), flags);
            session.commit(done.getIntentSender());
        } finally {
            session.close();
        }
    }

    private static byte[] read(String url, int max) throws IOException {
        InputStream in = open(url);
        try {
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] buf = new byte[4096];
            for (int n; (n = in.read(buf)) > 0; ) {
                out.write(buf, 0, n);
                if (out.size() > max) throw new IOException("too big");
            }
            return out.toByteArray();
        } finally {
            in.close();
        }
    }

    /* GitHub answers with a redirect to its file host; both are HTTPS. */
    private static InputStream open(String url) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(15000);
        c.setReadTimeout(30000);
        if (c.getResponseCode() != 200) throw new IOException("HTTP " + c.getResponseCode());
        return c.getInputStream();
    }

    private static void say(final Activity a, final String text) {
        a.runOnUiThread(new Runnable() {
            @Override
            public void run() {
                Toast.makeText(a, text, Toast.LENGTH_LONG).show();
            }
        });
    }
}
