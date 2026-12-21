import { query, send } from './_lib/db.js';
import { guard } from './_lib/auth.js';
import { status } from './_lib/plan.js';
import { certHandler } from './_lib/cert.js';

/* Read-only progress summary for a check-in (a scheduled reminder, for example).
   Reachable only with the unguessable id the owner created on the plan page, and it
   exposes counts and week numbers, never links, notes or the parking lot. */
export default guard(async (req, res, user) => {
  const q = new URL(req.url, 'http://x').searchParams;
  /* the course certificate lives here too (api/_lib/cert.js) */
  if (q.has('cert')) return certHandler(req, res, user, q.get('cert') || '');
  const id = q.get('id') || '';
  if (!/^[0-9a-f]{32}$/.test(id)) return send(res, 404, { error: 'not_found' });
  const row = (await query('SELECT user_id, data FROM plan_progress WHERE share_id=$1', [id]))[0];
  if (!row) return send(res, 404, { error: 'not_found' });
  const pr = (await query('SELECT data FROM progress WHERE user_id=$1', [row.user_id]))[0];
  send(res, 200, status(row.data, pr ? pr.data : null));
});
