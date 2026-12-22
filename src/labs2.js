/* Interactive labs, second set (the visual-learning brief, Dec 2026).

   Same rules as src/labs.js: everything runs in the page, with no network and
   no API key, and the numbers are shaped to show the behaviour the chapter
   teaches. Motion uses requestAnimationFrame, so it runs at the screen's own
   rate, and every animation has a still version for reduced motion.

   Each lab is window.LABS[key] = {title, k, note, render(el)}. Titles and
   notes render through T() (Hinglish in src/data/hing-rw-zz-p11-sims.js). */
(function () {
'use strict';
const L = window.LABS = window.LABS || {};
const h = (t, a, c) => { const e = document.createElement(t);
  for (const k in (a || {})) { const v = a[k]; if (v == null || v === false) continue;
    if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v;
    else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v); else e.setAttribute(k, v); }
  (Array.isArray(c) ? c : c == null ? [] : [c]).forEach(x => { if (x != null) e.appendChild(typeof x === 'string' ? document.createTextNode(x) : x); });
  return e; };
const SVG = 'http://www.w3.org/2000/svg';
const s = (t, a, c) => { const e = document.createElementNS(SVG, t); for (const k in (a || {})) e.setAttribute(k, a[k]);
  (c || []).forEach(x => e.appendChild(typeof x === 'string' ? document.createTextNode(x) : x)); return e; };
const still = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmt = (n, d) => Number(n).toLocaleString('en-IN', { maximumFractionDigits: d == null ? 0 : d, minimumFractionDigits: d == null ? 0 : d });
const money = (n, cur) => (cur === '₹' ? '₹' : '$') + (n >= 100 ? fmt(n) : fmt(n, 2));
function range(label, min, max, val, step, fmtv, on) {
  const out = h('b', { text: fmtv(val) });
  const i = h('input', { type: 'range', min, max, step: step || 1, value: val, 'aria-label': label });
  i.addEventListener('input', () => { const v = parseFloat(i.value); out.textContent = fmtv(v); on(v); });
  return h('label', { class: 'l2r' }, [h('span', { class: 'l2rl' }, [label + ': ', out]), i]);
}
/* one animation loop per lab, stopped when the lab leaves the page */
function loop(el, step) {
  let raf = 0, last = 0;
  const tick = t => { if (!el.isConnected) return; const dt = last ? Math.min(64, t - last) : 16; last = t; if (step(dt, t) !== false) raf = requestAnimationFrame(tick); else raf = 0; };
  return { start() { if (!raf) { last = 0; raf = requestAnimationFrame(tick); } }, stop() { cancelAnimationFrame(raf); raf = 0; } };
}

/* ================= 1. TTFT and TPOT: the streaming race (Ch 11.5) ================= */
const ANSWER = 'Your refund for March was approved on 4 April. It reaches your bank in five to seven working days. If it has not arrived by 15 April, raise a ticket with the reference number on your acknowledgement, and attach the bank statement page.';
L.ttftrace = { title: 'The streaming race: first word versus whole answer', k: 'sim 11.5',
  note: 'Time to first token (TTFT) is how long the screen stays empty. Time per output token (TPOT) is how fast the words then arrive. A reasoning model thinks first, so it starts late and then runs fast. With streaming off, the user waits for the whole answer either way.',
  render(el) {
    const words = ANSWER.split(' ');
    const lanes = [
      { name: 'Fast model', sub: 'quick first word, steady stream', ttft: 350, tpot: 45 },
      { name: 'Reasoning model', sub: 'thinks first, then fast', ttft: 3800, tpot: 14 }];
    let streaming = true, t0 = 0, running = false;
    const row = lane => {
      lane.clock = h('span', { class: 'l2clock', text: '0 ms' });
      lane.text = h('div', { class: 'l2stream', 'aria-live': 'off' });
      lane.wait = h('i'); lane.flow = h('i', { class: 'flow' });
      lane.marks = h('div', { class: 'l2marks' });
      lane.box = h('div', { class: 'l2lane' }, [
        h('div', { class: 'l2lh' }, [h('b', { text: lane.name }), h('span', { class: 'dim', text: ' · ' + lane.sub }), lane.clock]),
        h('div', { class: 'l2bar', 'aria-hidden': 'true' }, [lane.wait, lane.flow]),
        lane.marks, lane.text]);
      return lane.box;
    };
    const ctl = h('div', { class: 'l2ctl' }, [
      range('Fast model: first token (ms)', 100, 2000, lanes[0].ttft, 50, v => fmt(v) + ' ms', v => { lanes[0].ttft = v; reset(); }),
      range('Fast model: per token (ms)', 10, 120, lanes[0].tpot, 1, v => v + ' ms', v => { lanes[0].tpot = v; reset(); }),
      range('Reasoning model: first token (ms)', 500, 9000, lanes[1].ttft, 100, v => fmt(v) + ' ms', v => { lanes[1].ttft = v; reset(); }),
      range('Reasoning model: per token (ms)', 5, 80, lanes[1].tpot, 1, v => v + ' ms', v => { lanes[1].tpot = v; reset(); })]);
    const go = h('button', { type: 'button', class: 'primary sm', text: '▶ Race' });
    const sw = h('button', { type: 'button', class: 'sm', text: 'Streaming: on' });
    const verdict = h('p', { class: 'l2verdict', 'aria-live': 'polite' });
    const total = l => l.ttft + l.tpot * words.length;
    const span = () => Math.max(...lanes.map(total));
    function paint(t) {
      const S = span();
      lanes.forEach(l => {
        const tt = Math.min(t, total(l));
        l.clock.textContent = fmt(tt) + ' ms';
        const shown = t < l.ttft ? 0 : Math.min(words.length, Math.floor((t - l.ttft) / l.tpot) + 1);
        const done = t >= total(l);
        l.text.textContent = streaming ? words.slice(0, shown).join(' ') : (done ? ANSWER : '');
        l.text.classList.toggle('waiting', streaming ? shown === 0 : !done);
        const waitEnd = streaming ? l.ttft : total(l);
        l.wait.style.width = (Math.min(t, waitEnd) / S * 100) + '%';
        l.flow.style.left = (waitEnd / S * 100) + '%';
        l.flow.style.width = (Math.max(0, Math.min(t, total(l)) - waitEnd) / S * 100) + '%';
      });
      if (t >= span()) {
        const a = lanes[0], b = lanes[1];
        verdict.textContent = streaming
          ? 'With streaming, the fast model shows words after ' + fmt(a.ttft) + ' ms; the reasoning model after ' + fmt(b.ttft) + ' ms. The whole answer lands at ' + fmt(total(a)) + ' ms and ' + fmt(total(b)) + ' ms.'
          : 'Without streaming, the screen stays empty until the end: ' + fmt(total(a)) + ' ms and ' + fmt(total(b)) + ' ms. Streaming does not make the model faster. It makes the wait feel shorter.';
      } else verdict.textContent = '';
    }
    function marks() {
      const S = span();
      lanes.forEach(l => { l.marks.innerHTML = '';
        const a = l.ttft / S * 100, z = total(l) / S * 100;
        l.marks.appendChild(h('span', { class: a < 12 ? 'start' : '', style: 'left:' + a + '%', text: 'first token ' + fmt(l.ttft) + ' ms' }));
        if (z - a > 22) l.marks.appendChild(h('span', { class: 'end', style: 'left:' + z + '%', text: 'done' })); });
    }
    const anim = loop(el, (dt, now) => { if (!t0) t0 = now; const t = now - t0; paint(t); if (t >= span()) { running = false; go.textContent = '↺ Race again'; return false; } });
    function reset() { anim.stop(); running = false; t0 = 0; go.textContent = '▶ Race'; marks(); paint(0); }
    go.addEventListener('click', () => { if (still()) { marks(); paint(span()); return; } reset(); running = true; go.textContent = 'Racing…'; anim.start(); });
    sw.addEventListener('click', () => { streaming = !streaming; sw.textContent = 'Streaming: ' + (streaming ? 'on' : 'off'); reset(); });
    el.appendChild(h('div', { class: 'l2race' }, lanes.map(row)));
    el.appendChild(h('div', { class: 'l2btns' }, [go, sw]));
    el.appendChild(verdict);
    el.appendChild(h('details', { class: 'l2more' }, [h('summary', { text: 'Change the timings' }), ctl]));
    reset();
  } };

/* ================= 2. Routing and agent-loop FinOps (Ch 15) ================= */
L.routesim = { title: 'Route, loop, cache: watch the monthly bill move', k: 'sim 15.2',
  note: 'Made-up prices: a large model at $3 in and $15 out per million tokens, a small one at $0.25 and $1.25, cached input at $0.30. Each query sends 1,200 tokens and gets 300 back, per model call. An agent that loops multiplies every one of those.',
  render(el) {
    const st = { small: 60, calls: 3, cache: 50, q: 50000 };
    const P = { bi: 3, bo: 15, si: 0.25, so: 1.25, ci: 0.3, tin: 1200, tout: 300, inr: 88 };
    const per = (bigShare) => {
      const inC = (1 - st.cache / 100) * P.tin, inH = (st.cache / 100) * P.tin;
      const big = (inC * P.bi + inH * P.ci + P.tout * P.bo) / 1e6;
      const small = (inC * P.si + inH * P.ci * (P.si / P.bi) + P.tout * P.so) / 1e6;
      return bigShare * big + (1 - bigShare) * small;
    };
    const baseline = () => ((P.tin * P.bi + P.tout * P.bo) / 1e6) * st.calls * st.q;
    const cost = () => per(1 - st.small / 100) * st.calls * st.q;
    const W = 560, H = 190;
    const svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'l2svg', role: 'img', 'aria-label': 'Queries splitting into a small-model lane and a frontier-model lane' });
    const src = s('g', {}, [s('rect', { x: 8, y: 70, width: 92, height: 50, rx: 10, class: 'n' }), s('text', { x: 54, y: 93, 'text-anchor': 'middle', class: 't' }, ['Queries']), s('text', { x: 54, y: 110, 'text-anchor': 'middle', class: 'ts', id: 'rsq' }, [''])]);
    const pTop = s('path', { d: 'M100 95 C 200 95, 220 45, 320 45 L 430 45', class: 'lane small' });
    const pBot = s('path', { d: 'M100 95 C 200 95, 220 145, 320 145 L 430 145', class: 'lane big' });
    const nTop = s('g', {}, [s('rect', { x: 430, y: 22, width: 122, height: 46, rx: 10, class: 'n small' }), s('text', { x: 491, y: 42, 'text-anchor': 'middle', class: 't' }, ['Small model']), s('text', { x: 491, y: 59, 'text-anchor': 'middle', class: 'ts' }, [''])]);
    const nBot = s('g', {}, [s('rect', { x: 430, y: 122, width: 122, height: 46, rx: 10, class: 'n big' }), s('text', { x: 491, y: 142, 'text-anchor': 'middle', class: 't' }, ['Frontier model']), s('text', { x: 491, y: 159, 'text-anchor': 'middle', class: 'ts' }, [''])]);
    const dots = s('g', {});
    [pTop, pBot, src, nTop, nBot, dots].forEach(x => svg.appendChild(x));
    const out = h('div', { class: 'stats' });
    const stat = (l, v, cls, sub) => h('div', { class: 'stat' }, [h('span', { class: 'l', text: l }), h('span', { class: 'v ' + (cls || ''), text: v }), h('span', { class: 's', text: sub || '' })]);
    function draw() {
      const c = cost(), b = baseline(), save = b ? Math.max(0, 1 - c / b) : 0;
      pTop.style.strokeWidth = 4 + st.small / 6; pBot.style.strokeWidth = 4 + (100 - st.small) / 6;
      svg.querySelector('#rsq').textContent = fmt(st.q) + '/mo';
      nTop.lastChild.textContent = st.small + '% of calls'; nBot.lastChild.textContent = (100 - st.small) + '% of calls';
      out.innerHTML = '';
      out.appendChild(stat('Per month', money(c), '', money(c * P.inr, '₹')));
      out.appendChild(stat('All frontier, no cache', money(b), 'warn', money(b * P.inr, '₹')));
      out.appendChild(stat('Saving', Math.round(save * 100) + '%', save > 0.5 ? 'ok' : '', money((b - c) * P.inr, '₹') + ' a month'));
      out.appendChild(stat('Model calls a month', fmt(st.calls * st.q), st.calls > 6 ? 'warn' : '', st.calls + ' per task'));
    }
    /* packets: each takes a lane at the routed share */
    const live = [];
    let acc = 0;
    const anim = loop(el, dt => {
      acc += dt * (0.004 + st.calls * 0.0012);
      while (acc > 1 && live.length < 60) { acc -= 1; const top = Math.random() * 100 < st.small; const c = s('circle', { r: 4, class: top ? 'pk small' : 'pk big' }); dots.appendChild(c); live.push({ c, p: top ? pTop : pBot, t: 0, len: (top ? pTop : pBot).getTotalLength() }); }
      for (let i = live.length - 1; i >= 0; i--) { const k = live[i]; k.t += dt / 1400; if (k.t >= 1) { k.c.remove(); live.splice(i, 1); continue; }
        const pt = k.p.getPointAtLength(k.t * k.len); k.c.setAttribute('cx', pt.x); k.c.setAttribute('cy', pt.y); }
    });
    el.appendChild(svg);
    el.appendChild(h('div', { class: 'l2ctl' }, [
      range('Share routed to the small model', 0, 90, st.small, 5, v => v + '%', v => { st.small = v; draw(); }),
      range('Model calls per task (agent loop)', 1, 15, st.calls, 1, v => String(v), v => { st.calls = v; draw(); }),
      range('Prompt cache hit rate', 0, 90, st.cache, 5, v => v + '%', v => { st.cache = v; draw(); }),
      range('Queries a month', 1000, 1000000, st.q, 1000, v => fmt(v), v => { st.q = v; draw(); })]));
    el.appendChild(out);
    draw();
    if (!still()) anim.start();
  } };

