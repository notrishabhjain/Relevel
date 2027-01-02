/* ---------------- storage ---------------- */
const KEY='aifz2027';
const defaults=()=>({done:{},notes:{},grades:{},marks:{},later:{},pred:[],card:{},drill:{},
  read:{},     // book chapters read: file -> time (ticked by the book, or on the route page)
  steps:{},    // route steps ticked: step id -> time (src/data/route.mjs)
  appx:{},     // appendix A competency worksheet: 'row:col' -> 1
  tpl:{},      // Appendix C template copies: '<key>:<n>' -> {v,at,done}
  arts:{},     // Appendix B artifact tracker: '<n>' -> {s:0|1|2, where}
  /* v4.3 mastery, self-rated per unit (key = its number, e.g. '8.1') or per
     chapter (key = its id) where a chapter has no numbered units: 0 = not
     started, 1 = exposed, 2 = practiced, 3 = defended. Distinct from `sk`
     above, which is quiz-driven skill mastery with decay -- this is "have I
     actually done the work on this lesson", set by the learner, not derived
     from quiz answers. */
  mastery:{},
  known:{},    // chapters passed by their Check yourself quiz: id -> {at, score}
  smap:{},     // Appendix A study map: block index -> 1
  exit:{},     // final exit test: capability index -> 1
  railmore:false,   // the rest of the instruments, out of the way until wanted
  cp:{},       // inline checkpoint answers: predictions and written activities
  sittings:[],theme:null,lang:null,   // null = English; 'hi' = Hinglish
  /* tracker state */
  sk:{},      // per-skill mastery {m,n,ok,last,hist,peak}
  srs:{},     // per-item schedule {ease,ivl,reps,due,seen}
  att:[],     // attempt log
  cal:[],     // calibration log {t,c,k}
  sess:[],    // session log
  ex:{},      // exercise iterations
  proc:{},    // process runs
  /* hands-on in the page (src/pyrun.js, src/playground.js): your edits to a
     chapter's code, the cells you have run (so Restore can rebuild the session
     after a reload), your own cells per chapter, and the playground's runs.
     The API key is never in here: it stays in this browser (src/llm.js). */
  py:{}, play:{},
  tutor:{},   // the AI tutor's sessions, per chapter (src/tutor.js)
  pop:{},     // the day of the last question from earlier, shown without warning
  why:[],     // your own words about a question: {t, i, sk, x:'w' why you picked it | 'd' your defence, v, ok}
  ft:{},      // the final test: the run in progress, the best result and the last one (src/finaltest.js)
  seen:{}     // one-time notes already shown, such as the "new: learning by questions" card
});
let S=defaults();
/* A damaged backup or synced copy must not blank the pages: a part of the
   wrong shape is left out, and empty entries are dropped. */
function isMap(v){ return !!v&&typeof v==='object'&&!Array.isArray(v); }
function badParts(data){
  const d=defaults();
  return Object.keys(data||{}).filter(k=>k in d&&(Array.isArray(d[k])?!Array.isArray(data[k]):isMap(d[k])?!isMap(data[k]):false));
}
function sound(data){
  const out=Object.assign({},data), bad=badParts(out);
  bad.forEach(k=>{delete out[k];});
  Object.keys(out).forEach(k=>{
    const v=out[k];
    if(Array.isArray(v)) out[k]=v.filter(x=>x!=null);
    else if(isMap(v)) out[k]=Object.fromEntries(Object.entries(v).filter(([,x])=>x!==null));
  });
  return out;
}
let raw0=null;
try{const raw=localStorage.getItem(KEY); if(raw){raw0=JSON.parse(raw);S=Object.assign(S,sound(raw0));}}catch(e){}
/* A first visit: week 1 starts on the Monday of this week, not on the course's
   own date. A device that has synced before, or that holds any progress, keeps
   the dates it has; signing in later brings an older record's dates back. The
   same rule runs in src/progress.js for the plan, worksheet and book. */
