/* Exercises the API against the dev server. `node tools/api-test.mjs` */
import { readFileSync, existsSync } from 'node:fs';
import crypto from 'node:crypto';
import { messageFor, weekdaysSince, istParts, allowedEndpoint, makeKeys, vapidHeader, START, SEND_FROM_MINUTE, SEND_UNTIL_MINUTE } from '../api/_lib/nudge.js';
import { MESSAGES } from '../api/_lib/nudge-messages.js';
import { STEPS, WEEKS, stepDone } from '../src/data/route.mjs';
import * as ROUTE from '../src/data/route.mjs';
import { CERT, ID_RE, certStatus, certHours, skillsProven } from '../src/data/cert.mjs';
const EXPECT = JSON.parse(readFileSync(new URL('../content/defaults.json', import.meta.url), 'utf8'));
const B = process.env.BASE || 'http://127.0.0.1:8788';
let pass = 0, fail = 0;
const ok = (c, m, extra) => { c ? pass++ : (fail++, console.log('  FAIL', m, extra ?? '')); 
  if (c) console.log('  ok  ', m); };

let cookie = '';
async function api(p, o = {}) {
  const h = Object.assign({ 'x-aifz': '1' }, o.headers || {});
  if (cookie) h.cookie = cookie;
  if (o.body && typeof o.body !== 'string') { h['content-type'] = 'application/json'; o.body = JSON.stringify(o.body); }
  const r = await fetch(B + p, Object.assign({ redirect: 'manual' }, o, { headers: h }));
  const sc = r.headers.get('set-cookie');
  if (sc) cookie = sc.split(';')[0];
  let body = null; try { body = await r.json(); } catch {}
  return { status: r.status, body, headers: r.headers };
}

console.log('\n— anonymous —');
let r = await api('/api/health');
ok(r.status === 200 && r.body.ok && r.body.dbReady, 'health reports a ready database', r.body);
r = await api('/api/me');
ok(r.status === 200 && r.body.user === null, 'me is null when signed out', r.body);
r = await api('/api/state');
ok(r.status === 401, 'progress needs a session', r.status);
r = await api('/api/content');
ok(r.status === 200 && r.body.content.items.data.length === EXPECT.items.length,
  'content reads without a session');
ok(r.body.editor === false, 'anonymous is not an editor');
const v0 = r.body.content.items.version;
{ const e = await api('/api/content?edited=1');
  ok(e.status === 200 && e.body.content.items.version === v0 && e.body.content.items.data === undefined, 'the app asks only for edited content, and gets no copy of what it already carries', JSON.stringify(e.body).slice(0, 200)); }
r = await api('/api/content', { method: 'PUT', body: { kind: 'items', baseVersion: v0, data: [] } });
ok(r.status === 403, 'anonymous cannot write content', r.status);

console.log('\n— signed in as an editor —');
await api('/api/dev/login?login=localdev');
r = await api('/api/me');
ok(r.status === 200 && r.body.user && r.body.user.login === 'localdev', 'me returns the user', r.body);
r = await api('/api/content');
ok(r.body.editor === true, 'the configured editor is recognised');

console.log('\n— progress —');
r = await api('/api/state');
ok(r.status === 200 && r.body.version === 0, 'a new account starts at version 0', r.body);
r = await api('/api/state', { method: 'PUT', body: { baseVersion: 0, data: { done: { ch1: 1 } }, device: 'test' } });
ok(r.status === 200 && r.body.version === 1, 'first write lands at version 1', r.body);
r = await api('/api/state', { method: 'PUT', body: { baseVersion: 0, data: { done: { ch2: 1 } }, device: 'stale' } });
ok(r.status === 409, 'a stale device is refused', r.status);
ok(r.body && r.body.data && r.body.data.done.ch1 === 1, 'the refusal carries the server copy back', r.body && r.body.data);
r = await api('/api/state', { method: 'PUT', body: { baseVersion: 1, data: { done: { ch1: 1, ch2: 1 } }, device: 'test' } });
ok(r.status === 200 && r.body.version === 2, 'the rebased write succeeds');
r = await api('/api/history');
ok(r.status === 200 && r.body.versions.length === 2, 'history has both versions', r.body.versions && r.body.versions.length);
r = await api('/api/restore', { method: 'POST', body: { version: 1 } });
ok(r.status === 200, 'restore accepts an earlier version', r.status);
r = await api('/api/state');
ok(r.body.data.done.ch2 === undefined, 'restore actually rolled the data back', r.body.data);
r = await api('/api/state', { method: 'PUT', headers: { 'x-aifz': '' }, body: { baseVersion: 9, data: {} } });
ok(r.status === 403, 'a progress write without the same-origin header is refused', r.status);
r = await api('/api/state', { headers: { 'x-aifz': '' } });
ok(r.status === 200, 'a read without it still works', r.status);