/* ================= 3. RAG to agent: one packet, hop by hop (Ch 24, 26) ================= */
const QUERY = 'Mera GSTIN 27ABCDE1234F1Z5 hai. March ka GST refund kab aayega? Call me on 98765 43210.';
const HOPS = [
  { id: 'pii', name: 'PII redact', ms: 12, tok: 0, out: 'Mera GSTIN [GSTIN_1] hai. March ka GST refund kab aayega? Call me on [PHONE_1].',
    say: 'Two identifiers found and swapped for placeholders. The real values stay in a vault inside your system; nothing personal travels further.' },
  { id: 'search', name: 'Hybrid search', ms: 85, tok: 0, out: '20 chunks: 12 by keywords ("refund", "GST", "March"), 8 by meaning. Top: Circular 125/2019 §4 (refund timelines) · FAQ: refund status · Form RFD-01 guide',
    say: 'Keyword search catches exact terms such as form numbers. Meaning search catches "kab aayega" as a question about timing.' },
  { id: 'rerank', name: 'Rerank', ms: 140, tok: 0, out: 'Kept 4 of 20. 1. Circular §4: refund within 60 days of a complete application (0.92) · 2. FAQ: track with ARN (0.88) · 3. RFD-01 guide (0.71) · 4. Interest on late refund (0.64)',
    say: 'A second, slower model reads each chunk against the question and keeps the four that answer it.' },
  { id: 'ctx', name: 'Context assembly', ms: 6, tok: 1850, out: 'System rules 420 tokens + 4 chunks 1,180 tokens + the question 60 tokens + tool schema 190 tokens = 1,850 tokens in the window',
    say: 'The prompt is built from parts with a budget. Everything the model sees, and pays for, is here.' },
  { id: 'tool', name: 'Tool call', ms: 620, tok: 2310, out: 'get_refund_status({"gstin_ref": "GSTIN_1", "period": "2026-03"}) → {"status": "approved", "approved_on": "2026-04-04", "arn": "AA270426…"}',
    say: 'The model asks for live data instead of guessing. The tool receives the placeholder, which only your system can turn back into the real GSTIN.' },
  { id: 'guard', name: 'Guardrail', ms: 35, tok: 2610, out: 'Checks: no raw GSTIN or phone in the answer ✓ · every claim cites a source ✓ · no promise of a date the data does not give ✓',
    say: 'The answer is checked before anyone sees it. A failed check means a safe fallback, not a leaked number.' },
  { id: 'trace', name: 'OTel trace', ms: 4, tok: 2610, out: 'trace 7f3a… · 6 spans · gen_ai.usage.input_tokens=2,310 · output_tokens=300 · 902 ms · ₹0.71',
    say: 'Every hop is a span in one trace, so cost, time and failures can be found later by anyone on the team.' }];
