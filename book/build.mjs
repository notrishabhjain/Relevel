/* Builds the reading edition: book/*.md  ->  dist/site/book/*.html

   Plain Node, no dependencies. The markdown it understands is deliberately
   small (see book/README.md). The same loader is used by tools/book-check.mjs,
   so what the checker reads is exactly what the builder prints. */
import fs from 'node:fs';
import p from 'node:path';
import crypto from 'node:crypto';
import { STEPS as ROUTE_STEPS } from '../src/data/route.mjs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

/* The course's reading lists (src/data/reading.js): the real world and the
   research behind each course chapter. A book chapter shows the lists of the
   course chapters it retells. */
const READING = (() => {
  const f = p.join(p.dirname(fileURLToPath(import.meta.url)), '../src/data/reading.js');
  if (!fs.existsSync(f)) return {};
  const ctx = { window: {} }; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(f, 'utf8'), ctx);
  return ctx.window.READING || {};
})();

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slugify = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const words = s => (String(s).match(/[\p{L}\p{N}’'-]+/gu) || []).length;

/* ---------- reading the source ---------- */

function splitMeta(text, file) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) throw new Error(`${file}: no header block`);
  const meta = { terms: [], goals: [] };
  let key = null;
  for (const line of m[1].split('\n')) {
    if (!line.trim()) continue;
    const item = line.match(/^\s+-\s+(.*)$/);
    if (item && key === 'terms') {
      const [term, plain, alt] = item[1].split('|').map(s => s.trim());
      if (!term || !plain) throw new Error(`${file}: a term needs "term | plain meaning": ${item[1]}`);
      meta.terms.push({ term, plain, alt: alt ? alt.split(',').map(s => s.trim()).filter(Boolean) : [] });
      continue;
    }
    if (item && key === 'goals') { meta.goals.push(item[1].trim()); continue; }
    const kv = line.match(/^([a-z]+):\s*(.*)$/);
    if (!kv) throw new Error(`${file}: cannot read header line: ${line}`);
    key = kv[1];
    if (key === 'terms' || key === 'goals') continue;
    meta[key] = key === 'course' ? kv[2].split(/[\s,]+/).filter(Boolean) : kv[2];
  }
  return { meta, body: m[2].replace(/^\n+/, '') };
}

export function loadBook(root) {
  const book = JSON.parse(fs.readFileSync(p.join(root, 'book.json'), 'utf8'));
  const dir = p.join(root, 'chapters');
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => /^\d\d-.*\.md$/.test(f)).sort() : [];
  const chapters = files.map((f, i) => {
    const { meta, body } = splitMeta(fs.readFileSync(p.join(dir, f), 'utf8'), 'chapters/' + f);
    const num = Number(f.slice(0, 2));
    if (num !== i + 1) throw new Error(`chapters/${f}: expected number ${String(i + 1).padStart(2, '0')}, the files must run 01, 02, 03 with no gaps`);
    for (const k of ['title', 'summary']) if (!meta[k]) throw new Error(`chapters/${f}: missing ${k}`);
    return { n: num, file: f.replace(/\.md$/, '.html'), src: 'chapters/' + f, slug: f.slice(3).replace(/\.md$/, ''),
      title: meta.title, summary: meta.summary, course: meta.course || [], terms: meta.terms, goals: meta.goals, body, words: words(body) };
  });
  const page = (name, extra) => {
    const f = p.join(root, name + '.md');
    if (!fs.existsSync(f)) return null;
    const { meta, body } = splitMeta(fs.readFileSync(f, 'utf8'), name + '.md');
    return { file: name + '.html', src: name + '.md', title: meta.title, summary: meta.summary || '', course: meta.course || [],
      terms: meta.terms, goals: meta.goals, body, words: words(body), ...extra };
  };
  return { book, chapters, preface: page('preface'), afterword: page('afterword') };
}

/* ---------- markdown, the small version ---------- */

function inline(s) {
  let t = esc(s);
  t = t.replace(/`([^`]+)`/g, '<code>$1</code>');
  t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  t = t.replace(/(^|[^*\w])\*([^*\n]+)\*(?!\w)/g, '$1<em>$2</em>');
  t = t.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, a, u) => `<a href="${u}">${a}</a>`);
  return t;
}

function blocks(md) {
  const lines = md.replace(/\r/g, '').split('\n');
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const L = lines[i];
    if (!L.trim()) { i++; continue; }
    if (/^\* \* \*\s*$/.test(L)) { out.push({ t: 'break' }); i++; continue; }
    const bx = L.match(/^:::\s*([a-z]+)\s*(.*)$/);
    if (bx) {
      const buf = []; i++;
      while (i < lines.length && !/^:::\s*$/.test(lines[i])) buf.push(lines[i++]);
      i++; out.push({ t: 'box', kind: bx[1], title: bx[2].trim(), inner: blocks(buf.join('\n')) }); continue;
    }
    const cap = L.match(/^Table:\s+(.*)$/);
    if (cap) { out.push({ t: 'cap', text: cap[1] }); i++; continue; }
    const h = L.match(/^(#{2,3})\s+(.*)$/);
    if (h) { out.push({ t: 'h' + h[1].length, text: h[2] }); i++; continue; }
    if (/^```/.test(L)) {
      const buf = []; i++;
      while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]);
      i++; out.push({ t: 'pre', text: buf.join('\n') }); continue;
    }
    if (/^>\s?/.test(L)) {
      const buf = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) buf.push(lines[i++].replace(/^>\s?/, ''));
      out.push({ t: 'quote', text: buf.join(' ') }); continue;
    }
    if (/^\|/.test(L)) {
      const rows = [];
      while (i < lines.length && /^\|/.test(lines[i])) rows.push(lines[i++]);
      const cells = r => r.replace(/^\||\|\s*$/g, '').split('|').map(c => c.trim());
      const [head, , ...body] = rows;
      out.push({ t: 'table', head: cells(head), rows: body.map(cells) }); continue;
    }
    if (/^(- |\d+\. )/.test(L)) {
      const ordered = /^\d+\. /.test(L), items = [];
      while (i < lines.length && /^(- |\d+\. )/.test(lines[i])) items.push(lines[i++].replace(/^(- |\d+\. )/, ''));
      out.push({ t: ordered ? 'ol' : 'ul', items }); continue;
    }
    const buf = [];
    while (i < lines.length && lines[i].trim() && !/^(#{2,3}\s|```|>|\||:::|\* \* \*\s*$|- |\d+\. )/.test(lines[i])) buf.push(lines[i++]);
    out.push({ t: 'p', text: buf.join(' ') });
  }
  return out;
}

/* Wrap the first plain-text match of a pattern, never inside a tag or a link. */
function wrapFirst(html, re, wrap) {
  const parts = html.split(/(<[^>]+>)/);
  let depth = 0;
  for (let k = 0; k < parts.length; k++) {
    const part = parts[k];
    if (part.startsWith('<')) {
      if (/^<a[\s>]/i.test(part)) depth++;
      else if (/^<\/a>/i.test(part)) depth = Math.max(0, depth - 1);
      continue;
    }
    if (depth) continue;
    const m = part.match(re);
    if (m) { parts[k] = part.slice(0, m.index) + wrap(m[0]) + part.slice(m.index + m[0].length); return parts.join(''); }
  }
  return null;
}

