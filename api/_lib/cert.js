import crypto from 'node:crypto';
import { query, send, readJson } from './db.js';
import { sameOriginWrite } from './auth.js';
import * as ROUTE from '../../src/data/route.mjs';
import { CERT, certStatus, certHours, skillsProven, ID_RE, makeId } from '../../src/data/cert.mjs';

/* The course certificate, served from /api/plan-status?cert=… (the site is at
   its function limit, so it shares that function):
     GET  ?cert=<id>   public: who holds it, what it is, and whether it is valid
     GET  ?cert=mine   signed in: the bar as the server sees it, and my credential
     POST ?cert=mine   { name } signed in: issue (or rename) once the bar is met */
const pub = r => {
  const d = r.data || {}, now = Date.now(), exp = Number(r.expires_at);
  return { id: r.id, name: r.name, title: d.title || CERT.title, issuer: d.issuer || CERT.issuer,
    issued: Number(r.issued_at), expires: exp, project: d.project || CERT.project.name,
    hours: d.hours || null, skills: d.skills || null, test: d.test || null, evidence: d.evidence || null, status: exp > now ? 'valid' : 'expired' };
};
const cleanName = v => (typeof v === 'string' ? v.replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 80) : '');

export async function certHandler(req, res, user, which) {
  if (which !== 'mine') {
    if (req.method !== 'GET') return send(res, 405, { error: 'method' });
    if (!ID_RE.test(which)) return send(res, 404, { error: 'not_found' });
    const row = (await query('SELECT * FROM certs WHERE id=$1', [which]))[0];
    return row ? send(res, 200, pub(row)) : send(res, 404, { error: 'not_found' });
  }
  if (!user) return send(res, 401, { error: 'unauthorized' });
  const pr = (await query('SELECT data FROM progress WHERE user_id=$1', [user.id]))[0];
  const status = certStatus(pr ? pr.data : {}, ROUTE);
  const mine = (await query('SELECT * FROM certs WHERE user_id=$1', [user.id]))[0];
  if (req.method === 'GET') return send(res, 200, { status, cert: mine ? pub(mine) : null });
  if (req.method !== 'POST') return send(res, 405, { error: 'method' });
  if (!sameOriginWrite(req)) return send(res, 403, { error: 'forbidden' });
  let body; try { body = await readJson(req); } catch { return send(res, 400, { error: 'bad_json' }); }
  const name = cleanName(body && body.name);
  if (name.length < 2) return send(res, 400, { error: 'name' });
  if (mine) {
    /* a spelling fix keeps the same id and dates */
    await query('UPDATE certs SET name=$1 WHERE id=$2', [name, mine.id]);
    return send(res, 200, { status, cert: pub({ ...mine, name }) });
  }
  if (!status.ok) return send(res, 403, { error: 'not_yet', status });
  const t = Date.now(), exp = new Date(t); exp.setUTCMonth(exp.getUTCMonth() + CERT.validMonths);
  /* everything printed comes from the record the server checked, not from the request */
  const data = { title: CERT.title, issuer: CERT.issuer, project: CERT.project.name, hours: certHours(pr.data, ROUTE),
    skills: skillsProven(pr.data).n, test: status.test.passed, evidence: status.capstone.evidence };
  for (let i = 0; i < 5; i++) {
    const id = makeId(new Date(t).getUTCFullYear(), crypto.randomBytes(8));
    try {
      await query('INSERT INTO certs (id, user_id, name, issued_at, expires_at, data) VALUES ($1,$2,$3,$4,$5,$6)',
        [id, user.id, name, t, exp.getTime(), JSON.stringify(data)]);
      const row = (await query('SELECT * FROM certs WHERE id=$1', [id]))[0];
      return send(res, 200, { status, cert: pub(row) });
    } catch (e) {
      /* the same person in two tabs: the first one won */
      const again = (await query('SELECT * FROM certs WHERE user_id=$1', [user.id]))[0];
      if (again) return send(res, 200, { status, cert: pub(again) });
    }
  }
  return send(res, 500, { error: 'server_error' });
}
