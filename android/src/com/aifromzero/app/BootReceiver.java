package com.aifromzero.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** After a restart, an update or a clock change: put the focus card back and set the daily reminder again. */
public final class BootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        FocusNotice.restore(context);
        Reminder.schedule(context);
    }
}