export function termRegex(t) {
  const forms = [t.term, ...t.alt].map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return new RegExp(`(?<![\\p{L}\\p{N}-])(?:${forms.join('|')})(?:s|es)?(?![\\p{L}\\p{N}-])`, 'iu');
}

/* Every section opens with a picture, and lists become steps and cards: figs.js reads this
   and draws them in the reader's browser (FIGS.enhance), from the page's own words. */
const SECVIS = JSON.stringify({ heads: '.prose > h2[id]', term: 'a.term[title]', lists: '.prose > ol, .prose > ul, .carry > ul, .carry > ol, .box ol, .box ul' }).replace(/'/g, '&#39;');
const SUMMARY_HEADS = /^(chapter summary|summary|saaransh|chapter ka saaransh)$/i;

/* ---------- the narration script ----------
   Every block a listener should hear carries data-s="N" in the page, and the
   same N with the words to say goes into say/<file>.json. The Listen player
   reads that list aloud (with the phone's voice, or the recorded one), and
   the recording tool (tools/narrate.mjs) records exactly that list, so the
   highlighted paragraph is always the one being spoken. Code and transcript
   blocks are not read out character by character: a short line points to the
   page instead. Tables are read row by row. */
export const spoken = s => String(s)
  .replace(/`([^`]+)`/g, '$1')
  .replace(/\*\*([^*]+)\*\*/g, '$1')
  .replace(/(^|[^*\w])\*([^*\n]+)\*(?!\w)/g, '$1$2')
  .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '$1')
  .replace(/\s*[→⟶]\s*/g, ', ').replace(/[←↑↓]/g, '')
  .replace(/\*{2,}/g, ' … ')                       // a masked number, 98******12, is heard as a pause
  .replace(/\s+/g, ' ').trim();
const sentence = s => (s = spoken(s)) && (/[.!?:;…"”’)]$/.test(s) ? s : s + '.');
const SAY = {
  en: { pre: 'The page shows this as a block of text.' },
  hi: { pre: 'Page par yeh ek alag block mein likha hua hai.' }
};

/* Turns a chapter's blocks into a flat list of html pieces. Chapters number their
   sections 3.1, 3.2 and their tables Table 3.1; boxes and the closing summary
   are opened and closed by pieces of their own so term links can reach inside. */
function render(chapter, termsHere, glossHref, ui, num, say) {
  const bl = blocks(chapter.body);
  const out = [];
  let sec = 0, tbl = 0, cap = null;
  /* The chapter's figures (the diagrams of the course chapters it retells,
     drawn in the page by /figs.js): one at the end of each of the first
     sections, the rest before the summary. They are pictures, so the Listen
     player skips them. */
  const figs = (chapter.figs || []).slice();
  let figN = 0;
  const fig = () => { if (!figs.length) return; figN++; out.push(`<div class="bookfig" data-fig="${esc(figs.shift())}" data-label="Figure ${num ? num + '.' + figN : figN}"></div>`); };
  /* the next narration id, and the attribute that ties the element to it */
  const S = text => { if (!say || !text) return ''; say.push([say.length, text]); return ` data-s="${say.length - 1}"`; };
  const one = b => {
    switch (b.t) {
      case 'break': out.push('<p class="scenebreak" aria-hidden="true"><span></span></p>'); break;
      case 'h2':
        if (SUMMARY_HEADS.test(b.text.trim())) { while (figs.length) fig(); out.push(`<aside class="carry"><h2${S(sentence(ui.summary))}>${esc(ui.summary)}</h2>`); out.closeLater = true; break; }
        if (sec >= 1) fig();
        sec++;
        out.push(num ? `<h2 id="s-${num}-${sec}"${S(sentence(b.text))}><span class="sn">${num}.${sec}</span>${inline(b.text)}</h2>` : `<h2${S(sentence(b.text))}>${inline(b.text)}</h2>`); break;
      case 'h3': out.push(`<h3${S(sentence(b.text))}>${inline(b.text)}</h3>`); break;
      case 'pre': out.push(`<pre class="transcript"${S((SAY[ui.lang] || SAY.en).pre)}>${esc(b.text)}</pre>`); break;
      case 'quote': out.push(`<blockquote${S(sentence(b.text))}><p>${inline(b.text)}</p></blockquote>`); break;
      case 'ul': out.push(`<ul${S(b.items.map(sentence).join(' '))}>${b.items.map(x => `<li>${inline(x)}</li>`).join('')}</ul>`); break;
      case 'ol': out.push(`<ol${S(b.items.map(sentence).join(' '))}>${b.items.map(x => `<li>${inline(x)}</li>`).join('')}</ol>`); break;
      case 'cap': cap = b.text; break;
      case 'table': {
        tbl++;
        const label = num ? `${ui.table} ${num}.${tbl}` : `${ui.table} ${tbl}`;
        const heard = [sentence(label + (cap ? ': ' + cap : ''))].concat(b.rows.map(r =>
          [sentence(r[0])].concat(b.head.slice(1).map((h, i) => r[i + 1] ? sentence((spoken(h) ? spoken(h) + (/[?:]$/.test(spoken(h)) ? ' ' : ': ') : '') + r[i + 1]) : '').filter(Boolean)).join(' '))).join(' ');
        out.push(`<figure class="tblfig"${S(heard)}${cap ? '' : ' aria-label="' + esc(label) + '"'}>${cap ? `<figcaption><b>${label}.</b> ${inline(cap)}</figcaption>` : ''}<div class="tblwrap" tabindex="0"><table><thead><tr>${b.head.map(c => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${
          b.rows.map(r => `<tr>${r.map(c => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></figure>`);
        cap = null; break;
      }
      case 'box': {
        const kind = ui.boxes[b.kind] ? b.kind : 'key';
        out.push(`<aside class="box box-${kind}"><p class="boxlabel"${S(sentence(ui.boxes[kind] + (b.title ? ': ' + spoken(b.title) : '')))}>${esc(ui.boxes[kind])}</p>${b.title ? `<h4>${inline(b.title)}</h4>` : ''}`);
        b.inner.forEach(one);
        out.push('</aside>'); break;
      }
      default: out.push(`<p${S(sentence(b.text))}>${inline(b.text)}</p>`);
    }
  };
  bl.forEach(one);
  while (figs.length && !out.closeLater) fig();
  if (out.closeLater) out.push('</aside>');
  /* the first time the chapter uses a word it teaches, link it to the glossary */
  for (const t of termsHere) {
    const re = termRegex(t);
    for (let k = 0; k < out.length; k++) {
      /* plain paragraphs, quotes and lists (the narration id is the only attribute they may carry) */
      if (!/^<(p|blockquote|li)( data-s="\d+")?>|^<(ul|ol)( data-s="\d+")?><li>/.test(out[k])) continue;
      const w = wrapFirst(out[k], re, m => `<a class="term" href="${glossHref}#t-${slugify(t.term)}" title="${esc(t.plain)}">${m}</a>`);
      if (w) { out[k] = w; break; }
    }
  }
  return out.join('\n');
}

