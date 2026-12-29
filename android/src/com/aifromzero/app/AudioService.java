package com.aifromzero.app;

import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.media.AudioManager;
import android.media.MediaMetadata;
import android.media.MediaPlayer;
import android.media.PlaybackParams;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;
import android.net.wifi.WifiManager;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.ArrayList;
import java.util.List;

/**
 * Hands-free listening: the course's recordings played one after another by
 * the phone itself, so it carries on with the screen off, in a pocket or in a
 * car. It shows a notification with play, previous and next, answers headset
 * and car buttons, stops for calls, lowers its voice for directions and pauses
 * when headphones come out. A recording already downloaded plays from the
 * phone; any other is streamed from the site.
 *
 * The page asks for all of this through Bridge; it reads {@link #state()}.
 * The app is compiled against API 23, so the notification channel is made by
 * reflection, as in FocusNotice.
 */
public final class AudioService extends Service {
    static final String PLAY = "com.aifromzero.app.audio.PLAY";
    private static final String CONTROL = "com.aifromzero.app.audio.CONTROL";
    private static final String CHANNEL = "listen";
    private static final int NOTE = 11;

    /* what the page reads; written only on the main thread */
    private static volatile String snapshot = "{\"index\":-1,\"playing\":false}";
    private static final List<String> finished = new ArrayList<String>();
    private static AudioService running;

    private final Handler main = new Handler(Looper.getMainLooper());
    private JSONArray queue = new JSONArray();
    private int index = -1;
    private float rate = 1f;
    private MediaPlayer player;
    private boolean prepared, wantPlay, resumeAfterCall;
    private int startAt;
    private MediaSession session;
    private AudioManager audio;
    private WifiManager.WifiLock wifi;

    static void send(Context c, String action, String queueJson, int index, int positionMs, float rate) {
        c.startService(new Intent(c, AudioService.class).setAction(action)
            .putExtra("queue", queueJson).putExtra("index", index).putExtra("at", positionMs).putExtra("rate", rate));
    }

    static void control(Context c, String what, float value) {
        if (running == null) return;
        c.startService(new Intent(c, AudioService.class).setAction(CONTROL).putExtra("what", what).putExtra("value", value));
    }

    static String state() {
        return snapshot;
    }

    private static File dir(Context c) {
        File d = new File(c.getFilesDir(), "audio");
        if (!d.isDirectory()) d.mkdirs();
        return d;
    }

    private static String safe(String name) {
        return name == null ? "" : name.replaceAll("[^A-Za-z0-9._-]", "").replaceAll("^\\.+", "");
    }

    /** Fetch recordings onto the phone, one at a time, in the background. */
    static void download(final Context c, final String filesJson) {
        final Context app = c.getApplicationContext();
        new Thread(new Runnable() {
            @Override
            public void run() {
                try {
                    JSONArray files = new JSONArray(filesJson);
                    for (int i = 0; i < files.length(); i++) {
                        JSONObject f = files.getJSONObject(i);
                        String url = f.getString("url"), name = safe(f.getString("name"));
                        File to = new File(dir(app), name);
                        if (name.isEmpty() || to.length() > 0 || !url.startsWith("https://")) continue;
                        File part = new File(dir(app), name + ".part");
                        try {
                            fetch(url, part);
                            part.renameTo(to);
                        } catch (IOException e) {
                            part.delete();
                        }
                    }
                } catch (JSONException e) {
                    /* a list that does not parse: nothing to fetch */
                }
            }
        }).start();
    }

    private static void fetch(String url, File to) throws IOException {
        HttpURLConnection http = (HttpURLConnection) new URL(url).openConnection();
        http.setConnectTimeout(20000);
        http.setReadTimeout(30000);
        try {
            if (http.getResponseCode() != 200) throw new IOException("HTTP " + http.getResponseCode());
            InputStream in = http.getInputStream();
            OutputStream out = new FileOutputStream(to);
            try {
                byte[] buf = new byte[65536];
                for (int n; (n = in.read(buf)) > 0; ) out.write(buf, 0, n);
            } finally {
                out.close();
                in.close();
            }
        } finally {
            http.disconnect();
        }
    }

    private final AudioManager.OnAudioFocusChangeListener focus = new AudioManager.OnAudioFocusChangeListener() {
        @Override
        public void onAudioFocusChange(int change) {
            if (change == AudioManager.AUDIOFOCUS_LOSS) {
                resumeAfterCall = false;
                pause();
            } else if (change == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT) {
                resumeAfterCall = wantPlay;
                pause();
            } else if (change == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT_CAN_DUCK) {
                if (player != null) player.setVolume(0.25f, 0.25f);
            } else if (change == AudioManager.AUDIOFOCUS_GAIN) {
                if (player != null) player.setVolume(1f, 1f);
                if (resumeAfterCall) resume();
                resumeAfterCall = false;
            }
        }
    };

    private final BroadcastReceiver unplugged = new BroadcastReceiver() {
        @Override
        public void onReceive(Context context, Intent intent) {
            pause();
        }
    };

