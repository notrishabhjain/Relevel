package com.aifromzero.app;

import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

/**
 * The quiet card in the notification shade (Dec 2026): always the one next
 * five-minute step, never a buzz. The page sends its words through the Bridge;
 * they are kept here so the card comes back after a restart (BootReceiver) or
 * when the app opens after the card was swiped away.
 *
 * The app is compiled against API 23, so the notification channel (API 26) is
 * made by reflection.
 */
final class FocusNotice {
    static final String CHANNEL = "focus";
    static final int ID = 7;
    private static final String PREFS = "focus";

    private FocusNotice() { }

    static void show(Context c, String title, String text, String hash) {
        c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit()
            .putString("title", title).putString("text", text).putString("hash", hash).apply();
        post(c, title, text, hash);
    }

    static void clear(Context c) {
        c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().clear().apply();
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm != null) nm.cancel(ID);
    }

    /** Show the last card again, if there was one. */
    static void restore(Context c) {
        SharedPreferences p = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        String title = p.getString("title", null);
        if (title != null) post(c, title, p.getString("text", ""), p.getString("hash", "#/focus"));
    }

    static boolean enabled(Context c) {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return false;
        if (Build.VERSION.SDK_INT >= 24) {
            try {
                return (Boolean) NotificationManager.class.getMethod("areNotificationsEnabled").invoke(nm);
            } catch (Exception e) {
                return true;
            }
        }
        return true;
    }

    /** The person turned off just this card's channel (Android 8+), while the app's other notifications stay on. */
    static boolean channelBlocked(Context c) {
        if (Build.VERSION.SDK_INT < 26) return false;
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return false;
        try {
            Object ch = NotificationManager.class.getMethod("getNotificationChannel", String.class).invoke(nm, CHANNEL);
            return ch != null && (Integer) ch.getClass().getMethod("getImportance").invoke(ch) == 0;
        } catch (Exception e) {
            return false;
        }
    }

    /** Is the card in the shade right now? The page asks after turning it on, so it can say so, or say why not. */
    static boolean shown(Context c) {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return false;
        try {
            for (android.service.notification.StatusBarNotification n : nm.getActiveNotifications()) {
                if (n.getId() == ID) return true;
            }
        } catch (Exception e) {
            return false;
        }
        return false;
    }

    private static void post(Context c, String title, String text, String hash) {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        Notification.Builder b = new Notification.Builder(c);
        b.setColor(Look.accent(c));
        if (Build.VERSION.SDK_INT >= 26) {
            try {
                Class<?> ch = Class.forName("android.app.NotificationChannel");
                Object o = ch.getConstructor(String.class, CharSequence.class, int.class)
                    .newInstance(CHANNEL, "Your next five minutes", 2 /* IMPORTANCE_LOW: no sound, no pop-up */);
                ch.getMethod("setShowBadge", boolean.class).invoke(o, false);
                NotificationManager.class.getMethod("createNotificationChannel", ch).invoke(nm, o);
                Notification.Builder.class.getMethod("setChannelId", String.class).invoke(b, CHANNEL);
            } catch (Exception e) {
                return;
            }
        }
        Intent i = new Intent(c, MainActivity.class)
            .setAction("com.aifromzero.app.FOCUS")
            .putExtra("hash", hash)
            .addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? 0x04000000 /* FLAG_IMMUTABLE */ : 0);
        PendingIntent pi = PendingIntent.getActivity(c, ID, i, flags);
        int icon = c.getResources().getIdentifier("ic_fg", "drawable", c.getPackageName());
        b.setSmallIcon(icon != 0 ? icon : android.R.drawable.ic_popup_reminder)
            .setContentTitle(title)
            .setContentText(text)
            .setStyle(new Notification.BigTextStyle().bigText(text))
            .setContentIntent(pi)
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setShowWhen(false)
            .setPriority(Notification.PRIORITY_LOW);
        try {
            nm.notify(ID, b.build());
        } catch (SecurityException e) {
            /* notifications are off for this app: the page says how to turn them on */
        }
    }
}