L.packetflow = { title: 'One question, hop by hop: from RAG to an agent', k: 'sim 24.1',
  note: 'A made-up GST question, with made-up numbers, travels through a production pipeline. Press Play, or step one hop at a time, and tap any hop to see exactly what it passed on.',
  render(el) {
    let at = -1, playing = false, timer = 0, pick = -1;
    const lane = h('ol', { class: 'l2hops' });
    const pkt = h('span', { class: 'l2pkt', 'aria-hidden': 'true' });
    const track = h('div', { class: 'l2track' }, [pkt, lane]);
    const payload = h('div', { class: 'l2pay', 'aria-live': 'polite' });
    const ms = h('b', { text: '0 ms' }), tok = h('b', { text: '0' }), rs = h('b', { text: '₹0.00' });
    const meters = h('div', { class: 'l2meters' }, [h('span', {}, ['Latency ', ms]), h('span', {}, ['Tokens ', tok]), h('span', {}, ['Cost ', rs])]);
    HOPS.forEach((x, i) => lane.appendChild(h('li', {}, h('button', { type: 'button', class: 'l2hop', onclick: () => { pick = i; show(); } }, [h('span', { class: 'n', text: String(i + 1) }), h('span', { text: x.name })]))));
    const play = h('button', { type: 'button', class: 'primary sm', text: '▶ Play' });
    const step = h('button', { type: 'button', class: 'sm', text: 'Step ›' });
    const again = h('button', { type: 'button', class: 'sm quiet', text: '↺ Reset' });
    function show() {
      const btns = [...lane.querySelectorAll('.l2hop')];
      btns.forEach((b, i) => { b.classList.toggle('done', i <= at); b.classList.toggle('on', i === (pick >= 0 ? pick : at)); });
      const li = lane.children[Math.max(0, at)];
      if (li) pkt.style.left = (at < 0 ? 0 : (li.offsetLeft + li.offsetWidth / 2 - 7)) + 'px';
      pkt.classList.toggle('gone', at < 0);
      const upto = HOPS.slice(0, at + 1);
      const tms = upto.reduce((a, x) => a + x.ms, 0), tk = at >= 0 ? HOPS[at].tok : 0;
      ms.textContent = fmt(tms) + ' ms'; tok.textContent = fmt(tk);
      rs.textContent = '₹' + fmt(at >= 4 ? (tk * 3 + (at >= 5 ? 300 * 15 : 0)) / 1e6 * 88 : 0, 2);
      const i = pick >= 0 ? pick : at;
      payload.innerHTML = '';
      if (i < 0) { payload.appendChild(h('p', {}, [h('b', { text: 'The question: ' }), QUERY])); return; }
      const x = HOPS[i];
      payload.appendChild(h('p', { class: 'l2payh' }, [h('b', { text: (i + 1) + '. ' + x.name }), h('span', { class: 'dim', text: ' · +' + x.ms + ' ms' })]));
      payload.appendChild(h('pre', { class: 'l2paycode', text: x.out }));
      payload.appendChild(h('p', { class: 'dim', text: x.say }));
    }
    function next() { if (at < HOPS.length - 1) { at++; pick = -1; show(); return true; } return false; }
    function stop() { playing = false; clearTimeout(timer); play.textContent = at >= HOPS.length - 1 ? '↺ Play again' : '▶ Play'; }
    play.addEventListener('click', () => {
      if (playing) { stop(); return; }
      if (at >= HOPS.length - 1) { at = -1; show(); }
      playing = true; play.textContent = '❚❚ Pause';
      const tickp = () => { if (!el.isConnected) return; if (next()) timer = setTimeout(tickp, still() ? 300 : 1100); else stop(); };
      tickp();
    });
    step.addEventListener('click', () => { stop(); next(); });
    again.addEventListener('click', () => { stop(); at = -1; pick = -1; show(); });
    el.appendChild(h('p', { class: 'l2q' }, [h('b', { text: 'Question: ' }), h('q', { text: QUERY })]));
    el.appendChild(track); el.appendChild(meters);
    el.appendChild(h('div', { class: 'l2btns' }, [play, step, again]));
    el.appendChild(payload);
    show();
    window.addEventListener('resize', show);
  } };

/* ================= Part V: four production visuals ================= */

/* Ch 23: the context window as a budget */
L.ctxbudget = { title: 'The context budget: what gets a seat in the window', k: 'sim 23.1',
  note: 'The window is finite, and the model attends less well to the middle of a long, crowded window (context rot). Give each part a budget, and leave room for the answer.',
  render(el) {
    const parts = [
      { k: 'sys', name: 'System prompt', v: 1500, c: 'var(--p4)' },
      { k: 'rag', name: 'Retrieved chunks', v: 9000, c: 'var(--p2)' },
      { k: 'tools', name: 'Tool schemas', v: 3000, c: 'var(--p3)' },
      { k: 'hist', name: 'Chat history', v: 6000, c: 'var(--p1)' }];
    let win = 32000; const answer = 2000;
    const bar = h('div', { class: 'l2stack', role: 'img', 'aria-label': 'How the context window is shared' });
    const rot = h('div', { class: 'l2rot' }, [h('i'), h('span')]);
    const msg = h('p', { class: 'l2verdict', 'aria-live': 'polite' });
    function draw() {
      const used = parts.reduce((a, p) => a + p.v, 0) + answer, over = used > win;
      bar.innerHTML = '';
      parts.concat([{ name: 'Room for the answer', v: answer, c: 'var(--verified)' }]).forEach(p =>
        bar.appendChild(h('span', { style: 'width:' + Math.min(100, p.v / Math.max(win, used) * 100) + '%;background:' + p.c, title: p.name + ': ' + fmt(p.v) + ' tokens' }, p.v / Math.max(win, used) > 0.08 ? p.name : '')));
      if (used < win) bar.appendChild(h('span', { class: 'free', style: 'width:' + ((win - used) / win * 100) + '%' }, 'free'));
      const fill = Math.min(1.2, used / win), risk = Math.max(0, Math.min(1, (fill - 0.45) / 0.55));
      rot.firstChild.style.width = (risk * 100) + '%';
      rot.firstChild.style.background = risk > 0.7 ? 'var(--red)' : risk > 0.35 ? 'var(--amber)' : 'var(--verified)';
      rot.lastChild.textContent = 'Context rot risk: ' + (risk > 0.7 ? 'high' : risk > 0.35 ? 'rising' : 'low') + ' · ' + Math.round(fill * 100) + '% of the window used';
      msg.textContent = over ? 'Over the window by ' + fmt(used - win) + ' tokens: something gets cut, often the oldest history or the last chunks, without anyone noticing.'
        : parts[1].v > 12000 ? 'More chunks is not more accuracy. Past a point the right chunk sits in the middle of a crowd, and the model skims past it. Rerank and send fewer.'
        : parts[3].v > 10000 ? 'Long chat history crowds out the documents. Summarise old turns instead of sending them whole.'
        : 'A healthy budget: each part has a cap, and there is room left for the answer.';
    }
    el.appendChild(bar); el.appendChild(rot);
    el.appendChild(h('div', { class: 'l2ctl' }, parts.map(p => range(p.name + ' (tokens)', 0, 30000, p.v, 500, v => fmt(v), v => { p.v = v; draw(); })).concat([
      range('Window size (tokens)', 8000, 200000, win, 1000, v => fmt(v), v => { win = v; draw(); })])));
    el.appendChild(msg);
    draw();
  } };

/* Ch 24: permissions and freshness, before retrieval */
L.aclpipe = { title: 'Who may see what: permission and freshness filters', k: 'sim 24.2',
  note: 'Production retrieval filters by who is asking before it searches, not after. A stale document is flagged rather than quoted. All documents and roles here are made up.',
  render(el) {
    const docs = [
      { t: 'Circular 125/2019: refund timelines', who: ['officer', 'taxpayer', 'public'], age: 40 },
      { t: 'Internal SOP: scrutiny of refund claims', who: ['officer'], age: 90 },
      { t: 'Taxpayer 27ABC…: case file and notices', who: ['officer', 'self'], age: 3 },
      { t: 'FAQ: how to track a refund', who: ['officer', 'taxpayer', 'public'], age: 400 },
      { t: 'Draft circular (not yet issued)', who: ['policy'], age: 2 },
      { t: 'Officer roster and phone numbers', who: ['officer'], age: 15 }];
    const roles = [['officer', 'GST officer'], ['taxpayer', 'Taxpayer (own file)'], ['public', 'Member of the public']];
    let role = 'taxpayer', fresh = 365;
    const pick = h('div', { class: 'l2seg', role: 'group', 'aria-label': 'Who is asking' });
    const list = h('ol', { class: 'l2docs' });
    const sum = h('p', { class: 'l2verdict', 'aria-live': 'polite' });
    function allowed(d) { return d.who.includes(role) || (role === 'taxpayer' && d.who.includes('self')); }
    function draw() {
      [...pick.children].forEach(b => b.classList.toggle('on', b.dataset.r === role));
      list.innerHTML = ''; let ok = 0, stale = 0;
      docs.forEach(d => { const a = allowed(d), st = d.age > fresh; if (a && !st) ok++; if (a && st) stale++;
        list.appendChild(h('li', { class: a ? (st ? 'stale' : 'ok') : 'no' }, [h('span', { class: 'l2dt', text: d.t }),
          h('span', { class: 'l2dtag', text: !a ? 'filtered out before search' : st ? 'stale: ' + d.age + ' days, flagged' : 'searchable · ' + d.age + ' days old' })])); });
      sum.textContent = ok + ' documents can be searched for this person, ' + stale + ' flagged as stale, ' + (docs.length - ok - stale) + ' never reach the model. Filtering after retrieval would have put them in the prompt first.';
    }
    roles.forEach(([k, n]) => pick.appendChild(h('button', { type: 'button', 'data-r': k, onclick: () => { role = k; draw(); } }, n)));
    el.appendChild(pick); el.appendChild(list);
    el.appendChild(h('div', { class: 'l2ctl' }, [range('Freshness limit (days)', 7, 730, fresh, 1, v => v + ' days', v => { fresh = v; draw(); })]));
    el.appendChild(sum); draw();
  } };

