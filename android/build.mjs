/* Builds the Android app: the whole site, Python and the fonts inside one APK
   that works with no internet (Dec 2026).

     node build.js                      # the site first, into dist/site
     node android/build.mjs [--python=full] [--wheels=<folder>] [--out build/ai-from-zero.apk]

   Uses the Android build tools Ubuntu ships, so the same commands run on a
   laptop and in CI (.github/workflows/android.yml):
     sudo apt-get install -y aapt apksigner zipalign dalvik-exchange android-sdk-platform-23 zip
   (paths can be overridden with ANDROID_JAR, AAPT2, DX, ZIPALIGN, APKSIGNER).

   Python: the core comes from node_modules/pyodide. --python=full also fetches
   the packages the lessons import (numpy, regex, micropip) from the Pyodide CDN;
   without them those imports say the library is not in the app. Where the CDN
   cannot be reached, --wheels=<folder> takes them from a folder instead (they
   are in the release tarball on github.com/pyodide/pyodide/releases); either
   way each file must match the checksum in pyodide-lock.json.

   Signing: set AIFZ_KS (a PKCS12 keystore), AIFZ_KS_PASS and AIFZ_KS_ALIAS.
   Android only installs an update over an app signed with the same key, so
   every release must use the same one. With none set, a throwaway key is made
   and the build says so: fine for a test, not for something people install. */
import { CSP_META } from '../tools/csp.mjs';
import fs from 'node:fs';
import p from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const R = p.resolve(p.dirname(fileURLToPath(import.meta.url)), '..');
/* --name=value or --name value; a bare --name is true */
const arg = (k, d) => {
  const i = process.argv.findIndex(x => x === '--' + k || x.startsWith('--' + k + '='));
  if (i < 0) return d;
  if (process.argv[i].includes('=')) return process.argv[i].slice(k.length + 3);
  const next = process.argv[i + 1];
  return next && !next.startsWith('--') ? next : true;
};
const OUT = p.resolve(R, typeof arg('out') === 'string' ? arg('out') : 'build/ai-from-zero.apk');
const WORK = p.join(R, 'build/android');
const TOOL = {
  jar: process.env.ANDROID_JAR || '/usr/lib/android-sdk/platforms/android-23/android.jar',
  aapt2: process.env.AAPT2 || 'aapt2',
  dx: process.env.DX || (fs.existsSync('/usr/lib/android-sdk/build-tools/debian/dx') ? '/usr/lib/android-sdk/build-tools/debian/dx' : 'dalvik-exchange'),
  zipalign: process.env.ZIPALIGN || 'zipalign',
  apksigner: process.env.APKSIGNER || 'apksigner'
};
/* 33, not 34: from 34 a playback service must name its type in the manifest, and
   the API 23 build tools do not know that attribute */
const MIN_SDK = 21, TARGET_SDK = 33;
const run = (cmd, args, opt = {}) => execFileSync(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8', ...opt });
const say = s => console.log('android: ' + s);

const SITE = p.join(R, 'dist/site');
if (!fs.existsSync(p.join(SITE, 'app/index.html'))) { console.error('android: build the site first (node build.js)'); process.exit(1); }
if (!fs.existsSync(TOOL.jar)) { console.error('android: no android.jar at ' + TOOL.jar + ' (apt-get install android-sdk-platform-23, or set ANDROID_JAR)'); process.exit(1); }

fs.rmSync(WORK, { recursive: true, force: true });
fs.mkdirSync(p.join(WORK, 'assets'), { recursive: true });

/* 1. the site, as the browser would get it, minus what an app has no use for */
const skip = rel => /^audio\//.test(rel) || /^app\/say\//.test(rel) || /\.map$/.test(rel) || rel === 'sw.js';
let nFiles = 0, nBytes = 0;
(function copy(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const f = p.join(d, e.name), rel = p.relative(SITE, f).split(p.sep).join('/');
    if (skip(rel)) continue;
    if (e.isDirectory()) { copy(f); continue; }
    const to = p.join(WORK, 'assets/site', rel);
    fs.mkdirSync(p.dirname(to), { recursive: true });
    /* The site's script policy stays behind: the app adds its own inline script
       (the bridge token) to each page as it serves it, from files in the app. */
    if (rel.endsWith('.html')) fs.writeFileSync(to, fs.readFileSync(f, 'utf8').replace(CSP_META, ''));
    else fs.copyFileSync(f, to);
    nFiles++; nBytes += fs.statSync(to).size;
  }
})(SITE);
say(`site: ${nFiles} files, ${(nBytes / 1048576).toFixed(1)} MB`);