    private final Runnable beat = new Runnable() {
        @Override
        public void run() {
            publish();
            main.postDelayed(this, 1000);
        }
    };

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    @Override
    public void onCreate() {
        super.onCreate();
        running = this;
        audio = (AudioManager) getSystemService(AUDIO_SERVICE);
        session = new MediaSession(this, "AI From Zero");
        session.setFlags(MediaSession.FLAG_HANDLES_MEDIA_BUTTONS | MediaSession.FLAG_HANDLES_TRANSPORT_CONTROLS);
        session.setCallback(new MediaSession.Callback() {
            @Override
            public void onPlay() {
                resume();
            }

            @Override
            public void onPause() {
                pause();
            }

            @Override
            public void onSkipToNext() {
                open(index + 1, 0);
            }

            @Override
            public void onSkipToPrevious() {
                open(index - 1, 0);
            }

            @Override
            public void onStop() {
                finish();
            }

            @Override
            public void onSeekTo(long pos) {
                if (prepared) player.seekTo((int) pos);
                publish();
            }
        });
        session.setActive(true);
        WifiManager wm = (WifiManager) getApplicationContext().getSystemService(WIFI_SERVICE);
        if (wm != null) wifi = wm.createWifiLock(WifiManager.WIFI_MODE_FULL, "aifz-listen");
        registerReceiver(unplugged, new IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY));
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        String action = intent == null ? null : intent.getAction();
        if (PLAY.equals(action)) {
            try {
                queue = new JSONArray(intent.getStringExtra("queue"));
            } catch (JSONException e) {
                queue = new JSONArray();
            }
            rate = intent.getFloatExtra("rate", 1f);
            foreground();
            open(intent.getIntExtra("index", 0), intent.getIntExtra("at", 0));
        } else if (CONTROL.equals(action)) {
            String what = intent.getStringExtra("what");
            float value = intent.getFloatExtra("value", 0f);
            if ("pause".equals(what)) pause();
            else if ("resume".equals(what)) resume();
            else if ("toggle".equals(what)) {
                if (wantPlay) pause();
                else resume();
            } else if ("next".equals(what)) open(index + 1, 0);
            else if ("prev".equals(what)) open(index - 1, 0);
            else if ("seek".equals(what) && prepared) player.seekTo(Math.max(0, player.getCurrentPosition() + (int) (value * 1000)));
            else if ("rate".equals(what)) {
                rate = value;
                applyRate();
            } else if ("stop".equals(what)) finish();
            publish();
        }
        return START_NOT_STICKY;
    }

    private JSONObject item(int i) {
        return queue.optJSONObject(i);
    }

    private void open(int i, int positionMs) {
        JSONObject it = item(i);
        if (it == null) return;
        index = i;
        startAt = positionMs;
        wantPlay = true;
        prepared = false;
        release();
        player = new MediaPlayer();
        player.setWakeMode(getApplicationContext(), PowerManager.PARTIAL_WAKE_LOCK);
        player.setAudioStreamType(AudioManager.STREAM_MUSIC);
        player.setOnPreparedListener(new MediaPlayer.OnPreparedListener() {
            @Override
            public void onPrepared(MediaPlayer mp) {
                prepared = true;
                if (startAt > 0) mp.seekTo(startAt);
                if (wantPlay) resume();
                publish();
            }
        });
        player.setOnCompletionListener(new MediaPlayer.OnCompletionListener() {
            @Override
            public void onCompletion(MediaPlayer mp) {
                JSONObject done = item(index);
                if (done != null) finished.add(done.optString("id"));
                if (item(index + 1) != null) open(index + 1, 0);
                else pause();
            }
        });
        player.setOnErrorListener(new MediaPlayer.OnErrorListener() {
            @Override
            public boolean onError(MediaPlayer mp, int what, int extra) {
                /* no signal for this one: stop here, so a press of play tries it again */
                prepared = false;
                pause();
                release();
                return true;
            }
        });
        File kept = new File(dir(this), safe(it.optString("name")));
        try {
            String url = it.optString("url");
            if (kept.isFile() && kept.length() > 0) player.setDataSource(kept.getAbsolutePath());
            else if (url.startsWith("https://")) player.setDataSource(url);
            else return;
            player.prepareAsync();
        } catch (IOException e) {
            release();
        } catch (IllegalStateException e) {
            release();
        }
        session.setMetadata(new MediaMetadata.Builder()
            .putString(MediaMetadata.METADATA_KEY_TITLE, it.optString("title"))
            .putString(MediaMetadata.METADATA_KEY_ARTIST, "AI From Zero")
            .build());
        notice();
        main.removeCallbacks(beat);
        main.post(beat);
    }

    private void resume() {
        if (player == null) {
            open(index, 0);
            return;
        }
        wantPlay = true;
        if (audio.requestAudioFocus(focus, AudioManager.STREAM_MUSIC, AudioManager.AUDIOFOCUS_GAIN) != AudioManager.AUDIOFOCUS_REQUEST_GRANTED) return;
        if (prepared) {
            player.start();
            applyRate();
            if (wifi != null && !wifi.isHeld()) wifi.acquire();
        }
        notice();
        publish();
    }

    private void pause() {
        wantPlay = false;
        if (prepared && player != null && player.isPlaying()) player.pause();
        if (wifi != null && wifi.isHeld()) wifi.release();
        notice();
        publish();
    }

    /* Setting a speed starts a paused player, so it is only set while playing. */
    private void applyRate() {
        if (Build.VERSION.SDK_INT < 23 || !prepared || !wantPlay || player == null) return;
        try {
            player.setPlaybackParams(new PlaybackParams().allowDefaults().setSpeed(rate));
        } catch (RuntimeException e) {
            /* a phone that cannot change the speed plays at normal speed */
        }
    }

    private void publish() {
        try {
            JSONObject s = new JSONObject();
            boolean playing = wantPlay && player != null;
            s.put("index", index).put("playing", playing).put("loading", playing && !prepared);
            int pos = prepared && player != null ? player.getCurrentPosition() : startAt;
            int dur = prepared && player != null ? player.getDuration() : 0;
            s.put("pos", pos).put("dur", dur).put("done", new JSONArray(finished));
            snapshot = s.toString();
            session.setPlaybackState(new PlaybackState.Builder()
                .setActions(PlaybackState.ACTION_PLAY | PlaybackState.ACTION_PAUSE | PlaybackState.ACTION_PLAY_PAUSE
                    | PlaybackState.ACTION_SKIP_TO_NEXT | PlaybackState.ACTION_SKIP_TO_PREVIOUS
                    | PlaybackState.ACTION_SEEK_TO | PlaybackState.ACTION_STOP)
                .setState(playing ? PlaybackState.STATE_PLAYING : PlaybackState.STATE_PAUSED, pos, playing ? rate : 0f)
                .build());
        } catch (JSONException e) {
            /* numbers and strings only: cannot happen */
        }
    }

    private Notification.Action button(int icon, String label, String what, int code) {
        Intent i = new Intent(this, AudioService.class).setAction(CONTROL).putExtra("what", what);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? 0x04000000 /* FLAG_IMMUTABLE */ : 0);
        return new Notification.Action.Builder(icon, label, PendingIntent.getService(this, code, i, flags)).build();
    }

    private Notification build() {
        JSONObject it = item(index);
        Notification.Builder b = new Notification.Builder(this);
        b.setColor(Look.accent(this));
        if (Build.VERSION.SDK_INT >= 26) {
            try {
                NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
                Class<?> ch = Class.forName("android.app.NotificationChannel");
                Object o = ch.getConstructor(String.class, CharSequence.class, int.class)
                    .newInstance(CHANNEL, "Listening", 2 /* IMPORTANCE_LOW */);
                NotificationManager.class.getMethod("createNotificationChannel", ch).invoke(nm, o);
                Notification.Builder.class.getMethod("setChannelId", String.class).invoke(b, CHANNEL);
            } catch (Exception e) {
                /* the system refuses a foreground notification without a channel on 8 and later */
            }
        }
        Intent open = new Intent(this, MainActivity.class).putExtra("hash", "#/listen").addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? 0x04000000 : 0);
        b.setSmallIcon(android.R.drawable.ic_media_play)
            .setContentTitle(it == null ? "AI From Zero" : it.optString("title"))
            .setContentText("AI From Zero")
            .setContentIntent(PendingIntent.getActivity(this, NOTE, open, flags))
            .setVisibility(Notification.VISIBILITY_PUBLIC)
            .setShowWhen(false)
            .setOnlyAlertOnce(true)
            .setOngoing(wantPlay)
            .addAction(button(android.R.drawable.ic_media_previous, "Previous", "prev", 1))
            .addAction(button(wantPlay ? android.R.drawable.ic_media_pause : android.R.drawable.ic_media_play, wantPlay ? "Pause" : "Play", "toggle", 2))
            .addAction(button(android.R.drawable.ic_media_next, "Next", "next", 3))
            .setStyle(new Notification.MediaStyle().setMediaSession(session.getSessionToken()).setShowActionsInCompactView(0, 1, 2));
        return b.build();
    }

    private void foreground() {
        startForeground(NOTE, build());
    }

    private void notice() {
        if (index < 0) return;
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        if (nm != null) nm.notify(NOTE, build());
    }

    private void release() {
        if (player != null) {
            player.release();
            player = null;
        }
    }

    private void finish() {
        wantPlay = false;
        index = -1;
        stopForeground(true);
        stopSelf();
    }

    @Override
    public void onDestroy() {
        running = null;
        main.removeCallbacks(beat);
        release();
        audio.abandonAudioFocus(focus);
        if (wifi != null && wifi.isHeld()) wifi.release();
        unregisterReceiver(unplugged);
        session.release();
        snapshot = "{\"index\":-1,\"playing\":false}";
        super.onDestroy();
    }
}
