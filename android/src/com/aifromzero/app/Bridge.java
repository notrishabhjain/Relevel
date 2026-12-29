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

    /** The reader asked whether there is a newer app. */
    @JavascriptInterface
    public void update(String tok) {
        if (!token.equals(tok)) return;
        activity.runOnUiThread(new Runnable() {
            @Override
            public void run() {
                Updater.check(activity, true);
            }
        });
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

    /** The focus card in the notification shade: set it, or take it away. */
    @JavascriptInterface
    public void focus(String tok, String title, String text, String hash) {
        if (!token.equals(tok) || title == null) return;
        FocusNotice.show(activity, title, text == null ? "" : text, Paths.safeHash(hash));
    }

    @JavascriptInterface
    public void focusOff(String tok) {
        if (!token.equals(tok)) return;
        FocusNotice.clear(activity);
    }

    /** The colour chosen on the Look page, for the notifications. */
    @JavascriptInterface
    public void look(String tok, String colour) {
        if (!token.equals(tok)) return;
        Look.set(activity, colour);
    }

    /** The daily reminder: a time of day, or an hour below zero to turn it off. */
    @JavascriptInterface
    public void reminder(String tok, int hour, int minute) {
        if (!token.equals(tok)) return;
        if (hour < 0) Reminder.off(activity);
        else Reminder.set(activity, hour, minute);
    }

    /** "HH:MM" when the daily reminder is set, otherwise empty. */
    @JavascriptInterface
    public String reminderState() {
        return Reminder.state(activity);
    }

    /** Show the reminder now, so the reader can see that it works. False when the phone blocks it. */
    @JavascriptInterface
    public boolean reminderTest(String tok) {
        return token.equals(tok) && Reminder.test(activity);
    }

    /** What could be stopping the reminder, as JSON (Reminder.info). */
    @JavascriptInterface
    public String reminderInfo() {
        return Reminder.info(activity);
    }

    /** This app's page in the phone's settings: notifications, or everything else. */
    @JavascriptInterface
    public void settings(String tok, final String which) {
        if (!token.equals(tok)) return;
        activity.runOnUiThread(new Runnable() {
            @Override
            public void run() {
                activity.openSettings("notifications".equals(which));
            }
        });
    }

    /** "on", "off" (blocked in the phone's settings) or "ask" (Android 13+, not asked yet). */
    @JavascriptInterface
    public String notifyState() {
        return activity.notifyState();
    }

    /** True when the focus card is in the notification shade right now. */
    @JavascriptInterface
    public boolean focusShown() {
        return FocusNotice.shown(activity);
    }

    @JavascriptInterface
    public void askNotify(String tok) {
        if (!token.equals(tok)) return;
        activity.runOnUiThread(new Runnable() {
            @Override
            public void run() {
                activity.askNotify();
            }
        });
    }

    /** Hands-free listening (src/player.js): the playlist plays in AudioService. */
    @JavascriptInterface
    public void play(String tok, String queueJson, int index, int positionMs, float rate) {
        if (!token.equals(tok) || queueJson == null) return;
        AudioService.send(activity, AudioService.PLAY, queueJson, index, positionMs, rate);
    }

    /** pause, resume, next, prev, seek (seconds), rate or stop. */
    @JavascriptInterface
    public void audio(String tok, String what, float value) {
        if (!token.equals(tok) || what == null) return;
        AudioService.control(activity, what, value);
    }

    @JavascriptInterface
    public String audioState() {
        return AudioService.state();
    }

    /** Keep these recordings on the phone, so they play with no signal. */
    @JavascriptInterface
    public void download(String tok, String filesJson) {
        if (!token.equals(tok) || filesJson == null) return;
        AudioService.download(activity, filesJson);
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