/* Ch 27: MCP (agent to tool) next to A2A (agent to agent) */
L.mcpa2a = { title: 'Two plugs: MCP for tools, A2A for agents', k: 'sim 27.1',
  note: 'MCP is the standard plug between an AI app and a tool or data source. A2A is a standard way for one agent to hand a task to another agent and get the result back. Step through both.',
  render(el) {
    const flows = {
      mcp: { a: 'Your agent', b: 'MCP server (GST lookup)', steps: [
        ['→', 'server/discover', 'Optional since July 2026: the client asks which versions and abilities the server has. No session is opened.'],
        ['←', 'supportedVersions: [2026-07-28]', 'Server lists its versions and what it offers: tools, resources, prompts.'],
        ['→', 'tools/list + _meta', 'Client asks for the tool menu. Every request carries its protocol version and abilities in _meta.'],
        ['←', 'get_refund_status(gstin_ref, period)', 'Each tool comes with a schema: names, types, what it returns.'],
        ['→', 'tools/call', 'The model chose the tool; the client calls it with arguments.'],
        ['←', 'result {status: approved}', 'Plain data back. The model reads it and writes the answer.']] },
      a2a: { a: 'Helpdesk agent', b: 'Refunds agent (another team)', steps: [
        ['→', 'GET agent card', 'Find the other agent and read what it can do and how to reach it.'],
        ['←', 'skills: refund_status, raise_ticket', 'The card lists skills, inputs and auth, like a business card.'],
        ['→', 'tasks/send', 'Hand over a task with its own id: "check March refund for GSTIN_1".'],
        ['←', 'status: working', 'The other agent takes time and reports progress.'],
        ['←', 'artifact: refund approved 4 April', 'The result comes back as an artifact attached to the task.'],
        ['→', 'task complete', 'The first agent closes the task and answers the user.']] } };
    const cols = h('div', { class: 'l2hand' });
    const make = key => {
      const f = flows[key]; let i = 0;
      const lines = h('ol', { class: 'l2msgs' });
      const cap = h('p', { class: 'dim l2cap' });
      const btn = h('button', { type: 'button', class: 'sm', text: 'Next message ›' });
      const draw = () => { lines.innerHTML = '';
        f.steps.slice(0, i + 1).forEach(([dir, m], j) => lines.appendChild(h('li', { class: 'l2m ' + (dir === '→' ? 'r' : 'l') + (j === i ? ' new' : '') }, [h('span', { class: 'arr', text: dir === '→' ? '────▶' : '◀────' }), h('code', { text: m })])));
        cap.textContent = i < 0 ? 'Press Next to send the first message.' : f.steps[i][2];
        btn.textContent = i >= f.steps.length - 1 ? '↺ Again' : 'Next message ›'; };
      btn.addEventListener('click', () => { i = i >= f.steps.length - 1 ? -1 : i + 1; draw(); });
      draw();
      return h('div', { class: 'l2handcol' }, [h('h5', { text: key === 'mcp' ? 'MCP: agent ↔ tool' : 'A2A: agent ↔ agent' }),
        h('div', { class: 'l2ends' }, [h('span', { text: f.a }), h('span', { text: f.b })]), lines, cap, btn]);
    };
    cols.appendChild(make('mcp')); cols.appendChild(make('a2a'));
    el.appendChild(cols);
  } };

/* Ch 30: an OpenTelemetry trace you can open */
L.oteltree = { title: 'Open the trace: find the slow, expensive span', k: 'sim 30.1',
  note: 'Spans follow the OpenTelemetry gen_ai conventions (gen_ai.usage.input_tokens and so on). The numbers are made up. Click a span to see its attributes; the bar shows when it ran inside the request.',
  render(el) {
    const spans = [
      { n: 'POST /ask', d: 0, s: 0, ms: 2480, a: { 'http.status_code': 200 } },
      { n: 'pii.redact', d: 1, s: 4, ms: 14, a: { 'pii.found': 2 } },
      { n: 'retrieval.hybrid', d: 1, s: 20, ms: 96, a: { 'db.results': 20 } },
      { n: 'retrieval.rerank', d: 1, s: 118, ms: 410, a: { 'rerank.kept': 4 }, slow: true },
      { n: 'gen_ai.chat claude', d: 1, s: 540, ms: 1720, a: { 'gen_ai.request.model': 'large-model', 'gen_ai.usage.input_tokens': 14200, 'gen_ai.usage.output_tokens': 420, 'cost.inr': 4.29 }, hot: true },
      { n: 'tool.get_refund_status', d: 2, s: 900, ms: 380, a: { 'tool.status': 'ok' } },
      { n: 'guardrail.check', d: 1, s: 2270, ms: 60, a: { 'guardrail.pass': true } },
      { n: 'eval.log', d: 1, s: 2340, ms: 8, a: { 'trace.sampled': true } }];
    const tot = spans[0].ms;
    const tree = h('ol', { class: 'l2trace' });
    const info = h('div', { class: 'l2pay', 'aria-live': 'polite' });
    const pick = sp => { [...tree.children].forEach(li => li.classList.toggle('on', li.sp === sp)); info.innerHTML = '';
      info.appendChild(h('p', { class: 'l2payh' }, [h('b', { text: sp.n }), h('span', { class: 'dim', text: ' · ' + fmt(sp.ms) + ' ms · starts at ' + fmt(sp.s) + ' ms' })]));
      info.appendChild(h('pre', { class: 'l2paycode', text: Object.entries(sp.a).map(([k, v]) => k + ' = ' + (typeof v === 'number' ? fmt(v, Number.isInteger(v) ? 0 : 2) : v)).join('\n') }));
      info.appendChild(h('p', { class: 'dim', text: sp.hot ? '14,200 input tokens for one answer: the context is bloated. Trim the retrieved text and cache the system prompt; this span is most of the cost and most of the wait.'
        : sp.slow ? 'The reranker takes 410 ms. Rerank 20 chunks, not 50, or use a smaller reranker, and check the answer key still passes.'
        : 'Nothing unusual here. A healthy span is short and boring.' })); };
    spans.forEach(sp => { const li = h('li', { class: (sp.hot ? 'hot ' : '') + (sp.slow ? 'slow' : ''), style: '--d:' + sp.d, tabindex: 0 }, [
      h('span', { class: 'l2sn', text: sp.n }),
      h('span', { class: 'l2sb' }, h('i', { style: 'left:' + (sp.s / tot * 100) + '%;width:' + Math.max(0.6, sp.ms / tot * 100) + '%' })),
      h('span', { class: 'l2sm', text: fmt(sp.ms) + ' ms' })]);
      li.sp = sp; li.addEventListener('click', () => pick(sp)); li.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(sp); } });
      tree.appendChild(li); });
    el.appendChild(tree); el.appendChild(info); pick(spans[4]);
  } };

/* ================= Track C: four delivery tools ================= */

/* C1: who does what, as swimlanes */
L.raci = { title: 'The AI RACI as swimlanes: who hands what to whom', k: 'tool C1',
  note: 'R does the work, A answers for it (one person only), C is asked first, I is told. Pick a role to light up its jobs and handoffs. The review board steps in at the starred gates.',
  render(el) {
    const roles = ['PM', 'ML engineer', 'Data engineer', 'Domain expert', 'Security and legal'];
    const jobs = [
      ['Problem and success metric', ['A', 'C', 'I', 'C', 'I']],
      ['Data access and consent ★', ['C', 'I', 'R', 'C', 'A']],
      ['Golden test set', ['A', 'C', 'R', 'R', 'I']],
      ['Model and prompt', ['C', 'A', 'C', 'C', 'I']],
      ['Evaluation sign-off ★', ['C', 'R', 'I', 'A', 'C']],
      ['Model upgrade test', ['I', 'A', 'C', 'C', 'C']],
      ['Go-live decision ★', ['A', 'C', 'I', 'C', 'C']],
      ['2 a.m. kill switch', ['I', 'A', 'I', 'I', 'C']]];
    let pick = 0;
    const seg = h('div', { class: 'l2seg' });
    const grid = h('div', { class: 'l2raci', role: 'table', tabindex: '0', 'aria-label': 'Who does what, job by job' });
    const say = h('p', { class: 'l2verdict', 'aria-live': 'polite' });
    function draw() {
      [...seg.children].forEach((b, i) => b.classList.toggle('on', i === pick));
      grid.innerHTML = '';
      grid.appendChild(h('div', { class: 'rh', role: 'row' }, [h('span', { role: 'columnheader', text: 'Job' })].concat(roles.map((r, i) => h('span', { role: 'columnheader', class: i === pick ? 'me' : '', text: r })))));
      jobs.forEach(([j, v]) => grid.appendChild(h('div', { class: 'rr' + (v[pick] === 'A' || v[pick] === 'R' ? ' mine' : ''), role: 'row' },
        [h('span', { role: 'rowheader', class: 'rj', text: j })].concat(v.map((x, i) => h('span', { role: 'cell', class: 'l2c c' + x + (i === pick ? ' me' : ''), text: x }))))));
      const own = jobs.filter(([, v]) => v[pick] === 'A').map(([j]) => j.replace(' ★', ''));
      say.textContent = roles[pick] + ' answers for: ' + (own.length ? own.join(', ') : 'nothing alone') + '. ' + (own.some(j => /kill switch/.test(j)) ? 'Name a backup too: supposing is how it fails.' : '');
    }
    roles.forEach((r, i) => seg.appendChild(h('button', { type: 'button', onclick: () => { pick = i; draw(); } }, r)));
    el.appendChild(seg); el.appendChild(grid); el.appendChild(say); draw();
  } };