/* 2. Python, served at /pyodide/ inside the app (src/pyrun.js asks for it there) */
const PY = p.join(R, 'node_modules/pyodide'), PYOUT = p.join(WORK, 'assets/site/pyodide');
fs.mkdirSync(PYOUT, { recursive: true });
const core = ['pyodide.js', 'pyodide.mjs', 'pyodide.asm.js', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json'];
for (const f of core) {
  if (!fs.existsSync(p.join(PY, f))) { console.error('android: node_modules/pyodide/' + f + ' is missing (run npm ci)'); process.exit(1); }
  fs.copyFileSync(p.join(PY, f), p.join(PYOUT, f));
}
const lock = JSON.parse(fs.readFileSync(p.join(PY, 'pyodide-lock.json'), 'utf8'));
const pyv = JSON.parse(fs.readFileSync(p.join(PY, 'package.json'), 'utf8')).version;
let pkgs = [];
if (arg('python') === 'full') {
  const want = new Set(), add = n => { const k = n.toLowerCase(); if (want.has(k) || !lock.packages[k]) return; want.add(k); (lock.packages[k].depends || []).forEach(add); };
  ['numpy', 'regex', 'micropip'].forEach(add);
  const wheels = typeof arg('wheels') === 'string' ? p.resolve(arg('wheels')) : process.env.AIFZ_PY_WHEELS;
  for (const k of want) {
    const pk = lock.packages[k], url = `https://cdn.jsdelivr.net/pyodide/v${pyv}/full/${pk.file_name}`;
    try {
      const local = wheels && p.join(wheels, pk.file_name);
      let buf;
      if (local && fs.existsSync(local)) buf = fs.readFileSync(local);
      else {
        const r = await fetch(url);
        if (!r.ok) throw new Error('HTTP ' + r.status);
        buf = Buffer.from(await r.arrayBuffer());
      }
      if (pk.sha256 && crypto.createHash('sha256').update(buf).digest('hex') !== pk.sha256) throw new Error('checksum does not match the lock file');
      fs.writeFileSync(p.join(PYOUT, pk.file_name), buf); pkgs.push(k);
    } catch (e) { console.warn(`android: could not fetch ${pk.file_name} (${e.message}); the app will say ${k} is not in it`); }
  }
}
say(`python ${pyv}: core${pkgs.length ? ' + ' + pkgs.join(', ') : arg('python') === 'full' ? ' only (the packages could not be fetched)' : ' only (use --python=full for numpy and the rest)'}`);

/* 3. version: the site's own stamp, and a number that only goes up */
const man = JSON.parse(fs.readFileSync(p.join(SITE, 'offline.json'), 'utf8'));
const versionCode = Number(process.env.AIFZ_VERSION_CODE) || Math.floor((Date.now() - Date.UTC(2025, 0, 1)) / 60000);
const versionName = (process.env.AIFZ_VERSION_NAME || (man.built + '.' + String(man.v).replace(/^aifz-/, '').slice(0, 7))).replace(/[^\w.\-]/g, '');
fs.writeFileSync(p.join(WORK, 'assets/site/app-version.json'), JSON.stringify({ versionCode, versionName, site: man.v, built: man.built, python: pyv, packages: pkgs }));

/* 4. resources and manifest */
run(TOOL.aapt2, ['compile', '--dir', p.join(R, 'android/res'), '-o', p.join(WORK, 'res.zip')]);
run(TOOL.aapt2, ['link', '-o', p.join(WORK, 'unsigned.apk'), '-I', TOOL.jar,
  '--manifest', p.join(R, 'android/AndroidManifest.xml'), '-A', p.join(WORK, 'assets'),
  '--min-sdk-version', String(MIN_SDK), '--target-sdk-version', String(TARGET_SDK),
  '--version-code', String(versionCode), '--version-name', versionName,
  '--auto-add-overlay', p.join(WORK, 'res.zip')]);

/* 5. code: Java 8 bytecode, then Dalvik */
const javas = [];
(function find(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = p.join(d, e.name); if (e.isDirectory()) find(f); else if (f.endsWith('.java')) javas.push(f); } })(p.join(R, 'android/src'));
fs.mkdirSync(p.join(WORK, 'classes'), { recursive: true });
run('javac', ['-source', '8', '-target', '8', '-Xlint:-options', '-encoding', 'UTF-8', '-bootclasspath', TOOL.jar, '-d', p.join(WORK, 'classes'), ...javas]);
run(TOOL.dx, ['--dex', '--min-sdk-version=' + MIN_SDK, '--output=' + p.join(WORK, 'classes.dex'), p.join(WORK, 'classes')]);
run('zip', ['-q', '-j', p.join(WORK, 'unsigned.apk'), p.join(WORK, 'classes.dex')]);