console.log('\n— editing content —');
r = await api('/api/content');
const items = r.body.content.items.data, iv = r.body.content.items.version;
const edited = JSON.parse(JSON.stringify(items));
edited[0][4] = 'EDITED STEM';
r = await api('/api/content', { method: 'PUT', body: { kind: 'items', baseVersion: iv, data: edited } });
ok(r.status === 200 && r.body.version === iv + 1, 'an editor can publish questions', r.body);
r = await api('/api/content?kind=items');
ok(r.body.content.items.data[0][4] === 'EDITED STEM', 'the edit is what comes back');
ok(r.body.content.items.updatedBy === 'localdev', 'the row records who wrote it', r.body.content.items.updatedBy);
r = await api('/api/content', { method: 'PUT', body: { kind: 'items', baseVersion: iv, data: edited } });
ok(r.status === 409, 'publishing on a stale version is refused', r.status);

console.log('\n— validation —');
const bad = JSON.parse(JSON.stringify(items));
bad[0][6] = 99;
r = await api('/api/content', { method: 'PUT', body: { kind: 'items', baseVersion: iv + 1, data: bad } });
ok(r.status === 422 && /answer must index/.test(r.body.detail || ''), 'an out-of-range answer is rejected', r.body);
r = await api('/api/content', { method: 'PUT', body: { kind: 'items', baseVersion: iv + 1, data: [] } });
ok(r.status === 422, 'an empty question bank is rejected', r.status);
r = await api('/api/content', { method: 'PUT', body: { kind: 'items', baseVersion: iv + 1, data: items } });
ok(r.status === 200, 'the untouched built-in bank still validates', r.body && r.body.detail);
r = await api('/api/content', { method: 'PUT', body: { kind: 'chapters', baseVersion: 1, data: (await api('/api/content?kind=chapters')).body.content.chapters.data } });
ok(r.status === 200, 'the untouched built-in chapters still validate', r.body && r.body.detail);
r = await api('/api/content', { method: 'PUT', body: { kind: 'nope', baseVersion: 1, data: [] } });
ok(r.status === 400, 'an unknown kind is refused', r.status);
r = await api('/api/content', { method: 'PUT', headers: { 'x-aifz': '' },
  body: { kind: 'items', baseVersion: 99, data: items } });
ok(r.status === 403, 'a content write without the same-origin header is refused', r.status);

console.log('\n— cross-references —');
const orph = JSON.parse(JSON.stringify(items));
orph[0][1] = 'S99';
const cv = (await api('/api/content?kind=items')).body.content.items.version;
r = await api('/api/content', { method: 'PUT', body: { kind: 'items', baseVersion: cv, data: orph } });
ok(r.status === 200 && (r.body.warnings || []).some(w => /S99/.test(w)), 'a question pointing at a missing skill warns', r.body.warnings);

console.log('\n— reset —');
r = await api('/api/content?reset=items', { method: 'POST' });
ok(r.status === 200, 'reset succeeds', r.status);
r = await api('/api/content?kind=items');
ok(r.body.content.items.data[0][4] !== 'EDITED STEM', 'reset restored the built-in text');
/* A reset hands the kind back to the build, so the live row goes back to
   being built-in-owned and later deploys may update it again — which is the
   whole point of resetting. Who asked for it is recorded in the history entry
   (there is no endpoint that reads content history, so the seeding suite
   covers the ownership rule end to end instead). */
ok(r.body.content.items.updatedBy === 'built-in',
   'reset hands the kind back to the build', r.body.content.items.updatedBy);