try{
  const R0=window.ROUTE, synced=(JSON.parse(localStorage.getItem(KEY+':srv')||'null')||{}).version!=null;
  if(R0&&!S.routeStart&&!synced&&R0.isFresh(raw0)){
    S.routeStart=R0.mondayOf(R0.todayIST());
    localStorage.setItem(KEY,JSON.stringify(Object.assign({},raw0||{},{routeStart:S.routeStart})));
  }
}catch(e){}
/* Two routes (audit plan, Phase 3c): the full route and the Experienced one.
   window.ROUTE always shows the one this learner is on, so every page that
   reads its weeks and steps follows the choice without knowing about it. The
   ticks are the same either way: switching moves nothing but the list. */
const ROUTE_BASE=window.ROUTE;
function applyRoute(){
  if(!ROUTE_BASE||!ROUTE_BASE.routeOf) return;
  const r=ROUTE_BASE.routeOf(S);
  window.ROUTE=Object.assign({},ROUTE_BASE,{name:r.name,WEEKS:r.WEEKS,STEPS:r.STEPS,MONTHS:r.MONTHS,
    weekOf:(d,st)=>ROUTE_BASE.weekOf(d,st,r.WEEKS.length)});
}
applyRoute();
/* Totals come from the route (COUNTS, or the active route's own length), never typed by hand. */
const WK=s=>String(s).replace(/\{weeks\}/g,(window.ROUTE&&window.ROUTE.WEEKS||[]).length||'');
/* Carry older ticks into the route once. The first gentle start (20 Oct 2026)
   kept day ids under S.gentle, and the book kept its own list of chapters read;
   both now live in S.steps and S.read, the ones every page reads. */
function migrateTicks(T0){
  let moved=false;
  if(T0.gentle&&typeof T0.gentle==='object'){
    const B8='08-what-the-machine-is.html', B11='11-giving-instructions.html';
    const map={g1:['done','ch0'],g2:['steps','b:'+B8+'#1'],g3:['read',B8],g4:['steps','t:tokens'],g5:['steps','t:review-1'],
      g6:['read','09-the-first-conversation.html'],g7:['read','10-a-mind-with-no-memory.html'],g8:['steps','b:'+B11+'#1'],
      g9:['read',B11],g10:['steps','t:review-2'],g12:['read','12-knowing-whether-it-works.html'],g13:['steps','t:tenmsgs'],
      g14:['steps','t:tenmsgs'],g15:['steps','t:review-3'],g16:['read','13-sorting-and-summarising.html'],
      g17:['read','14-too-long-to-read-at-once.html'],g18:['read','15-finding-by-words.html'],g19:['read','16-finding-by-meaning.html'],
      g20:['steps','t:setup']};
    Object.keys(T0.gentle).forEach(k=>{const m=map[k],t=T0.gentle[k];if(!m||!t)return;
      T0[m[0]]=T0[m[0]]||{}; if(!T0[m[0]][m[1]]) T0[m[0]][m[1]]=typeof t==='number'?t:Date.now(); moved=true;});
    delete T0.gentle; moved=true;
  }
  if('path' in T0){ delete T0.path; moved=true; }
  if(window.MOVED&&window.MOVED.fix(T0)) moved=true;      // stories that changed their number (src/data/moved.mjs)
  /* Part V's units took their chapter's number (Dec 2026): unit 14.1 is now
     27.1, the chapter it sits in. A rating kept under the old number moves. */
  if(T0.mastery&&typeof T0.mastery==='object'&&!T0.unitsRenumbered){
    const U={8:21,9:22,10:23,11:24,12:25,13:26,14:27,15:28,16:29,17:30,18:31,19:32,20:33};
    Object.keys(T0.mastery).forEach(k=>{ const m=/^(\d+)\.(\d+)$/.exec(k); if(!m||!U[m[1]]) return;
      const nk=U[m[1]]+'.'+m[2]; if(T0.mastery[nk]==null) T0.mastery[nk]=T0.mastery[k]; delete T0.mastery[k]; });
    T0.unitsRenumbered=1; moved=true;
  }
  try{
    const old=JSON.parse(localStorage.getItem('aifz-book-read')||'null');
    if(Array.isArray(old)&&old.length){T0.read=T0.read||{};
      old.forEach(k=>{const f=String(k).split('/').pop(); if(/^\d\d-.*\.html$/.test(f)&&!T0.read[f]){T0.read[f]=Date.now();moved=true;}});
      localStorage.removeItem('aifz-book-read');}
  }catch(e){}
  return moved;
}
const migratedTicks=migrateTicks(S);
/* keep last session's state recoverable before this one writes over it */
try{window.SYNC&&window.SYNC.takeSessionBackup();}catch(e){}
let saveT, suspended=false, lastBody=null;
try{ const u=S.updatedAt; delete S.updatedAt; lastBody=JSON.stringify(S); S.updatedAt=u; }catch(e){}
if(migratedTicks) lastBody=null;              // write the carried-over ticks on the first save
/* After progress is replaced underneath us (import, restore, erase) the page is
   about to reload, and the in-memory copy is stale. Writing it on the way out —
   pagehide fires on reload — would silently undo the replacement. */
