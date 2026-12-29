package com.aifromzero.app;

import android.content.Context;

/**
 * The colour chosen on the Look page, for the app's notifications. The page keeps the choice and
 * tells it here (Bridge.look); the values are the light accents of the design system
 * (native/look.json in the rj-design-system skill). The icon stays plum.
 */
final class Look {
    private static final String[] NAMES = {"plum", "indigo", "blue", "teal", "green", "graphite"};
    private static final int[] ACCENTS = {0xFFA8316F, 0xFF5145CD, 0xFF1D5FBF, 0xFF07736B, 0xFF287437, 0xFF4B5563};

    private Look() { }

    static void set(Context c, String name) {
        for (String n : NAMES) {
            if (n.equals(name)) c.getSharedPreferences("look", Context.MODE_PRIVATE).edit().putString("colour", n).apply();
        }
    }

    static int accent(Context c) {
        String name = c.getSharedPreferences("look", Context.MODE_PRIVATE).getString("colour", "plum");
        for (int i = 0; i < NAMES.length; i++) if (NAMES[i].equals(name)) return ACCENTS[i];
        return ACCENTS[0];
    }
}
