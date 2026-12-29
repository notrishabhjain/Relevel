package com.aifromzero.app;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.PowerManager;

import java.util.Locale;
import java.util.TimeZone;

/**
 * The daily reminder: one notification, with sound, at the time the reader
 * chose. It needs no server and no internet. One exact alarm is set for the
 * next time; when it goes off, the next day's is set. The time it was due is
 * kept, so a reminder the phone held back (battery saving, a forced stop) is
 * shown when the app next gets to run, not thrown away.
 *
 * The app is compiled against API 23, so the notification channel (API 26) is
 * made by reflection, as in FocusNotice.
 */
final class Reminder {
    static final String CHANNEL = "daily";
    static final int ID = 9;
    private static final String PREFS = "daily";
    /* how late a missed reminder is still worth showing */
    private static final long STILL_TODAY = 12L * 60 * 60 * 1000;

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
        /* a new time: nothing is owed from the old one */
        prefs(c).edit().putBoolean("on", true).putInt("hour", hour).putInt("minute", minute).remove("due").apply();
        channel(c);
        schedule(c);
    }

    static void off(Context c) {
        prefs(c).edit().putBoolean("on", false).remove("due").apply();
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am != null) am.cancel(alarm(c));
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm != null) nm.cancel(ID);
    }

    /** Set the next alarm: after turning it on, on opening the app, and after a restart or clock change. */
    static void schedule(Context c) {
        SharedPreferences p = prefs(c);
        if (!p.getBoolean("on", false)) return;
        long now = System.currentTimeMillis(), due = p.getLong("due", 0);
        /* the alarm for this time never arrived: show it now, before it is replaced */
        if (due > 0 && due <= now && now - due < STILL_TODAY) post(c);
        long at = When.next(now, p.getInt("hour", 12), p.getInt("minute", 0), TimeZone.getDefault());
        p.edit().putLong("due", at).apply();
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        try {
            if (Build.VERSION.SDK_INT >= 23) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, alarm(c));
            else am.setExact(AlarmManager.RTC_WAKEUP, at, alarm(c));
        } catch (SecurityException e) {
            /* exact alarms switched off for this app (Android 12): a roughly-timed one still works */
            if (Build.VERSION.SDK_INT >= 23) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, alarm(c));
            else am.set(AlarmManager.RTC_WAKEUP, at, alarm(c));
        }
    }

    /** The alarm went off. */
    static void fire(Context c) {
        post(c);
        prefs(c).edit().remove("due").apply();
        schedule(c);
    }

    private static int flags() {
        return PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? 0x04000000 /* FLAG_IMMUTABLE */ : 0);
    }

    private static PendingIntent alarm(Context c) {
        return PendingIntent.getBroadcast(c, ID, new Intent(c, ReminderReceiver.class), flags());
    }

    /** Android 8+ wants a channel; made as soon as the reminder is set, so it shows in Settings. */
    private static boolean channel(Context c) {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return false;
        if (Build.VERSION.SDK_INT >= 26) {
            try {
                Class<?> ch = Class.forName("android.app.NotificationChannel");
                Object o = ch.getConstructor(String.class, CharSequence.class, int.class)
                    .newInstance(CHANNEL, "Daily reminder", 3 /* IMPORTANCE_DEFAULT: with sound */);
                NotificationManager.class.getMethod("createNotificationChannel", ch).invoke(nm, o);
            } catch (Exception e) {
                return false;
            }
        }
        return true;
    }

    /** True when Android will actually show what is posted here. */
    private static boolean allowed(Context c) {
        if (!FocusNotice.enabled(c)) return false;
        if (Build.VERSION.SDK_INT >= 33
                && c.checkSelfPermission("android.permission.POST_NOTIFICATIONS") != PackageManager.PERMISSION_GRANTED) return false;
        if (Build.VERSION.SDK_INT < 26) return true;
        try {
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            Object ch = NotificationManager.class.getMethod("getNotificationChannel", String.class).invoke(nm, CHANNEL);
            return ch == null || (Integer) ch.getClass().getMethod("getImportance").invoke(ch) != 0;
        } catch (Exception e) {
            return true;
        }
    }

    /** What could stop the reminder on this phone, for the Focus page to show. */
    static String info(Context c) {
        SharedPreferences p = prefs(c);
        boolean exact = true, battery = true;
        try {
            if (Build.VERSION.SDK_INT >= 31) {
                Object am = c.getSystemService(Context.ALARM_SERVICE);
                exact = (Boolean) AlarmManager.class.getMethod("canScheduleExactAlarms").invoke(am);
            }
            if (Build.VERSION.SDK_INT >= 23) {
                PowerManager pm = (PowerManager) c.getSystemService(Context.POWER_SERVICE);
                battery = pm == null || pm.isIgnoringBatteryOptimizations(c.getPackageName());
            }
        } catch (Exception e) {
            /* unknown counts as fine: the test button is the proof */
        }
        boolean on = p.getBoolean("on", false);
        return "{\"allowed\":" + allowed(c) + ",\"exact\":" + exact + ",\"unrestricted\":" + battery
            + ",\"next\":" + (on ? p.getLong("due", 0) : 0) + ",\"shown\":" + p.getLong("shown", 0)
            + ",\"android\":" + Build.VERSION.SDK_INT + "}";
    }

    /** "Send a test now": the same notification, straight away. False when the phone blocks it. */
    static boolean test(Context c) {
        if (!channel(c) || !allowed(c)) return false;
        show(c);
        return true;
    }

    static void post(Context c) {
        if (prefs(c).getBoolean("on", false) && channel(c)) show(c);
    }

    private static void show(Context c) {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        Notification.Builder b = new Notification.Builder(c);
        b.setColor(Look.accent(c));
        if (Build.VERSION.SDK_INT >= 26) {
            try {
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
        int icon = c.getResources().getIdentifier("ic_fg", "drawable", c.getPackageName());
        b.setSmallIcon(icon != 0 ? icon : android.R.drawable.ic_popup_reminder)
            .setContentTitle(title)
            .setContentText(text)
            .setStyle(new Notification.BigTextStyle().bigText(text))
            .setContentIntent(PendingIntent.getActivity(c, ID, open, flags()))
            .setAutoCancel(true)
            .setDefaults(Notification.DEFAULT_ALL);
        try {
            nm.notify(ID, b.build());
            prefs(c).edit().putLong("shown", System.currentTimeMillis()).apply();
        } catch (SecurityException e) {
            /* notifications are off for this app: the Focus page says how to turn them on */
        }
    }
}
