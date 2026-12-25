package com.aifromzero.app;

import android.app.*;
import android.content.*;
import org.junit.*;
import org.junit.runner.RunWith;
import org.robolectric.*;
import org.robolectric.annotation.Config;
import org.robolectric.shadows.*;
import static org.junit.Assert.*;
import static org.robolectric.Shadows.shadowOf;

@RunWith(RobolectricTestRunner.class)
@Config(sdk = 34, manifest = Config.NONE)
public class ReminderTest {
    Application app; NotificationManager nm; AlarmManager am;

    @Before public void up() {
        app = RuntimeEnvironment.getApplication();
        nm = app.getSystemService(NotificationManager.class);
        am = app.getSystemService(AlarmManager.class);
        shadowOf(app).grantPermissions("android.permission.POST_NOTIFICATIONS");
        ShadowAlarmManager.setCanScheduleExactAlarms(true);
    }
    ShadowAlarmManager.ScheduledAlarm alarm() {
        assertEquals("exactly one alarm", 1, shadowOf(am).getScheduledAlarms().size());
        return shadowOf(am).getScheduledAlarms().get(0);
    }
    int shown() { return shadowOf(nm).size(); }
    SharedPreferences prefs() { return app.getSharedPreferences("daily", 0); }
    void overdue(long ms) { prefs().edit().putLong("due", System.currentTimeMillis() - ms).apply(); }

    @Test public void settingItMakesOneExactAlarmInTheNextDayAndAChannel() {
        Reminder.set(app, 9, 30);
        ShadowAlarmManager.ScheduledAlarm a = alarm();
        long ahead = a.getTriggerAtMs() - System.currentTimeMillis();
        assertTrue(ahead > 0 && ahead <= 25L * 3600 * 1000);
        assertTrue("wakes the phone", a.getType() == AlarmManager.RTC_WAKEUP);
        assertTrue("allowed while idle", a.isAllowWhileIdle());
        assertEquals("09:30", Reminder.state(app));
        assertNotNull(nm.getNotificationChannel("daily"));
        assertEquals("nothing is shown just for setting it", 0, shown());
    }
    @Test public void whenTheAlarmGoesOffItNotifiesAndSetsTheNext() {
        Reminder.set(app, 9, 30);
        new ReminderReceiver().onReceive(app, new Intent());
        assertEquals(1, shown());
        assertEquals("daily", shadowOf(nm).getAllNotifications().get(0).getChannelId());
        assertTrue(alarm().getTriggerAtMs() > System.currentTimeMillis());
    }
    @Test public void openingTheAppShowsALateOneInsteadOfDroppingIt() {
        Reminder.set(app, 9, 30);
        overdue(10 * 60 * 1000);
        Reminder.schedule(app);
        assertEquals("shown now", 1, shown());
        Reminder.schedule(app);
        assertEquals("only once", 1, shown());
    }
    @Test public void aDayOldMissIsNotShown() {
        Reminder.set(app, 9, 30);
        overdue(20L * 3600 * 1000);
        Reminder.schedule(app);
        assertEquals(0, shown());
    }
    @Test public void afterARestartTheAlarmIsSetAgain() {
        Reminder.set(app, 9, 30);
        shadowOf(am).getScheduledAlarms().clear();
        new BootReceiver().onReceive(app, new Intent(Intent.ACTION_BOOT_COMPLETED));
        alarm();
    }
    @Test public void changingTheTimeOwesNothingFromTheOldOne() {
        Reminder.set(app, 9, 30);
        overdue(60 * 1000);
        Reminder.set(app, 18, 0);
        assertEquals(0, shown());
        alarm();
    }
    @Test public void turningItOffCancels() {
        Reminder.set(app, 9, 30);
        Reminder.off(app);
        assertEquals(0, shadowOf(am).getScheduledAlarms().size());
        assertEquals("", Reminder.state(app));
        new ReminderReceiver().onReceive(app, new Intent());
        assertEquals(0, shown());
    }
    @Test public void theTestButtonShowsOneStraightAway() {
        assertTrue(Reminder.test(app));
        assertEquals(1, shown());
    }
    @Test public void theTestButtonSaysWhenThePhoneBlocksIt() {
        shadowOf(app).denyPermissions("android.permission.POST_NOTIFICATIONS");
        assertFalse(Reminder.test(app));
        assertEquals(0, shown());
    }
    @Test public void thePhoneCheckSaysWhatIsBlocking() throws Exception {
        Reminder.set(app, 9, 30);
        org.json.JSONObject ok = new org.json.JSONObject(Reminder.info(app));
        assertTrue(ok.getBoolean("allowed") && ok.getBoolean("exact"));
        assertTrue(ok.getLong("next") > System.currentTimeMillis());
        assertEquals(0, ok.getLong("shown"));
        Reminder.test(app);
        shadowOf(app).denyPermissions("android.permission.POST_NOTIFICATIONS");
        org.json.JSONObject no = new org.json.JSONObject(Reminder.info(app));
        assertFalse(no.getBoolean("allowed"));
        assertTrue(no.getLong("shown") > 0);
    }
    @Config(sdk = 23) @Test public void onAnOlderPhoneToo() {
        Reminder.set(app, 9, 30);
        alarm();
        new ReminderReceiver().onReceive(app, new Intent());
        assertEquals(1, shown());
    }
}
