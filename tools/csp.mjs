/* Gives every page of the built site a Content-Security-Policy: scripts only
   from the site itself, Python's CDN, and the inline scripts the build wrote
   (named by their hash). A script injected into a page does not run.

   build.js calls it last; tools/pages-prefix.mjs calls it again, because it
   rewrites pages after the build. android/build.mjs takes the policy out: the
   app adds its own inline script to each page as it serves it. */
import fs from 'node:fs';
import p from 'node:path';
import crypto from 'node:crypto';

export const CSP_META = /<meta http-equiv="Content-Security-Policy"[^>]*>\n?/g;

export function policyFor(html) {
  const hashes = new Set();
  for (const m of html.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (/type=["'](?!text\/javascript|module)/.test(m[1])) continue;     // data, not code
    hashes.add("'sha256-" + crypto.createHash('sha256').update(m[2]).digest('base64') + "'");
  }
  return ["script-src 'self' 'wasm-unsafe-eval' blob: https://cdn.jsdelivr.net", ...hashes].join(' ') + "; object-src 'none'; base-uri 'self'";
}

export function addPolicies(dir) {
  let n = 0;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = p.join(dir, e.name);
    if (e.isDirectory()) { n += addPolicies(f); continue; }
    if (!e.name.endsWith('.html')) continue;
    const html = fs.readFileSync(f, 'utf8').replace(CSP_META, '');
    const tag = `<meta http-equiv="Content-Security-Policy" content="${policyFor(html)}">\n`;
    const out = html.replace(/<meta charset=[^>]*>\n?/i, m => m.replace(/\n?$/, '\n') + tag);
    if (out === html) throw new Error(f + ' has no <meta charset> to put the policy after');
    fs.writeFileSync(f, out); n++;
  }
  return n;
}