console.log('\n— plan tracker —');
{
  const saved = cookie;
  cookie = '';
  r = await api('/api/plan');
  ok(r.status === 401, 'the tracker needs a session', r.status);
  r = await api('/api/plan-status?id=' + 'a'.repeat(32));
  ok(r.status === 404, 'an unknown status link is a 404', r.status);
  cookie = saved;
  r = await api('/api/plan');
  ok(r.status === 200 && Object.keys(r.body.data.weeks).length === 0 && r.body.shareId === null, 'a new tracker is empty and unshared', r.body);
  r = await api('/api/plan', { method: 'PUT', body: { data: { weeks: {
    1: { link: 'https://github.com/x/y', note: 'done', u: 100 },
    2: { note: 'week two', u: 100 }, 99: { note: 'x', u: 1 } }, gates: { M1: { passed: true, u: 5 }, X9: { passed: true } },
    parking: { p1: { text: 'learn Rust', u: 3 } } } } });
  ok(r.status === 200 && r.body.data.weeks[1].note === 'done' && !r.body.data.weeks[99] && !r.body.data.gates.X9, 'saves the plan notes and drops unknown weeks and gates', r.body);
  r = await api('/api/plan', { method: 'PUT', body: { data: { weeks: { 1: { note: 'older', u: 50 }, 3: { note: 'three', u: 60 } } } } });
  ok(r.body.data.weeks[1].note === 'done', 'an older edit does not overwrite a newer one', r.body.data.weeks[1]);
  ok(r.body.data.weeks[3].note === 'three' && r.body.data.weeks[2].note === 'week two', 'edits to different weeks are both kept');
  r = await api('/api/plan', { method: 'PUT', body: { data: { weeks: { 1: { note: 'newer', link: 'javascript:alert(1)', u: 500 } } } } });
  ok(r.body.data.weeks[1].note === 'newer' && r.body.data.weeks[1].link === '', 'a newer edit wins and a non-http link is dropped', r.body.data.weeks[1]);
  r = await api('/api/plan', { method: 'PUT', body: { data: {
    topics: { t3: { can: true, note: 'zq-worksheet-note', u: 70 }, bad: { can: true, u: 1 } },
    ticks: { 'pre-time': { on: true, u: 70 }, 'not a key': { on: true, u: 1 } } } } });
  ok(r.status === 200 && r.body.data.topics.t3.can && r.body.data.topics.t3.note === 'zq-worksheet-note' && !r.body.data.topics.bad &&
     r.body.data.ticks['pre-time'].on && !r.body.data.ticks['not a key'] && r.body.data.weeks[1].note === 'newer',
     'the worksheet keeps its notes and ticks in the same document, and the plan notes stay', r.body.data);
  r = await api('/api/plan', { method: 'PUT', body: { data: { weeks: { 4: { note: 'four', u: 80 } } } } });
  ok(r.body.data.topics.t3.note === 'zq-worksheet-note' && r.body.data.ticks['pre-time'].on && r.body.data.weeks[4].note === 'four',
     'a save from the plan keeps the worksheet notes', r.body.data);
  r = await api('/api/plan', { method: 'PUT', body: { data: { topics: { t3: { can: false, note: 'stale', u: 10 } } } } });
  ok(r.body.data.topics.t3.note === 'zq-worksheet-note' && r.body.data.topics.t3.can, 'an older worksheet edit does not overwrite a newer one', r.body.data.topics.t3);
  r = await api('/api/plan', { method: 'POST', body: { share: true } });
  const sid = r.body.shareId;
  ok(r.status === 200 && /^[0-9a-f]{32}$/.test(sid), 'sharing creates an unguessable id', r.body);
  cookie = '';
  r = await api('/api/plan-status?id=' + sid);
  ok(r.status === 200 && r.body.of === 28 && r.body.steps > 100 && !('link' in r.body) && !JSON.stringify(r.body).includes('learn Rust') && !JSON.stringify(r.body).includes('zq-worksheet-note'), 'the status link shows route counts only', r.body);
  cookie = saved;
  r = await api('/api/plan', { method: 'POST', body: { share: false } });
  cookie = '';
  r = await api('/api/plan-status?id=' + sid);
  ok(r.status === 404, 'turning sharing off kills the old link', r.status);
  cookie = saved;
  /* Start the course again: reset empties the document instead of merging into it */
  r = await api('/api/plan', { method: 'PUT', body: { data: {}, reset: true } });
  ok(r.status === 200 && !Object.keys(r.body.data.topics).length && !Object.keys(r.body.data.weeks).length && !Object.keys(r.body.data.ticks).length,
     'a reset empties the plan and worksheet notes', r.body.data);
  r = await api('/api/plan');
  ok(!JSON.stringify(r.body.data).includes('zq-worksheet-note'), 'and they stay empty');
}