/* ---------- pages ---------- */

const UI = {
  en: {
    lang: 'en', edition: 'The reading edition', skip: 'Skip to the text', contents: 'Contents', smaller: 'Smaller text', larger: 'Larger text',
    colours: 'Change colours', app: 'Course app', appTitle: 'Open the course app', chapter: 'Chapter', story: 'Story', minRead: 'min read',
    begin: 'Begin reading', resume: 'Continue', words: 'Key terms', stories: 'stories', minEach: 'min each', storiesN: '{n} stories', storiesRead: '{d} of {n} read',
    extras: 'Read offline, on your phone, or aloud', byGoalShort: 'Short on time? Read by goal',
    endOf: 'You reached the end of Story {n}. Nice work.', further: 'Take it further: the key terms, three questions for your team, and the research',
    welcomeLine: 'The whole course as {n} short stories. Read one here, then practise it in the app.', wordsSub: 'Plain meanings, in the order you meet them.',
    askTitle: 'Three questions to ask your team', askSub: 'From app chapter {n}. Take them to work on Monday.', byGoal: 'Read by goal', byGoalSub: 'Short on time? Each path is a shorter way through the same chapters. The app has a placement quiz to help you choose.', byGoalApp: 'Paths and the placement quiz in the app',
    askTutor: 'Ask the AI tutor about this', fiveMin: 'Start with just 5 minutes', achieve: 'Your level and certificate',
    nowYou: 'Now you', inapp: 'That was the team. Next, you do it yourself, on the same project', retells: 'Retells app chapter', retellsMany: 'Retells app chapters', and: 'and', before: 'Before', next: 'Next', search: 'Find a story or a word',
    searchNone: 'Nothing matches that.', read: 'read', ofN: 'of', chaptersRead: 'stories read', preface: 'Preface', afterword: 'Afterword',
    glossary: 'Words, in plain language', glossaryDek: n => `Every word the book teaches, in alphabetical order, with the story that first explains it. ${n} words.`,
    glossaryShort: 'Every word the book teaches, with the story that explains it.', chapterWord: 'Chapter', chapters: 'chapters', approx: 'about', k: 'k words',
    explained: 'words explained', summary: 'Story summary', table: 'Table', goals: 'In this story', keyTerms: 'Key terms',
    boxes: { key: 'Key idea', def: 'Definition', example: 'Worked example', case: 'Case', watch: 'Common mistake' }, switchTo: 'Hinglish', switchTitle: 'Read this in Hinglish', front: 'Front and back', theStory: 'The story',
    scrollTop: 'Back to top', fromThe: 'From the book', readEdition: 'This is the reading edition. The exercises, tools and tracking live in the course app, and every story here says which app chapters it retells.',
    openApp: 'Open the course app', otherEdition: 'Hinglish edition', carryHint: 'To take with you', meet: 'Words you will meet', pagerKinds: 'Previous and next story', filterOn: 'Showing stories that match',
    deeper: 'Go deeper', deeperSub: 'Where this story’s ideas decided something in the real world, the research they come from, and free lessons that build them step by step.', inWorld: 'In the real world', research: 'Research', learn: 'Learn it hands-on'
  },
  hi: {
    lang: 'hi', edition: 'Padhne wala edition (Hinglish)', skip: 'Seedhe text par jaaiye', contents: 'Vishay-soochi', smaller: 'Chhota text', larger: 'Bada text',
    colours: 'Rang badliye', app: 'Course app', appTitle: 'Course app kholiye', chapter: 'Chapter', story: 'Kahani', minRead: 'min padhai',
    begin: 'Padhna shuru kariye', resume: 'Wahin se jaari rakhiye', words: 'Mukhya shabd', stories: 'kahaniyan', minEach: 'min har ek', storiesN: '{n} kahaniyan', storiesRead: '{n} mein se {d} padhi',
    extras: 'Offline, phone par, ya sunkar padhiye', byGoalShort: 'Samay kam hai? Lakshya ke hisaab se padhiye',
    endOf: 'Kahani {n} poori hui. Badhiya.', further: 'Aur aage: mukhya shabd, team ke liye teen sawaal, aur research',
    welcomeLine: 'Poora course {n} chhoti kahaniyon mein. Yahan ek padhiye, phir app mein uski practice kijiye.', wordsSub: 'Saral matlab, usi kram mein jis kram mein aap inse milenge.',
    askTitle: 'Apni team se poochhne ke teen sawaal', askSub: 'App ke chapter {n} se. Somvaar ko inhe kaam par le jaaiye.', byGoal: 'Lakshya ke hisaab se padhiye', byGoalSub: 'Samay kam hai? Har path unhi chapters se guzarne ka chhota raasta hai. App mein chunne mein madad ke liye ek placement quiz hai.', byGoalApp: 'App mein paths aur placement quiz',
    askTutor: 'AI tutor se iske baare mein poochhiye', fiveMin: 'Bas 5 minute se shuru kijiye', achieve: 'Aapka level aur certificate',
    nowYou: 'Ab aap', inapp: 'Yeh team ka kaam tha. Ab aap khud kijiye, usi project par', retells: 'App ka yeh chapter is kahani mein hai:', retellsMany: 'App ke yeh chapters is kahani mein hain:', and: 'aur', before: 'Pichhla', next: 'Agla', search: 'Kahani ya shabd dhoondhiye',
    searchNone: 'Kuch nahi mila.', read: 'padha', ofN: 'mein se', chaptersRead: 'kahaniyan padhi gayi', preface: 'Shuruaat se pehle', afterword: 'Aakhri baat',
    glossary: 'Shabd, saral bhasha mein', glossaryDek: n => `Kitaab mein sikhaaye gaye har shabd ka matlab, alphabet ke kram mein, us kahani ke saath jahan woh pehli baar samjhaya gaya. Kul ${n} shabd.`,
    glossaryShort: 'Kitaab ke har shabd ka saral matlab, kahani ke saath.', chapterWord: 'Chapter', chapters: 'chapter', approx: 'lagbhag', k: ' hazaar shabd',
    explained: 'shabd samjhaaye gaye', summary: 'Kahani ka saaransh', table: 'Table', goals: 'Is kahani mein', keyTerms: 'Mukhya shabd',
    boxes: { key: 'Mukhya vichaar', def: 'Paribhasha', example: 'Hal kiya hua udaharan', case: 'Case', watch: 'Aam galti' }, switchTo: 'English', switchTitle: 'Read this in English', front: 'Shuru aur ant', theStory: 'Kahani',
    scrollTop: 'Upar jaaiye', fromThe: 'Kitaab se', readEdition: 'Yeh padhne wala edition hai. Exercises, tools aur tracking course app mein hain, aur har kahani batati hai ki woh app ke kaun se chapters ko sunati hai.',
    openApp: 'Course app kholiye', otherEdition: 'English edition', carryHint: 'Saath le jaane layak', meet: 'Jin shabdon se milenge', pagerKinds: 'Pichhli aur agli kahani', filterOn: 'Milti-julti kahaniyan',
    deeper: 'Aur gehraai mein', deeperSub: 'Kahan is kahani ke ideas ne asli duniya mein kuch tay kiya, woh kis research se aate hain, aur muft lessons jo unhe step-by-step banate hain.', inWorld: 'Asli duniya mein', research: 'Research', learn: 'Haath se seekhiye'
  }
};

