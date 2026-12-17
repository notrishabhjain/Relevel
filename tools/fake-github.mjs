/* A stand-in for GitHub's device sign-in, for the API tests. The real one cannot
   be reached from a test, and the point is to run api/_lib/device.js unchanged.

   The code it hands out is approved on the second ask. A device code ending "-approved", "-denied" or "-expired" gets that answer;
   any other is still waiting. */
import http from 'node:http';

export function startFakeGithub(port) {
  const polls = {};                                   // device code -> how many times it has been asked about
  const server = http.createServer(async (req, res) => {
    const chunks = []; for await (const c of req) chunks.push(c);
    let body = {}; try { body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'); } catch { }
    const json = (o, s = 200) => { res.statusCode = s; res.setHeader('content-type', 'application/json'); res.end(JSON.stringify(o)); };
    if (req.url === '/login/device/code') return json({ device_code: 'fake-device-code-waiting', user_code: 'ABCD-1234',
      verification_uri: 'https://github.com/login/device', expires_in: 900, interval: 5 });
    if (req.url === '/login/oauth/access_token') {
      const c = String(body.device_code || '');
      polls[c] = (polls[c] || 0) + 1;
      /* the code the app is given: waiting at first, approved from the second ask, as if the person had pressed Authorize */
      if (c === 'fake-device-code-waiting' && polls[c] >= 2) return json({ access_token: 'gho_fake_token', token_type: 'bearer' });
      if (c.endsWith('-approved')) return json({ access_token: 'gho_fake_token', token_type: 'bearer' });
      if (c.endsWith('-denied')) return json({ error: 'access_denied' });
      if (c.endsWith('-expired')) return json({ error: 'expired_token' });
      return json({ error: 'authorization_pending' });
    }
    if (req.url === '/user' && /^Bearer gho_fake_token$/.test(req.headers.authorization || ''))
      return json({ id: 4242, login: 'devflow', name: 'Dev Flow', avatar_url: '' });
    json({ error: 'not_found' }, 404);
  });
  return new Promise(r => server.listen(port, '127.0.0.1', () => r(server)));
}