console.log('\n— the calendar restart reaches the check-in summary —');
{
  const { status } = await import('../api/_lib/plan.js');
  const now = Date.parse('2026-11-10T06:00:00Z');
  ok(status({}, {}, now).week === 4 && status({}, { routeStart: '2026-11-10' }, now).week === 1 && status({}, { routeStart: 'nonsense' }, now).week === 4,
     'the summary counts weeks from the restart day when there is one, and from 19 Oct otherwise');
}

console.log('\n— the check-in summary follows the route the person chose (Phase 3c) —');
{
  const { status } = await import('../api/_lib/plan.js');
  const now = Date.parse('2026-11-10T06:00:00Z');
  const full = status({}, {}, now), exp = status({}, { route: 'experienced', done: { ch0: true } }, now);
  ok(full.of === WEEKS.length && exp.of === 16, 'the summary counts 16 weeks on the Experienced route', full.of + ' / ' + exp.of);
  ok(exp.next && exp.next.title === 'Your learning system: role, evidence and a capstone problem' && exp.next.week === 1, 'and names the next step from that route', JSON.stringify(exp.next));
}

console.log('\n— daily reminder —');
{
  ok(MESSAGES.length === 30 && MESSAGES.every((m, i) => m.startsWith('Day ' + (i + 1) + '. ')), 'there are thirty messages, numbered in order');
  ok(START === '2026-10-19' && istParts(Date.parse('2026-10-19T06:30:00Z')).minutes === 720, '06:30 UTC is 12:00 in India');
  {
    const V = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
    ok((V.crons || []).some(c => c.path === '/api/nudge?run=1' && c.schedule === '30 6 * * *'), 'a Vercel cron sends the daily reminder at 12:00 India time', JSON.stringify(V.crons));
    const inWin = iso => { const m = istParts(Date.parse(iso)).minutes; return m >= SEND_FROM_MINUTE && m <= SEND_UNTIL_MINUTE; };
    ok(inWin('2026-10-21T06:00:00Z') && inWin('2026-10-21T06:59:00Z'), 'the cron’s hour falls inside the send window (11:30–12:29 in India)');
  }
  ok(messageFor('2026-10-19').n === 1 && messageFor('2026-10-23').n === 5 && messageFor('2026-10-26').n === 6, 'weekdays count up from day 1, skipping weekends');
  ok(weekdaysSince(START, '2026-10-25') === 5 && messageFor('2026-10-24').n === 5, 'a weekend repeats the last weekday');
  ok(messageFor('2026-11-27').n === 30 && messageFor('2026-11-30').n === 1, 'after thirty weekdays it starts again');
  ok(messageFor('2026-10-19').title === 'Day 1 of 30: your ten minutes' && !messageFor('2026-10-19').body.startsWith('Day'), 'title and body are split');
  ok(MESSAGES.every(m => !/Chapter \d|chapter \d/.test(m)), 'the firm lines never name a chapter, so they cannot disagree with the route');
  {
    const fresh = messageFor('2026-10-19', {});
    ok(fresh.url === '/app/#/ch/ch0' && /Chapter 0/.test(fresh.body), 'signed in and new: the task is the route’s first step, Start here', fresh);
    const behind = messageFor('2026-11-03', { done: { ch0: 1 }, read: { 'preface.html': 1 } });
    ok(behind.url === '/book/01-the-number-in-the-chat.html' && /The Number in the Chat/.test(behind.body), 'behind the calendar: the task is the next open step, not the calendar’s', behind);
    ok(messageFor('2026-11-03', { lang: 'hi', done: { ch0: 1 }, read: { 'preface.html': 1 } }).url.startsWith('/book/hi/'), 'and it opens the Hinglish book for a Hinglish reader');
    const half = messageFor('2026-11-03', { steps: Object.fromEntries(STEPS.slice(0, 12).map(x => [x.id, 1])), done: { ch0: 1 }, read: Object.fromEntries(STEPS.slice(0, 12).filter(x => x.book).map(x => [x.book, 1])) });
    ok(/second half/.test(half.body) || /first half/.test(half.body) || /Today:/.test(half.body), 'a half chapter is named as a half', half.body);
    const all = { done: {}, read: {}, steps: {} };
    STEPS.forEach(x => { if (x.kind === 'chapter') all.done[x.ch] = 1; else if (x.kind === 'read') all.read[x.book] = 1; else all.steps[x.id] = 1; });
    ok(STEPS.every(x => stepDone(x, all)) && /Every step on the route is done/.test(messageFor('2026-12-01', all).body), 'with every step done, it says so');
    const anon = messageFor('2026-11-03');
    ok(anon.url === '/app/#/start' && anon.body.includes('This week: ' + WEEKS[2].title + '.'), 'signed out: the calendar names the week, the site names the step', anon);
  }
  ok(allowedEndpoint('https://fcm.googleapis.com/fcm/send/abc') && allowedEndpoint('https://updates.push.services.mozilla.com/wpush/v2/x') &&
     allowedEndpoint('https://web.push.apple.com/abc') && !allowedEndpoint('http://fcm.googleapis.com/x') &&
     !allowedEndpoint('https://evil.example.com/fcm.googleapis.com') && !allowedEndpoint('https://127.0.0.1/x') && !allowedEndpoint('nonsense'),
     'only real push services are accepted as destinations');
  {
    const k = makeKeys(), h = vapidHeader(k, 'https://fcm.googleapis.com/fcm/send/abc', 1700000000000);
    const m = /^vapid t=([\w-]+)\.([\w-]+)\.([\w-]+), k=([\w-]+)$/.exec(h);
    ok(!!m && m[4] === k.pub && Buffer.from(m[4], 'base64url').length === 65, 'the signing header has a 65-byte public key');
    const pubKey = crypto.createPublicKey({ key: { kty: 'EC', crv: 'P-256', x: Buffer.from(m[4], 'base64url').subarray(1, 33).toString('base64url'), y: Buffer.from(m[4], 'base64url').subarray(33).toString('base64url') }, format: 'jwk' });
    ok(crypto.verify('sha256', Buffer.from(m[1] + '.' + m[2]), { key: pubKey, dsaEncoding: 'ieee-p1363' }, Buffer.from(m[3], 'base64url')), 'the signature verifies against that key');
    ok(JSON.parse(Buffer.from(m[2], 'base64url')).aud === 'https://fcm.googleapis.com', 'and names the push service it is for');
  }
  const saved = cookie;
  cookie = '';
  r = await api('/api/nudge?today=1');
  ok(r.status === 200 && /^Day \d+ of 30/.test(r.body.title) && typeof r.body.url === 'string' && r.body.url.startsWith('/'), 'today’s message is public', r.body);
  r = await api('/api/nudge');
  ok(r.status === 200 && r.body.key.length === 87 && r.body.devices === 0 && r.body.signedIn === false, 'the public key is available signed out', r.body);
  r = await api('/api/nudge', { method: 'POST', body: { test: true } });
  ok(r.status === 401, 'turning a device on needs a session', r.status);
  cookie = saved;
  r = await api('/api/nudge', { method: 'POST', body: { subscription: { endpoint: 'https://evil.example.com/x' } } });
  ok(r.status === 400, 'a destination that is not a push service is refused', r.status);
  r = await api('/api/nudge', { method: 'POST', body: { subscription: { endpoint: 'https://fcm.googleapis.com/fcm/send/test-device-1' } } });
  ok(r.status === 200, 'a device can be added', r.status);
  r = await api('/api/nudge');
  ok(r.body.devices === 1 && r.body.signedIn === true, 'and is counted for this person', r.body);
  r = await api('/api/nudge?endpoint=' + encodeURIComponent('https://fcm.googleapis.com/fcm/send/test-device-1'));
  ok(r.body.known === true, 'the bell can ask whether its own device is on file', r.body);
  r = await api('/api/nudge', { method: 'POST', headers: { 'x-aifz': '' }, body: { subscription: { endpoint: 'https://fcm.googleapis.com/fcm/send/x' } } });
  ok(r.status === 403, 'a write without the site header is refused (so every page must send it)', r.status);
  r = await api('/api/nudge', { method: 'POST', body: { unsubscribe: 'https://fcm.googleapis.com/fcm/send/test-device-1' } });
  r = await api('/api/nudge');
  ok(r.body.devices === 0, 'and can be removed', r.body);
  r = await api('/api/nudge?run=1');
  ok(r.status === 200 && typeof r.body.sent === 'number', 'the scheduled send runs', r.body);
  r = await api('/api/nudge?run=1');
  ok(r.status === 200 && r.body.sent === 0, 'and a second call the same day sends nothing', r.body);
  let last = 0;
  for (let i = 0; i < 11; i++) last = (await api('/api/nudge', { method: 'POST', body: { test: true } })).status;
  ok(last === 429, 'asking for test sends over and over is slowed down', last);
}

