# AI From Zero for Android

The whole course in one Android app that works with no internet: the lessons and
labs, the story book in English and Hinglish, the worksheet, the plan, and Python
for the code cells. It is the same site as the web app, packed inside the APK, so
it always matches the website it was built from.

## Install it

On an Android phone, open the newest release and download `ai-from-zero.apk`:
<https://github.com/notrishabhjain/Relevel/releases/latest/download/ai-from-zero.apk>.
Open the file and allow the install when the phone asks. Android 5.0 or later;
best on Android 8 or later with an up-to-date Android System WebView.

The web app links to it too: *Use the course offline* (`#/offline`) has a
*Get the Android app* box, and inside the app *More → Get the latest app*
opens the release page.

## How it works

- `src/com/aifromzero/app/MainActivity.java` shows one WebView. It loads
  `https://appassets.androidplatform.net/app/`, an address Android reserves for
  local content, so nothing leaves the phone.
- `AssetServer.java` answers every request from the files packed in the APK, by
  the rules in `Paths.java`: `/app/` is `assets/site/app/index.html`, Python is
  `assets/site/pyodide/`, and `/api/...` answers at once that there is no backend
  (the site then keeps your work on the phone, as on GitHub Pages).
- Links to other websites open in the phone's browser. Back walks back through
  the course, after closing the app bar's sheet.
- The pages add the app's own bottom bar (Today, Course, Story, Worksheet, More)
  from `src/dock.js`, which does nothing in a browser.
- Downloads (backups, notes, CSV, notebooks) go through `Bridge.java` to
  *Downloads/AI From Zero* (Android 10 and later) or the share sheet (older
  phones). *Save as PDF* uses Android's print service. Only the app's own pages
  can use the bridge: each carries a token the app puts into it.
- Interview practice may ask for the microphone, only when you press Record.

## Build it

```sh
sudo apt-get install -y aapt apksigner zipalign dalvik-exchange android-sdk-platform-23 zip
npm install
node build.js
node android/build.mjs --python=full      # writes build/ai-from-zero.apk
node tools/apk-test.mjs                   # checks it without a phone
```

The build uses Ubuntu's own Android tools (no Gradle, no Android Studio), so it
runs the same on a laptop and in CI. `--python=full` adds numpy, regex and
micropip from the Pyodide CDN; without them the core Python still runs. Where
the CDN is blocked, `--wheels=<folder>` takes those files from a folder instead
(they are in Pyodide's release tarball on GitHub), checked against the same
checksums in `pyodide-lock.json`.

`tools/apk-test.mjs` compiles `Paths.java` with its tests, then serves the
packed files through the same rules (`test/SimServer.java`) to a browser that
says it is the app, with every other address cut off. Every module has to open,
the bar has to join them, downloads and printing have to reach the app, and a
Python cell has to run.

## Releases

`.github/workflows/android.yml` builds and checks the app on every pull request,
and on every push to `main` publishes it as a GitHub release (the five newest
are kept).

### The signing key

Android installs an update only over an app signed with the same key. Set two
repository secrets once and never change them:

- `ANDROID_KEYSTORE_BASE64`: the PKCS12 keystore, base64-encoded
  (`base64 -w0 aifz-release.p12`)
- `ANDROID_KEYSTORE_PASSWORD`: its password

The key alias is `aifz`. Without the secrets, each release is signed with a
throwaway key, and installing it over an earlier one needs an uninstall first.
Back up first from *My data and backups*, because uninstalling clears the
app's data.

## The icon

`art/glyph.svg` is the mark: a road from zero (the ring) through one step to a
spark. `node android/art/render.mjs` redraws every icon size from it.