function suspend(){suspended=true;clearTimeout(saveT);saveT=null;}
function writeNow(){
  if(suspended)return;
  clearTimeout(saveT); saveT=null;
  /* updatedAt must mark a real change, not merely a write. Navigation and tab
     switches call this too, and bumping the clock on those made an idle device
     look newer than the server — which pushed stale progress over newer work. */
  const keep=S.updatedAt; delete S.updatedAt;
  const body=JSON.stringify(S);
  if(body===lastBody){ S.updatedAt=keep; return; }
  lastBody=body;
  S.updatedAt=Date.now();
  try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){
    /* quota or a browser blocking storage: tell the user rather than losing work silently */
    if(!writeNow._warned){writeNow._warned=true;
      console.warn('Progress could not be saved to this browser.',e);
      const b=document.getElementById('savewarn');
      if(b)b.hidden=false;}
    return;
  }
  if(window.ACCOUNT) window.ACCOUNT.onChange();
  if(window.SYNC){const c=window.SYNC.gh.config();
    if(c.auto&&c.token){clearTimeout(writeNow._push);
      writeNow._push=setTimeout(()=>{window.SYNC.gh.push().catch(()=>{});},20000);}}
}
function save(){clearTimeout(saveT);saveT=setTimeout(writeNow,250);}
if(migratedTicks) save();
/* The book and the plan tick S.read and S.steps from their own tabs. Take
   those ticks here too, so this tab's next save does not write over them. */
addEventListener('storage',e=>{
  if(e.key!==KEY||!e.newValue) return;
  let d; try{d=JSON.parse(e.newValue);}catch(err){return;}
  if(window.MOVED) window.MOVED.fix(d);
  const keep=S.updatedAt; delete S.updatedAt;
  const clean=JSON.stringify(S)===lastBody; S.updatedAt=keep;
  if(clean){ replace(d); }
  else { let ch=false;
    ['read','steps','done'].forEach(k=>{S[k]=S[k]||{};Object.keys(d[k]||{}).forEach(x=>{if(d[k][x]&&!S[k][x]){S[k][x]=d[k][x];ch=true;}});});
    if(ch) save(); }
  if(/^#\/(start|library)?$/.test(location.hash)||!location.hash) route();
});
/* A debounced write loses the last answer if the tab is closed or navigated
   within the debounce window, so flush on every way out. */
addEventListener('pagehide',()=>{writeNow();
  if(window.ACCOUNT)window.ACCOUNT.flush();
  if(window.SYNC)window.SYNC.pushOnExit();});
addEventListener('online',()=>{if(window.ACCOUNT)window.ACCOUNT.onChange(true);});
addEventListener('beforeunload',writeNow);
addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')writeNow();});
addEventListener('hashchange',writeNow);
/* views.js and engine.js read state through here */
/* Swap state contents in place — views and the engine hold a reference to S,
   so reassigning the binding would leave them pointing at the old object. */
function replace(data){
  const theme=S.theme;
  if(window.MOVED&&data) window.MOVED.fix(data);
  Object.keys(S).forEach(k=>{delete S[k];});
  Object.assign(S, defaults(), sound(data||{}));
  if(theme && !data.theme) S.theme=theme;
  suspended=false;
  const u=S.updatedAt; delete S.updatedAt; lastBody=JSON.stringify(S); S.updatedAt=u;
  try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}
}
window.STORE={get S(){return S;}, save, flush:writeNow, suspend, replace, badParts, KEY};
function flash(node){if(!node)return;node.classList.add('show');setTimeout(()=>node.classList.remove('show'),1400);}

