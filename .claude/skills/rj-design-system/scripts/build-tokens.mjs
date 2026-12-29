#!/usr/bin/env node
// assets/tokens.css is the one source of every value. This writes it out for everything that cannot read CSS:
//   native/tokens.json (Design Tokens format, for Figma, Style Dictionary and the like), Swift, Kotlin, TypeScript and Dart.
//   node scripts/build-tokens.mjs            write      node scripts/build-tokens.mjs --check   fail if a file is out of date
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const css = readFileSync(join(root, 'assets/tokens.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const read = (b) => Object.fromEntries([...b.matchAll(/--rj-([\w-]+)\s*:\s*([^;}]+)/g)].map((m) => [m[1], m[2].trim()]));
const light = read(css.match(/:root\{([^}]*)\}/)[1]), dark = { ...light, ...read(css.match(/:root\[data-theme="dark"\]\{([^}]*)\}/)[1]) }, hues = {};
for (const m of css.matchAll(/(\[data-theme="dark"\] )?\.rj-hue-(\w+)\{([^}]*)\}/g)) hues[m[2]] = { ...hues[m[2]], [m[1] ? 'dark' : 'light']: read(m[3]) };
const camel = (s) => s.replace(/-(\w)/g, (_, c) => c.toUpperCase());
const rgba = (v) => { if (v[0] === '#') return [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16)).concat(1); const n = v.match(/[\d.]+/g).map(Number); return [n[0], n[1], n[2], n[3] ?? 1]; };
const hex = (v) => { const [r, g, b, a] = rgba(v); return [Math.round(a * 255), r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('').toUpperCase(); };
const colours = Object.keys(light).filter((k) => /^(#|rgba)/.test(light[k]));
const px = (v) => { const n = parseFloat(v); return /rem/.test(v) ? Math.round(n * 160) / 10 : n; };
const range = (v) => { const c = v.match(/clamp\(([^,]+),[^,]+,([^)]+)\)/); return c ? [px(c[1]), px(c[2])] : [px(v), px(v)]; };
const type = [['small', 't-s', 'subheadline', 1.45, 0], ['body', 't-m', 'body', 1.5, -0.011], ['lead', 't-l', 'title3', 1.4, -0.02], ['title', 't-xl', 'title2', 1.2, -0.02], ['view', 't-2xl', 'title', 1.14, -0.028], ['section', 't-3xl', 'largeTitle', 1.08, -0.036], ['page', 't-4xl', 'largeTitle', 1.04, -0.036]].map(([n, k, ios, lh, ls]) => ({ n, phone: range(light[k])[0], wide: range(light[k])[1], ios, lh, ls, w: n === 'small' || n === 'body' ? 400 : n === 'lead' ? 600 : 700 }));
const space = Object.keys(light).filter((k) => /^s\d+$/.test(k)).map((k) => [k, px(light[k])]);
const radius = [['small', 'r-s'], ['field', 'r-m'], ['group', 'r-l'], ['card', 'r-xl'], ['hero', 'r-2xl']].map(([n, k]) => [n, px(light[k])]);
const head = 'Made by scripts/build-tokens.mjs from assets/tokens.css. Change the values there, not here.';

const dt = (v) => { const [r, g, b, a] = rgba(v); return { $type: 'color', $value: { colorSpace: 'srgb', components: [r, g, b].map((x) => +(x / 255).toFixed(4)), alpha: a, hex: '#' + [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('') } }; };
const dim = (n) => ({ $type: 'dimension', $value: { value: n, unit: 'px' } });
const set = (t, side) => ({ ...Object.fromEntries(colours.map((k) => [k, dt(t[k])])), hue: Object.fromEntries(Object.entries(hues).map(([n, h]) => { const x = { ...h.light, ...(side === 'dark' ? h.dark : {}) }; return [n, { text: dt(x.hue), soft: dt(x['hue-soft']), from: dt(x.h1), to: dt(x.h2) }]; })) });
const json = { $description: head, color: { light: set(light, 'light'), dark: set(dark, 'dark') }, space: Object.fromEntries(space.map(([k, v]) => [k, dim(v)])), radius: Object.fromEntries(radius.map(([k, v]) => [k, dim(v)])), size: { tap: dim(px(light.tap)) }, font: { family: { $type: 'fontFamily', $value: 'Inter' }, phone: Object.fromEntries(type.map((t) => [t.n, dim(t.phone)])), wide: Object.fromEntries(type.map((t) => [t.n, dim(t.wide)])) } };

const pair = (k) => [hex(light[k]), hex(dark[k])], H = Object.entries(hues).map(([n, h]) => [n, hex(h.light.hue), hex(h.dark.hue), hex(h.light['hue-soft']), hex(h.dark['hue-soft']), hex(h.light.h1), hex(h.light.h2)]);
const swift = `// ${head}
import SwiftUI
import UIKit

extension Color {
    /// A colour that follows light and dark. Values are 0xAARRGGBB.
    init(rjLight light: UInt32, dark: UInt32) {
        self.init(uiColor: UIColor { $0.userInterfaceStyle == .dark ? UIColor(rj: dark) : UIColor(rj: light) })
    }
}

extension UIColor {
    convenience init(rj v: UInt32) {
        self.init(red: CGFloat((v >> 16) & 0xFF) / 255, green: CGFloat((v >> 8) & 0xFF) / 255, blue: CGFloat(v & 0xFF) / 255, alpha: CGFloat((v >> 24) & 0xFF) / 255)
    }
}

enum RJColor {
${colours.map((k) => { const [l, d] = pair(k); return `    static let ${camel(k)} = Color(rjLight: 0x${l}, dark: 0x${d})`; }).join('\n')}
}

/// A hue names one thing (a project, a team) and follows it everywhere.
struct RJHue {
    let text: Color, soft: Color, from: Color, to: Color
${H.map(([n, a, b, c, d, e, f]) => `    static let ${n} = RJHue(text: Color(rjLight: 0x${a}, dark: 0x${b}), soft: Color(rjLight: 0x${c}, dark: 0x${d}), from: Color(rjLight: 0x${e}, dark: 0x${e}), to: Color(rjLight: 0x${f}, dark: 0x${f}))`).join('\n')}
}

enum RJSpace {
${space.map(([k, v]) => `    static let ${k}: CGFloat = ${v}`).join('\n')}
}

enum RJRadius {
${radius.map(([k, v]) => `    static let ${k}: CGFloat = ${v}`).join('\n')}
}

/// Sizes at the standard setting. Each follows a system text style, so Dynamic Type works.
enum RJType: CaseIterable {
    case ${type.map((t) => t.n).join(', ')}
    var size: CGFloat { switch self { ${type.map((t) => `case .${t.n}: ${t.phone}`).join('; ')} } }
    var style: Font.TextStyle { switch self { ${type.map((t) => `case .${t.n}: .${t.ios}`).join('; ')} } }
    var weight: Font.Weight { switch self { ${type.map((t) => `case .${t.n}: .${{ 400: 'regular', 600: 'semibold', 700: 'bold' }[t.w]}`).join('; ')} } }
    var tracking: CGFloat { switch self { ${type.map((t) => `case .${t.n}: ${+(t.ls * t.phone).toFixed(2)}`).join('; ')} } }
}
`;
const kotlin = `// ${head}
package design.rj

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

class RjColors(
${colours.map((k) => `    val ${camel(k)}: Color,`).join('\n')}
)

val RjLight = RjColors(
${colours.map((k) => `    ${camel(k)} = Color(0x${pair(k)[0]}),`).join('\n')}
)

val RjDark = RjColors(
${colours.map((k) => `    ${camel(k)} = Color(0x${pair(k)[1]}),`).join('\n')}
)

/** A hue names one thing (a project, a team) and follows it everywhere. */
enum class RjHue(val text: Color, val textDark: Color, val soft: Color, val softDark: Color, val from: Color, val to: Color) {
${H.map(([n, ...v]) => `    ${n[0].toUpperCase() + n.slice(1)}(${v.map((x) => `Color(0x${x})`).join(', ')}),`).join('\n')}
}

object RjSpace {
${space.map(([k, v]) => `    val ${k} = ${v}.dp`).join('\n')}
}

object RjRadius {
${radius.map(([k, v]) => `    val ${k} = ${v}.dp`).join('\n')}
}

/** Phone sizes, in sp so that the phone's text setting works. */
object RjSize {
${type.map((t) => `    val ${t.n} = ${t.phone}.sp`).join('\n')}
}
`;
const css8 = (v) => { const h = hex(v); return `#${h.slice(2)}${h.slice(0, 2) === 'FF' ? '' : h.slice(0, 2)}`; };
const obj = (t) => `{\n${colours.map((k) => `  ${camel(k)}: '${css8(t[k])}',`).join('\n')}\n}`;
const ts = `// ${head}
export const light = ${obj(light)} as const;

export type RJColors = { readonly [K in keyof typeof light]: string };

export const dark: RJColors = ${obj(dark)};

/** A hue names one thing (a project, a team) and follows it everywhere. */
export const hues = {
${H.map(([n, a, b, c, d, e, f]) => `  ${n}: { light: { text: '#${a.slice(2)}', soft: '#${c.slice(2)}' }, dark: { text: '#${b.slice(2)}', soft: '#${d.slice(2)}' }, from: '#${e.slice(2)}', to: '#${f.slice(2)}' },`).join('\n')}
} as const;
export type RJHue = keyof typeof hues;

export const space = { ${space.map(([k, v]) => `${k}: ${v}`).join(', ')} } as const;
export const radius = { ${radius.map(([k, v]) => `${k}: ${v}`).join(', ')}, pill: 999 } as const;
/** Phone sizes. React Native scales them with the phone's text setting; leave allowFontScaling on. */
export const type = {
${type.map((t) => `  ${t.n}: { fontSize: ${t.phone}, lineHeight: ${Math.round(t.phone * t.lh)}, fontWeight: '${t.w}', letterSpacing: ${+(t.ls * t.phone).toFixed(2)} },`).join('\n')}
} as const;
`;
const dart = `// ${head}
import 'package:flutter/widgets.dart';

class RjColors {
  const RjColors({
${colours.map((k) => `    required this.${camel(k)},`).join('\n')}
  });
${colours.map((k) => `  final Color ${camel(k)};`).join('\n')}

  static const light = RjColors(
${colours.map((k) => `    ${camel(k)}: Color(0x${pair(k)[0]}),`).join('\n')}
  );
  static const dark = RjColors(
${colours.map((k) => `    ${camel(k)}: Color(0x${pair(k)[1]}),`).join('\n')}
  );
}

/// A hue names one thing (a project, a team) and follows it everywhere.
enum RjHue {
${H.map(([n, ...v], i) => `  ${n}(${v.map((x) => `Color(0x${x})`).join(', ')})${i === H.length - 1 ? ';' : ','}`).join('\n')}

  const RjHue(this.text, this.textDark, this.soft, this.softDark, this.from, this.to);
  final Color text, textDark, soft, softDark, from, to;
}

abstract final class RjSpace {
${space.map(([k, v]) => `  static const double ${k} = ${v};`).join('\n')}
}

abstract final class RjRadius {
${radius.map(([k, v]) => `  static const double ${k} = ${v};`).join('\n')}
}

/// Phone sizes. Flutter scales them with the phone's text setting; don't switch that off.
abstract final class RjSize {
${type.map((t) => `  static const double ${t.n} = ${t.phone};`).join('\n')}
}
`;
const files = { 'native/tokens.json': JSON.stringify(json, null, 1) + '\n', 'native/ios/RJTokens.swift': swift, 'native/android/RjTokens.kt': kotlin, 'native/react-native/tokens.ts': ts, 'native/flutter/rj_tokens.dart': dart };
if (colours.length < 20 || H.length !== 6) { console.error('tokens.css was not read correctly'); process.exit(1); }
let stale = 0;
for (const [f, t] of Object.entries(files)) { const p = join(root, f); if (process.argv.includes('--check')) { if (!existsSync(p) || readFileSync(p, 'utf8') !== t) { console.log('out of date: ' + f); stale++; } } else writeFileSync(p, t); }
if (!stale) console.log(`ok: ${colours.length} colours, ${H.length} hues, ${Object.keys(files).length} files`); process.exit(stale ? 1 : 0);