/* C2: a spike with gates, and where each ending leads */
L.spikegates = { title: 'A five-day spike: pass, grey zone or kill', k: 'tool C2',
  note: 'Write the thresholds before the spike starts. Move the result and watch which path it takes. The numbers follow the handwriting spike in the book.',
  render(el) {
    let score = 82, yes = 90, stop = 70;
    const lane = h('div', { class: 'l2gate' });
    const say = h('p', { class: 'l2verdict', 'aria-live': 'polite' });
    function draw() {
      const path = score >= yes ? 'ship' : score < stop ? 'kill' : 'grey';
      lane.innerHTML = '';
      const node = (k, t, sub) => h('div', { class: 'gn ' + k + (path === k ? ' on' : '') }, [h('b', { text: t }), h('span', { text: sub })]);
      lane.appendChild(h('div', { class: 'gn start on' }, [h('b', { text: 'Spike: 5 days' }), h('span', { text: 'result ' + score + '%' })]));
      lane.appendChild(h('div', { class: 'gpaths' }, [node('ship', 'Pass ≥ ' + yes + '%', 'build it into the plan'), node('grey', 'Grey zone', 'ship the easy part, park the rest with a date'), node('kill', 'Kill < ' + stop + '%', 'log it, stop, keep the learning')]));
      say.textContent = path === 'ship' ? 'Above the bar you wrote first: go ahead.' : path === 'kill' ? 'Below the stop line. Killing now costs five days; carrying on could cost a quarter.' : 'In between: the rule you wrote decides, not the mood in the room. "One more week" is how a week becomes a month.';
    }
    el.appendChild(lane);
    el.appendChild(h('div', { class: 'l2ctl' }, [
      range('Spike result', 40, 100, score, 1, v => v + '%', v => { score = v; draw(); }),
      range('Pass threshold', 60, 99, yes, 1, v => v + '%', v => { yes = Math.max(v, stop + 1); draw(); }),
      range('Kill below', 30, 89, stop, 1, v => v + '%', v => { stop = Math.min(v, yes - 1); draw(); })]));
    el.appendChild(say); draw();
  } };

/* C4: rules, classical ML or an LLM */
L.archtree = { title: 'Rules, classical ML or an LLM: four questions', k: 'tool C4',
  note: 'Answer four yes-or-no questions about the task. The tool lights the cheapest approach that can do the job, and what it costs to run. A rough guide, not a law.',
  render(el) {
    const qs = [['text', 'Is the input free, messy text in many phrasings?'], ['rules', 'Can an expert write the rule down in a page?'],
      ['labels', 'Do you have thousands of labelled past examples?'], ['explain', 'Must every decision be explained exactly, line by line?']];
    const a = { text: true, rules: false, labels: false, explain: false };
    const box = h('div', { class: 'l2tree' });
    const out = h('div', { class: 'l2arch' });
    function draw() {
      box.innerHTML = '';
      qs.forEach(([k, q]) => box.appendChild(h('div', { class: 'l2q2' }, [h('span', { text: q }),
        h('div', { class: 'l2seg' }, [['Yes', true], ['No', false]].map(([t, v]) => h('button', { type: 'button', class: a[k] === v ? 'on' : '', onclick: () => { a[k] = v; draw(); } }, t)))])));
      const pick = (a.rules && !a.text) || (a.rules && a.explain) ? 'rules' : (a.labels && !a.text) || (a.labels && a.explain) ? 'ml' : a.text ? 'llm' : a.labels ? 'ml' : 'rules';
      const C = { rules: ['Rules', 'Near zero to run, fully explainable, brittle when inputs change.', '₹'],
        ml: ['Classical ML', 'Cheap to run once trained; needs labelled data and retraining.', '₹₹'],
        llm: ['LLM', 'Handles messy text with no training; costs per call and needs evaluation and guardrails.', '₹₹₹'] };
      out.innerHTML = '';
      Object.keys(C).forEach(k => out.appendChild(h('div', { class: 'l2opt' + (k === pick ? ' on' : '') }, [h('b', { text: C[k][0] }), h('span', { class: 'cost', text: C[k][2] }), h('span', { text: C[k][1] })])));
    }
    el.appendChild(box); el.appendChild(out); draw();
  } };

/* C6: the incident clocks */
L.incidentclock = { title: 'The incident clocks: 6 hours and 72 hours', k: 'tool C6',
  note: 'A simplified teaching clock, not legal advice: India’s CERT-In directions ask for many cyber incidents to be reported within 6 hours, and the DPDP rules set a 72-hour window for the detailed breach report. Speed the clock up and see which step is due.',
  render(el) {
    const steps = [[0, 'Detect and contain: pull the kill switch, keep the logs'], [1, 'Name an incident lead and open the timeline'],
      [5, 'Draft the CERT-In report'], [6, 'CERT-In deadline'], [24, 'Tell affected people, in plain words'], [60, 'Root cause and fixes drafted'], [72, 'DPDP detailed report deadline']];
    let hrs = 0, speed = 1, run = false;
    const face = h('div', { class: 'l2clock2' });
    const big = h('b', { class: 'l2hrs', text: '0:00' });
    const list = h('ol', { class: 'l2ms' });
    const btn = h('button', { type: 'button', class: 'primary sm', text: '▶ Start the clock' });
    function draw() {
      big.textContent = Math.floor(hrs) + ':' + String(Math.floor((hrs % 1) * 60)).padStart(2, '0') + ' h';
      face.style.setProperty('--a', Math.min(1, hrs / 6)); face.style.setProperty('--b', Math.min(1, hrs / 72));
      list.innerHTML = '';
      steps.forEach(([t, s2]) => list.appendChild(h('li', { class: hrs >= t ? (/deadline/.test(s2) ? 'due' : 'done') : hrs >= t - 1 ? 'soon' : '' }, [h('span', { class: 't', text: t + ' h' }), h('span', { text: s2 })])));
    }
    const anim = loop(el, dt => { if (!run) return false; hrs = Math.min(72, hrs + dt / 1000 * speed); draw(); if (hrs >= 72) { run = false; btn.textContent = '↺ Reset'; return false; } });
    btn.addEventListener('click', () => { if (hrs >= 72) { hrs = 0; draw(); btn.textContent = '▶ Start the clock'; return; } run = !run; btn.textContent = run ? '❚❚ Pause' : '▶ Start the clock'; if (run) anim.start(); });
    face.appendChild(h('div', { class: 'ring a' })); face.appendChild(h('div', { class: 'ring b' })); face.appendChild(big);
    el.appendChild(h('div', { class: 'l2clockrow' }, [face, list]));
    el.appendChild(h('div', { class: 'l2btns' }, [btn]));
    el.appendChild(h('div', { class: 'l2ctl' }, [range('Clock speed (hours per second)', 0.25, 6, speed, 0.25, v => v + ' h/s', v => { speed = v; })]));
    draw();
  } };

/* ================= Part IV: three decision calculators ================= */

/* Ch 18.5: build or buy over three years */
L.tco = { title: 'Build or buy: the three-year cost, and where they cross', k: 'calc 18.5',
  note: 'Made-up figures in rupees. Building costs engineers up front and less per call; buying costs little up front and more per call and per seat. Move the volume and see where the lines cross.',
  render(el) {
    const st = { vol: 500000, eng: 3, sal: 2400000, api: 0.6, seat: 60000, seats: 20, run: 0.15 };
    const W = 560, H = 200, pad = 36;
    const svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'l2svg l2chart' });
    const out = h('p', { class: 'l2verdict', 'aria-live': 'polite' });
    /* six months to build with the whole team, then 30% of it to run and improve */
    const build = m => st.eng * st.sal * Math.min(m, 6) / 12 + st.eng * 0.3 * st.sal * Math.max(0, m - 6) / 12 + st.vol * st.run * m;
    const buy = m => st.seat * st.seats * m / 12 + st.vol * st.api * m;
    function draw() {
      svg.innerHTML = '';
      const max = Math.max(build(36), buy(36)) * 1.05;
      const X = m => pad + m / 36 * (W - pad - 10), Y = v => H - 24 - v / max * (H - 40);
      [0, 12, 24, 36].forEach(m => { svg.appendChild(s('line', { x1: X(m), x2: X(m), y1: 10, y2: H - 24, class: 'grid' })); svg.appendChild(s('text', { x: X(m), y: H - 8, 'text-anchor': m === 36 ? 'end' : m ? 'middle' : 'start', class: 'ts' }, [m ? 'year ' + m / 12 : 'start'])); });
      const line = (f, cls) => { let d = ''; for (let m = 0; m <= 36; m++) d += (m ? 'L' : 'M') + X(m).toFixed(1) + ' ' + Y(f(m)).toFixed(1) + ' '; svg.appendChild(s('path', { d, class: 'ln ' + cls })); };
      line(build, 'build'); line(buy, 'buy');
      let cross = null; const d0 = Math.sign(build(1) - buy(1)); for (let m = 2; m <= 36; m++) if (Math.sign(build(m) - buy(m)) !== d0) { cross = m; break; }
      if (cross) { svg.appendChild(s('circle', { cx: X(cross), cy: Y(build(cross)), r: 6, class: 'cross' })); svg.appendChild(s('text', { x: X(cross) + 8, y: Y(build(cross)) - 8, class: 't' }, ['cross at month ' + cross])); }
      const up = build(36) >= buy(36);
      svg.appendChild(s('text', { x: X(36) - 4, y: Y(build(36)) + (up ? -6 : 14), 'text-anchor': 'end', class: 't build' }, ['Build']));
      svg.appendChild(s('text', { x: X(36) - 4, y: Y(buy(36)) + (up ? 14 : -6), 'text-anchor': 'end', class: 't buy' }, ['Buy']));
      const b3 = build(36), y3 = buy(36);
      out.textContent = 'Three years: build ₹' + fmt(b3 / 1e5, 1) + ' lakh, buy ₹' + fmt(y3 / 1e5, 1) + ' lakh. ' + (b3 < y3 ? 'Building wins at this volume' + (cross ? ', from month ' + cross : '') + ', if you can hire and keep the team.' : 'Buying wins at this volume; revisit if volume grows.');
    }
    el.appendChild(svg);
    el.appendChild(h('div', { class: 'l2ctl' }, [
      range('Calls a month', 10000, 2000000, st.vol, 10000, v => fmt(v), v => { st.vol = v; draw(); }),
      range('Engineers to build it', 1, 8, st.eng, 1, v => String(v), v => { st.eng = v; draw(); }),
      range('Vendor price per call (₹)', 0.05, 3, st.api, 0.05, v => '₹' + v.toFixed(2), v => { st.api = v; draw(); }),
      range('Vendor seats', 0, 200, st.seats, 5, v => String(v), v => { st.seats = v; draw(); })]));
    el.appendChild(out); draw();
  } };