/* ---------------- language ----------------

   The course is written in English. It can also be read in Hinglish — the
   English-Hindi mix people in Indian offices actually speak — because a
   familiar register lowers the effort of reading, and effort spent on the
   sentence is effort not spent on the idea.

   It is a lookup on the English string rather than a second copy of the
   curriculum: a line with no translation yet renders in English, so coverage
   can grow one paragraph at a time and nothing is ever missing from the page.
   Industry terms — token, prompt, retrieval, eval, latency — are deliberately
   left in English inside the translations. They are what the rest of the
   industry says, and translating them would teach a vocabulary nobody else
   uses. */
let Thit=0, Tmiss=0;
function T(s){
  if(s==null)return s;
  const w=x=>typeof x==='string'&&x.indexOf('{weeks}')>=0?WK(x):x;
  if(S.lang!=='hi')return w(s);
  const v=(window.HING||{})[String(s).trim()];
  if(v===undefined){ Tmiss++; return w(s); }
  Thit++; return w(v);
}
function Tl(list){ return (list||[]).map(T); }

/* ---------------- mastery (v4.3) ----------------
   Self-rated, per unit or per chapter, 0-3: not started / exposed / practiced
   / defended. Completion (S.done) says you read it. Mastery says how well you
   can actually use it -- a distinction this control exists to make visible
   rather than let "read" quietly stand in for "learned". One tap cycles it;
   there is nothing here to type, so it works the same on a phone as a laptop. */
const MASTERY_LABEL=['Not started','Exposed','Practiced','Defended'];
function masteryControl(key,hint){
  S.mastery=S.mastery||{};
  const wrap=h('div',{class:'mastery m'+(S.mastery[key]||0)});
  const btn=h('button',{class:'msbtn',type:'button'});
  const draw=()=>{
    const lvl=S.mastery[key]||0;
    wrap.className='mastery m'+lvl;
    btn.textContent=MASTERY_LABEL[lvl];
    btn.title=T('Mastery — tap to change')+': '+MASTERY_LABEL[lvl];
  };
  btn.addEventListener('click',()=>{
    S.mastery[key]=((S.mastery[key]||0)+1)%4;
    draw(); save();
  });
  draw();
  wrap.appendChild(h('span',{class:'mslbl',text:T('Mastery')}));
  wrap.appendChild(btn);
  if(hint) wrap.appendChild(h('span',{class:'mshint',text:T(hint)}));
  return wrap;
}
/* A chapter's own mastery summary: its units' average if it has any, else its
   single chapter-level rating. Used by the dashboard and the chapter header. */
function chapterMastery(c){
  const units=[];
  (c.story||[]).forEach(b=>{ if(Array.isArray(b)&&b[0]==='unit') units.push(b[1]); });
  S.mastery=S.mastery||{};
  if(units.length){
    const sum=units.reduce((a,u)=>a+(S.mastery[u]||0),0);
    return {level:sum/units.length, of:units.length, defended:units.filter(u=>(S.mastery[u]||0)===3).length};
  }
  const lvl=S.mastery[c.id]||0;
  return {level:lvl, of:1, defended:lvl===3?1:0};
}
window.chapterMastery=chapterMastery;
window.T=T;

