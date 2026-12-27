/* Story files whose number changed. In Dec 2026 the stories were put in the
   order they are read, so the state department's request (once 48) became 31,
   and the job story (once 47) became the last one. The rest moved along.

   A reader's ticks are kept under the file name, so an old tick is carried over
   on every page that reads progress (src/progress.js and src/app/10-store.js),
   including one that arrives later from another device. Old addresses are sent
   to the new ones in vercel.json. tools/book-check.mjs checks both. */
export const MOVED = {
  '48-the-department-wants-it-too.html': '31-the-department-wants-it-too.html',
  '31-build-buy-or-teach-it.html': '32-build-buy-or-teach-it.html',
  '32-designing-for-the-wrong-answer.html': '33-designing-for-the-wrong-answer.html',
  '33-the-plumbing-under-the-magic.html': '34-the-plumbing-under-the-magic.html',
  '34-choosing-a-model-on-your-own-cases.html': '35-choosing-a-model-on-your-own-cases.html',
  '35-retrieval-that-survives-a-review.html': '36-retrieval-that-survives-a-review.html',
  '36-workflows-agents-and-the-standard-plug.html': '37-workflows-agents-and-the-standard-plug.html',
  '37-pages-pictures-and-voices.html': '38-pages-pictures-and-voices.html',
  '38-gates-traces-and-rollbacks.html': '39-gates-traces-and-rollbacks.html',
  '39-assuming-the-worst.html': '40-assuming-the-worst.html',
  '40-a-product-not-a-demo.html': '41-a-product-not-a-demo.html',
  '41-shipping-the-whole-thing.html': '42-shipping-the-whole-thing.html',
  '42-who-pays-and-how-much.html': '43-who-pays-and-how-much.html',
  '43-how-people-find-it-and-stay.html': '44-how-people-find-it-and-stay.html',
  '44-counting-what-matters.html': '45-counting-what-matters.html',
  '45-tools-and-harness.html': '46-tools-and-harness.html',
  '46-real-people-real-use.html': '47-real-people-real-use.html',
  '49-the-night-it-leaked.html': '48-the-night-it-leaked.html',
  '50-the-file-that-moves.html': '49-the-file-that-moves.html',
  '47-the-job.html': '50-the-job.html'
};
/* Carries old ticks to the new names, in place. True if anything moved. */
export function moveTicks(S, MOVED) {
  var moved = false;
  [['read', ''], ['steps', 'b:']].forEach(function (x) {
    var o = S && S[x[0]]; if (!o || typeof o !== 'object') return;
    Object.keys(MOVED).forEach(function (f) {
      var a = x[1] + f, b = x[1] + MOVED[f];
      if (!(a in o)) return;
      if (o[a] && !o[b]) o[b] = o[a];
      delete o[a]; moved = true;
    });
  });
  return moved;
}
