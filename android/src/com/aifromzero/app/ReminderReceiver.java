package com.aifromzero.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** The daily alarm: show the reminder and set tomorrow's. */
public final class ReminderReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        Reminder.post(context);
        Reminder.schedule(context);
    }
}