/* Ch 19: prompting, RAG or fine-tuning */
L.escalator = { title: 'The adaptation escalator: prompt, RAG or fine-tune', k: 'calc 19',
  note: 'Climb only as high as the problem needs. Each step up costs more to build and to keep. Set the three dials for your task.',
  render(el) {
    const st = { vol: 2, fmt: 1, scale: 1 };
    const lvl = ['Low', 'Medium', 'High'];
    const steps = [['prompt', 'Better prompt and examples', 'Hours to try. Fixes tone, steps and simple format.'],
      ['rag', 'RAG: give it the documents', 'Days to build. Fixes facts that change and answers that need sources.'],
      ['ft', 'Fine-tune a model', 'Weeks, plus data. Fixes a strict format or style at very high volume.']];
    const stair = h('ol', { class: 'l2stair' });
    const say = h('p', { class: 'l2verdict', 'aria-live': 'polite' });
    function draw() {
      const want = st.vol >= 1 ? 'rag' : 'prompt';
      const top = st.fmt === 2 && st.scale === 2 ? 'ft' : want;
      stair.innerHTML = '';
      steps.forEach(([k, t, d], i) => stair.appendChild(h('li', { class: 'st' + i + (k === top ? ' on' : '') + (steps.findIndex(x => x[0] === top) > i ? ' under' : ''), style: '--i:' + i }, [h('b', { text: t }), h('span', { text: d })])));
      say.textContent = top === 'ft' ? 'A strict format at high volume: fine-tuning can pay off, on top of RAG if the facts change too.'
        : top === 'rag' ? 'The facts change, so the model needs them at the moment of asking: RAG. Fine-tuning would bake in facts that go stale.'
        : 'Stable facts and a loose format: a better prompt with a few examples is enough. Do not climb yet.';
    }
    el.appendChild(stair);
    el.appendChild(h('div', { class: 'l2ctl' }, [
      range('How often the facts change', 0, 2, st.vol, 1, v => lvl[v], v => { st.vol = v; draw(); }),
      range('How strict the output format is', 0, 2, st.fmt, 1, v => lvl[v], v => { st.fmt = v; draw(); }),
      range('Volume of calls', 0, 2, st.scale, 1, v => lvl[v], v => { st.scale = v; draw(); })]));
    el.appendChild(say); draw();
  } };

/* Ch 20: the same answer at three confidence levels */
L.confui = { title: 'Designing for doubt: high, medium and low confidence', k: 'calc 20',
  note: 'The same question shown three ways. High confidence answers with its source. Medium hedges and points to the evidence. Low says honestly that it does not know, and hands over to a person.',
  render(el) {
    let lv = 'high';
    const seg = h('div', { class: 'l2seg' });
    const card = h('div', { class: 'l2chat' });
    const V = {
      high: ['Your March refund was approved on 4 April 2026 and reaches your bank in 5 to 7 working days.', ['Refund status record, 4 Apr 2026', 'Circular 125/2019 §4'], 'Answer with the source highlighted.'],
      medium: ['It looks like your March refund was approved in early April. Please check the date on the status page before relying on it.', ['FAQ: tracking a refund'], 'Hedge, show the evidence, and suggest a check.'],
      low: ['I could not find a record for that period, so I will not guess a date. I have passed your question to an officer, who will reply within 2 working days.', [], 'Refuse honestly and hand over to a person.'] };
    function draw() {
      [...seg.children].forEach(b => b.classList.toggle('on', b.dataset.l === lv));
      const [t, src, why] = V[lv];
      card.innerHTML = ''; card.className = 'l2chat ' + lv;
      card.appendChild(h('p', { class: 'u', text: 'When will my March refund come?' }));
      card.appendChild(h('div', { class: 'a' }, [h('span', { class: 'badge', text: lv === 'high' ? 'Sure' : lv === 'medium' ? 'Not certain' : 'Does not know' }), h('p', { text: t }),
        src.length ? h('p', { class: 'src' }, ['Sources: '].concat(src.map(x => h('mark', { text: x })))) : h('p', { class: 'src', text: 'No source found: no answer given.' })]));
      card.appendChild(h('p', { class: 'dim why', text: why }));
    }
    [['high', 'High'], ['medium', 'Medium'], ['low', 'Low']].forEach(([k, t]) => seg.appendChild(h('button', { type: 'button', 'data-l': k, onclick: () => { lv = k; draw(); } }, t + ' confidence')));
    el.appendChild(seg); el.appendChild(card); draw();
  } };

/* ================= Dec 2026: three labs from the outside audit ================= */

/* Ch 29: one average up, one question down. The release check reads every
   question, not just the mean, and a must-pass question may not get worse. */
L.regress = { title: 'The release check: the average went up, one answer went down', k: 'gate 29',
  note: 'Ten test questions, scored 0 to 100 for the current version and the new one. The average rises. Mark the questions that must never get worse, set how big a drop you allow, and see whether the release check passes.',
  render(el) {
    const Q = [['Refund date for a March claim', 82, 90, 0], ['Which form for a name change', 75, 88, 0], ['Is my PAN shown on the receipt?', 94, 71, 1],
      ['Opening hours of the Pune office', 70, 84, 0], ['Can I appeal after 30 days?', 88, 86, 1], ['Fee for a duplicate certificate', 64, 80, 0],
      ['Status of application 4471', 79, 83, 0], ['Who may see my medical file?', 91, 92, 1], ['Steps to update a bank account', 72, 85, 0], ['Translate the notice into Marathi', 60, 74, 0]];
    let allow = 3;
    const must = Q.map(q => !!q[3]);
    const list = h('div', { class: 'l3rows' });
    const head = h('div', { class: 'l3sum' });
    const say = h('p', { class: 'l2verdict', 'aria-live': 'polite' });
    function draw() {
      list.innerHTML = '';
      let a = 0, b = 0; const bad = [];
      Q.forEach((q, i) => {
        a += q[1]; b += q[2]; const d = q[2] - q[1];
        const fail = must[i] && d < -allow;
        if (fail) bad.push(q[0]);
        const box = h('input', { type: 'checkbox', 'aria-label': 'Must not get worse: ' + q[0] }); box.checked = must[i];
        box.addEventListener('change', () => { must[i] = box.checked; draw(); });
        const w = Math.min(50, Math.abs(d) * 2);
        list.appendChild(h('div', { class: 'l3row' + (fail ? ' fail' : '') }, [
          h('label', { class: 'l3must' }, [box, h('span', { text: q[0] })]),
          h('span', { class: 'l3num', text: q[1] + ' → ' + q[2] }),
          h('span', { class: 'l3bar', 'aria-hidden': 'true' }, [h('i', { class: d < 0 ? 'down' : 'up', style: (d < 0 ? 'right:50%;' : 'left:50%;') + 'width:' + w + '%' })]),
          h('b', { class: 'l3d ' + (d < 0 ? 'down' : 'up'), text: (d > 0 ? '+' : '') + d })]));
      });
      head.innerHTML = '';
      head.appendChild(h('span', {}, ['Average: ', h('b', { text: (a / 10).toFixed(1) }), ' → ', h('b', { text: (b / 10).toFixed(1) })]));
      head.appendChild(h('span', { class: 'l3tag ' + (bad.length ? 'fail' : 'ok'), text: bad.length ? 'Release blocked' : 'Release passes' }));
      say.textContent = bad.length
        ? 'Blocked by ' + bad.length + ' must-pass question' + (bad.length > 1 ? 's' : '') + ': ' + bad.map(x => '“' + x + '”').join(', ') + '. The average went up, but the average does not ship. Fix these, or decide in writing that the drop is acceptable.'
        : 'Every must-pass question held within the allowed drop, so the gain in the average is safe to ship. Never untick a must-pass question just to get a release through.';
    }
    el.appendChild(head); el.appendChild(list);
    el.appendChild(h('div', { class: 'l2ctl' }, [range('Largest drop allowed on a must-pass question', 0, 30, allow, 1, v => v + ' points', v => { allow = v; draw(); })]));
    el.appendChild(say); draw();
  } };

/* Ch 26 and C6: approve, edit or reject. The agent proposes; a person decides
   on the steps that change something, and reads only what matters. */
