/* The course certificate (Dec 2026): what it is called, who issues it, what it
   takes to earn it, and how long it stays valid. One file, read by the app
   (build.js injects it as window.CERT) and by the server, which checks the
   person's synced progress before it registers a credential.

   The issuer is the course's own credentialing name, chosen so that it is not
   the name of any real university, company or certification body (searched
   Dec 2026). Never put a real institution's name, mark or seal here, and never
   print a claim the checks below do not make true. */

export const CERT = {
  issuer: 'Norvane Institute for AI Product Leadership',
  issuerShort: 'Norvane Institute',
  title: 'Professional Certificate in Applied Generative AI for Product Leaders',
  short: 'Applied Generative AI for Product Leaders',
  code: 'AGP',
  level: 'Professional',
  role: 'AI Product Manager · AI Product Owner · AI Delivery Lead',
  industry: 'Consulting, public sector and technology',
  validMonths: 24,
  exitN: 13,                       // the final exit test (reference.js APPENDIX.exit), self-assessed
  skillsN: 30,                     // skills proven: two different questions right in each
  perDomain: 2,                    // and at least this many in every domain
  capstone: 'ch21cap',             // Chapter 34: discover, build, break, measure, ship and defend
  project: {
    name: 'Bharat Privacy Guard',
    line: 'A tool that finds and masks Aadhaar, PAN and other personal details in English, Hindi and Hinglish text, published with its own measured results.'
  },
  note: 'An independent professional-development certificate, based on progress recorded by the holder and not supervised. It is not a degree or a government-accredited qualification.',
  /* the skill domains (src/data/skills.js): id, first and last skill number, and
     one line on what the holder has answered questions on */
  competencies: [
    ['pm', 'Product discovery, strategy, analytics and prioritisation', 33, 43],
    ['mech', 'Model mechanics: tokens, context, cost and latency', 1, 5],
    ['ret', 'Retrieval: chunking, search by meaning, hybrid search', 6, 10],
    ['eval', 'Evaluation: ground truth, judges, error analysis', 11, 15],
    ['sys', 'Agents and systems: tools, context, structured output', 16, 20],
    ['risk', 'Risk and governance: injection, controls, oversight', 21, 25],
    ['prod', 'Product judgement: unit economics, vendors, AI specs', 26, 32],
    ['del', 'Delivery: scoping, rollout, buying AI, incidents', 44, 47]
  ]
};

/* The published capstone: a link anyone can open, and its three headline
   numbers. They are the holder's own figures, and are shown as such. */
export function capEvidence(S) {
  const e = (S && S.capEv) || {}, pct = v => typeof v === 'number' && v >= 0 && v <= 100;
  const url = typeof e.url === 'string' && /^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)+(:\d+)?(\/[^\s<>"'`]*)?$/i.test(e.url) && e.url.length <= 300;
  return url && pct(e.caught) && pct(e.alarms) && typeof e.cost === 'number' && e.cost >= 0 && e.cost < 1e6
    ? { url: e.url, caught: e.caught, alarms: e.alarms, cost: e.cost } : null;
}

/* Skills proven: a skill counts when two different questions on it were answered
   right (the same evidence the Working level needs). */
export function skillsProven(S) {
  const right = {}, done = [];
  (S && Array.isArray(S.att) ? S.att : []).forEach(a => { if (a && a.k && a.sk && a.i) (right[a.sk] = right[a.sk] || {})[a.i] = 1; });
  Object.keys(right).forEach(k => { if (Object.keys(right[k]).length >= 2) done.push(+String(k).slice(1)); });
  const domains = CERT.competencies.map(c => ({ id: c[0], d: done.filter(n => n >= c[2] && n <= c[3]).length }));
  return { n: domains.reduce((a, x) => a + x.d, 0), domains, short: domains.filter(x => x.d < CERT.perDomain).map(x => x.id) };
}

/* Hours: the route's own planned minutes, never the length of every chapter. */
export function certHours(S, R) {
  const r = R.routeOf ? R.routeOf(S || {}) : R;
  return Math.round(r.WEEKS.reduce((a, w) => a + (w.mins || 0), 0) / 60);
}

/* Where a progress record stands against the bar. R is the route module
   (src/data/route.mjs) or window.ROUTE, so this file imports nothing. */
export function certStatus(S, R) {
  S = S || {};
  const p = R.progressOf(S), ex = Object.keys(S.exit || {}).filter(k => S.exit[k]).length;
  const sk = skillsProven(S), ev = capEvidence(S), chapter = !!(S.done && S.done[CERT.capstone]);
  const route = { d: p.done, n: p.total, ok: p.total > 0 && p.done >= p.total };
  const skills = { d: Math.min(sk.n, CERT.skillsN), n: CERT.skillsN, short: sk.short, ok: sk.n >= CERT.skillsN && !sk.short.length };
  const exit = { d: Math.min(ex, CERT.exitN), n: CERT.exitN, ok: ex >= CERT.exitN };
  const capstone = { d: (chapter ? 1 : 0) + (ev ? 1 : 0), n: 2, chapter, evidence: ev, ok: chapter && !!ev };
  return { route, skills, exit, capstone, ok: route.ok && skills.ok && exit.ok && capstone.ok };
}

/* A credential id: NVI-AGP-2026-7K4Q-M2XP. Letters that cannot be misread.
   Certificates issued before 22 December 2026 begin AIFZ- and stay checkable. */
export const ID_RE = /^(NVI|AIFZ)-[A-Z]{3}-\d{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}$/;
export function makeId(year, bytes) {
  const A = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  const s = Array.from(bytes.slice(0, 8), b => A[b % 32]).join('');
  return 'NVI-' + CERT.code + '-' + year + '-' + s.slice(0, 4) + '-' + s.slice(4, 8);
}