console.log('\n— signing out —');
/* ---- the Android app: a bearer token, CORS for its address only, and device sign-in ---- */
console.log('\n— the Android app: device sign-in, bearer sessions and CORS —');
{
  const APP = 'https://appassets.androidplatform.net';
  const raw = async (p, o = {}) => {
    const h = Object.assign({ 'x-aifz': '1' }, o.headers || {});
    if (o.body && typeof o.body !== 'string') { h['content-type'] = 'application/json'; o.body = JSON.stringify(o.body); }
    const r = await fetch(B + p, Object.assign({ redirect: 'manual' }, o, { headers: h }));
    let body = null; try { body = await r.json(); } catch { }
    return { status: r.status, body, headers: r.headers };
  };
  const dev = body => raw('/api/auth/login', { method: 'POST', body, headers: { origin: APP } });
  let q = await raw('/api/health');
  ok(q.body.deviceSignIn === true && q.body.signIn === false, 'health says device sign-in is available with only a client id', q.body);
  const pre = await fetch(B + '/api/state', { method: 'OPTIONS', headers: { origin: APP, 'access-control-request-method': 'PUT', 'access-control-request-headers': 'authorization,x-aifz,content-type' } });
  ok(pre.status === 204 && pre.headers.get('access-control-allow-origin') === APP && /authorization/.test(pre.headers.get('access-control-allow-headers')), 'the app’s address may call the API across origins', pre.status);
  const pre2 = await fetch(B + '/api/state', { method: 'OPTIONS', headers: { origin: 'https://evil.example', 'access-control-request-method': 'PUT' } });
  ok(!pre2.headers.get('access-control-allow-origin'), 'no other address gets that permission');
  q = await dev({ step: 'start' });
  ok(q.status === 200 && q.body.user_code === 'ABCD-1234' && q.body.device_code && q.body.interval >= 1, 'start returns a code to type at GitHub', q.body);
  ok(q.headers.get('access-control-allow-origin') === APP, 'and answers the app across origins');
  q = await dev({ step: 'poll', device_code: 'fake-device-code-waiting' });
  ok(q.status === 200 && q.body.status === 'pending', 'polling before approval says pending', q.body);
  q = await dev({ step: 'poll', device_code: 'fake-device-code-denied' });
  ok(q.body.status === 'denied', 'a refused code is reported as denied', q.body);
  q = await dev({ step: 'poll', device_code: 'fake-device-code-expired' });
  ok(q.body.status === 'expired', 'an old code is reported as expired', q.body);
  q = await dev({ step: 'poll', device_code: 'x' });
  ok(q.status === 400, 'a malformed code is refused', q.status);
  q = await dev({ step: 'poll', device_code: 'fake-device-code-approved' });
  const token = q.body && q.body.token;
  ok(q.status === 200 && q.body.status === 'ok' && /^[a-f0-9]{64}$/.test(token || '') && q.body.user.login === 'devflow', 'an approved code returns a session token and who signed in', q.body);
  const bearer = { authorization: 'Bearer ' + token, origin: APP };
  q = await raw('/api/me', { headers: bearer });
  ok(q.body.user && q.body.user.login === 'devflow', 'the token signs the app in, with no cookie', q.body);
  q = await raw('/api/state', { headers: bearer });
  ok(q.status === 200 && q.body.version === 0, 'a new account starts at version 0');
  q = await raw('/api/state', { method: 'PUT', headers: bearer, body: { baseVersion: 0, data: { done: { ch1: 1 } }, device: 'Android · app' } });
  ok(q.status === 200 && q.body.version === 1, 'the app can save progress from its own address', q.body);
  q = await raw('/api/state', { method: 'PUT', headers: { authorization: 'Bearer ' + token, origin: APP, 'x-aifz': '' }, body: { baseVersion: 1, data: { done: {} } } });
  ok(q.status === 403, 'a write without the app’s header is refused');
  q = await raw('/api/state', { headers: { authorization: 'Bearer ' + 'a'.repeat(64) } });
  ok(q.status === 401, 'a made-up token is not a session');
  /* a browser cookie is still tied to its own site: a write from another address is refused */
  await api('/api/dev/login?login=localdev');
  q = await api('/api/state', { method: 'PUT', headers: { origin: 'https://evil.example' }, body: { baseVersion: 0, data: { done: {} } } });
  ok(q.status === 403, 'cookie sessions are still refused from another site');
  q = await raw('/api/auth/logout', { method: 'POST', headers: bearer });
  ok(q.status === 200, 'the app can sign out');
  q = await raw('/api/me', { headers: bearer });
  ok(q.body.user === null, 'and the token stops working at once', q.body);
}

