/* Sign in with GitHub's device flow, for the Android app. Reached as a POST to
   /api/auth/login (a GET there is the ordinary web sign-in), because the host
   caps how many functions a deployment may have and this one does not need its own.

   GitHub refuses its ordinary sign-in page inside an app's embedded browser,
   and the app has no web address of its own for GitHub to send you back to.
   The device flow needs neither: the app shows a short code, you type it at
   github.com/login/device in your phone's browser and press Authorize, and
   the app, which has been asking "done yet?", is told yes.

   start: asks GitHub for a code.   poll: asks whether it has been approved.
   When it has, this makes the same session the web sign-in makes, and hands
   the token to the app to keep. It needs GITHUB_CLIENT_ID only, and the OAuth
   app on GitHub must have "Enable Device Flow" ticked. */
import { send, readJson, query, ready, configured } from './db.js';
import { randomToken, sha256, maySignIn, isEditor, SESSION_DAYS } from './auth.js';
import { cors } from './cors.js';
import { limited, caller } from './limit.js';

const GH = () => (process.env.GITHUB_BASE || 'https://github.com').replace(/\/+$/, '');
const GH_API = () => (process.env.GITHUB_API_BASE || 'https://api.github.com').replace(/\/+$/, '');
const post = (url, body) => fetch(url, { method: 'POST',
  headers: { accept: 'application/json', 'content-type': 'application/json', 'user-agent': 'ai-from-zero' },
  body: JSON.stringify(body) }).then(r => r.json().catch(() => ({})));

export default async function handler(req, res) {
  if (cors(req, res)) return;
  if (!process.env.GITHUB_CLIENT_ID) return send(res, 501, { error: 'sign_in_not_configured' });
  if (req.method !== 'POST') return send(res, 405, { error: 'method' });
  if (req.headers['x-aifz'] !== '1') return send(res, 403, { error: 'forbidden' });
  try {
    if (!configured()) return send(res, 503, { error: 'no_database' });
    await ready();
    if (await limited(res, 'device:' + caller(req), 40, 60)) return;
    let body; try { body = await readJson(req); } catch { return send(res, 400, { error: 'bad_json' }); }
    const client_id = process.env.GITHUB_CLIENT_ID;

    if (body.step === 'start') {
      const d = await post(`${GH()}/login/device/code`, { client_id, scope: 'read:user' });
      if (!d.device_code || !d.user_code) return send(res, 502, { error: 'github_refused', detail: d.error || null });
      return send(res, 200, { device_code: d.device_code, user_code: d.user_code,
        verification_uri: d.verification_uri || `${GH()}/login/device`,
        expires_in: d.expires_in || 900, interval: d.interval || 5 });
    }

    if (body.step === 'poll') {
      const code = typeof body.device_code === 'string' ? body.device_code : '';
      if (code.length < 10 || code.length > 200) return send(res, 400, { error: 'bad_request' });
      const tok = await post(`${GH()}/login/oauth/access_token`,
        { client_id, device_code: code, grant_type: 'urn:ietf:params:oauth:grant-type:device_code' });
      if (tok.error === 'authorization_pending') return send(res, 200, { status: 'pending' });
      if (tok.error === 'slow_down') return send(res, 200, { status: 'slow_down', interval: tok.interval || 10 });
      if (tok.error === 'expired_token') return send(res, 200, { status: 'expired' });
      if (tok.error === 'access_denied') return send(res, 200, { status: 'denied' });
      if (!tok.access_token) return send(res, 400, { error: 'bad_code', detail: tok.error || null });

      const gr = await fetch(`${GH_API()}/user`, { headers: { authorization: `Bearer ${tok.access_token}`,
        accept: 'application/vnd.github+json', 'user-agent': 'ai-from-zero' } });
      if (!gr.ok) return send(res, 502, { error: 'profile_failed' });
      const gh = await gr.json();
      if (!maySignIn(gh.login)) return send(res, 403, { error: 'not_allowed' });

      const t = Date.now();
      await query(
        `INSERT INTO users (gh_id, login, name, avatar, created_at, last_seen)
         VALUES ($1,$2,$3,$4,$5,$6)
         ON CONFLICT (gh_id) DO UPDATE SET login=EXCLUDED.login, name=EXCLUDED.name,
           avatar=EXCLUDED.avatar, last_seen=EXCLUDED.last_seen`,
        [String(gh.id), gh.login, gh.name || null, gh.avatar_url || null, t, t]);
      const rows = await query('SELECT id FROM users WHERE gh_id = $1', [String(gh.id)]);
      const token = randomToken();
      await query('INSERT INTO sessions (token_hash,user_id,created_at,expires_at) VALUES ($1,$2,$3,$4)',
        [sha256(token), rows[0].id, t, t + SESSION_DAYS * 86400000]);
      return send(res, 200, { status: 'ok', token,
        user: { login: gh.login, name: gh.name || null, avatar: gh.avatar_url || null, editor: isEditor(gh.login) } });
    }
    return send(res, 400, { error: 'bad_step' });
  } catch (e) {
    console.error('device', e && e.message);
    return send(res, 500, { error: 'server_error' });
  }
}
