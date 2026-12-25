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
  `assets/site/pyodide/`, and `/api/...` on the app's own address answers at once that
  there is no backend. The account calls (sign-in and sync) are the exception: `src/apishim.js`
  sends them to the real site, with a bearer token, so progress follows you between the
  app and the website. See *Signing in* below.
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

## Signing in

GitHub will not show its sign-in page inside an app, so the app uses GitHub's *device
flow*: *More → My data and backups → Sign in with GitHub* shows a short code, you type it at
github.com/login/device in the phone's browser and press Authorize, and the app is told.
The server (`api/_lib/device.js`, reached as a POST to `/api/auth/login`) then makes the
same session the website makes and the app keeps its token. Progress syncs through the
same `/api/state` the website uses, so a tick on the phone shows on the web and the other
way round.

It needs three things on your side, none of them in this repository:

1. **The OAuth app on GitHub** must have *Enable Device Flow* ticked
   (*Settings → Developer settings → OAuth Apps → your app*). Without it, GitHub refuses
   the code and the app says it could not get one.
2. **`GITHUB_CLIENT_ID`** set in the Vercel project (the client secret is not used by the
   device flow). It is the same variable the website sign-in uses.
3. **The site's address.** The app is built to call `https://aifromzero.vercel.app`. If your
   production address differs, set the repository variable `SITE_ORIGIN` (*Settings →
   Secrets and variables → Actions → Variables*) to it, and re-run the *Android app* workflow.

Signing in needs the internet; offline, everything still works and progress stays on the phone.
Because the pages carry their own copy of the course, only the account calls leave the app.

## Updating and reminders

**Updates.** The app looks for a newer release when it opens (at most twice a
day), and from **More → Check for updates**. It downloads the APK from the
latest release, checks its SHA-256 and hands it to Android's installer. Android
asks you to confirm (the first time, also to allow installs from this app) and
accepts only a file signed with the same key.

**Reminders** use an exact alarm. One the phone held back is shown the next time
the app runs. `mvn -q -f android/robolectric/pom.xml test` checks this against
real Android code.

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