const SECTION_HUES = ['#a84224', '#2f6f73', '#6b5ca5', '#7d6314', '#386f43', '#a2455e', '#2d5d8f'];

function cover(book, ui) {
  /* a chat message with the personal details covered, and a shield: the book in one picture */
  return `<svg class="art" viewBox="0 0 420 320" role="img" aria-label="${esc(book.artLabel || 'A chat message with the personal details hidden behind bars')}">
<defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--a1)"/><stop offset="1" stop-color="var(--a2)"/></linearGradient></defs>
<rect x="18" y="26" width="300" height="190" rx="22" fill="var(--card)" stroke="var(--rule)"/>
<circle cx="52" cy="62" r="14" fill="url(#g1)"/><rect x="76" y="54" width="92" height="9" rx="4.5" fill="var(--rule)"/><rect x="76" y="68" width="56" height="7" rx="3.5" fill="var(--rule)" opacity=".6"/>
<rect x="44" y="96" width="228" height="74" rx="16" fill="var(--wash)"/>
<rect x="60" y="112" width="84" height="9" rx="4.5" fill="var(--ink2)" opacity=".55"/><rect x="152" y="112" width="52" height="9" rx="4.5" fill="var(--ink2)" opacity=".55"/>
<rect x="60" y="136" width="64" height="12" rx="3" fill="var(--ink)"/><rect x="130" y="136" width="64" height="12" rx="3" fill="var(--ink)"/><rect x="200" y="136" width="48" height="12" rx="3" fill="var(--accent)"/>
<rect x="92" y="188" width="226" height="64" rx="16" fill="url(#g1)"/><rect x="112" y="206" width="150" height="8" rx="4" fill="#fff" opacity=".85"/><rect x="112" y="224" width="98" height="8" rx="4" fill="#fff" opacity=".6"/>
<path d="M352 120l52 18v44c0 34-22 58-52 70-30-12-52-36-52-70v-44z" fill="var(--card)" stroke="url(#g1)" stroke-width="5"/>
<path d="M330 184l16 16 30-34" fill="none" stroke="var(--accent)" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
<circle cx="378" cy="48" r="7" fill="var(--a2)" opacity=".5"/><circle cx="398" cy="78" r="4" fill="var(--a1)" opacity=".5"/><circle cx="40" cy="282" r="6" fill="var(--a1)" opacity=".4"/>
</svg>`;
}

