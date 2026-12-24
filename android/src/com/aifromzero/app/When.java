package com.aifromzero.app;

import java.util.Calendar;
import java.util.TimeZone;

/** When the daily reminder is due next. Plain Java, so PathsTest can check it. */
final class When {
    private When() { }

    /** The first hour:minute after now, by the given clock. */
    static long next(long now, int hour, int minute, TimeZone zone) {
        Calendar c = Calendar.getInstance(zone);
        c.setTimeInMillis(now);
        c.set(Calendar.HOUR_OF_DAY, hour);
        c.set(Calendar.MINUTE, minute);
        c.set(Calendar.SECOND, 0);
        c.set(Calendar.MILLISECOND, 0);
        if (c.getTimeInMillis() <= now) c.add(Calendar.DAY_OF_MONTH, 1);
        return c.getTimeInMillis();
    }
}
