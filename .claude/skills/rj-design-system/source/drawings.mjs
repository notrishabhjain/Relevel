// Small drawings for empty pages, confirmations and errors. They use the tokens, so they follow the theme and the brand colour.
// `node scripts/build-icons.mjs` writes them to assets/drawings.svg as well.
import { icons } from './icons.mjs';
const A = 'var(--rj-accent)', S = 'var(--rj-accent-soft)', W = 'var(--rj-surface)', L = 'var(--rj-line-strong)', G = 'var(--rj-ok)', B = 'var(--rj-bad)';
const base = `<ellipse cx="100" cy="124" rx="76" ry="8" fill="${L}" opacity=".45"/><path d="M34 74c0-34 26-58 62-58 40 0 70 20 70 54 0 30-24 48-64 48-42 0-68-16-68-44z" fill="${S}"/>`;
const ln = (d, c = A, w = 4) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const box = (x, y, w, h, r = 8, c = A) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${W}" stroke="${c}" stroke-width="4"/>`;
export const drawings = {
  'empty-shelf': ['An empty shelf', box(46, 34, 108, 80) + ln('M46 74h108M70 34v14M100 34v14M130 34v14') + ln('M66 100h20M112 100h22', L)],
  'nothing-found': ['A magnifying glass over an empty page', box(56, 28, 76, 88) + ln('M70 48h44M70 62h30', L) + `<circle cx="118" cy="80" r="22" fill="${W}" stroke="${A}" stroke-width="5"/>` + ln('M134 97l18 18', A, 7)],
  'done': ['A finished list with a tick', box(58, 26, 74, 90) + ln('M74 48h42M74 64h42M74 80h24', L) + `<circle cx="134" cy="94" r="24" fill="${G}"/>` + ln('M124 95l7 7 13-14', W, 5)],
  'problem': ['A plug that has come out', ln('M22 84h38') + `<rect x="60" y="66" width="34" height="36" rx="8" fill="${W}" stroke="${A}" stroke-width="4"/>` + ln('M94 76h12M94 92h12') + `<rect x="122" y="62" width="30" height="44" rx="8" fill="${W}" stroke="${A}" stroke-width="4"/>` + ln('M152 84h26') + ln('M106 40l4 12M122 36v14M92 48l8 8', B)],
  'offline': ['A cloud with a gap in the line', `<path d="M66 96a22 22 0 0 1 2-44 32 32 0 0 1 60-4 24 24 0 0 1 8 48z" fill="${W}" stroke="${A}" stroke-width="4" stroke-linejoin="round"/>` + ln('M82 112h8M110 112h8', L) + ln('M92 66l16 16M108 66L92 82', B)],
  'message-sent': ['A letter on its way', box(62, 44, 88, 60) + ln('M64 48l42 32 42-32') + ln('M24 62h24M32 78h18M22 94h26', L)],
  'locked': ['A lock', ln('M82 62V48a18 18 0 0 1 36 0v14', A, 6) + box(66, 62, 68, 52, 12) + `<circle cx="100" cy="84" r="6" fill="${A}"/>` + ln('M100 88v10')],
  'calendar': ['A calendar with one day marked', box(56, 34, 88, 80, 10) + ln('M56 56h88M78 24v18M122 24v18') + `<rect x="106" y="80" width="22" height="20" rx="6" fill="${A}"/>` + ln('M72 72h8M94 72h8M72 90h8M94 90h2', L)],
  'people': ['Two people talking', `<circle cx="74" cy="60" r="15" fill="${W}" stroke="${A}" stroke-width="4"/><circle cx="128" cy="68" r="13" fill="${W}" stroke="${A}" stroke-width="4"/>` + ln('M46 114c2-22 14-32 28-32s26 10 28 32M108 114c1-16 9-24 20-24s20 8 22 24') + `<path d="M92 26h34a8 8 0 0 1 8 8v8a8 8 0 0 1-8 8h-20l-10 8v-8a8 8 0 0 1-8-8v-8a8 8 0 0 1 4-8z" fill="${A}"/>`],
  'welcome': ['An open door with light', box(62, 26, 76, 90, 6) + `<path d="M80 26l44 12v78H80z" fill="${A}"/><circle cx="114" cy="78" r="4" fill="${W}"/>` + ln('M44 116h112', L)],
  'documents': ['Two papers in a folder', box(72, 24, 56, 60, 6, L) + `<path d="M50 48h34l8 10h58v52a6 6 0 0 1-6 6H56a6 6 0 0 1-6-6z" fill="${W}" stroke="${A}" stroke-width="4" stroke-linejoin="round"/>` + ln('M68 78h50M68 92h32', L)],
  'under-repair': ['A wrench beside an open panel', box(46, 38, 74, 74, 10) + ln('M62 58h42M62 74h28', L) + `<path d="M150 44a18 18 0 0 0-24 22l-26 28 12 12 27-27a18 18 0 0 0 22-23l-10 10-10-3-3-9z" fill="${A}"/>`],
};
export const spot = (name) => `<svg class="rj-spot" viewBox="0 0 200 140" aria-hidden="true">${base}${drawings[name][1]}</svg>`;
/* stands in for a photograph in the examples */
export const photo = (name, hue, w = 320, h = 200) => `<svg class="rj-hue-fill rj-hue-${hue}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g transform="translate(${w / 2 - 48} ${h / 2 - 48}) scale(4)" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</g></svg>`;
