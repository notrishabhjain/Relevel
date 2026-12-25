/* AIGP exam preparation (#/aigp): lessons, practice questions and a timed mock,
   beside the main course. The material is in src/aigp/ and, on the hosted site,
   arrives as app/aigp.js the first time the page is opened. Progress is kept in
   STORE.S.aigp. */
window.AIGPUI = (function () {
  const { h } = window.DOM;
  const T = s => window.T ? window.T(s) : s;
  const S = () => window.STORE.S;
  const P = () => { const s = S(); if (!s.aigp) s.aigp = {}; const a = s.aigp; a.read = a.read || {}; a.q = a.q || {}; a.mocks = a.mocks || []; return a; };
  const save = () => window.STORE.save();
  const MINUTES = 165, SPLIT = { I: 21, II: 25, III: 27, IV: 27 };

  let loading = null;
  const ready = () => !!(window.AIGP && window.AIGP.domains.length);
  const load = () => ready() ? Promise.resolve(true) : loading || (loading = new Promise(res => {
    const s = document.createElement('script');
    s.src = 'aigp.js';
    s.onload = () => res(ready());
    s.onerror = () => { loading = null; s.remove(); res(false); };
    document.head.appendChild(s);
  }));

  const hash = t => { let n = 0; for (let i = 0; i < t.length; i++) n = (n * 31 + t.charCodeAt(i)) | 0; return (n >>> 0).toString(36); };
  const all = () => window.AIGP.domains.flatMap(d => d.qs.map(q => ({ id: q[0] + '.' + hash(q[1]), d: d.id, lesson: q[0], q: q[1], opts: q.slice(2, 6), why: q[6] })));
  const lessons = () => window.AIGP.domains.flatMap(d => d.lessons.map(l => Object.assign({ d: d.id }, l)));
  const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  /* questions not yet answered first, then the ones last answered wrongly */
  const pick = (pool, n) => { const q = P().q, rank = x => q[x.id] == null ? 0 : q[x.id] ? 2 : 1;
    return shuffle(pool).sort((a, b) => rank(a) - rank(b)).slice(0, n); };

  const head = (title, sub, back) => h('header', { class: 'phead' }, [
    back ? h('a', { class: 'small', href: back, text: '← ' + T('AIGP exam prep') }) : null,
    h('h1', { text: title }), sub ? h('p', { text: sub }) : null]);
  const bar = (n, of) => h('span', { class: 'meter', 'aria-hidden': 'true' }, [h('i', { class: 'ok', style: 'width:' + (of ? Math.round(100 * n / of) : 0) + '%' })]);

  function overview(w) {
    const a = P(), qs = all(), right = qs.filter(x => a.q[x.id] === 1).length, ls = lessons(), read = ls.filter(l => a.read[l.id]).length;
    w.appendChild(head(T('AIGP exam prep'), T('Preparation for the IAPP Artificial Intelligence Governance Professional exam: four domains, thirteen competencies, practice questions and a timed mock.')));
    w.appendChild(h('p', { class: 'dim small', text: T('Lessons read') + ': ' + read + ' / ' + ls.length + ' · ' + T('Questions answered correctly') + ': ' + right + ' / ' + qs.length }));
    w.appendChild(h('div', { class: 'aigpbtns' }, [
      h('a', { class: 'btnlink', href: a.run ? '#/aigp/mock' : '#/aigp/' + ((ls.find(l => !a.read[l.id]) || ls[0]).id), text: a.run ? T('Resume the mock exam') : T('Continue studying') }),
      h('a', { class: 'aigplink', href: '#/aigp/mock', text: T('Mock exam: 100 questions, 165 minutes') })]));
    window.AIGP.domains.forEach(d => {
      const mine = qs.filter(x => x.d === d.id), ok = mine.filter(x => a.q[x.id] === 1).length;
      w.appendChild(h('section', { class: 'card aigpdom' }, [
        h('p', { class: 'small dim', text: T('Domain') + ' ' + d.id + ' · ' + d.min + '–' + d.max + ' ' + T('scored questions on the exam') }),
        h('h2', { text: d.name }),
        h('div', { class: 'aigpmeter' }, [bar(ok, mine.length), h('span', { class: 'small dim', text: ok + ' / ' + mine.length })]),
        h('ul', { class: 'aigpls' }, d.lessons.map(l => h('li', {}, [
          h('a', { href: '#/aigp/' + l.id }, [h('b', { text: l.id }), h('span', { text: l.title }), h('span', { class: 'aigpdone', text: a.read[l.id] ? '✓ ' + T('read') : '' })])]))),
        h('a', { class: 'small', href: '#/aigp/quiz/' + d.id, text: T('Practise this domain') + ' →' })]));
    });
    if (a.mocks.length) w.appendChild(h('section', { class: 'card aigpdom' }, [h('h2', { text: T('Your mock exams') }),
      h('ul', { class: 'aigpls' }, a.mocks.slice(-5).reverse().map(m => h('li', { class: 'small', text: m.date + ' · ' + m.right + ' / ' + m.total + ' (' + Math.round(100 * m.right / m.total) + '%)' })))]));
    w.appendChild(h('p', { class: 'dim small aigpnote', text: T('Follows the structure of IAPP’s Body of Knowledge version 2.1; law as of December 2026. The questions are original practice questions, not real exam items. This is not affiliated with or endorsed by IAPP: check their current Body of Knowledge and candidate handbook before you book.') }));
  }

  function lesson(w, l) {
    const ls = lessons(), i = ls.findIndex(x => x.id === l.id), next = ls[i + 1];
    w.appendChild(head(l.id + ' · ' + l.title, null, '#/aigp'));
    w.appendChild(h('section', { class: 'card aigpdom' }, [h('h2', { text: T('You should be able to') }), h('ul', {}, l.can.map(x => h('li', { text: x })))]));
    l.body.forEach(([title, items]) => w.appendChild(h('section', { class: 'aigpbody' }, [h('h2', { text: title }), h('ul', {}, items.map(x => h('li', { text: x })))])));
    w.appendChild(h('div', { class: 'keyline' }, [h('b', { text: T('Exam tip') + ': ' }), h('span', { text: l.trap })]));
    const done = () => { P().read[l.id] = 1; save(); };
    w.appendChild(h('div', { class: 'aigpbtns' }, [
      h('a', { class: 'btnlink', href: '#/aigp/quiz/' + l.id, onclick: done, text: T('Check yourself') }),
      next ? h('a', { class: 'aigplink', href: '#/aigp/' + next.id, onclick: done, text: T('Next') + ': ' + next.id + ' →' }) : null]));
  }

  function quiz(w, scope) {
    const pool = all().filter(x => x.d === scope || x.lesson === scope);
    const set = pick(pool, 10).map(x => Object.assign({ order: shuffle(x.opts) }, x));
    w.appendChild(head(T('Practice') + ' · ' + scope, null, '#/aigp'));
    const box = h('div', {}); w.appendChild(box);
    let i = 0, right = 0;
    const show = () => {
      box.innerHTML = '';
      if (i >= set.length) {
        box.appendChild(h('section', { class: 'card aigpdom' }, [h('h2', { text: right + ' / ' + set.length }), h('p', { text: T('Questions you missed come back first next time.') }),
          h('div', { class: 'aigpbtns' }, [h('button', { class: 'primary', type: 'button', onclick: () => window.dispatchEvent(new HashChangeEvent('hashchange')), text: T('Another set') }),
            h('a', { class: 'aigplink', href: '#/aigp', text: T('Back to the domains') })])]));
        return;
      }
      const x = set[i], fb = h('p', { class: 'aigpfb', role: 'status' });
      const next = h('button', { class: 'primary', type: 'button', hidden: 'hidden', onclick: () => { i++; show(); }, text: T('Next') });
      const btns = x.order.map(o => h('button', { class: 'aigpopt', type: 'button', text: o, onclick: () => {
        const ok = o === x.opts[0]; if (ok) right++; P().q[x.id] = ok ? 1 : 0; save();
        btns.forEach(b => { b.disabled = true; if (b.textContent === x.opts[0]) b.classList.add('right'); else if (b.textContent === o) b.classList.add('wrong'); });
        fb.textContent = (ok ? T('Correct.') : T('Not quite.')) + ' ' + x.why; next.hidden = false;
      } }));
      box.appendChild(h('section', { class: 'card aigpdom' }, [h('p', { class: 'small dim', text: (i + 1) + ' / ' + set.length + ' · ' + x.lesson }), h('h2', { class: 'aigpq', text: x.q }), h('div', { class: 'aigpopts' }, btns), fb, next]));
    };
    show();
  }

  /* the mock: no feedback until the end, a clock, and it survives a reload */
  function mock(w) {
    const a = P(), qs = all();
    w.appendChild(head(T('Mock exam'), T('100 questions in 165 minutes, weighted like the exam. No feedback until you finish.'), '#/aigp'));
    const box = h('div', {}); w.appendChild(box);
    const finish = () => {
      const run = a.run; if (!run) return;
      const by = {}; let right = 0;
      const rows = run.ids.map(id => qs.find(x => x.id === id)).filter(Boolean);
      rows.forEach(x => { const ok = run.ans[x.id] === x.opts[0]; if (ok) right++; a.q[x.id] = ok ? 1 : 0; by[x.d] = by[x.d] || [0, 0]; by[x.d][1]++; if (ok) by[x.d][0]++; });
      a.mocks.push({ date: new Date().toISOString().slice(0, 10), right, total: rows.length }); a.mocks = a.mocks.slice(-20);
      delete a.run; save();
      box.innerHTML = '';
      box.appendChild(h('section', { class: 'card aigpdom' }, [h('h2', { text: right + ' / ' + rows.length + ' (' + Math.round(100 * right / rows.length) + '%)' }),
        h('ul', {}, Object.keys(by).map(d => h('li', { text: T('Domain') + ' ' + d + ': ' + by[d][0] + ' / ' + by[d][1] }))),
        h('p', { class: 'small dim', text: T('The real exam reports a scaled score from 100 to 500, with 300 to pass. A percentage here cannot be converted into it.') })]));
      rows.filter(x => run.ans[x.id] !== x.opts[0]).forEach(x => box.appendChild(h('section', { class: 'card aigpdom' }, [
        h('p', { class: 'small dim', text: x.lesson }), h('h2', { class: 'aigpq', text: x.q }),
        h('p', { class: 'small', text: T('You chose') + ': ' + (run.ans[x.id] || '—') }), h('p', {}, [h('b', { text: T('Answer') + ': ' }), h('span', { text: x.opts[0] })]), h('p', { class: 'dim', text: x.why })])));
    };
    const running = () => {
      const run = a.run, rows = run.ids.map(id => qs.find(x => x.id === id)).filter(Boolean);
      box.innerHTML = '';
      const x = rows[run.at] || rows[0], clock = h('b', { class: 'aigpclock' });
      const tick = () => { if (!clock.isConnected && clock.dataset.on) return clearInterval(timer);
        const left = Math.max(0, Math.round((run.end - Date.now()) / 1000)); clock.dataset.on = 1;
        clock.textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
        if (!left) { clearInterval(timer); finish(); } };
      const answered = () => rows.filter(r => run.ans[r.id]).length;
      const count = h('span', { class: 'small dim' });
      const recount = () => { count.textContent = T('Answered') + ' ' + answered() + ' / ' + rows.length; };
      const opts = run.order[x.id].map(o => h('button', { class: 'aigpopt' + (run.ans[x.id] === o ? ' chosen' : ''), type: 'button', 'aria-pressed': run.ans[x.id] === o ? 'true' : 'false', text: o,
        onclick: e => { run.ans[x.id] = o; save(); opts.forEach(b => { const on = b === e.currentTarget; b.classList.toggle('chosen', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); recount(); } }));
      const go = n => { run.at = Math.max(0, Math.min(rows.length - 1, n)); save(); running(); };
      recount();
      box.appendChild(h('section', { class: 'card aigpdom' }, [
        h('div', { class: 'aigptop' }, [h('span', { class: 'small dim', text: T('Question') + ' ' + (run.at + 1) + ' / ' + rows.length }), count, clock]),
        h('h2', { class: 'aigpq', text: x.q }), h('div', { class: 'aigpopts' }, opts),
        h('div', { class: 'aigpbtns' }, [h('button', { class: 'sm', type: 'button', onclick: () => go(run.at - 1), text: T('Previous') }),
          h('button', { class: 'primary', type: 'button', onclick: () => go(run.at + 1), text: T('Next') }),
          h('button', { class: 'sm', type: 'button', onclick: () => { const left = rows.length - answered(); const first = rows.findIndex(r => !run.ans[r.id]);
            if (left && !run.warned) { run.warned = 1; go(first); return; } finish(); }, text: T('Finish') })]),
        run.warned && answered() < rows.length ? h('p', { class: 'small warn', text: T('Some questions are unanswered. Press Finish again to submit anyway.') }) : null]));
      const timer = setInterval(tick, 1000); tick();
    };
    if (a.run) running();
    else box.appendChild(h('button', { class: 'primary', type: 'button', text: T('Start the mock exam'), onclick: () => {
      const rows = window.AIGP.domains.flatMap(d => pick(qs.filter(x => x.d === d.id), SPLIT[d.id]));
      const set = shuffle(rows);
      a.run = { ids: set.map(x => x.id), order: Object.fromEntries(set.map(x => [x.id, shuffle(x.opts)])), ans: {}, at: 0, end: Date.now() + MINUTES * 60000 };
      save(); running();
    } }));
  }

  function page() {
    const w = h('div', { class: 'wrap aigp' });
    const [a, b] = location.hash.replace(/^#\/aigp\/?/, '').split('#')[0].split('/');
    const draw = () => {
      w.innerHTML = '';
      const l = a && lessons().find(x => x.id === a);
      if (a === 'quiz' && all().some(x => x.d === b || x.lesson === b)) quiz(w, b);
      else if (a === 'mock') mock(w);
      else if (l) lesson(w, l);
      else overview(w);
    };
    if (ready()) draw();
    else {
      w.appendChild(h('p', { class: 'dim', text: T('Loading…') }));
      load().then(ok => { if (ok) draw(); else { w.innerHTML = ''; w.appendChild(h('p', { text: T('This part needs a connection the first time you open it.') })); } });
    }
    return w;
  }
  return { page };
})();