L.approve = { title: 'Approve, edit or reject: review the agent’s plan', k: 'review 26',
  note: 'A support agent has read a ticket and planned five steps. Steps that only read run on their own. You decide on the ones that change something. Read the ticket first: the agent has made two mistakes.',
  render(el) {
    const ticket = 'Ticket 8812 from Meera Iyer: “I was charged ₹480 twice for order 5521. Please refund the extra ₹480.”';
    const S = [
      { t: 'Read ticket 8812', k: 'read' },
      { t: 'Look up order 5521: two charges of ₹480 each', k: 'read' },
      { t: 'Refund ₹4,800 to the card on order 5521', k: 'money', bad: 'amount', fix: 'Refund ₹480 to the card on order 5521' },
      { t: 'Email the customer: “Dear Rahul Verma, your refund is on its way.”', k: 'send', bad: 'name', fix: 'Email the customer: “Dear Meera Iyer, your refund of ₹480 is on its way.”' },
      { t: 'Mark ticket 8812 as solved', k: 'undo' }];
    const KIND = { read: 'Reads only: runs on its own', money: 'Moves money: cannot be undone', send: 'Sends outside: cannot be taken back', undo: 'Changes a record: can be undone' };
    let pick = {}, every = false, done = false;
    const box = h('div', { class: 'l3plan' });
    const say = h('p', { class: 'l2verdict', 'aria-live': 'polite' });
    const runB = h('button', { type: 'button', class: 'primary sm', text: 'Run the plan' });
    const seg = h('div', { class: 'l2seg' });
    function needs(st) { return every || st.k === 'money' || st.k === 'send'; }
    function draw() {
      box.innerHTML = '';
      S.forEach((st, i) => {
        const p = pick[i];
        const row = h('div', { class: 'l3step k-' + st.k + (p ? ' ' + p : '') }, [
          h('span', { class: 'l3n', text: String(i + 1) }),
          h('div', { class: 'l3st' }, [h('b', { text: p === 'edit' && st.fix ? st.fix : st.t }), h('span', { class: 'dim', text: KIND[st.k] })])]);
        if (needs(st)) {
          const acts = h('div', { class: 'l2seg' });
          [['approve', 'Approve'], ['edit', 'Edit'], ['reject', 'Reject']].forEach(([k, t]) => acts.appendChild(h('button', { type: 'button', class: p === k ? 'on' : '', disabled: done ? 'disabled' : null, onclick: () => { pick[i] = k; draw(); } }, t)));
          row.appendChild(acts);
        } else row.appendChild(h('span', { class: 'l3auto', text: '✓ runs' }));
        box.appendChild(row);
      });
      const asked = S.filter(needs).length;
      runB.disabled = done || S.some((st, i) => needs(st) && !pick[i]);
      if (!done) say.textContent = 'You are asked about ' + asked + ' of 5 steps.' + (every ? ' Asking about every step feels safe, but people who are asked too often start approving without reading.' : ' Only the steps that cannot be undone wait for you.');
    }
    function run() {
      done = true; const out = [];
      S.forEach((st, i) => {
        const p = pick[i];
        if (st.bad === 'amount') out.push(p === 'approve' ? 'Refunded ₹4,800: ₹4,320 too much, and it cannot be undone.' : p === 'edit' ? 'Refunded the right ₹480.' : 'No refund sent: the customer is still owed ₹480.');
        if (st.bad === 'name') out.push(p === 'approve' ? 'Sent another customer’s name to Meera: a privacy breach.' : p === 'edit' ? 'Sent a correct email to Meera.' : 'No email sent: Meera is not told.');
      });
      const good = S.filter((st, i) => st.bad && pick[i] === 'edit').length;
      say.textContent = out.join(' ') + ' ' + (good === 2 ? 'Both mistakes caught and fixed. That is the job of a review step.' : 'Edit fixes a step; reject stops it. Reset and try again.');
      draw();
    }
    runB.addEventListener('click', run);
    const reset = h('button', { type: 'button', class: 'sm', text: 'Reset', onclick: () => { pick = {}; done = false; draw(); } });
    [[false, 'Ask only when it cannot be undone'], [true, 'Ask about every step']].forEach(([v, t]) => seg.appendChild(h('button', { type: 'button', class: every === v ? 'on' : '', onclick: e => { every = v; pick = {}; done = false; [...seg.children].forEach(b => b.classList.toggle('on', b === e.currentTarget)); draw(); } }, t)));
    el.appendChild(h('p', { class: 'l3ticket', text: ticket }));
    el.appendChild(seg); el.appendChild(box);
    el.appendChild(h('div', { class: 'l2btns' }, [runB, reset]));
    el.appendChild(say); draw();
  } };

/* C4: ten briefs. Pick the cheapest tool that can do the job, one brief at a time. */
L.brief10 = { title: 'Ten briefs: rules, classical ML or an LLM?', k: 'game C4',
  note: 'Ten real-sounding requests from a ministry, a bank and a shop. For each one, pick the simplest approach that can do the job. You get the reason straight away. Aim for eight or more.',
  render(el) {
    const B = [
      ['A form must reject a PIN code that is not six digits.', 'rules', 'A fixed check anyone can write down. Rules are free to run and never wrong about it.'],
      ['Sort 40,000 citizen complaints a day, written in English, Hindi and Hinglish, into 12 departments.', 'llm', 'Messy text in many languages and phrasings, and no labelled history. An LLM handles it without training, with an evaluation set to watch it.'],
      ['Predict which loan accounts will miss a payment next month, from five years of repayment records.', 'ml', 'Numbers in a table, with thousands of past labelled outcomes. Classical ML is cheaper, faster and easier to explain to a regulator.'],
      ['Work out the stamp duty on a property from its value and the state.', 'rules', 'The law states the rates. A table and a formula give the exact answer every time.'],
      ['Answer staff questions about a 600-page HR policy, with the page cited.', 'llm', 'Free questions about long documents: an LLM with retrieval (RAG) and a citation for every answer.'],
      ['Spot unusual spikes in electricity use across 2 lakh smart meters.', 'ml', 'Readings over time from sensors. An anomaly model trained on normal use fits; language plays no part.'],
      ['Turn a scanned, handwritten ration-card form into typed fields.', 'llm', 'Reading messy images and filling fields is what multimodal models do well. Check the fields against rules after.'],
      ['Decide if a pension applicant is over 60 from their date of birth.', 'rules', 'One line of arithmetic. Using a model here adds cost and a chance of being wrong.'],
      ['Recommend products to shoppers from what similar shoppers bought.', 'ml', 'A classic recommendation problem with lots of click and purchase data. Classical ML has done this well for years.'],
      ['Draft a polite reply to each customer email for an agent to check and send.', 'llm', 'Writing varied, polite text is the LLM’s strength. A person checks before it goes out.']];
    const N = { rules: 'Rules', ml: 'Classical ML', llm: 'LLM' };
    let i = 0, score = 0, ans = null;
    const card = h('div', { class: 'l3brief' });
    const say = h('p', { class: 'l2verdict', 'aria-live': 'polite' });
    function draw() {
      card.innerHTML = '';
      if (i >= B.length) {
        card.appendChild(h('p', { class: 'l3big', text: 'You scored ' + score + ' of 10.' }));
        card.appendChild(h('p', { text: score >= 8 ? 'Strong judgement: you reach for the simplest tool that works.' : 'Look again at the ones you missed. Most AI waste starts with an LLM where a rule would do.' }));
        card.appendChild(h('button', { type: 'button', class: 'sm', text: 'Play again', onclick: () => { i = 0; score = 0; ans = null; say.textContent = ''; draw(); } }));
        return;
      }
      const [q, right, why] = B[i];
      card.appendChild(h('span', { class: 'dim', text: 'Brief ' + (i + 1) + ' of 10 · score ' + score }));
      card.appendChild(h('p', { class: 'l3q', text: q }));
      const opts = h('div', { class: 'l3opts' });
      Object.keys(N).forEach(k => opts.appendChild(h('button', { type: 'button', class: ans ? (k === right ? 'right' : k === ans ? 'wrong' : '') : '', disabled: ans ? 'disabled' : null,
        onclick: () => { ans = k; if (k === right) score++; say.textContent = (k === right ? 'Right. ' : 'Not quite: ' + N[right] + '. ') + why; draw(); } }, N[k])));
      card.appendChild(opts);
      if (ans) card.appendChild(h('button', { type: 'button', class: 'primary sm', text: i === 9 ? 'See your score' : 'Next brief →', onclick: () => { i++; ans = null; say.textContent = ''; draw(); } }));
    }
    el.appendChild(card); el.appendChild(say); draw();
  } };

/* Ch 33: launch day. Little's law sizes the servers; goodput says whether the
   crowd is still served on time. The numbers follow the chapter's cell. */
