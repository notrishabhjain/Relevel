#!/usr/bin/env node
// Every part of nine government systems has an answer here, and every answer exists. node scripts/check-coverage.mjs [folder with their npm packages]
// With the folder (npm pack of each, unpacked), it also compares the names with the packages themselves.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
import { groups } from '../source/catalogue.mjs'; import { governments } from '../source/coverage.mjs';
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), ids = new Set(groups.flatMap((g) => g.items.map((c) => c.id))), slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const secs = (f) => new Set([...readFileSync(join(root, 'references', f), 'utf8').matchAll(/^## (.+)$/gm)].map((m) => slug(m[1]))), P = secs('patterns.md'), F = secs('foundations.md');
let bad = 0, n = 0, left = 0; const say = (t) => { bad++; console.log(t); };
for (const g of Object.values(governments)) for (const [name, ours] of Object.entries({ ...g.parts, ...g.patterns })) { n++; if (ours[0] === '!') { left++; continue; } for (const id of ours.split(',')) if (!(id.startsWith('p:') ? P.has(id.slice(2)) : id.startsWith('f:') ? F.has(id.slice(2)) : ids.has(id))) say(`${g.short} ${name}: nothing here is called ${id}`); }
const at = process.argv[2];
if (at) {
  const dir = (p) => (existsSync(join(at, p)) ? readdirSync(join(at, p), { withFileTypes: true }).filter((x) => x.isDirectory()).map((x) => x.name) : []);
  const theirs = { uswds: dir('_uswds_uswds/package/packages').filter((x) => x.startsWith('usa-')).map((x) => x.slice(4)), govuk: dir('govuk-frontend/package/dist/govuk/components'), nhs: dir('nhsuk-frontend/package/dist/nhsuk/components'), moj: dir('_ministryofjustice_frontend/package/moj/components'), dsfr: dir('_gouvfr_dsfr/package/dist/component'), sgds: dir('_govtechsg_sgds-web-component/package/components') };
  for (const [k, names] of Object.entries(theirs)) { if (!names.length) say(`${k}: package not found`); for (const x of names) if (!governments[k].parts[x] && !/^(base|utils|styles)$/i.test(x)) say(`${k}: ${x} is missing here`); }
}
if (!bad) console.log(`ok: ${n} parts and patterns of ${Object.keys(governments).length} government systems, ${n - left} answered here, ${left} left out on purpose${at ? ', names compared with their packages' : ''}`); process.exit(bad ? 1 : 0);