console.log('\n— the certificate —');
{
  cookie = '';
  r = await api('/api/plan-status?cert=mine');
  ok(r.status === 401, 'my certificate needs a session', r.status);
  r = await api('/api/plan-status?cert=AIFZ-AGP-2026-0000-0000');
  ok(r.status === 404, 'an unknown credential id is not found', r.status);
  r = await api('/api/plan-status?cert=' + encodeURIComponent("x' OR 1=1"));
  ok(r.status === 404, 'a malformed id is refused before the database', r.status);
  await api('/api/dev/login?login=certtest');
  r = await api('/api/plan-status?cert=mine');
  ok(r.status === 200 && r.body.cert === null && r.body.status.ok === false, 'a new account has no certificate and has not met the bar', r.body);
  r = await api('/api/plan-status?cert=mine', { method: 'POST', body: { name: 'Asha Rao' } });
  ok(r.status === 403 && r.body.error === 'not_yet', 'it is refused before the bar is met', r.body);
  /* everything on the route, the exit test, and the capstone, synced to the account */
  const full = { done: {}, read: {}, steps: {}, exit: {} };
  ROUTE.STEPS.forEach(st => { if (st.kind === 'chapter') full.done[st.ch] = 1; else if (st.kind === 'read') full.read[st.book] = 1; else full.steps[st.id] = 1; });
  for (let i = 0; i < CERT.exitN - 1; i++) full.exit[i] = 1;
  ok(certStatus(full, ROUTE).ok === false && certStatus(full, ROUTE).route.ok, 'one exit-test ability short is still short');
  full.exit[CERT.exitN - 1] = 1; full.done[CERT.capstone] = 1;
  /* ticks alone do not earn it: the skills must be proven and the capstone published */
  let cs = certStatus(full, ROUTE);
  ok(cs.route.ok && cs.exit.ok && !cs.skills.ok && !cs.capstone.ok && !cs.ok, 'every box ticked, with no questions answered, is not enough');
  const bySk = {}; EXPECT.items.forEach(i => (bySk[i[1]] = bySk[i[1]] || []).push(i[0]));
  const right = (sk, n) => bySk[sk].slice(0, n).map(i => ({ t: 1, i, sk, k: 1, d: 2 }));
  full.att = Object.keys(bySk).filter(k => k < 'S44').flatMap(k => right(k, 2));
  full.capEv = { url: 'https://example.github.io/guard', caught: 94, alarms: 6, cost: 0.12 };
  cs = certStatus(full, ROUTE);
  /* the final test is marked, and a claim that does not add up is refused */
  ok(!cs.test.ok, 'with no final test the bar is not met');
  for (const best of [{ right: 39, of: 50 }, { right: 20, of: 20 }, { right: 60, of: 50 }, { right: '50', of: 50 }]) ok(!certStatus({ ...full, ft: { best } }, ROUTE).test.ok, 'not a pass: ' + JSON.stringify(best));
  full.ft = { best: { at: 1, right: 43, of: 53 } };
  ok(certStatus(full, ROUTE).test.ok, '43 of 53 is a pass');
  { const a = (i, t, k, h) => ({ i, sk: 'S01', t, k, h, d: 2 }), n = att => skillsProven({ att }).n, D = 864e5;
    ok(n([a('x', 1, 1), a('y', 2, 1)]) === 1 && n([a('x', 1, 0), a('x', 2, 1), a('y', 1, 0), a('y', 2, 1)]) === 0 && n([a('x', 1, 1, 1), a('y', 2, 1)]) === 0, 'a right answer straight after seeing it proves nothing');
    ok(n([a('x', 1, 1), a('y', 2, 1), a('y', D, 0)]) === 0 && n([a('x', 1, 1), a('y', 2, 1), a('y', D, 0), a('y', 3 * D, 1)]) === 1, 'a later miss takes the proof away until it is right on another day'); }
  ok(cs.capstone.ok && !cs.skills.ok && cs.skills.short.join() === 'del', 'thirty skills are not enough while one area has none', JSON.stringify(cs.skills));
  full.att.push(...right('S44', 2), ...right('S45', 1), ...right('S45', 1));
  ok(!certStatus(full, ROUTE).skills.ok, 'the same question right twice proves nothing');
  full.att.push(...right('S45', 2));
  for (const url of ['http://example.com', 'javascript:alert(1)', 'https://localhost', 'https://a.b/"><script>']) ok(!certStatus({ ...full, capEv: { ...full.capEv, url } }, ROUTE).ok, 'the capstone link is refused: ' + url);
  ok(certStatus(full, ROUTE).ok, 'with the skills, the link and its numbers, the bar is met');
  r = await api('/api/state');
  r = await api('/api/state', { method: 'PUT', body: { baseVersion: r.body.version, data: full, device: 'test' } });
  ok(r.status === 200, 'the finished record syncs');
  r = await api('/api/plan-status?cert=mine', { method: 'POST', headers: { origin: 'https://evil.example' }, body: { name: 'Asha Rao' } });
  ok(r.status === 403 && r.body.error === 'forbidden', 'issuing is refused from another site', r.body);
  r = await api('/api/plan-status?cert=mine', { method: 'POST', body: { name: '  Asha   <b>Rao</b> ', hours: 999, skills: 47, evidence: { url: 'https://evil.example' } } });
  const cid = r.body && r.body.cert && r.body.cert.id;
  ok(r.status === 200 && ID_RE.test(cid) && r.body.cert.name === 'Asha bRao/b' && r.body.cert.status === 'valid', 'once the bar is met it issues a credential, with the name cleaned', r.body);
  const yrs = (r.body.cert.expires - r.body.cert.issued) / (365.25 * 864e5);
  ok(yrs > 1.9 && yrs < 2.1 && r.body.cert.hours === certHours(full, ROUTE) && r.body.cert.hours < 120 && r.body.cert.skills === 45 && r.body.cert.evidence.url === full.capEv.url, 'valid for two years, with the route\u2019s planned hours, and nothing taken from the request', r.body.cert);
  r = await api('/api/plan-status?cert=mine', { method: 'POST', body: { name: 'Asha Rao' } });
  ok(r.status === 200 && r.body.cert.id === cid && r.body.cert.name === 'Asha Rao', 'a name fix keeps the same id', r.body);
  cookie = '';
  r = await api('/api/plan-status?cert=' + cid);
  ok(r.status === 200 && r.body.name === 'Asha Rao' && r.body.title === CERT.title && r.body.issuer === CERT.issuer && r.body.status === 'valid' && !('user_id' in r.body),
    'anyone can check it by id, and sees no account details', r.body);
  r = await api('/api/plan-status?cert=' + cid, { method: 'POST', body: {} });
  ok(r.status === 405, 'a credential cannot be changed through its public id', r.status);
}

