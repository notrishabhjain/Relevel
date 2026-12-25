package com.aifromzero.app;

/** The rules for the in-app update, with no Android in them so they can be tested. */
final class Updates {
    /* Fixed addresses: a page cannot choose what gets downloaded. */
    static final String BASE = "https://github.com/notrishabhjain/Relevel/releases/";
    static final String INFO = BASE + "latest/download/ai-from-zero.json";

    private Updates() { }

    static boolean newer(int installed, int offered) {
        return offered > installed;
    }

    /** The release is read by its own tag, so a release made in between cannot swap the file. */
    static String apkUrl(String versionName) {
        if (versionName == null || !versionName.matches("[A-Za-z0-9_.\\-]{1,40}")) return null;
        return BASE + "download/app-" + versionName + "/ai-from-zero.apk";
    }

    static boolean sha256(String s) {
        return s != null && s.matches("[0-9a-f]{64}");
    }
}
