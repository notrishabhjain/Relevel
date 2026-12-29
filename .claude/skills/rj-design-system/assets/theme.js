// Makes the system yours: one brand colour in, a full set of values for light and dark out. Every pair of text and ground is measured,
// and the colour is moved until it can be read. No dependencies. Works in Node and in the browser.
//   import { theme } from './theme.js'; const { css, report } = theme('#0B6E4F', { tint: true, font: "'Mukta', sans-serif" });
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lin = (c) => (c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4), gam = (c) => (c <= .0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - .055);
const rgb = (h) => { h = h.replace('#', ''); if (h.length === 3) h = [...h].map((c) => c + c).join(''); if (!/^[0-9a-f]{6}$/i.test(h)) throw new Error('Write the colour like #0B6E4F'); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255); };
export function toLch(hex) {
  const [r, g, b] = rgb(hex).map(lin), l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  const L = .2104542553 * l + .793617785 * m - .0040720468 * s, A = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, B = .0259040371 * l + .7827717662 * m - .808675766 * s;
  return [L, Math.hypot(A, B), Math.atan2(B, A)];
}
const raw = ([L, C, H]) => { const a = C * Math.cos(H), b = C * Math.sin(H), l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3; return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s]; };
/* a colour the screen cannot show loses strength, not its hue */
export function toHex(lch) { let [L, C, H] = lch, c = raw([L, C, H]); while (C > 0 && c.some((x) => x < -.0005 || x > 1.0005)) { C = Math.max(0, C - .004); c = raw([L, C, H]); } return '#' + c.map((x) => Math.round(gam(clamp(x)) * 255).toString(16).padStart(2, '0')).join('').toUpperCase(); }
const lum = (h) => { const [r, g, b] = rgb(h).map(lin); return .2126 * r + .7152 * g + .0722 * b; };
export const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
/* darker (or lighter) until it reads on every ground given */
function until([L, C, H], grounds, need, step) { for (let i = 0; i < 200 && L > .02 && L < .99; i++) { const h = toHex([L, C, H]); if (grounds.every((g) => contrast(h, g) >= need)) return h; L += step; } return toHex([L, C, H]); }
const BASE = {
  light: { bg: '#F5F3F6', surface: '#FFFFFF', 'surface-2': '#EAE6ED', text: '#1E1A22', muted: '#5E5866', faint: '#6A6373', line: '#DFDAE3', 'line-strong': '#BDB5C5', field: '#857C90' },
  dark: { bg: '#241B2B', surface: '#33283C', 'surface-2': '#43364E', text: '#F4F0F6', muted: '#C9C0D1', faint: '#B5ABBF', line: '#4A3B55', 'line-strong': '#6D5C7A', field: '#9A89A8' },
};
export function theme(brand, { tint = true, font = '' } = {}) {
  const [L, C, H] = toLch(brand), c = Math.max(C, .02), grey = C < .03;
  const own = (set) => (tint ? Object.fromEntries(Object.entries(set).map(([k, h]) => { const x = toLch(h); return [k, toHex([x[0], grey ? Math.min(x[1], .004) : x[1], H])]; })) : { ...set });
  const li = own(BASE.light), da = own(BASE.dark);
  li['accent-soft'] = li.tint = toHex([.94, Math.min(c * .28, .045), H]); da['accent-soft'] = da.tint = toHex([.31, Math.min(c * .55, .085), H]);
  li.accent = until([Math.min(L, .56), c, H], [li.surface, li.bg, li['surface-2'], li['accent-soft']], 4.6, -.005); const a = toLch(li.accent); li['accent-hover'] = toHex([a[0] - .08, a[1], H]); li['accent-ink'] = '#FFFFFF';
  da.accent = until([Math.max(.82, L), Math.min(c, .13), H], [da.surface, da.bg, da['surface-2'], da['accent-soft']], 4.6, .005); const b = toLch(da.accent); da['accent-hover'] = toHex([Math.min(.97, b[0] + .06), b[1] * .7, H]); da['accent-ink'] = toHex([.22, Math.min(c, .06), H]);
  const deep = (l, k, h = H) => toHex([l, clamp(c * k, .02, .19), h]);
  /* white words stand on the last three of the first four, and on all of the last three */
  Object.assign(li, { g1: deep(.83, .8, H + .55), g2: deep(.65, 1, H + .28), g3: until([.52, clamp(c, .03, .17), H], ['#FFFFFF'], 5.2, -.01), g4: deep(.36, .7, H - .12), g5: until([.53, clamp(c, .03, .17), H], ['#FFFFFF'], 5, -.01), g6: deep(.41, .8), g7: deep(.29, .6, H - .1) });
  Object.assign(li, { shadow: '0 1px 2px rgba(20,20,30,.05),0 10px 30px rgba(20,20,30,.07)', 'shadow-float': '0 18px 40px rgba(20,20,30,.2)', backdrop: 'rgba(20,20,30,.5)' });
  if (tint) { const [r, g, bl] = rgb(da.surface).map((x) => Math.round(x * 255)); da.glass = `rgba(${r},${g},${bl},.92)`; }
  const pairs = [['Main action, light', '#FFFFFF', li.accent], ['Link on the page, light', li.accent, li.bg], ['Link on a soft ground, light', li.accent, li['accent-soft']], ['Text, light', li.text, li.bg], ['Second text, light', li.muted, li['surface-2']], ['Edge of a field, light', li.field, li.surface, 3], ['Main action, dark', da['accent-ink'], da.accent], ['Link on the page, dark', da.accent, da.bg], ['Link on a soft ground, dark', da.accent, da['accent-soft']], ['Text, dark', da.text, da.surface], ['Second text, dark', da.muted, da['surface-2']], ['Edge of a field, dark', da.field, da.surface, 3], ['White on the large background', '#FFFFFF', li.g3]];
  const report = pairs.map(([name, x, y, need = 4.5]) => ({ name, ratio: Math.floor(contrast(x, y) * 10) / 10, need, ok: contrast(x, y) >= need }));
  const lines = (o) => Object.entries(o).map(([k, v]) => `  --rj-${k}:${v};`).join('\n');
  const css = `/* Made from ${brand.toUpperCase()} with the RJ design system. Load it after tokens.css. */\n:root{\n${lines(li)}${font ? `\n  --rj-font:${font};` : ''}\n}\n:root[data-theme="dark"]{\n${lines(da)}\n}\n`;
  return { css, report, light: li, dark: da };
}
