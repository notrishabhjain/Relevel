/* What every page of the site shares, whichever module it belongs to: the RJ design
   system's tokens, and light or dark. */
import fs from 'node:fs';

const rj = f => fs.readFileSync(new URL('../assets/rj/' + f, import.meta.url), 'utf8');
/* the font files are served by /fonts/fonts.css, so the tokens' own font rules are left out */
const tokens = rj('tokens.css').replace(/@font-face\{[^}]*\}\n?/g, '');
const light = (tokens.match(/:root\{([\s\S]*?)\n\}/) || [])[1];
if (!light || /@font-face/.test(tokens)) throw new Error('assets/rj/tokens.css: the build no longer finds its parts');
const colours = light.replace(/\/\*[\s\S]*?\*\//g, '').split(/;\s*/).map(s => s.trim()).filter(s => /^--rj-[\w-]+:\s*(#|rgb)/.test(s) || /^color-scheme/.test(s)).join(';');
/* the look a person chooses: colour, text size, spacing (3.2), and how calm the text is.
   The last four rules live in components.css, which only the app loads, so they are taken from it. */
const look = rj('look.css');
const calm = rj('components.css').split('\n').filter(l => /^:root\[data-(spacing|contrast|links|motion)=/.test(l)).join('\n').replace(/\.rj(?![-\w])/g, 'body');
if ((calm.match(/^:root/gm) || []).length < 5) throw new Error('assets/rj/components.css: the reading settings were not where the build expects them');
/* paper stays paper: a printed page and a certificate use the usual light colours whatever was chosen */
export const TOKENS = tokens + '\n' + look + '\n' + calm + `\n.rj-paper{${colours}}\n@media print{:root:root:root:root{${colours}}}\n`;
export const COMPONENTS = rj('components.css').replace(/@layer rj\{([\s\S]*)\}\s*$/, '$1');
if (/@layer/.test(COMPONENTS)) throw new Error('assets/rj/components.css: the layer was not where the build expects it');

/* what the book, the plan and the worksheet share, added after each one's own sheet */
export const MODULE = fs.readFileSync(new URL('./module.css', import.meta.url), 'utf8');
const ic = d => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
export const ICON = { theme: ic('M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z'), menu: ic('M4 7h16M4 12h16M4 17h16') };

/* The look, kept on this device and set before anything is drawn. One choice for every module
   on this address: rjTheme('dark') is light or dark, rjLook({ colour: 'teal' }) the rest, and
   rjLook() tells what is chosen. The keys are the design system's own (assets/rj/ui.js). A dark
   choice made before the modules shared one (three older keys) still counts. */
const dark = { plum: (tokens.match(/data-theme="dark"\]\{[\s\S]*?--rj-surface:(#\w+)/) || [])[1] };
for (const m of look.matchAll(/data-colour="(\w+)"\]\[data-theme="dark"\]\{[^}]*?--rj-surface:(#\w+)/g)) dark[m[1]] = m[2];
export const COLOURS = Object.keys(dark);
if (COLOURS.length !== 6 || Object.values(dark).some(c => !c)) throw new Error('assets/rj/look.css: expected six colours, each with a dark form');
const surface = (light.match(/--rj-surface:(#\w+)/) || [])[1];
export const THEME_HEAD = `<meta name="color-scheme" content="light">
<meta name="theme-color" content="${surface}">
<script>(function(){var d=document.documentElement,K=['colour','text','space','spacing','contrast','links','motion'],D=${JSON.stringify(dark)};
function get(k){try{return localStorage.getItem(k)}catch(e){return null}}function put(k,v){try{v?localStorage.setItem(k,v):localStorage.removeItem(k)}catch(e){}}
function bar(){var m=document.querySelector('meta[name=theme-color]');if(m)m.content=d.getAttribute('data-theme')==='dark'?D[get('rj-colour')]||D.plum:'${surface}'}
window.rjTheme=function(t){if(t)put('rj-theme',t);else{t=get('rj-theme')||get('aifz-book-theme')||get('aipm-plan-theme');if(!t)try{t=(JSON.parse(get('aifz2027'))||{}).theme}catch(e){}}
t=t==='dark'?'dark':'light';d.setAttribute('data-theme',t);bar();return t};
window.rjLook=function(c){var o={};K.forEach(function(k){if(c&&k in c)put('rj-'+k,c[k]);var v=get('rj-'+k)||'';if(v)d.setAttribute('data-'+k,v);else d.removeAttribute('data-'+k);o[k]=v});bar();
try{if(window.AIFZAndroid&&AIFZAndroid.look)AIFZAndroid.look(window.__AIFZ_TOKEN,o.colour||'plum')}catch(e){}return o};
window.rjTheme();window.rjLook();addEventListener('storage',function(e){if(/^rj-/.test(e.key||'')){window.rjTheme();window.rjLook()}})})()</script>`;