export function buildBook(root, outDir, opts = {}) {
  const B = loadBook(root);
  const lang = B.book.language === 'hi' ? 'hi' : 'en';
  const ui = UI[lang];
  /* Everything links from the site root, so a page works whether it is opened
     as /book, /book/ or /book/index.html. */
  const siteBase = (opts.siteBase || '/book/').replace(/\/?$/, '/');
  const assetBase = siteBase;
  const pageBase = lang === 'hi' ? siteBase + 'hi/' : siteBase;
  const otherBase = lang === 'hi' ? siteBase : siteBase + 'hi/';
  const appUrl = opts.appUrl || '/';
  const hasOther = opts.hasOther !== false;
  const book = { ...B.book, appUrl };
  const full = { ...B, book };
  fs.mkdirSync(outDir, { recursive: true });
  if (!opts.noAssets) {
    const asset = p.join(opts.assetsFrom || root);
    fs.copyFileSync(p.join(asset, 'style.css'), p.join(outDir, 'style.css'));
    fs.copyFileSync(p.join(asset, 'reader.js'), p.join(outDir, 'reader.js'));
    fs.copyFileSync(p.join(asset, 'listen.js'), p.join(outDir, 'listen.js'));
  }
  const write = (f, s) => fs.writeFileSync(p.join(outDir, f), s);
  const href = f => pageBase + f;
  const sections = (B.book.sections || []).map((s, i) => ({ ...s, hue: s.hue || SECTION_HUES[i % SECTION_HUES.length], i }));
  const sectionOf = n => sections.find(s => n >= s.from && n <= s.to) || null;
  const mins = c => Math.max(1, Math.round(c.words / 220));

  const seq = [];
  if (B.preface) seq.push({ file: B.preface.file, title: B.preface.title, kind: ui.preface });
  B.chapters.forEach(c => seq.push({ file: c.file, title: c.title, n: c.n }));
  if (B.afterword) seq.push({ file: B.afterword.file, title: B.afterword.title, kind: ui.afterword });
  const around = f => { const i = seq.findIndex(x => x.file === f); return { prev: seq[i - 1], next: seq[i + 1] }; };

  /* ----- the frame ----- */
  const shell = ({ title, desc, nav, main, bodyClass = '', file, hue }) => `<!doctype html>
<html lang="${lang === 'hi' ? 'hi-Latn' : 'en'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<script src="/apishim.js"></script>
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#f7f2e8" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#14110e" media="(prefers-color-scheme: dark)">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="manifest" href="/book/manifest.webmanifest">
<link rel="apple-touch-icon" sizes="180x180" href="/book/icon-180.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="AFZ Book">
${hasOther && file !== 'voices.html' ? `<link rel="alternate" hreflang="${lang === 'hi' ? 'en' : 'hi-Latn'}" href="${otherBase}${file === 'index.html' ? '' : file}">` : ''}
<link rel="stylesheet" href="/fonts/fonts.css">
<link rel="stylesheet" href="${assetBase}style.css">
<script>try{var t=localStorage.getItem('aifz-book-theme');if(t)document.documentElement.setAttribute('data-theme',t);var s=localStorage.getItem('aifz-book-size');if(s)document.documentElement.style.setProperty('--fs',s+'rem')}catch(e){}</script>
</head>
<body class="${bodyClass}" data-lang="${lang}" data-base="${pageBase}" style="${hue ? `--hue:${hue}` : ''}"${bodyClass === 'is-chapter' ? ` data-secvis='${SECVIS}'` : ''}>
<a class="skip" href="#text">${ui.skip}</a>
<div class="progress" id="progress" aria-hidden="true"><i></i></div>
<header class="bar">
  <button class="b menu" id="menu" type="button" aria-controls="toc" aria-expanded="false" aria-label="${ui.contents}"><span aria-hidden="true">☰</span><span class="lbl">${ui.contents}</span></button>
  <a class="brand" href="${href('')}"><span class="mark">${esc(book.title)}</span><span class="ed">${ui.edition}</span></a>
  <span class="sp"></span>
  ${hasOther && file !== 'voices.html' ? `<a class="b lang" href="${otherBase}${file === 'index.html' ? '' : file}" hreflang="${lang === 'hi' ? 'en' : 'hi-Latn'}" title="${ui.switchTitle}" data-switch>${ui.switchTo}</a>` : ''}
  <button class="b" id="size-down" type="button" aria-label="${ui.smaller}" title="${ui.smaller}">A−</button>
  <button class="b" id="size-up" type="button" aria-label="${ui.larger}" title="${ui.larger}">A+</button>
  <button class="b" id="theme" type="button" aria-label="${ui.colours}" title="${ui.colours}">◐</button>
  <a class="b app" href="${appUrl}" title="${ui.appTitle}">${ui.app} →</a>
</header>
<div class="layout">
${nav}
<div class="scrim" id="scrim" hidden></div>
<main id="text">
${main}
</main>
</div>
<script src="/progress.js" defer></script>
<script src="/install.js" defer></script>
<script src="/dock.js" defer></script>
<script src="${assetBase}reader.js" defer></script>
<script src="/figs.js" defer></script>
<script src="${assetBase}listen.js" defer></script>
</body>
</html>
`;

  const tocNav = current => {
    const item = (url, label, key, n, extra = '') => `<li${current === key ? ' class="here"' : ''} data-t="${esc(label.toLowerCase())}"><a href="${url}"${current === key ? ' aria-current="page"' : ''} data-file="${key}">${n ? `<span class="n">${n}</span>` : '<span class="n dot"></span>'}<span class="t">${esc(label)}</span></a></li>${extra}`;
    const parts = [`<li class="top${current === 'index.html' ? ' here' : ''}"><a href="${href('')}"><span class="n dot"></span><span class="t">${ui.contents}</span></a></li>`];
    if (B.preface) parts.push(item(href(B.preface.file), B.preface.title, B.preface.file, ''));
    let last = null;
    for (const c of B.chapters) {
      const s = sectionOf(c.n);
      if (s && s !== last) { parts.push(`<li class="sec" style="--hue:${s.hue}"><span>${esc(s.title)}</span></li>`); last = s; }
      parts.push(item(href(c.file), c.title, c.file, String(c.n)).replace('<li', `<li style="--hue:${s ? s.hue : 'var(--accent)'}"`));
    }
    if (B.afterword) parts.push(item(href(B.afterword.file), B.afterword.title, B.afterword.file, ''));
    parts.push(item(href('glossary.html'), ui.glossary, 'glossary.html', ''));
    return `<nav class="toc" id="toc" aria-label="${ui.contents}">
<div class="tochead"><label class="find"><span class="sr">${ui.search}</span><input id="q" type="search" placeholder="${ui.search}" autocomplete="off"></label></div>
<ol>
${parts.join('\n')}
</ol>
<p class="nomatch" hidden>${ui.searchNone}</p>
<p class="tocapp"><button type="button" class="b" data-install hidden></button> <a href="${appUrl}#/start">${lang === 'hi' ? 'Aapka raasta' : 'Your route'} →</a> <a href="${lang === 'hi' ? '/plan/hi/' : '/plan/'}">${lang === 'hi' ? 'Plan' : 'The plan'} →</a> <a href="${lang === 'hi' ? '/worksheet/hi/' : '/worksheet/'}">${lang === 'hi' ? 'Worksheet' : 'The worksheet'} →</a></p>
</nav>`;
  };

  const pager = f => {
    const { prev, next } = around(f);
    const side = (x, cls, dir) => x ? `<a class="${cls}" href="${href(x.file)}" rel="${cls}"><span class="dir">${dir}</span><span class="nm">${x.n ? `<b>${x.n}</b>` : ''}${esc(x.title)}</span></a>` : '<span></span>';
    return `<nav class="pager" aria-label="${ui.pagerKinds}">${side(prev, 'prev', '← ' + ui.before)}${side(next, 'next', ui.next + ' →')}</nav>`;
  };
  /* Under the title: which app chapters this book chapter retells, so the
     book chapters and the app's chapters read as one map. */
  const retellsLine = ids => {
    if (!ids || !ids.length || !opts.courseNum) return '';
    const links = ids.map(id => `<a href="${appUrl}#/ch/${id}" title="${esc(opts.courseTitle ? (opts.courseTitle(id) || id) : id)}">${esc(String(opts.courseNum(id) ?? id))}</a>`);
    const list = links.length === 1 ? links[0] : links.slice(0, -1).join(', ') + ' ' + ui.and + ' ' + links[links.length - 1];
    return `<p class="retells">${ids.length === 1 ? ui.retells : ui.retellsMany} ${list}</p>`;
  };
  const courseLine = ids => ids && ids.length
    ? `<aside class="inapp"><span class="lead">${ui.inapp}</span>${opts.you && opts.you(ids[0]) ? `<span class="nowyou"><b>${ui.nowYou}:</b> ${esc(ids.map(opts.you).filter(Boolean).join(' '))}</span>` : ''}<span class="chips">${ids.map(id => `<a href="${appUrl}#/ch/${id}">${esc(opts.courseTitle ? (opts.courseTitle(id) || id) : id)}<span aria-hidden="true"> →</span></a>`).join('')}</span><span class="keep"><a href="${appUrl}#/tutor/${ids[0]}">${ui.askTutor}</a> · <a href="${appUrl}#/focus">${ui.fiveMin}</a> · <a href="${appUrl}#/rewards">${ui.achieve}</a></span></aside>` : '';
  const wordsBox = terms => terms.length ? `<aside class="wordsbox" aria-label="${ui.words}"><h2>${ui.words}</h2><p class="sub">${ui.wordsSub}</p><dl>${
    terms.map(t => `<div><dt id="w-${slugify(t.term)}">${esc(t.term)}</dt><dd>${inline(t.plain)}</dd></div>`).join('')}</dl></aside>` : '';

  /* Three questions to ask your team (src/data/ask.js), from the first app
     chapter this one retells: the story, taken to work. */
  const askBox = ids => {
    if (!opts.ask) return '';
    const id = (ids || []).find(x => (opts.ask(x) || []).length);
    if (!id) return '';
    return `<aside class="askbox"><h2>${ui.askTitle}</h2><p class="sub">${esc(ui.askSub.replace('{n}', String(opts.courseNum ? opts.courseNum(id) : id)))}</p><ol>${opts.ask(id).map(q => `<li>${esc(q)}</li>`).join('')}</ol></aside>`;
  };
  const goalsBox = g => g && g.length ? `<aside class="goals"><h2>${ui.goals}</h2><ul>${g.map(x => `<li>${inline(x)}</li>`).join('')}</ul></aside>` : '';

  /* ----- where each chapter sits on the route (src/data/route.mjs) ----- */
  const RB = lang === 'hi'
    ? { on: 'Aapke raaste par', week: 'Week', whole: 'Kahani ke end tak pahunchte hi yeh apne aap tick ho jaati hai, aapke account mein bhi.',
        halves: 'Yeh kahani do din mein hai. Har hissa khatam hote hi apne aap tick ho jaata hai.', mark: 'Padh liya', done: 'Padha gaya ✓', back: 'Poora hafta ek jagah',
        plan: 'Plan mein', next: 'Raaste par agla kadam', nextCh: 'ab app mein yahi karke dekhiye', nextBook: 'agli kahani', signin: 'Tick abhi sirf is device par hain. Sign in kijiye taaki har device par rahein.', signinLink: 'Sign in' }
    : { on: 'On your route', week: 'Week', whole: 'This story ticks itself when you reach the end, in your account too.',
        halves: 'This story is split over two days. Each half ticks itself as you finish it.', mark: 'Mark as read', done: 'Read ✓', back: 'The whole week in one view',
        plan: 'In the plan', next: 'Next on your route', nextCh: 'now do it in the app', nextBook: 'the next story', signin: 'Ticks are saved on this device only. Sign in to keep them on every device.', signinLink: 'Sign in' };
  /* The reading lists of the course chapters this one retells, without repeats. */
  const readingBox = ids => {
    const seen = new Set(), rows = [];
    for (const id of ids || []) for (const r of READING[id] || []) if (!seen.has(r[3])) { seen.add(r[3]); rows.push(r); }
    if (!rows.length) return '';
    const li = r => `<li><a href="${esc(r[3])}" target="_blank" rel="noopener">${esc(r[1])}</a> <span class="who">· ${esc(r[2])}</span><p>${esc(lang === 'hi' && r[5] ? r[5] : r[4])}</p></li>`;
    const part = (kind, title) => { const xs = rows.filter(r => r[0] === kind).slice(0, 4); return xs.length ? `<h3>${title}</h3><ul>${xs.map(li).join('')}</ul>` : ''; };
    return `<aside class="deeper" aria-label="${ui.deeper}"><h2>${ui.deeper}</h2><p class="sub">${ui.deeperSub}</p>${part('case', ui.inWorld)}${part('paper', ui.research)}${part('learn', ui.learn)}</aside>`;
  };
  /* The step after this one on the route: usually the app chapter that
     practises what this chapter told as a story. */
  const nextLine = cur => {
    const i = ROUTE_STEPS.findIndex(x => x.id === cur.id), nx = ROUTE_STEPS[i + 1];
    if (!nx || nx.kind === 'look') return '';
    if (nx.kind === 'chapter') return `<p class="rbnext"><b>${RB.next}:</b> <a class="go rbgo" href="${appUrl}#/ch/${nx.ch}">${esc(nx.num + '. ' + (opts.courseTitle ? (opts.courseTitle(nx.ch) || nx.title) : nx.title))} →</a> <span class="small">(${RB.nextCh})</span></p>`;
    if (nx.kind === 'read') return `<p class="rbnext"><b>${RB.next}:</b> <a href="${href(nx.book)}${nx.at ? '#' + nx.at : ''}">${esc(lang === 'hi' && nx.titleHi ? nx.titleHi : nx.title)}</a> <span class="small">(${RB.nextBook})</span></p>`;
    return '';
  };
  const routeBox = file => {
    const st = ROUTE_STEPS.filter(x => x.kind === 'read' && x.book === file);
    if (!st.length) return '';
    const half = st.find(x => x.part === 1);
    return `<aside class="routebox" data-route-file="${file}"${half ? ` data-half="${esc(half.id)}" data-upto="${half.upto}"` : ''}>` +
      `<p><b>${RB.on}: ${RB.week} ${st[0].week}.</b> ${half ? RB.halves : RB.whole}</p>` +
      `<p class="rbrow"><button type="button" class="b rbmark">${RB.mark}</button><span class="rbdone" hidden>${RB.done}</span>` +
      `<a href="${appUrl}#/start#week-${st[0].week}">${RB.back} →</a><a href="/plan/#w${st[0].week}">${RB.plan}: ${RB.week} ${st[0].week} →</a></p>` +
      nextLine(st[st.length - 1]) +
      `<p class="rbsign small" hidden>${RB.signin} <a href="/api/auth/login?next=${encodeURIComponent((lang === 'hi' ? '/book/hi/' : '/book/') + file)}">${RB.signinLink}</a></p></aside>`;
  };

  /* ----- the words each page says aloud (see "the narration script") ----- */
  fs.mkdirSync(p.join(outDir, 'say'), { recursive: true });
  let sayChars = 0;
  const writeSay = (file, title, n, say) => {
    const segs = say.map(([id, text]) => [id, text]);
    sayChars += segs.reduce((a, x) => a + x[1].length, 0);
    write('say/' + file.replace(/\.html$/, '.json'), JSON.stringify({
      v: 1, lang, file, title, n: n || null,
      hash: crypto.createHash('sha1').update(JSON.stringify(segs)).digest('hex').slice(0, 16), segs }));
  };
  const listenBtn = `<button type="button" class="listen" id="listen" hidden><span class="li" aria-hidden="true">▶</span><span class="lt">${lang === 'hi' ? 'Suniye' : 'Listen'}</span></button>`;

  /* ----- chapters ----- */
  const gloss = href('glossary.html');
  for (const c of B.chapters) {
    const s = sectionOf(c.n);
    const say = [[0, sentence(`${ui.chapter} ${c.n}. ${c.title}`)]];
    const prose = render({ ...c, figs: (opts.figs || {})[c.file] }, c.terms, gloss, ui, c.n, say);
    writeSay(c.file, c.title, c.n, say);
    const main = `<article class="chapter" data-file="${c.file}" data-title="${esc(c.title)}" data-n="${c.n}">
<header class="chead">
<p class="eyebrow"><span class="num">${c.n}</span><span>${ui.story} ${c.n}${s ? ` <i>·</i> ${esc(s.title)}` : ''}</span></p>
<h1 data-s="0">${esc(c.title)}</h1><p class="dek">${inline(c.summary)}</p>
<p class="meta"><span>${mins(c)} ${ui.minRead}</span>${c.terms.length ? `<span>${c.terms.length} ${lang === 'hi' ? (c.terms.length === 1 ? 'naya shabd' : 'naye shabd') : c.terms.length === 1 ? 'new word' : 'new words'}</span>` : ''}${listenBtn}</p>
${retellsLine(c.course)}
</header>
${goalsBox(c.goals)}
<div class="prose">
${prose}
</div>
<section class="storyend"><h2 class="sehd"><span class="seok" aria-hidden="true">✓</span>${esc(ui.endOf.replace('{n}', c.n))}</h2>
${routeBox(c.file)}
${(() => { const st = ROUTE_STEPS.filter(x => x.kind === 'read' && x.book === c.file), last = st[st.length - 1];
  const nx = last ? ROUTE_STEPS[ROUTE_STEPS.findIndex(x => x.id === last.id) + 1] : null;
  /* the route's next step already links the app chapter this story retells: say it once */
  return nx && nx.kind === 'chapter' && (c.course || []).includes(nx.ch) && (c.course || []).length === 1 ? '' : courseLine(c.course); })()}
</section>
${(() => { const x = [wordsBox(c.terms), askBox(c.course), readingBox(c.course)].filter(Boolean).join('\n');
  /* the extras wait in one fold, as at the end of an app lesson (Dec 2026, "make it welcoming") */
  return x ? `<details class="further"><summary>${esc(ui.further)}</summary>\n${x}\n</details>` : ''; })()}
${pager(c.file)}
</article>`;
    write(c.file, shell({ title: `${c.title} · ${ui.story} ${c.n} · ${book.title}`, desc: c.summary, nav: tocNav(c.file), main, bodyClass: 'is-chapter', file: c.file, hue: s && s.hue }));
  }

  /* ----- preface and afterword ----- */
  for (const pg of [B.preface, B.afterword]) {
    if (!pg) continue;
    const kind = pg === B.preface ? ui.preface : ui.afterword;
    const say = [[0, sentence(`${kind}. ${pg.title}`)]];
    const prose = render({ ...pg, figs: (opts.figs || {})[pg.file] }, pg.terms, gloss, ui, null, say);
    writeSay(pg.file, pg.title, null, say);
    const main = `<article class="chapter plain" data-file="${pg.file}" data-title="${esc(pg.title)}">
<header class="chead"><p class="eyebrow"><span>${kind}</span></p><h1 data-s="0">${esc(pg.title)}</h1>${pg.summary ? `<p class="dek">${inline(pg.summary)}</p>` : ''}<p class="meta">${listenBtn}</p></header>
<div class="prose">
${prose}
</div>
${routeBox(pg.file)}
${courseLine(pg.course)}
${pager(pg.file)}
</article>`;
    write(pg.file, shell({ title: `${pg.title} · ${book.title}`, desc: pg.summary || book.subtitle, nav: tocNav(pg.file), main, bodyClass: 'is-front', file: pg.file }));
  }

  /* ----- glossary ----- */
  const all = [];
  for (const c of B.chapters) for (const t of c.terms) all.push({ ...t, ch: c });
  all.sort((a, b) => a.term.localeCompare(b.term, 'en', { sensitivity: 'base' }));
  const letters = [...new Set(all.map(t => t.term[0].toUpperCase()))];
  const gl = `<article class="chapter plain glossary-page" data-file="glossary.html" data-title="${esc(ui.glossary)}">
<header class="chead"><p class="eyebrow"><span>${ui.front}</span></p><h1>${esc(ui.glossary)}</h1><p class="dek">${ui.glossaryDek(all.length)}</p></header>
<p class="azrow">${letters.map(l => `<a href="#a-${l}">${l}</a>`).join('')}</p>
<div class="prose glossary">
${letters.map(l => `<h2 id="a-${l}">${l}</h2><dl>${all.filter(t => t.term[0].toUpperCase() === l).map(t =>
  `<div id="t-${slugify(t.term)}"><dt>${esc(t.term)}</dt><dd>${inline(t.plain)} <a class="where" href="${href(t.ch.file)}">${ui.story} ${t.ch.n}</a></dd></div>`).join('')}</dl>`).join('\n')}
</div>
</article>`;
  write('glossary.html', shell({ title: `${ui.glossary} · ${book.title}`, desc: ui.glossaryShort, nav: tocNav('glossary.html'), main: gl, bodyClass: 'is-front', file: 'glossary.html' }));

  /* ----- narrator voices: samples to choose from, and how far the recording is ----- */
  if (lang === 'en') {
    const vmain = `<article class="chapter plain voices-page" data-file="voices.html" data-title="Narrator voices">
<header class="chead"><p class="eyebrow"><span>Listen</span></p><h1>Narrator voices</h1>
<p class="dek">Every chapter has a Listen button. It plays the recorded narration where a chapter has been recorded, and uses your phone’s own voice until then. These are short samples of the voices the book can be recorded in, in English and in Hinglish.</p></header>
<div class="prose" id="voices"><p class="small">Loading the samples…</p></div>
<script>
(function () {
  var box = document.getElementById('voices');
  function get(u) { return fetch(u, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function mins(s) { s = Math.round((s || 0) / 60); return s >= 60 ? Math.floor(s / 60) + ' h ' + (s % 60) + ' min' : s + ' min'; }
  Promise.all([get('/audio/samples/samples.json'), get('/audio/en/index.json'), get('/audio/hi/index.json')]).then(function (r) {
    var sm = r[0] || {}, idx = { en: r[1], hi: r[2] };
    box.innerHTML = '';
    [['en', 'English edition'], ['hi', 'Hinglish edition']].forEach(function (x) {
      var lang = x[0], list = sm[lang] || [], ix = idx[lang];
      box.appendChild(el('h2', null, x[1]));
      box.appendChild(el('p', 'small vstat', ix && ix.voice
        ? 'Recorded so far: ' + ix.done + ' of ' + ix.total + ' chapters (' + mins(ix.seconds) + '), in the voice “' + ix.voice + '”.'
        : 'Not recorded yet. The Listen button uses the phone’s own voice for now.'));
      if (!list.length) { box.appendChild(el('p', null, 'No samples yet. They appear here after the first recording run.')); return; }
      var ul = el('ul', 'vlist');
      list.forEach(function (v) {
        var li = el('li', 'vcard' + (ix && ix.voice === v.voice ? ' chosen' : ''));
        var head = el('p', 'vname');
        head.appendChild(el('b', null, v.label || v.voice));
        if (v.indian) head.appendChild(el('span', 'vtag', 'Indian voice'));
        if (ix && ix.voice === v.voice) head.appendChild(el('span', 'vtag on', 'Chosen'));
        li.appendChild(head);
        if (v.desc) li.appendChild(el('p', 'small', v.desc));
        if (v.src) { var a = el('audio'); a.controls = true; a.preload = 'none'; a.src = '/audio/samples/' + v.src; li.appendChild(a); }
        else li.appendChild(el('p', 'small', 'This voice could not be recorded: ' + (v.error || 'no audio came back')));
        li.appendChild(el('p', 'small vid', 'Voice name: ' + v.voice));
        ul.appendChild(li);
      });
      box.appendChild(ul);
    });
  });
})();
</script>
</article>`;
    write('voices.html', shell({ title: `Narrator voices · ${book.title}`, desc: 'Samples of the voices that read the book aloud.', nav: tocNav('voices.html'), main: vmain, bodyClass: 'is-front', file: 'voices.html' }));
  }

  /* ----- the cover and contents ----- */
  const totalWords = B.chapters.reduce((a, c) => a + c.words, 0) + (B.preface ? B.preface.words : 0) + (B.afterword ? B.afterword.words : 0);
  const card = c => {
    const s = sectionOf(c.n);
    return `<li style="--hue:${s ? s.hue : 'var(--accent)'}" data-t="${esc((c.title + ' ' + c.summary).toLowerCase())}" data-file="${c.file}"><a href="${href(c.file)}" data-file="${c.file}"><span class="n">${c.n}</span><span class="bd"><span class="ct">${esc(c.title)}</span><span class="cs">${esc(c.summary)}</span><span class="cm">${mins(c)} ${ui.minRead}<i class="tick" aria-label="${ui.read}">✓ ${ui.read}</i></span></span></a></li>`;
  };
  const front = (pg, kind) => pg ? `<li class="front" data-t="${esc((pg.title + ' ' + kind).toLowerCase())}"><a href="${href(pg.file)}" data-file="${pg.file}"><span class="n dot"></span><span class="bd"><span class="ct">${esc(pg.title)}</span><span class="cs">${esc(pg.summary)}</span></span></a></li>` : '';
  /* each part is one fold, with the part you are reading open (Dec 2026, "make it welcoming"):
     fifty cards at once was a wall; the reader script opens the part with your next story */
  const groups = sections.length
    ? sections.map(s => { const cs = B.chapters.filter(c => c.n >= s.from && c.n <= s.to);
      return `<details class="group" style="--hue:${s.hue}" data-sec${s.i === 0 ? ' open' : ''}><summary><span class="rn">${s.i + 1}</span><span class="gtx"><span class="gt">${esc(s.title)}</span><span class="gb">${esc(s.blurb || '')}</span></span><span class="gn" data-n="${cs.length}">${esc(ui.storiesN.replace('{n}', cs.length))}</span></summary><ol class="cards">${cs.map(card).join('\n')}</ol></details>`; }).join('\n')
    : `<ol class="cards">${B.chapters.map(card).join('\n')}</ol>`;
  /* Read by goal (src/data/paths.js): each path, with the book chapters that
     retell its app chapters, in reading order. */
  const byGoal = () => {
    const P = (opts.paths || []).filter(x => (x.chapters || []).length);
    if (!P.length) return '';
    const rows = P.map(x => {
      const set = new Set(x.chapters);
      const cs = B.chapters.filter(c => (c.course || []).some(id => set.has(id)));
      if (!cs.length) return '';
      return `<li><h3>${esc(x.title)}</h3><p>${esc(x.who)}</p><p class="chips">${cs.map(c => `<a href="${href(c.file)}" data-file="${c.file}"><b>${c.n}</b> ${esc(c.title)}</a>`).join('')}</p></li>`;
    }).join('');
    return `<details class="bygoal" aria-label="${ui.byGoal}"><summary>${ui.byGoalShort}</summary><p class="sub">${ui.byGoalSub} <a href="${appUrl}#/paths">${ui.byGoalApp} →</a></p><ul>${rows}</ul></details>`;
  };
  const idx = `<article class="cover" data-file="index.html" data-title="${esc(ui.contents)}">
<header class="hero">
<div class="herotext">
<p class="eyebrow">${esc(book.edition)}</p>
<h1>${esc(book.title)}</h1>
<p class="subtitle">${esc(book.subtitle)}</p>
<p class="signpost" data-signpost data-lang="${lang}" data-home="/app/#/"><span class="sp-what">${esc(ui.welcomeLine.replace('{n}', B.chapters.length))}</span></p>
<p class="startrow"><a class="go" id="begin" href="${href(B.preface ? B.preface.file : B.chapters[0].file)}">${ui.begin} →</a><a class="go" id="resume" href="#" hidden>${ui.resume}</a></p>
<p class="meta"><span>${B.chapters.length} ${ui.stories}</span><span>${ui.approx} ${Math.round(B.chapters.reduce((a, c) => a + mins(c), 0) / B.chapters.length)} ${ui.minEach}</span><span>${all.length} ${ui.explained}</span></p>
<div class="prog" id="prog" hidden><span class="bar"><i></i></span><span class="txt"></span></div>
<details class="appbox"><summary>${esc(ui.extras)}</summary>
<p>${lang === 'hi' ? 'Phone par kitaab ko app ki tarah rakhiye, aur poori kitaab bina internet ke padhne ke liye save kar lijiye.' : 'Keep the book as an app on your phone, and save the whole book to read without internet.'}</p>
<p class="approw"><button type="button" class="go" data-install hidden></button><button type="button" class="go ghost" id="offline">${lang === 'hi' ? 'Poori kitaab offline save kijiye' : 'Save the whole book offline'}</button><span class="offmsg" id="offmsg" role="status"></span></p>
<p class="small"><a href="${appUrl}#/offline">${lang === 'hi' ? 'Poora course airplane mode mein: app, kitaab, worksheet, plan aur Python, sab offline' : 'The whole course in airplane mode: the app, the book, the worksheet, the plan and Python, all offline'} →</a></p>
<p class="small"><a href="${appUrl}#/start">${lang === 'hi' ? 'Kitaab, playbook aur plan ek jagah: aapka raasta' : 'The book, the playbook and the plan in one view: your route'} →</a></p>
<p class="small"><a href="${lang === 'hi' ? '/worksheet/hi/' : '/worksheet/'}">${lang === 'hi' ? 'Poora course topic ke hisaab se, ek page par: worksheet' : 'The whole course by topic, on one page: the worksheet'} →</a></p>
<p class="small">${lang === 'hi' ? 'Har kahani suni bhi ja sakti hai: kahani ke upar <b>Suniye</b> dabaiye.' : 'Every story can be read aloud: press <b>Listen</b> at the top of a story.'} <a href="${siteBase}voices.html">${lang === 'hi' ? 'Awaazein' : 'Narrator voices'} →</a></p>
</details>
</div>
<div class="heroart">${cover(book, ui)}</div>
</header>
<section aria-label="${ui.contents}" class="contents-wrap">
<div class="tochd"><h2 class="toch">${ui.contents}</h2>
<label class="find big"><span class="sr">${ui.search}</span><input id="q2" type="search" placeholder="${ui.search}" autocomplete="off"></label></div>
<ol class="frontlist">${front(B.preface, ui.preface)}</ol>
${groups}
<ol class="frontlist">${front(B.afterword, ui.afterword)}<li class="front" data-t="${esc(ui.glossary.toLowerCase())}"><a href="${href('glossary.html')}" data-file="glossary.html"><span class="n dot"></span><span class="bd"><span class="ct">${esc(ui.glossary)}</span><span class="cs">${esc(ui.glossaryShort)}</span></span></a></li></ol>
<p class="nomatch" id="nomatch" hidden>${ui.searchNone}</p>
</section>
${byGoal()}
<aside class="inapp end"><span class="lead">${ui.readEdition}</span><span class="chips"><a href="${appUrl}">${ui.openApp} →</a>${hasOther ? `<a href="${otherBase}">${ui.otherEdition} →</a>` : ''}</span></aside>
</article>`;
  /* The cover lists every chapter itself, but on a phone the header's Contents
   button still has to open something: the same drawer the chapters have. */
  write('index.html', shell({ title: `${book.title} · ${book.edition}`, desc: book.subtitle, nav: tocNav('index.html'), main: idx, bodyClass: 'is-cover', file: 'index.html' }));

  return { chapters: B.chapters.map(c => ({ n: c.n, file: c.file, title: c.title, course: c.course })), words: totalWords, terms: all.length, sayChars };
}
