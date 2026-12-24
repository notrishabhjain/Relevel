package com.aifromzero.app;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

import java.util.Locale;
import java.util.TimeZone;

/**
 * The daily reminder: one notification, with sound, at the time the reader
 * chose. It needs no server and no internet. One alarm is set for the next
 * time; when it goes off, the next day's is set. Android may deliver it a few
 * minutes late to save battery, which is why no exact-alarm permission is asked.
 *
 * The app is compiled against API 23, so the notification channel (API 26) is
 * made by reflection, as in FocusNotice.
 */
final class Reminder {
    static final String CHANNEL = "daily";
    static final int ID = 9;
    private static final String PREFS = "daily";

    private Reminder() { }

    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    /** "HH:MM" when a reminder is set, otherwise empty. */
    static String state(Context c) {
        SharedPreferences p = prefs(c);
        if (!p.getBoolean("on", false)) return "";
        return String.format(Locale.ROOT, "%02d:%02d", p.getInt("hour", 12), p.getInt("minute", 0));
    }

    static void set(Context c, int hour, int minute) {
        if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return;
        prefs(c).edit().putBoolean("on", true).putInt("hour", hour).putInt("minute", minute).apply();
        schedule(c);
    }

    static void off(Context c) {
        prefs(c).edit().putBoolean("on", false).apply();
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am != null) am.cancel(alarm(c));
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm != null) nm.cancel(ID);
    }

    /** Set the next alarm: after turning it on, after a restart, and after each one goes off. */
    static void schedule(Context c) {
        SharedPreferences p = prefs(c);
        if (!p.getBoolean("on", false)) return;
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        long at = When.next(System.currentTimeMillis(), p.getInt("hour", 12), p.getInt("minute", 0), TimeZone.getDefault());
        if (Build.VERSION.SDK_INT >= 23) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, alarm(c));
        else am.set(AlarmManager.RTC_WAKEUP, at, alarm(c));
    }

    private static int flags() {
        return PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? 0x04000000 /* FLAG_IMMUTABLE */ : 0);
    }

    private static PendingIntent alarm(Context c) {
        return PendingIntent.getBroadcast(c, ID, new Intent(c, ReminderReceiver.class), flags());
    }

    static void post(Context c) {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null || !prefs(c).getBoolean("on", false)) return;
        Notification.Builder b = new Notification.Builder(c);
        if (Build.VERSION.SDK_INT >= 26) {
            try {
                Class<?> ch = Class.forName("android.app.NotificationChannel");
                Object o = ch.getConstructor(String.class, CharSequence.class, int.class)
                    .newInstance(CHANNEL, "Daily reminder", 3 /* IMPORTANCE_DEFAULT: with sound */);
                NotificationManager.class.getMethod("createNotificationChannel", ch).invoke(nm, o);
                Notification.Builder.class.getMethod("setChannelId", String.class).invoke(b, CHANNEL);
            } catch (Exception e) {
                return;
            }
        }
        /* the focus card's words name the next step, when the reader uses it */
        SharedPreferences focus = c.getSharedPreferences("focus", Context.MODE_PRIVATE);
        String title = focus.getString("title", "Time for today's step");
        String text = focus.getString("text", "Five minutes is enough to start.");
        Intent open = new Intent(c, MainActivity.class)
            .setAction("com.aifromzero.app.REMINDER")
            .putExtra("hash", focus.getString("hash", "#/focus"))
            .addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
        b.setSmallIcon(android.R.drawable.ic_media_play)
            .setContentTitle(title)
            .setContentText(text)
            .setStyle(new Notification.BigTextStyle().bigText(text))
            .setContentIntent(PendingIntent.getActivity(c, ID, open, flags()))
            .setAutoCancel(true)
            .setDefaults(Notification.DEFAULT_ALL);
        try {
            nm.notify(ID, b.build());
        } catch (SecurityException e) {
            /* notifications are off for this app: the Focus page says how to turn them on */
        }
    }
}
