/* The design system's own website: search goes to the part, live examples follow the theme, icons are found, a theme is made. */
document.querySelectorAll('[data-find]').forEach((box) => box.addEventListener('rj-pick', (e) => { location.href = e.detail.getAttribute('data-href'); }));
const theme = () => document.documentElement.getAttribute('data-theme');
{
  const frames = document.querySelectorAll('iframe.live');
  const follow = () => frames.forEach((f) => { try { f.contentDocument.documentElement.setAttribute('data-theme', theme()); } catch { /* another origin */ } });
  frames.forEach((f) => f.addEventListener('load', follow)); new MutationObserver(follow).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
}
/* examples are not real: their links and forms stay on the page */
document.querySelectorAll('.demo').forEach((d) => {
  d.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'); if (a) e.preventDefault(); });
  d.addEventListener('submit', (e) => e.preventDefault());
});
/* find an icon */
document.querySelectorAll('[data-icon-find]').forEach((f) => f.addEventListener('input', () => {
  const q = f.value.trim().toLowerCase().replace(/\s+/g, '-'); let n = 0;
  document.querySelectorAll('.icon-group').forEach((g) => { let k = 0; g.querySelectorAll('li').forEach((l) => { l.hidden = !l.textContent.includes(q); if (!l.hidden) k++; }); g.hidden = !k; n += k; });
  document.querySelector('[data-icon-count]').textContent = n ? `${n} ${n === 1 ? 'icon' : 'icons'}. Tap one to copy its code.` : 'No icon of that name. Try another word for it.';
}));
/* motion, to watch again */
document.querySelectorAll('[data-play]').forEach((b) => b.addEventListener('click', () => { b.classList.remove('is-playing'); void b.offsetWidth; b.classList.add('is-playing'); }));
/* your own colour */
document.querySelectorAll('[data-maker]').forEach(async (m) => {
  const { theme: make } = await import(new URL('rj/theme.js', document.baseURI)), pick = m.querySelector('#mk-c'), text = m.querySelector('#mk-t'), greys = m.querySelector('#mk-g'), frame = m.querySelector('iframe'), copy = m.querySelector('#mk-copy');
  let css = '';
  const paint = () => { try { const d = frame.contentDocument; if (!d || !d.head) return; let s = d.getElementById('mk'); if (!s) { s = d.createElement('style'); s.id = 'mk'; d.head.append(s); } s.textContent = css; } catch { /* another origin */ } };
  const run = (hex) => { const t = make(hex, { tint: greys.checked }); css = t.css; copy.setAttribute('data-copy', css); m.querySelector('[data-report]').innerHTML = t.report.map((r) => `<li><span class="rj-status rj-status--${r.ok ? 'ok' : 'bad'}">${r.ratio.toFixed(1)}</span> ${r.name}</li>`).join(''); paint(); };
  pick.addEventListener('input', () => { text.value = pick.value.toUpperCase(); RJ.clearError(text); run(pick.value); });
  text.addEventListener('change', () => { const v = text.value.trim().replace(/^#?/, '#'); if (/^#([0-9a-f]{3}){1,2}$/i.test(v)) { const x = v.length === 4 ? '#' + [...v.slice(1)].map((c) => c + c).join('') : v; pick.value = x.toLowerCase(); text.value = x.toUpperCase(); RJ.clearError(text); run(x); } else RJ.fieldError(text, 'Write the colour like #0B6E4F.'); });
  greys.addEventListener('change', () => run(pick.value)); frame.addEventListener('load', paint);
  m.querySelectorAll('[name="mk-on"]').forEach((r) => r.addEventListener('change', () => { frame.src = r.value; }));
  m.querySelector('form').addEventListener('submit', (e) => e.preventDefault()); run(pick.value);
});
