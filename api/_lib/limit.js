/* A small request limit, counted in the database so it holds across serverless
   instances. One row per key and time window; old windows are cleared as new
   ones start. If the count cannot be kept, the request goes through: a limit
   must never take the site down. */
import { query, send } from './db.js';

export const caller = req => String(req.headers['x-forwarded-for'] || (req.socket && req.socket.remoteAddress) || 'unknown').split(',')[0].trim().slice(0, 60);

export async function over(key, max, seconds) {
  try {
    const w = Math.floor(Date.now() / 1000 / seconds);
    const [row] = await query(
      `INSERT INTO rate (k, w, n) VALUES ($1, $2, 1)
       ON CONFLICT (k, w) DO UPDATE SET n = rate.n + 1 RETURNING n`, [key, w]);
    if (row.n === 1) await query('DELETE FROM rate WHERE k = $1 AND w < $2', [key, w]);
    return row.n > max;
  } catch (e) { console.error('limit', e && e.message); return false; }
}

/* true when the request has been answered with 429 */
export async function limited(res, key, max, seconds) {
  if (!await over(key, max, seconds)) return false;
  res.setHeader('retry-after', String(seconds));
  send(res, 429, { error: 'too_many', message: 'Too many requests. Wait a little and try again.' });
  return true;
}
