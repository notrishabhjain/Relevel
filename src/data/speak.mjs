/* A chapter written for the ear. The page has tables, code, boxes to type in
   and buttons; someone driving has none of that. So: headings and text are read,
   a table is said row by row, a question is asked, followed by a pause for
   thought and then the answer, and code, labs and pictures are left out with
   one short line saying so. tools/narrate.mjs records what this returns. */
import crypto from 'node:crypto';

const clean = s => String(s == null ? '' : s)
  .replace(/<(br|\/p|\/li)[^>]*>/gi, '. ')
  .replace(/<code>(.*?)<\/code>/g, (_, c) => c.replace(/[_/]/g, ' '))
  .replace(/<[^>]+>/g, ' ')
  .replace(/&amp;/g, 'and').replace(/&lt;/g, ' less than ').replace(/&gt;/g, ' more than ').replace(/&nbsp;/g, ' ').replace(/&#39;/g, "'").replace(/&quot;/g, '"')
  .replace(/\*{2,}/g, ' … ').replace(/→/g, ' then ').replace(/×/g, ' times ').replace(/₹\s?/g, 'rupees ')
  .replace(/\s+\./g, '.').replace(/\.{2,}(?!\.)/g, '.').replace(/\s+/g, ' ').trim();
const end = s => /[.!?…:]["”’)]?$/.test(s) ? s : s + '.';

export function chapterScript(c, items, bridge) {
  const out = [];
  const say = s => { const t = clean(s); if (t) out.push(end(t)); };
  const join = xs => xs.map(clean).filter(Boolean).map(end).join(' ');
  let skipped = false;
  say(`Chapter ${String(c.num).replace('.', ' point ')}. ${clean(c.title)}`);
  if (!(bridge && bridge.from)) say(c.concept);
  if ((c.takeaway || []).length) say('By the end of this chapter you can do these things. ' + join(c.takeaway));
  if (bridge && bridge.from) { say('Where you are: ' + bridge.from); say('What you do now: ' + bridge.here); if (bridge.story) say('In the story: ' + bridge.story); }
  else if (bridge) { if (bridge.story) say('In the story: ' + bridge.story); if (bridge.you) say('Now you: ' + bridge.you); }

  const answer = it => {
    const [, , , type, stem, opts, ans, why] = it;
    if (type === 'judge') { say('A question to think about. ' + clean(stem)); say('Take a moment …'); say('A strong answer: ' + clean(ans)); return; }
    if (type === 'num') { say('A question. ' + clean(stem)); say('Take a moment …'); say('The answer is ' + clean(Array.isArray(ans) ? ans[0] : ans) + '. ' + clean(why)); return; }
    const list = (opts || []).map((o, i) => `${'ABCDEFGH'[i]}: ${clean(o)}`);
    say('A quick question. ' + clean(stem) + (type === 'order' ? ' Put these in order.' : type === 'multi' ? ' More than one may be right.' : '') + ' ' + join(list));
    say('Have a think …');
    const right = Array.isArray(ans) ? ans : [ans];
    say((type === 'order' ? 'The order is: ' : 'The answer is: ') + join(right.map(i => clean(opts[i]))) + ' ' + clean(why));
  };

  const block = b => {
    if (!Array.isArray(b)) return;
    const [k, ...r] = b;
    if (k === 'p' || k === 'key' || k === 'x') say(r[0]);
    else if (k === 'h') say(clean(r[0]).replace(/^Idea \d+:\s*/, m => m));
    else if (k === 'c') say(clean(r[0]) + ': ' + clean(r[1]));
    else if (k === 'l' || k === 'n') say(join(r[0] || []));
    else if (k === 'tb') {
      const [head, rows] = [r[0] || [], r[1] || []];
      say('There is a table here, about ' + head.map(clean).filter(Boolean).join(', ') + '.');
      rows.forEach(row => say(row.map((v, i) => (clean(head[i]) ? clean(head[i]) + ': ' : '') + clean(v)).filter(Boolean).join('. ')));
    }
    else if (k === 'do') { say('Something to try later: ' + clean(r[0])); (r[1] || []).forEach(x => { if (Array.isArray(x) && (x[0] === 'p' || x[0] === 'x')) say(x[1]); else if (Array.isArray(x) && (x[0] === 'n' || x[0] === 'l')) say(join(x[1] || [])); }); }
    else if (k === 'pred') { const o = r[0] || {}; say('Guess before you hear the answer. ' + clean(o.ask)); say('Have a think …'); say(join([o.reveal, o.then].filter(Boolean))); }
    else if (k === 'q') r.flat().forEach(id => { const it = items.get(id); if (it) answer(it); });
    else if (k === 'try') { const o = r[0] || {}; say('A question for you to write about later. ' + clean(o.bg) + ' ' + clean(o.task)); say('Have a think …'); }
    else if (k === 'unit') { const u = r[2] || {}; say(clean(r[1])); if (u.idea) say(u.idea); if (u.goal) say(u.goal); }
    else if (k === 'code' || k === 'lab' || k === 'fig' || k === 'embed' || k === 'sheet' || k === 'connect' || k === 'files') skipped = true;
  };
  const run = list => (list || []).forEach(block);
  run(c.story);
  (c.handson || []).forEach(s => run(s.b));
  if (c.capstone && c.capstone.title) say('The project task for this chapter is: ' + clean(c.capstone.title) + '. The full steps are on the screen for later.');
  if (skipped) say('This chapter also has things to see and try on the screen, such as code and tools. Look at those when you are not on the move.');
  say('That is the end of the chapter.');
  const segs = out.map((t, i) => [i, t]);
  return { file: c.id + '.html', title: `${c.num}. ${clean(c.title)}`, hash: crypto.createHash('sha1').update(JSON.stringify(segs)).digest('hex').slice(0, 16), segs };
}
