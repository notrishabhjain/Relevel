import { query, send } from '../_lib/db.js';
import { COOKIE, readCookie, bearerToken, sha256, clearCookie } from '../_lib/auth.js';
import { cors } from '../_lib/cors.js';
export default async function handler(req, res) {
  if (cors(req, res)) return;
  if (req.method !== 'POST') return send(res, 405, { error: 'method' });
  try {
    for (const t of [readCookie(req, COOKIE), bearerToken(req)])
      if (t) await query('DELETE FROM sessions WHERE token_hash = $1', [sha256(t)]);
  } catch (e) { /* clearing the cookie still signs them out */ }
  res.setHeader('set-cookie', clearCookie(COOKIE, req));
  send(res, 200, { ok: true });
}