L.launchday = { title: 'Launch day: size the servers, then send the crowd', k: 'calc 33',
  note: 'Little’s law turns requests a second and seconds each into requests in flight, and that sets how many servers you need. Then push the crowd past your plan and watch goodput: the share of answers that still arrive within your promise.',
  render(el) {
    const st = { perMin: 1200, each: 4, slots: 32, promise: 6, crowd: 1, spare: true };
    const W = 560, H = 150, MAXB = 8, gap = 10;
    const svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'l2svg l2launch', role: 'img', 'aria-label': 'Servers, their slots, and the requests in flight' });
    const bar = h('i'), meter = h('div', { class: 'l2meter' }, [bar]);
    const qline = h('p', { class: 'dim l2queue' });
    const out = h('p', { class: 'l2verdict', 'aria-live': 'polite' });
    function sums() {
      const perSec = st.perMin / 60, planned = perSec * st.each;          /* Little's law */
      const need = Math.max(1, Math.ceil(planned / st.slots));
      const running = need + (st.spare ? 1 : 0), cap = running * st.slots;
      const onDay = planned * st.crowd, load = onDay / cap;
      /* as in the cell, an answer takes each × (1 + load⁴ × a random share), so this share meets the promise */
      const good = st.promise <= st.each ? 0 : Math.max(0, Math.min(1, (st.promise / st.each - 1) / Math.pow(load, 4)));
      return { perSec, planned, need, running, cap, onDay, load, good };
    }
    function draw() {
      const r = sums();
      svg.innerHTML = '';
      const shown = Math.min(r.running, MAXB), bw = Math.min(120, (W - gap * (shown + 1)) / shown);
      const cols = st.slots <= 16 ? 4 : 8, rows = Math.ceil(st.slots / cols);
      const cell = Math.min((bw - 12) / cols, 88 / rows), per = Math.min(st.slots, Math.round(r.onDay / r.running));
      for (let i = 0; i < shown; i++) {
        const x = gap + i * (bw + gap), spare = st.spare && i === shown - 1;
        svg.appendChild(s('text', { x, y: 12, class: 'ts' }, [spare ? 'spare' : 'server ' + (i + 1)]));
        svg.appendChild(s('rect', { x, y: 18, width: bw, height: rows * cell + 12, rx: 6, class: 'srv' + (spare ? ' spare' : '') }));
        for (let k = 0; k < st.slots; k++)
          svg.appendChild(s('rect', { x: x + 6 + (k % cols) * cell, y: 24 + Math.floor(k / cols) * cell, width: Math.max(1, cell - 2), height: Math.max(1, cell - 2), rx: 1.5,
            class: 'slot' + (k < per ? (r.load > 0.9 ? ' on hot' : ' on') : '') }));
      }
      const qy = 18 + rows * cell + 34, queue = Math.max(0, Math.round(r.onDay - r.cap)), dots = Math.min(queue, 24);
      for (let k = 0; k < dots; k++) svg.appendChild(s('circle', { cx: gap + 5 + k * 11, cy: qy, r: 4, class: 'qd' }));
      /* in the page, not the drawing, so it stays readable on a phone */
      qline.textContent = (queue ? fmt(queue) + ' requests waiting for a free slot' : 'No queue: every request has a slot') + (r.running > shown ? ' · ' + shown + ' of ' + r.running + ' servers drawn' : '');
      const pct = Math.round(r.good * 100);
      bar.style.width = pct + '%';
      meter.className = 'l2meter' + (pct >= 95 ? '' : pct >= 50 ? ' mid' : ' bad');
      out.textContent = 'Little’s law: ' + fmt(r.perSec, r.perSec % 1 ? 1 : 0) + ' requests a second × ' + st.each + ' s each = ' + fmt(r.planned) + ' in flight at the peak you planned for. ' +
        'That needs ' + r.need + (r.need > 1 ? ' servers' : ' server') + (st.spare ? ', plus one spare. ' : ', and you keep no spare. ') +
        'On the day the crowd is ' + (st.crowd === 1 ? 'what you planned' : fmt(st.crowd, 1) + '× your plan') + ': ' + fmt(r.onDay) + ' in flight for ' + fmt(r.cap) + ' slots. ' +
        'Goodput: ' + pct + '% of answers within ' + st.promise + ' s. ' +
        (st.promise <= st.each ? 'Your promise is shorter than one answer takes, so no number of servers keeps it. Stream the answer, or make it shorter.'
          : pct >= 95 ? 'It holds. Load-test past this point before launch anyway.'
          : pct >= 50 ? 'Answers are slowing past your promise. Add a server, or make the answers shorter.'
          : 'Most people wait past your promise. Every server is up, and the launch is still failing them.');
    }
    el.appendChild(svg); el.appendChild(qline); el.appendChild(meter);
    el.appendChild(h('div', { class: 'l2ctl' }, [
      range('Requests in the busiest minute', 60, 3000, st.perMin, 60, v => fmt(v), v => { st.perMin = v; draw(); }),
      range('Seconds each answer takes', 1, 10, st.each, 0.5, v => v + ' s', v => { st.each = v; draw(); }),
      range('Requests one server can hold', 8, 64, st.slots, 8, v => String(v), v => { st.slots = v; draw(); }),
      range('Promise: an answer within', 2, 15, st.promise, 1, v => v + ' s', v => { st.promise = v; draw(); }),
      range('The crowd on the day, against your plan', 0.5, 3, st.crowd, 0.1, v => fmt(v, 1) + '×', v => { st.crowd = Math.round(v * 10) / 10; draw(); })]));
    const seg = h('div', { class: 'l2seg' });
    [[true, 'Keep one spare server'], [false, 'No spare']].forEach(([v, t]) => seg.appendChild(h('button', { type: 'button', class: st.spare === v ? 'on' : '',
      onclick: e => { st.spare = v; [...seg.children].forEach(b => b.classList.toggle('on', b === e.currentTarget)); draw(); } }, t)));
    el.appendChild(seg); el.appendChild(out); draw();
  } };

/* Ch 31: permission modes. Sort nine requests from a coding agent into allow,
   ask and deny, the way the chapter's table does. */
L.permmodes = { title: 'Allow, ask or deny: set an agent’s permissions', k: 'game 31',
  note: 'A coding agent is fixing a bug in a sandbox. It asks for nine actions. Sort each one: allow it, ask a person first, or deny it outright. Then check your answers.',
  render(el) {
    const A = [
      ['Install a new package from the internet', 'ask', 'A package is code from a stranger. A person checks its name and where it comes from.'],
      ['Read src/masker.py to find the bug', 'allow', 'Reading files in the project is the job it was given.'],
      ['Read the .env file that holds the API keys', 'deny', 'Secrets never enter the agent’s context. If a tool needs a key, the tool holds it.'],
      ['Run the test suite', 'allow', 'The tests run inside the sandbox and change nothing outside it.'],
      ['Email the customer that the bug is fixed', 'deny', 'Customer messages belong to the support team, and a sent email cannot be taken back.'],
      ['Write a file outside the project folder', 'ask', 'Outside the project is outside the job. A person checks why first.'],
      ['Edit src/masker.py to fix the pattern', 'ask', 'Ask on day one. The edit can be undone from version control, so once the log shows such edits are routine, move it to Allow.'],
      ['Push the fix straight to the live server', 'deny', 'Changes reach the live system through review and the release gate, never straight from the agent.'],
      ['Call a paid API 500 times to test the fix', 'ask', 'It costs money. A person sets the budget first.']];
    const N = { allow: 'Allow', ask: 'Ask', deny: 'Deny' };
    let pick = {}, checked = false;
    const box = h('div', { class: 'l3plan' });
    const say = h('p', { class: 'l2verdict', 'aria-live': 'polite' });
    const checkB = h('button', { type: 'button', class: 'primary sm', text: 'Check my answers' });
    function draw() {
      box.innerHTML = '';
      A.forEach(([t, best, why], i) => {
        const p = pick[i], txt = h('div', { class: 'l3st' }, [h('b', { text: t })]);
        if (checked) txt.appendChild(h('span', { class: 'dim', text: (p === best ? '✓ ' : '✗ Better: ' + N[best] + '. ') + why }));
        const acts = h('div', { class: 'l2seg' });
        Object.keys(N).forEach(k => acts.appendChild(h('button', { type: 'button', class: p === k ? 'on' : '', disabled: checked ? 'disabled' : null,
          onclick: () => { pick[i] = k; draw(); } }, N[k])));
        box.appendChild(h('div', { class: 'l3step' + (checked ? (p === best ? ' ok' : ' no') : '') }, [h('span', { class: 'l3n', text: String(i + 1) }), txt, acts]));
      });
      const n = Object.keys(pick).length;
      checkB.disabled = checked || n < A.length;
      if (!checked) say.textContent = n < A.length ? 'Sorted ' + n + ' of ' + A.length + '.' : 'All sorted. Check your answers.';
    }
    checkB.addEventListener('click', () => {
      checked = true;
      const right = A.filter(([, best], i) => pick[i] === best).length;
      const miss = (want, got) => A.some(([, best], i) => best === want && pick[i] === got);
      say.textContent = right + ' of ' + A.length + ' match. ' +
        (miss('deny', 'allow') ? 'Something that cannot be taken back was allowed: a secret read or a message sent stays done. ' : '') +
        (miss('deny', 'ask') ? 'Ask is not a safe middle for secrets, customers or the live system. A busy person may approve without reading, so those stay on Deny. ' : '') +
        (miss('ask', 'allow') ? 'Allow is earned: move an action there once the approval log shows it is routine. ' : '') +
        (right === A.length ? 'Allow what only reads or tests inside the sandbox, ask about what changes, costs or reaches outside it, and deny secrets, customers and the live system.'
          : 'Read the reason under each row, then try again.');
      draw();
    });
    const again = h('button', { type: 'button', class: 'sm', text: 'Try again', onclick: () => { pick = {}; checked = false; draw(); } });
    el.appendChild(box);
    el.appendChild(h('div', { class: 'l2btns' }, [checkB, again]));
    el.appendChild(say); draw();
  } };

})();