/* 6. align, then sign */
run(TOOL.zipalign, ['-p', '-f', '4', p.join(WORK, 'unsigned.apk'), p.join(WORK, 'aligned.apk')]);
let ks = process.env.AIFZ_KS, alias = process.env.AIFZ_KS_ALIAS || 'aifz';
const env = { ...process.env };
if (!ks) {
  ks = p.join(WORK, 'throwaway.p12'); env.AIFZ_KS_PASS = crypto.randomBytes(12).toString('hex'); alias = 'aifz';
  run('keytool', ['-genkeypair', '-keystore', ks, '-storetype', 'PKCS12', '-alias', alias, '-keyalg', 'RSA', '-keysize', '2048', '-validity', '10000',
    '-dname', 'CN=AI From Zero (test build)', '-storepass', env.AIFZ_KS_PASS, '-keypass', env.AIFZ_KS_PASS]);
  console.warn('android: signed with a THROWAWAY key. Set AIFZ_KS and AIFZ_KS_PASS for a build people install and update.');
}
fs.mkdirSync(p.dirname(OUT), { recursive: true });
run(TOOL.apksigner, ['sign', '--ks', ks, '--ks-pass', 'env:AIFZ_KS_PASS', '--key-pass', 'env:AIFZ_KS_PASS', '--ks-key-alias', alias,
  '--out', OUT, p.join(WORK, 'aligned.apk')], { env });
const verify = run(TOOL.apksigner, ['verify', '--verbose', '--min-sdk-version', String(MIN_SDK), OUT]);
if (!/Verifies/.test(verify)) { console.error(verify); process.exit(1); }
const schemes = (verify.match(/using (v\d) scheme[^:]*: true/g) || []).map(s => s.match(/v\d/)[0]);
const sha = crypto.createHash('sha256').update(fs.readFileSync(OUT)).digest('hex');
const info = { file: p.relative(R, OUT), bytes: fs.statSync(OUT).size, sha256: sha, versionCode, versionName, minSdk: MIN_SDK, targetSdk: TARGET_SDK,
  python: pyv, packages: pkgs, signed: schemes, throwawayKey: !process.env.AIFZ_KS };
fs.writeFileSync(OUT.replace(/\.apk$/, '.json'), JSON.stringify(info, null, 2) + '\n');
say(`${info.file}: ${(info.bytes / 1048576).toFixed(1)} MB, version ${versionName} (${versionCode}), signed ${schemes.join('+')}, sha256 ${sha.slice(0, 16)}…`);
