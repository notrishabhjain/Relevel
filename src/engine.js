/* Tracking engine. Pure logic, no DOM.
   Mastery with decay, SM-2 spaced repetition, calibration scoring,
   session construction, and the analytics the dashboard reads. */

window.ENG = (function(){
/* Content is loaded before boot and can be re-edited from the portal, so these
   are rebuilt on demand rather than captured when this file parses. The
   containers are mutated in place: views hold references to them. */
let ITEMS=[];
const byItem={}, bySkill={}, SK={};
function reinit(){
  const raw = window.ALL_ITEMS ||
    [].concat(window.ITEMS1||[], window.ITEMS2||[], window.ITEMS3||[]);
  ITEMS = raw.map(a=>({id:a[0], sk:a[1], diff:a[2], type:a[3],
                       stem:a[4], opts:a[5], ans:a[6], why:a[7], also:a[8]||null}));
  Object.keys(byItem).forEach(k=>delete byItem[k]);
  Object.keys(bySkill).forEach(k=>delete bySkill[k]);
  Object.keys(SK).forEach(k=>delete SK[k]);
  ITEMS.forEach(i=>{ byItem[i.id]=i; (bySkill[i.sk]=bySkill[i.sk]||[]).push(i); });
  (window.SKILLS||[]).forEach(s=>SK[s.id]=s);
}
reinit();

const DAY=86400000;
const now=()=>Date.now();
const days=(a,b)=>(b-a)/DAY;

/* ---------- mastery ---------- */
/* Raw mastery moves on evidence; displayed mastery decays with time since last
   practice, to a floor of half of raw: a strong skill left alone slips from
   Authoritative within a month, from Proficient in about three, and rests at
   Working. */
function decayFactor(daysSince){
  if(daysSince<=3) return 1;
  return 1 - 0.5*(1 - Math.exp(-(daysSince-3)/90));
}
const blankSkill = () => ({m:0, n:0, ok:0, last:0, hist:[], peak:0});
/* Reading must not write. The dashboard and the matrix ask for all thirty
   skills on every render; creating a zeroed record for each one made the state
   look changed on a page view, which saved it, pushed it, and bumped the
   server's version for a device that had done nothing — and that version churn
   made other devices collide over work neither had done. */
function skillState(S, id){ return S.sk[id] || blankSkill(); }
/* The one place a record is meant to come into existence. */
function skillRecord(S, id){ return S.sk[id] || (S.sk[id] = blankSkill()); }
function shown(S, id){
  const st=skillState(S,id);
  if(!st.n) return 0;
  return Math.round(st.m * decayFactor(days(st.last, now())));
}
function levelOf(m){
  const B=window.LEVEL_BANDS;
  let L=0; for(let i=1;i<B.length;i++) if(m>=B[i]) L=i;
  return L;
}
/* A level is earned, not given. The score says how well you are doing; the level
   also needs evidence that it was not luck or recent coaching:
     Aware        one correct answer
     Working      correct answers on two different questions
     Proficient   and one of them recalled after a day or more away
     Authoritative  four different questions right, two of them recalled after a
                  gap, one of them an analysis question
   An answer you had just been shown never counts (PROOF, src/data/cert.mjs).
   Missing a question you used to get right costs a level until you get it right
   again on another day. A level the score would give but the evidence does not
   is held back, and the reason is returned so the page can say what would lift it. */
const GAP = 20*3600000;
const capOf=(checks,rec,hard)=>checks>=4&&rec>=2&&hard?4:checks>=2&&rec>=1?3:checks>=2?2:checks>=1?1:0;
function earned(S, id){
  const m = shown(S, id), raw = levelOf(m);
  const qs = Object.values(window.PROOF(S.att, id)[id]||{});
  const now_ = qs.filter(x=>x.ok), slips = qs.filter(x=>x.slip), all = now_.concat(slips.map(x=>x.was||x));
  const checks = now_.length, rec = now_.filter(x=>x.gap).length, hard = now_.some(x=>x.hard);
  const cap = capOf(checks, rec, hard);
  const full = Math.min(raw, capOf(all.length, all.filter(x=>x.gap).length, all.some(x=>x.hard)));
  const level = Math.min(slips.length ? Math.max(cap?1:0, full-1) : full, cap, raw);
  let why = null;
  if(raw>level){
    why = slips.length ? 'You missed a question you used to get right. Get it right on another day to win the level back.'
      : cap===0 ? 'Answer one question correctly, without seeing the answer first, to earn Aware.'
      : cap===1 ? 'Get a second, different question right to earn Working.'
      : cap===2 ? 'Get a question right that you last saw a day or more ago, to earn Proficient.'
      : checks<4||rec<2 ? 'Authoritative needs four different questions right, two of them after a gap.'
      : 'Authoritative also needs one analysis question right after a gap.';
  }
  return {level, raw, why, checks, spaced:rec, slips:slips.length};
}
function nextBand(m){
  const B=window.LEVEL_BANDS;
  for(let i=1;i<B.length;i++) if(m<B[i]) return B[i];
  return 100;
}

/* Gain is larger for harder items and smaller as mastery rises, so the last
   twenty points require analysis-level items rather than more recall items. */
function applyResult(S, item, correct){
  const st=skillRecord(S, item.sk);
  const head = Math.max(0, 100 - st.m) / 100;
  if(correct){
    const gain = (3.5 + item.diff*3.2) * (0.35 + 0.65*head);
    st.m = Math.min(100, st.m + gain);
  } else {
    const loss = (4.5 - item.diff*0.7) * (0.4 + 0.6*(st.m/100));
    st.m = Math.max(0, st.m - loss);
  }
  st.n++; if(correct) st.ok++;
  st.last = now();
  st.peak = Math.max(st.peak||0, st.m);
  const last = st.hist[st.hist.length-1];
  if(!last || now()-last.t > 6*3600000) st.hist.push({t:now(), m:Math.round(st.m)});
  else last.m = Math.round(st.m);
  if(st.hist.length>120) st.hist.splice(0, st.hist.length-120);
}

/* ---------- spaced repetition (SM-2, trimmed) ---------- */
function srs(S, itemId){
  return S.srs[itemId] || (S.srs[itemId]={ease:2.5, ivl:0, reps:0, due:0});
}
function scheduleItem(S, itemId, quality){   // quality 0..5
  const c=srs(S,itemId);
  if(quality<3){ c.reps=0; c.ivl=1; }
  else {
    c.reps++;
    if(c.reps===1) c.ivl=1;
    else if(c.reps===2) c.ivl=4;
    else c.ivl=Math.round(c.ivl*c.ease);
    c.ease = Math.max(1.3, c.ease + (0.1 - (5-quality)*(0.08+(5-quality)*0.02)));
  }
  c.ivl = Math.min(c.ivl, 180);
  c.due = now() + c.ivl*DAY;
  c.seen = now();
  return c;
}
function dueList(S){
  const t=now();
  return ITEMS.filter(i=>{const c=S.srs[i.id]; return c && c.due && c.due<=t;});
}
function dueForecast(S, nDays){
  const out=new Array(nDays).fill(0);
  const t=now();
  ITEMS.forEach(i=>{const c=S.srs[i.id]; if(!c||!c.due)return;
    const d=Math.floor((c.due-t)/DAY);
    if(d<0) out[0]++; else if(d<nDays) out[d]++;});
  return out;
}

/* ---------- calibration ---------- */
const CONF=[0.25,0.50,0.75,0.95];
function recordCalibration(S, conf, correct){
  S.cal.push({t:now(), c:conf, k:correct?1:0});
  if(S.cal.length>800) S.cal.splice(0, S.cal.length-800);
}
function calibrationCurve(S){
  const buckets=CONF.map(c=>({c, n:0, ok:0}));
  S.cal.forEach(e=>{
    let bi=0, best=9;
    CONF.forEach((c,i)=>{const d=Math.abs(c-e.c); if(d<best){best=d;bi=i;}});
    buckets[bi].n++; buckets[bi].ok+=e.k;
  });
  return buckets.map(b=>({...b, rate: b.n? b.ok/b.n : null, gap: b.n? (b.ok/b.n)-b.c : null}));
}
function brier(S){
  if(!S.cal.length) return null;
  return S.cal.reduce((a,e)=>a+Math.pow(e.c-e.k,2),0)/S.cal.length;
}
function overconfidence(S){
  const cur=calibrationCurve(S).filter(b=>b.n>=3);
  if(!cur.length) return null;
  const w=cur.reduce((a,b)=>a+b.n,0);
  return cur.reduce((a,b)=>a+b.gap*b.n,0)/w;   // negative = overconfident
}

/* ---------- session construction ---------- */
function weakest(S, n){
  return window.SKILLS
    .map(s=>({s, m:shown(S,s.id), st:skillState(S,s.id)}))
    .sort((a,b)=>{
      if(!a.st.n && b.st.n) return -1;
      if(a.st.n && !b.st.n) return 1;
      return a.m-b.m;
    }).slice(0,n);
}
function pickItems(S, pool, n){
  /* prefer unseen, then least-recently-seen, then harder items as mastery rises */
  const scored = pool.map(i=>{
    const c=S.srs[i.id];
    const seen = c && c.seen ? days(c.seen, now()) : 999;
    const m = shown(S, i.sk);
    const fit = 1 - Math.abs((m/100) - (i.diff-1)/2) * 0.5;   // match difficulty to level
    return {i, score: seen*0.6 + fit*40 + Math.random()*8};
  }).sort((a,b)=>b.score-a.score);
  return scored.slice(0,n).map(x=>x.i);
}
function buildSession(S, mode, opts){
  opts=opts||{};
  const n=opts.n||10;
  if(mode==='due'){
    const d=dueList(S);
    return d.slice(0, Math.max(n, Math.min(d.length, 25)));
  }
  if(mode==='skill'){
    return pickItems(S, bySkill[opts.skill]||[], n);
  }
  if(mode==='domain'){
    const ids=window.SKILLS.filter(s=>s.d===opts.domain).map(s=>s.id);
    return pickItems(S, ITEMS.filter(i=>ids.includes(i.sk)), n);
  }
  if(mode==='weak'){
    const w=weakest(S,6).map(x=>x.s.id);
    return pickItems(S, ITEMS.filter(i=>w.includes(i.sk)), n);
  }
  if(mode==='analysis'){
    return pickItems(S, ITEMS.filter(i=>i.diff===3), n);
  }
  if(mode==='exam'){
    /* the final test: one question for every skill, never a recall one where there
       is a choice and never one you mark yourself, then questions that need
       several skills at once */
    const out=[], can=i=>i.type!=='judge', hard=i=>can(i)&&i.diff>=2;
    window.SKILLS.forEach(s=>{
      const all=(bySkill[s.id]||[]).filter(i=>!i.also), p=all.filter(hard);
      const q=pickItems(S,p.length?p:all.filter(can),1)[0]; if(q) out.push(q);
    });
    return out.sort(()=>Math.random()-.5).concat(pickItems(S,ITEMS.filter(i=>i.also&&can(i)),6));
  }
  if(mode==='diagnostic'){
    /* the starting check: in every domain one easy, one middle and one hard
       question, each on a different skill; easy ones first */
    const out=[];
    window.DOMAINS.forEach(d=>{
      const ids=window.SKILLS.filter(s=>s.d===d.id).map(s=>s.id), used=new Set();
      [1,2,3].forEach(df=>{
        const own=ITEMS.filter(i=>ids.includes(i.sk)&&!used.has(i.sk)&&i.type!=='judge'&&!i.also);
        const p=own.filter(i=>i.diff===df), q=pickItems(S,p.length?p:own,1)[0];
        if(q){ used.add(q.sk); out.push(q); }
      });
    });
    return out.sort((a,b)=>a.diff-b.diff);
  }
  return pickItems(S, ITEMS, n);   // mixed
}

/* ---------- grading ---------- */
function grade(item, response){
  if(item.type==='mcq') return response===item.ans;
  if(item.type==='multi'){
    if(!Array.isArray(response)) return false;
    const a=[...item.ans].sort().join(','), b=[...response].sort().join(',');
    return a===b;
  }
  if(item.type==='num'){
    const v=parseFloat(response); if(isNaN(v)) return false;
    const [target,tolPct]=item.ans;
    return Math.abs(v-target) <= Math.abs(target)*(tolPct/100) + 1e-9;
  }
  if(item.type==='order'){
    if(!Array.isArray(response)) return false;
    return response.join(',')===item.ans.join(',');
  }
  if(item.type==='text') return sameWord(response, item.ans);
  return null;   // judge items are self-scored
}
/* A typed word or phrase: capitals, punctuation, "the" and a plural do not
   matter, and one slip of the finger in a longer word is forgiven. */
const wordOf=s=>String(s||'').toLowerCase().replace(/[^a-z0-9%₹. ]+/g,' ').replace(/\b(a|an|the)\b/g,' ').replace(/\s+/g,' ').trim();
function near(a,b){
  if(a===b||a===b+'s'||a+'s'===b) return true;
  if(Math.min(a.length,b.length)<6||Math.abs(a.length-b.length)>1||/\d/.test(a+b)) return false;
  let i=0,j=0,miss=0;
  while(i<a.length&&j<b.length){ if(a[i]===b[j]){i++;j++;continue;} if(++miss>1) return false;
    if(a.length>b.length) i++; else if(b.length>a.length) j++; else {i++;j++;} }
  return miss+(a.length-i)+(b.length-j)<=1;
}
function sameWord(v, ok){ const a=wordOf(v); return !!a&&(ok||[]).some(x=>near(a,wordOf(x))); }

/* ---------- recording ---------- */
/* Seen in the last day, with its answer? Then a right answer now is practice. */
const justSeen=(S,id)=>{ const c=S.srs[id]; return !!(c&&c.seen&&now()-c.seen<GAP); };
function submit(S, item, response, conf, ms, selfScore, tag){
  let correct;
  if(item.type==='judge') correct = selfScore>=2;      // 0-3 self score
  else correct = grade(item, response);
  const helped = justSeen(S,item.id), row={t:now(), i:item.id, sk:item.sk, k:correct?1:0, c:conf, ms, d:item.diff};
  if(helped) row.h=1;
  if(item.also) row.also=item.also;
  if(tag) row.f=tag;
  if(helped&&correct) S.srs[item.id].seen=now();       // no score, and the review date stays
  else {
    applyResult(S, item, correct);
    (item.also||[]).forEach(sk=>applyResult(S, {sk, diff:item.diff}, correct));
    scheduleItem(S, item.id, correct ? (conf>=0.75?5:4) : (conf>=0.75?1:2));
    if(item.type!=='judge'&&conf!=null) recordCalibration(S, conf, correct);
  }
  S.att.push(row);
  /* keep the last 2000, and the first right answer to every question before
     them: the levels and the certificate count those as evidence */
  if(S.att.length>2000){ const cut=S.att.length-2000, kept={};
    S.att=S.att.filter((a,i)=>{ if(i>=cut) return true; if(!a.k||a.h||kept[a.i]) return false; kept[a.i]=1; return true; }); }
  return correct;
}
/* Words you wrote about a question: why you picked it, or how you defended it. */
function keepReason(S, item, kind, text, ok){
  const v=String(text||'').trim(); if(v.length<8) return null;
  S.why=S.why||[]; const r={t:now(), i:item.id, sk:item.sk, x:kind, v:v.slice(0,400)}; if(ok!=null) r.ok=ok;
  S.why.push(r); if(S.why.length>150) S.why.splice(0,S.why.length-150);
  return r;
}
/* bring a question back tomorrow */
function soon(S, id){ const c=srs(S,id); c.due=Math.min(c.due||Infinity, now()+DAY); }

/* ---------- analytics ---------- */
function accuracyByDay(S, nDays){
  const t=now(), out=[];
  for(let d=nDays-1; d>=0; d--){
    const lo=t-(d+1)*DAY, hi=t-d*DAY;
    const a=S.att.filter(x=>x.t>lo&&x.t<=hi);
    out.push({d, n:a.length, ok:a.reduce((s,x)=>s+x.k,0)});
  }
  return out;
}
/* A streak that snaps on one missed evening is a reason to stop entirely — the
   day after you break it, the cost of returning has gone up rather than down.
   So one rest day is absorbed rather than fatal, and reported honestly. */
function activeDays(S){
  const set=new Set((S.att||[]).map(x=>Math.floor(x.t/DAY)));
  (S.sess||[]).forEach(s=>set.add(Math.floor(s.t/DAY)));
  (S.sittings||[]).forEach(s=>set.add(Math.floor(s.at/DAY)));
  Object.values(S.cp||{}).forEach(v=>{ if(v&&v.at) set.add(Math.floor(v.at/DAY)); });
  /* route ticks and book chapters read count as a day of work */
  [S.steps, S.read].forEach(o=>Object.values(o||{}).forEach(t=>{ if(typeof t==='number'&&t>1e12) set.add(Math.floor(t/DAY)); }));
  return set;
}
function streak(S){
  const set=activeDays(S);
  let d=Math.floor(now()/DAY), n=0, rest=0;
  if(!set.has(d)) d--;                       // today not yet practised is fine
  while(true){
    if(set.has(d)){ n++; d--; continue; }
    if(!rest && n && set.has(d-1)){ rest=1; d--; continue; }   // one rest day
    break;
  }
  return n;
}
/* the same walk, but saying whether a rest day is holding it together */
function streakDetail(S){
  const set=activeDays(S);
  let d=Math.floor(now()/DAY), n=0, rest=0;
  if(!set.has(d)) d--;
  while(true){
    if(set.has(d)){ n++; d--; continue; }
    if(!rest && n && set.has(d-1)){ rest=1; d--; continue; }
    break;
  }
  return {days:n, rest, today:set.has(Math.floor(now()/DAY))};
}
function daysSinceActive(S){
  const set=activeDays(S);
  if(!set.size) return null;
  return Math.floor(now()/DAY) - Math.max(...set);
}

/* ---------- the smallest next step ----------
   Never a wall. Whatever state the tracker is in, there is one concrete action
   with a name and a number of minutes on it, plus a two-minute version of the
   same for an evening with nothing left in it. */
function chapterBlocks(c){
  const out=[];
  (c.story||[]).forEach(b=>{ if(Array.isArray(b)) out.push(b); });
  (c.handson||[]).forEach(s=>(s.b||[]).forEach(b=>{ if(Array.isArray(b)) out.push(b); }));
  return out;
}
const MINUTES={q:1.5, pred:1, try:3};
function chapterProgress(S, c){
  let total=0, done=0, mins=0, firstOpen=null;
  chapterBlocks(c).forEach(b=>{
    const kind=b[0];
    if(kind==='q'){
      b.slice(1).flat().forEach(id=>{
        total++; mins+=MINUTES.q;
        const seen=(S.att||[]).some(a=>a.i===id) || (S.cp||{})['shown:'+id];
        if(seen) done++; else if(!firstOpen) firstOpen={kind:'q', id};
      });
    } else if(kind==='pred'||kind==='try'){
      total++; mins+=MINUTES[kind];
      const v=(S.cp||{})[b[1]&&b[1].id];
      if(v && (String(v.v||'').trim()||v.skipped)) done++;
      else if(!firstOpen) firstOpen={kind, id:b[1]&&b[1].id};
    }
  });
  const left=total-done;
  return {total, done, left, firstOpen,
    minutesLeft: Math.max(1, Math.round(total?mins*(left/total):0))};
}
/* The chapter you are in the middle of, else the next one you have not finished.

   CHAPTERS is in reading order and that order is the one path through the
   course: the capstones build one project from the first chapter to the last,
   so "next" is the next chapter in the list. It used to jump to a "core"
   subset first, which sent a reader from chapter 7 to chapter 21 and left the
   chapters between them, and every project stage they carry, unread. */
/* The route (src/data/route.mjs) is the order everything follows; its first
   step not yet done is what the dashboard, the course map and the reminder all
   call "next". */
function routeNext(S){
  const R=window.ROUTE; if(!R) return null;
  const s=R.nextStep(S); if(!s) return null;
  const wk=R.WEEKS[s.week-1], i=wk.steps.findIndex(x=>x.id===s.id);
  return {s, week:wk, i:i+1, of:wk.steps.length, href:R.stepHref(s, S.lang==='hi').replace(/^\/app\/(#\/)/,'$1')};
}
function currentChapter(S){
  let firstUnfinished=null;
  for(const c of (window.CHAPTERS||[])){
    const p=chapterProgress(S,c);
    if(p.done>0 && p.left>0) return {c, p, started:true};
    if(!firstUnfinished && (p.left>0 || !S.done[c.id])) firstUnfinished={c, p, started:false};
  }
  return firstUnfinished;
}
/* The course as an ordered list of parts, each with how much of it is done and
   the chapter to open next. Parts are listed in the order their first chapter
   appears, which is the reading order. The dashboard, the course map and the
   sidebar outline all read this one function, so they cannot disagree. */
function partProgress(S){
  const chs=window.CHAPTERS||[], order=[], by={};
  chs.forEach(c=>{ if(!by[c.part]){ by[c.part]={part:(window.PARTS||[]).find(p=>p.n===c.part)||{n:c.part}, chs:[]}; order.push(c.part); }
    by[c.part].chs.push(c); });
  return order.map((n,i)=>{
    const g=by[n], done=g.chs.filter(c=>S.done[c.id]).length;
    return {n, step:i+1, part:g.part, chs:g.chs, done, total:g.chs.length,
      complete:done===g.chs.length, next:g.chs.find(c=>!S.done[c.id])||null};
  });
}
function resume(S){
  const due=dueList(S).length;
  const cur=currentChapter(S);
  const steps=[];
  /* The route's next step leads: on the route, a long Track A chapter is a
     twenty-minute first pass, and a book chapter comes before its chapter. */
  const g=routeNext(S);
  if(g) steps.push({lead:true, kind:'route', title:g.s.title, titleHi:g.s.titleHi,
    d:g.s.what, week:g.week.n, i:g.i, of:g.of, mins:g.s.mins, h:g.href});
  if(cur && cur.started) steps.push({
    lead:!steps.length, kind:'chapter',
    title:'Pick up Chapter '+cur.c.num,
    d:cur.p.left+' checkpoint'+(cur.p.left>1?'s':'')+' left in “'+cur.c.title+'”',
    mins:cur.p.minutesLeft, h:'#/ch/'+cur.c.id});
  if(due) steps.push({kind:'due', title:due+' due for review',
    d:'Questions you have met before, resurfacing before they fade.',
    mins:Math.max(1,Math.round(due*1.5)), h:'#/practice/due'});
  if(cur && !cur.started) steps.push({
    lead:!steps.length, kind:'chapter', title:(cur.c.num===0?'Start here':'Begin Chapter '+cur.c.num),
    d:'“'+cur.c.title+'” — '+cur.p.total+' checkpoints as you read',
    mins:cur.c.minutes||30, h:'#/ch/'+cur.c.id});
  /* the version for an evening with nothing left in it */
  const tiny = g
    ? {title:'One page', d:'Open today’s step, read one page, and tick the day. That counts.', mins:2, h:g.href}
    : due
    ? {title:'One question', d:'A single review item. Two minutes, and the day counts.', mins:2, h:'#/practice/due'}
    : cur ? {title:'One checkpoint', d:'Open Chapter '+cur.c.num+' and answer the next box. Then stop.',
        mins:2, h:'#/ch/'+cur.c.id}
      : null;
  return {steps, tiny, lapsedDays: daysSinceActive(S)};
}
function domainMastery(S){
  return window.DOMAINS.map(dm=>{
    const sk=window.SKILLS.filter(s=>s.d===dm.id);
    const vals=sk.map(s=>shown(S,s.id));
    const tested=sk.filter(s=>skillState(S,s.id).n>0).length;
    return {...dm, m: vals.reduce((a,b)=>a+b,0)/sk.length, tested, total:sk.length};
  });
}
function overall(S){
  const vals=window.SKILLS.map(s=>shown(S,s.id));
  return vals.reduce((a,b)=>a+b,0)/vals.length;
}
function velocity(S){
  /* Mastery points gained in the last 7 days vs the 7 before.
     The baseline is the last reading at or before the window opens — sampling
     only points inside the window reads zero whenever nothing was logged in it. */
  const t=now();
  const at=(hist,when)=>{
    let v=null;
    for(const p of hist){ if(p.t<=when) v=p.m; else break; }
    return v;
  };
  const gain=(lo,hi)=>{
    let g=0;
    window.SKILLS.forEach(s=>{
      const hs=skillState(S,s.id).hist;
      if(!hs.length) return;
      const start = at(hs,lo);
      const end = at(hs,hi);
      if(end==null) return;
      g += end - (start==null ? 0 : start);
    });
    return g;
  };
  return {now:gain(t-7*DAY,t), prev:gain(t-14*DAY,t-7*DAY)};
}
function timeInvested(S){
  const ms=S.att.reduce((a,x)=>a+(x.ms||0),0);
  const ex=Object.values(S.ex||{}).reduce((a,e)=>a+(e.iters||[]).length*0,0);
  return ms;
}
function recommend(S){
  /* the single next action — what the dashboard leads with */
  const out=[];
  const d=dueList(S).length;
  const untested=window.SKILLS.filter(s=>!skillState(S,s.id).n).length;
  if(untested===window.SKILLS.length)
    out.push({k:'diagnostic', t:'Take the starting check', d:'24 questions, three from each of the eight areas. It sets your starting profile so everything after it is measured against something.', h:'#/practice/diagnostic'});
  if(d>0)
    out.push({k:'due', t:d+' item'+(d>1?'s':'')+' due for review', d:'Spaced repetition keeps mastery from decaying. This is the shortest useful session you can run.', h:'#/practice/due'});
  const w=weakest(S,3).filter(x=>skillState(S,x.s.id).n>0);
  if(w.length && w[0].m<70)
    out.push({k:'weak', t:'Drill your weakest skills', d:'Currently '+w.map(x=>x.s.n).join(', ')+'.', h:'#/practice/weak'});
  if(untested>0 && untested<window.SKILLS.length)
    out.push({k:'gap', t:untested+' skills still untested', d:'Untested is not the same as weak — you cannot tell which until you measure.', h:'#/skills'});
  const nextEx=readyExercise(S);
  if(nextEx)
    out.push({k:'ex', t:'Exercise: '+nextEx.t, d:nextEx.brief.slice(0,120)+'…', h:'#/exercises#'+nextEx.id});
  return out;
}
function readyExercise(S){
  return window.EXERCISES.find(e=>{
    const st=(S.ex||{})[e.id];
    if(st && st.iters && st.iters.length) return false;
    if(e.needs){ const p=(S.ex||{})[e.needs]; if(!p||!p.iters||!p.iters.length) return false; }
    return true;
  });
}
function exScore(e, iter){
  if(!iter || !iter.r) return null;
  const vals=e.rubric.map((_,i)=>iter.r[i]).filter(v=>typeof v==='number');
  if(!vals.length) return null;
  return Math.round(vals.reduce((a,b)=>a+b,0)/(e.rubric.length*3)*100);
}

return {get ITEMS(){return ITEMS;}, byItem, bySkill, SK, DAY, reinit,
  shown, levelOf, earned, nextBand, skillState, decayFactor,
  streakDetail, daysSinceActive, chapterProgress, currentChapter, resume, routeNext,
  partProgress,
  buildSession, grade, submit, justSeen, keepReason, soon, scheduleItem, srs, dueList, dueForecast,
  calibrationCurve, brier, overconfidence, CONF,
  accuracyByDay, streak, domainMastery, overall, velocity, timeInvested,
  weakest, recommend, readyExercise, exScore};
})();
