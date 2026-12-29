/* What every page of the site shares, whichever module it belongs to: the RJ design
   system's tokens, and light or dark. */
import fs from 'node:fs';

const rj = f => fs.readFileSync(new URL('../assets/rj/' + f, import.meta.url), 'utf8');
/* the font files are served by /fonts/fonts.css, so the tokens' own font rules are left out */
const tokens = rj('tokens.css').replace(/@font-face\{[^}]*\}\n?/g, '');
const light = (tokens.match(/:root\{([\s\S]*?)\n\}/) || [])[1];
if (!light || /@font-face/.test(tokens)) throw new Error('assets/rj/tokens.css: the build no longer finds its parts');
const colours = light.replace(/\/\*[\s\S]*?\*\//g, '').split(/;\s*/).map(s => s.trim()).filter(s => /^--rj-[\w-]+:\s*(#|rgb)/.test(s) || /^color-scheme/.test(s)).join(';');
/* paper stays paper: a printed page and a certificate use the light colours in both themes */
export const TOKENS = tokens + `\n.rj-paper{${colours}}\n@media print{:root,:root[data-theme="dark"]{${colours}}}\n`;
export const COMPONENTS = rj('components.css').replace(/@layer rj\{([\s\S]*)\}\s*$/, '$1');
if (/@layer/.test(COMPONENTS)) throw new Error('assets/rj/components.css: the layer was not where the build expects it');

/* what the book, the plan and the worksheet share, added after each one's own sheet */
export const MODULE = fs.readFileSync(new URL('./module.css', import.meta.url), 'utf8');
const ic = d => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
export const ICON = { theme: ic('M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z'), menu: ic('M4 7h16M4 12h16M4 17h16') };

/* light by default, dark on request, one choice for every module on this address.
   A choice made before the modules shared one (three older keys) still counts. */
const bar = { light: (light.match(/--rj-surface:(#\w+)/) || [])[1], dark: (tokens.match(/data-theme="dark"\]\{[\s\S]*?--rj-surface:(#\w+)/) || [])[1] };
export const THEME_HEAD = `<meta name="color-scheme" content="light">
<meta name="theme-color" content="${bar.light}">
<script>(function(){var d=document.documentElement;window.rjTheme=function(t){if(t){try{localStorage.setItem('rj-theme',t)}catch(e){}}else{try{t=localStorage.getItem('rj-theme')||localStorage.getItem('aifz-book-theme')||localStorage.getItem('aipm-plan-theme')||(JSON.parse(localStorage.getItem('aifz2027'))||{}).theme}catch(e){}}
t=t==='dark'?'dark':'light';d.setAttribute('data-theme',t);var m=document.querySelector('meta[name=theme-color]');if(m)m.content=t==='dark'?'${bar.dark}':'${bar.light}';return t};window.rjTheme()})()</script>`;
