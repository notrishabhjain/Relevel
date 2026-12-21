/* The course certificate (Dec 2026): what it is called, who issues it, what it
   takes to earn it, and how long it stays valid. One file, read by the app
   (build.js injects it as window.CERT) and by the server, which checks the
   person's synced progress before it registers a credential.

   The issuer is the course's own credentialing name. It is not, and must never
   look like, any real university, company or certification body. */

export const CERT = {
  issuer: 'AIFZ Institute for AI Product Leadership',
  issuerShort: 'AIFZ Institute',
  title: 'Professional Certificate in Applied Generative AI for Product Leaders',
  short: 'Applied Generative AI for Product Leaders',
  code: 'AGP',
  level: 'Professional · Advanced',
  role: 'AI Product Manager · Product Lead · AI Programme Owner',
  industry: 'Technology, financial services, government and enterprise software',
  validMonths: 24,
  exitN: 13,                       // the final exit test (reference.js APPENDIX.exit)
  capstone: 'ch21cap',             // Chapter 34: discover, build, break, measure, ship and defend
  project: {
    name: 'Bharat Privacy Guard',
    line: 'An AI system that finds and masks Aadhaar, PAN and other personal details in English, Hindi and Hinglish text: discovered with real users, built, red-teamed, measured with its own evaluation set, shipped and defended.'
  },
  /* one line per skill domain (src/data/skills.js), written as what the holder can do */
  competencies: [
    ['pm', 'Product discovery, strategy and prioritisation for AI products'],
    ['mech', 'Model mechanics: tokens, context, cost per query and latency'],
    ['ret', 'Retrieval-augmented generation: chunking, embeddings, hybrid search'],
    ['eval', 'Evaluation design: ground truth, precision and recall, LLM judges'],
    ['sys', 'Agents and systems: tools, structured output, context engineering'],
    ['risk', 'AI risk and governance: prompt injection, guardrails, human oversight'],
    ['prod', 'Product judgement: unit economics, vendor choice, AI PRDs'],
    ['del', 'Delivery and operations: rollout, Day-2 operations, adoption']
  ]
};

/* Where a progress record stands against the bar. R is the route module
   (src/data/route.mjs) or window.ROUTE, so this file imports nothing. */
export function certStatus(S, R) {
  S = S || {};
  const p = R.progressOf(S);
  const ex = Object.keys(S.exit || {}).filter(k => S.exit[k]).length;
  const route = { d: p.done, n: p.total, ok: p.total > 0 && p.done >= p.total };
  const exit = { d: Math.min(ex, CERT.exitN), n: CERT.exitN, ok: ex >= CERT.exitN };
  const capstone = { d: S.done && S.done[CERT.capstone] ? 1 : 0, n: 1, ok: !!(S.done && S.done[CERT.capstone]) };
  return { route, exit, capstone, ok: route.ok && exit.ok && capstone.ok };
}

/* A credential id: AIFZ-AGP-2026-7K4Q-M2XP. Letters that cannot be misread. */
export const ID_RE = /^AIFZ-[A-Z]{3}-\d{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}$/;
export function makeId(year, bytes) {
  const A = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  const s = Array.from(bytes.slice(0, 8), b => A[b % 32]).join('');
  return 'AIFZ-' + CERT.code + '-' + year + '-' + s.slice(0, 4) + '-' + s.slice(4, 8);
}
