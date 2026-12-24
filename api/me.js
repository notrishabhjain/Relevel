/* GET     who is signed in
   DELETE  remove the signed-in person's account and everything stored for it */
import { query, send } from './_lib/db.js';
import { guard, isEditor, clearCookie, COOKIE } from './_lib/auth.js';
export default guard(async (req, res, user) => {
  if (req.method === 'DELETE') {
    if (!user) return send(res, 401, { error: 'unauthorized' });
    /* sessions, progress, history, plan notes, devices and certificate go with it */
    await query('DELETE FROM users WHERE id = $1', [user.id]);
    res.setHeader('set-cookie', clearCookie(COOKIE, req));
    return send(res, 200, { ok: true });
  }
  if (!user) return send(res, 200, { user: null });
  send(res, 200, { user: {
    login: user.login, name: user.name, avatar: user.avatar,
    editor: isEditor(user.login)
  }});
}, { write: true });