console.log('\n— bad input, and deleting an account —');
cookie = '';
await api('/api/dev/login?login=localdev');
r = await api('/api/restore', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{' });
ok(r.status === 400, 'malformed JSON is the caller’s fault, not a server error', r.status);
const mine = cookie;
cookie = '';
r = await api('/api/me', { headers: { cookie: 'aifz_sess=%E0%A4' } });
ok(r.status === 200 && r.body.user === null, 'a garbled cookie reads as signed out', r.status);
cookie = mine;
await api('/api/dev/login?login=leaver');
await api('/api/state', { method: 'PUT', body: { baseVersion: 0, data: { done: { ch1: 1 } } } });
const theirs = cookie;
r = await api('/api/me', { method: 'DELETE', headers: { 'x-aifz': '' } });
ok(r.status === 403, 'deleting an account needs the site header', r.status);
r = await api('/api/me', { method: 'DELETE' });
ok(r.status === 200, 'an account can be deleted', r.status);
cookie = theirs;
r = await api('/api/state');
ok(r.status === 401, 'its session and progress are gone with it', r.status);
cookie = mine;
r = await api('/api/state');
ok(r.status === 200 && r.body.version > 0, 'nobody else’s progress is touched', r.body && r.body.version);

await api('/api/auth/logout', { method: 'POST' });
r = await api('/api/me');
ok(r.body.user === null, 'the session is gone after logout', r.body);
r = await api('/api/state');
ok(r.status === 401, 'progress is unreachable again', r.status);

console.log('\n' + pass + ' passed, ' + fail + ' failed\n');
process.exit(fail ? 1 : 0);
