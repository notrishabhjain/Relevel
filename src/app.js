/* Engine: routing, rendering, persistence, and the stateful instruments
   (notebook, prediction ledger, red-mark map, glossary drill, system card). */
(function(){
const h=(t,a,c)=>{const e=document.createElement(t);
  if(a)for(const k in a){if(k==='html')e.innerHTML=a[k];else if(k==='text')e.textContent=a[k];
    else if(k.startsWith('on'))e.addEventListener(k.slice(2),a[k]);else e.setAttribute(k,a[k]);}
  if(c)(Array.isArray(c)?c:[c]).forEach(x=>{if(x)e.appendChild(typeof x==='string'?document.createTextNode(x):x);});
  return e;};
const $=(s,r)=>(r||document).querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));

/* Parts are data, so the numeral has to be computed rather than looked up in a
   list of three. */
const ROMAN=n=>['','I','II','III','IV','V','VI','VII','VIII','IX','X'][n]||String(n);
/* A part is looked up by its number, never by its position: the playbook's two
   lettered tracks sit either side of Parts I–V, so position and number no
   longer agree. A track is named "Track A", a part "Part III". */
const partOf=n=>(window.PARTS||[]).find(p=>p.n===n)||{};
const partName=n=>{const p=partOf(n);return (p.track?'Track ':'Part ')+(p.label||ROMAN(n));};
const partLabel=p=>(p.track?'Track ':'Part ')+(p.label||ROMAN(p.n));
const fmtMin=c=>c.minutes>=120?'~'+Math.round(c.minutes/60)+' h':'~'+c.minutes+' min';
/* "Your first API call: how a model answers" -> "Your first API call". The full
   title is on the chapter page and in the tooltip; the sidebar only needs the
   short name to find a place in a list of sixty-five. */
const shortTitle=t=>{const i=t.indexOf(':');return i>0?t.slice(0,i):t;};

/* Rebuilt from whatever content was loaded, before the first render. */
let CH=[];
const byId={};
let IDX=null;                     // command palette index, rebuilt with content
/* Chapter number to chapter id. Links used to be built as 'ch'+num, which
   only works while every id happens to be its number — it stopped being true
   the moment chapters were split (1.5 lives at ch15b, not ch1.5) and stopped
   again for Part V, where fourteen chapters carry the book's own ids. A link
   to a chapter that does not exist renders as a chip that goes nowhere, and
   nothing reports it. */
const byNum={};
/* Reading order, by position. Chapter numbers stopped being arithmetic when the
   playbook added A1–A8 before Chapter 1 and B1–B8 after Chapter 34, so "does
   this come before that" is answered by where a chapter sits, not by its
   number. */
const ORDER={};
const chHref=n=>byNum[n]?'#/ch/'+byNum[n].id:null;
window.CHHREF=chHref;
function bindContent(){
  CH = window.CHAPTERS ||
       (window.PARTS||[]).reduce((a,p)=>a.concat(window['PART'+p.n]||[]),[]);
  Object.keys(byId).forEach(k=>delete byId[k]);
  Object.keys(byNum).forEach(k=>delete byNum[k]);
  Object.keys(ORDER).forEach(k=>delete ORDER[k]);
  CH.forEach((c,i)=>{byId[c.id]=c; byNum[c.num]=c; ORDER[c.id]=i;});
  if(window.ENG && window.ENG.reinit) window.ENG.reinit();
  IDX=null;                       // command palette index is content-derived
}
bindContent();
window.BIND_CONTENT=bindContent;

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
  seen:{}     // one-time notes already shown, such as the "new: learning by questions" card
});
let S=defaults();
let raw0=null;
try{const raw=localStorage.getItem(KEY); if(raw){raw0=JSON.parse(raw);S=Object.assign(S,raw0);}}catch(e){}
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
  Object.keys(S).forEach(k=>{delete S[k];});
  Object.assign(S, defaults(), data||{});
  if(theme && !data.theme) S.theme=theme;
  suspended=false;
  const u=S.updatedAt; delete S.updatedAt; lastBody=JSON.stringify(S); S.updatedAt=u;
  try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}
}
window.STORE={get S(){return S;}, save, flush:writeNow, suspend, replace, KEY};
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

/* ---------------- block renderer ---------------- */
/* Where the blocks being rendered live, so a Python block can become a cell
   that remembers its edits and its place in the course. Null outside a page
   that runs code. */
let CTX=null;
/* A section added in Dec 2026 (src/data/whatsnew.mjs) is marked, and says what to do with it. */
const newSection=hd=>CTX&&window.WHATSNEW?window.WHATSNEW.sections.find(s=>s.ch===CTX.ch&&s.head===hd):null;
function newBar(ns){
  return h('div',{class:'newbar'},[
    h('p',{class:'nbdo'},[h('b',{text:T('Try it')+': '}),T(ns.do)]),
    h('p',{class:'nbact'},[
      h('a',{class:'sm',href:'#/tutor/'+ns.ch+'?topic='+encodeURIComponent(ns.head),text:T('Ask the tutor about this')+' \u2192'}),
      h('a',{class:'sm',href:'#/practice/skill/'+ns.skill,text:T('Practise this')+' \u2192'})])]);
}
const hashOf=s=>{ let x=5381; for(let i=0;i<s.length;i++) x=((x<<5)+x+s.charCodeAt(i))|0; return (x>>>0).toString(36); };
function blocks(list){
  const f=document.createDocumentFragment();
  (list||[]).forEach(b=>{
    const [k,...r]=b;
    if(k==='p')f.appendChild(h('p',{html:T(r[0])}));
    /* A section heading inside the story. Chapters were one unbroken stream of
       paragraphs; a reader who stops halfway finds their place by scanning
       headings, which is how every technical book is laid out. */
    else if(k==='h'){
      const hd=String(r[0]).replace(/<[^>]+>/g,''), ns=newSection(hd);
      f.appendChild(h('h3',{class:'sh'+(ns?' isnew':''),id:ns?window.WN.id(ns):null,'data-new':ns?T('New'):null,'data-sec':hd,html:T(r[0])}));
      if(ns) f.appendChild(newBar(ns));
    }
    else if(k==='key')f.appendChild(h('div',{class:'keyline',html:T(r[0])}));
    else if(k==='c')f.appendChild(h('div',{class:'callout'},[h('span',{class:'lbl',text:T(r[0])}),h('p',{html:T(r[1])})]));
    else if(k==='l')f.appendChild(h('ul',{class:'bul'},Tl(r[0]).map(i=>h('li',{html:i}))));
    else if(k==='n')f.appendChild(h('ol',{class:'num'},Tl(r[0]).map(i=>h('li',{html:i}))));
    /* Python runs here, in the page (src/pyrun.js); a template or a formula
       in the same monospace stays a plain block. */
    else if(k==='code'){
      const pm=viewMode()==='pm', py=window.PY&&window.PY.isPython(r[0]);
      /* PM view: the cell becomes Input -> What happens -> Output, with the
         real, runnable code folded under it (the visual-learning brief, P0-3). */
      const host=pm&&py?h('div',{class:'pmcode'}):f;
      if(CTX && window.PY && r[1]!=='local' && r[1]!=='read' && py){
        if(!CTX.bar){ CTX.bar=true; host.appendChild(window.PY.bar({files:CTX.files,noModel:CTX.noModel})); }
        const i=CTX.i++;
        host.appendChild(window.PY.cell(r[0],{key:CTX.ch+':'+hashOf(r[0]),ch:CTX.ch,i}));
      } else if(r[1]==='local'||r[1]==='read') host.appendChild(h('div',{class:'localcode'},[
          h('span',{class:'pytag',text:T(r[1]==='read'?'To read, not to run yet':'On your own computer')}),h('pre',{},h('code',{text:r[0]}))]));
      else host.appendChild(h('pre',{},h('code',{text:r[0]})));
      if(host!==f) f.appendChild(traceCard(r[0],host));
    }
    /* A free tool from elsewhere, shown inside the page rather than sent to in
       another window: ['embed', url, title, height]. The link under it is for
       a network that blocks the frame. */
    else if(k==='embed'){
      const fr=h('iframe',{src:r[0],title:r[1]||'',loading:'lazy',referrerpolicy:'no-referrer',
        allow:'clipboard-write',style:'height:'+(r[2]||600)+'px'});
      f.appendChild(h('figure',{class:'embed',id:/transformer-explainer/.test(r[0])?'explainer':null},[fr,h('figcaption',{},[h('span',{text:r[1]||''}),
        h('a',{href:r[0],target:'_blank',rel:'noopener',text:T('Open on its own')+' ↗'})])]));
    }
    /* A figure: an interactive diagram from src/figs.js, drawn once the page
       is on screen (it needs the width it will really have). Placed by
       FIGPLACE (src/data/figs-*.js) rather than typed into the chapter. */
    else if(k==='fig'){ if(window.FIGS&&window.FIGS.has(r[0])) f.appendChild(h('div',{class:'chfig','data-fig':r[0]})); }
    /* A practice sheet placed in the text, right where the steps use it:
       ['sheet', name]. The chapter then gets no second sheet at its end. */
    else if(k==='sheet'){ if(window.SHEETS&&CTX){ CTX.sheet=true; f.appendChild(window.SHEETS.panel(CTX.ch,r[0]||'Practice sheet')); } }
    /* The Connect panel and the Files panel, placed by content (the setup page). */
    else if(k==='connect'){ if(window.PLAYGROUND) f.appendChild(window.PLAYGROUND.connect()); }
    else if(k==='files'){ if(window.PY) f.appendChild(window.PY.filesPanel()); }
    else if(k==='x')f.appendChild(h('div',{class:'expect'},[h('div',{class:'tag',text:'expect'}),h('div',{html:T(r[0])})]));
    /* What to do when it does not work. Being stuck with a red error and no
       idea whether you broke something is where a beginner stops for good, so
       every code beat says in advance what is likely to go wrong, what it
       means, and that it is normal. Closed by default: it should be there when
       you need it and invisible when you do not. */
    else if(k==='snag'){
      const body=h('div',{class:'snagbody'},[h('dl',{},Tl(r[0]).flatMap((v,i)=>
        i%2===0?[h('dt',{html:v})]:[h('dd',{html:v})]))]);
      const d=h('details',{class:'snag'},[
        h('summary',{text:T('If it does not work')}),body]);
      f.appendChild(d);
    }
    else if(k==='tb'){
      const t=h('table');
      t.appendChild(h('thead',{},h('tr',{},Tl(r[0]).map(c=>h('th',{html:c})))));
      t.appendChild(h('tbody',{},r[1].map(row=>h('tr',{},Tl(row).map(c=>h('td',{html:c}))))));
      f.appendChild(h('div',{class:'tblwrap',tabindex:'0'},t));
    }
    /* The interactive blocks. A paragraph can teach a thing; only one of these
       can tell you whether you took it. They sit inline, where the idea was
       just explained, rather than being saved up for the end of the chapter. */
    else if(k==='q')f.appendChild(cpQuestion(r.flat()));
    else if(k==='pred')f.appendChild(cpPredict(r[0]));
    else if(k==='try')f.appendChild(cpTry(r[0]));
    else if(k==='lab'){const b=r[0]==='redmap'?redMapBlock():labBlock(r[0]); if(b)f.appendChild(b);}
    /* A hands-on unit, from v4.2 of the workbook.

       The applied chapters are now numbered sub-sections, and every one is a
       complete cycle rather than a paragraph with an exercise attached: what
       you are here to be able to do, the idea, the thing that proves it, the
       thing you build, the way you break it, the artifact you keep, the
       question you answer without notes, and what a PM does with it.

       The eight rows are deliberately all visible. Collapsing BREAK or
       ARTIFACT behind a disclosure is how they stop being done — and they
       are the two that separate this from a tutorial. */
    else if(k==='unit'){
      const u=r[2]||{};
      const row=(lbl,val,cls)=>val?h('div',{class:'urow'+(cls?' '+cls:'')},[
        h('span',{class:'ulbl',text:T(lbl)}),h('div',{class:'uval',html:T(val)})]):null;
      const sec=h('section',{class:'unit','data-sec':r[0]},[
        h('div',{class:'uhead'},[
          h('span',{class:'unum',text:r[0]}),
          h('h4',{html:T(r[1])})])]);
      /* Four steps, one at a time (the visual-learning brief, P0-5): what it
         is, what to do, what to keep, how to check. Every row stays in the
         page; only one step shows, and the step strip shows how far you are. */
      const groups=[
        ['Understand','\u25ce',[row('To be able to',u.goal,'ugoal'),row('Idea',u.idea)]],
        ['Do it','\u25b6',[row('Prove it',u.prove,'udo'),row('Build',u.build,'udo'),row('Break it',u.brk,'udo')]],
        ['Keep','\u25a3',[row('Keep',u.artifact,'ukeep'),row('As a PM',u.lens,'ulens')]],
        ['Check','\u2713',[row('Check yourself',u.check,'ucheck')]]].map(g=>[g[0],g[1],g[2].filter(Boolean)]).filter(g=>g[2].length);
      const tabs=h('div',{class:'utabs',role:'tablist'});
      const body=h('div',{class:'ubody'});
      const panels=groups.map(([,,rows],i)=>h('div',{class:'upanel',role:'tabpanel',hidden:i?'hidden':null},rows));
      const pick=i=>{ [...tabs.children].forEach((b,j)=>{ b.setAttribute('aria-selected',String(j===i)); b.classList.toggle('past',j<i); });
        panels.forEach((p,j)=>{ if(j===i) p.removeAttribute('hidden'); else p.setAttribute('hidden','hidden'); }); };
      groups.forEach(([name,icon],i)=>tabs.appendChild(h('button',{type:'button',role:'tab',class:'utab',onclick:()=>pick(i)},[
        h('span',{class:'uti',text:icon}),h('span',{text:T(name)})])));
      panels.forEach((p,i)=>{ if(i<panels.length-1) p.appendChild(h('button',{type:'button',class:'sm unext',onclick:()=>pick(i+1)},T('Next')+': '+T(groups[i+1][0])+' \u203a')); body.appendChild(p); });
      pick(0);
      sec.appendChild(tabs);
      sec.appendChild(body);
      sec.appendChild(masteryControl(r[0],'Read it (1) → built or checked it (2) → could defend it cold (3)'));
      f.appendChild(sec);
    }
    /* A hands-on beat, inline. The whole point is that it sits here, right
       after the idea it proves, rather than being saved up for a section at
       the end that a reader meets four concepts too late. */
    else if(k==='do'){
      const d=h('section',{class:'dostep'},[
        h('div',{class:'dohead'},[h('span',{class:'dotag',text:'do this'}),
          h('h4',{html:T(r[0])})])]);
      d.appendChild(h('div',{class:'dobody'},[blocks(r[1])]));
      f.appendChild(d);
    }
  });
  return f;
}

/* ---------------- never a dead end ----------------

   The single most common moment a reader gives up is meeting a word they do not
   know and having nowhere to go with it. So the first time a chapter uses a
   term that is defined anywhere in this book, the word itself becomes tappable:
   a plain-language definition appears in place, with the chapter that teaches it
   properly. Forward references are marked as such rather than hidden, because
   "you will build this in Chapter 7" is itself an answer — it tells you that not
   knowing it yet is expected rather than a gap in you. */

let TERMS=null;
function termIndex(){
  if(TERMS) return TERMS;
  const map=new Map();
  const add=(raw,def,ch)=>{
    /* "Model / LLM" and "Top-k (k)" name the same idea more than one way */
    String(raw).split(/\s*\/\s*/).forEach(part=>{
      const forms=[part.replace(/\s*\([^)]*\)\s*/g,' ').trim()];
      const paren=part.match(/\(([^)]+)\)/);
      if(paren) forms.push(paren[1].trim());
      forms.filter(f=>f.length>2).forEach(f=>{
        const k=f.toLowerCase();
        if(!map.has(k)) map.set(k,{term:f,def,ch});
      });
    });
  };
  (window.GLOSSARY||[]).forEach(([t,d,ch])=>add(t,d,ch));
  /* a chapter's own vocabulary list covers anything the glossary misses */
  (window.CHAPTERS||[]).forEach(c=>(c.words||[]).forEach(([t,d])=>{
    if(!map.has(String(t).toLowerCase())) add(t,d,c.num);
  }));
  TERMS=[...map.values()].sort((a,b)=>b.term.length-a.term.length);
  return TERMS;
}

let popEl=null;
function closeTerm(){ if(popEl){popEl.remove();popEl=null;} }
document.addEventListener('click',e=>{ if(popEl && !popEl.contains(e.target) && !e.target.closest('.term')) closeTerm(); });
document.addEventListener('keydown',e=>{ if(e.key==='Escape') closeTerm(); });

function openTerm(btn,entry,here){
  closeTerm();
  const ahead = entry.ch && here && entry.ch > here;
  popEl=h('div',{class:'termpop'},[
    h('div',{class:'termhead'},[
      h('strong',{text:entry.term}),
      entry.ch?h('a',{class:'termch',href:chHref(entry.ch)||'#/glossary',
        text:(ahead?'you build this in ':'explained in ')+'Chapter '+entry.ch}):null]),
    h('p',{html:T(entry.def)}),
    ahead?h('p',{class:'termahead',
      text:'You are not meant to know this yet. Carry the one-line version and keep going.'}):null,
    h('button',{class:'sm',onclick:closeTerm},'Got it')]);
  btn.appendChild(popEl);
  /* keep it on screen on a narrow phone */
  const r=popEl.getBoundingClientRect();
  if(r.right>innerWidth-8) popEl.style.left=Math.max(8-btn.getBoundingClientRect().left,-r.width+60)+'px';
}

const SKIP_TERMS=new Set(['PRE','CODE','BUTTON','A','TEXTAREA','INPUT','DT','SUMMARY','H3']);
/* Enough marks that nothing goes unexplained, few enough that a paragraph still
   reads as prose rather than as a field of links. */
const PER_BLOCK=4;
/* `seen` is shared across a whole chapter, so a term is marked once — enough to
   be discoverable, not so often the page looks like a minefield. */
function markTerms(root, seen, here){
  const terms=termIndex();
  if(!terms.length) return root;
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{
    acceptNode(n){
      if(!n.nodeValue||n.nodeValue.length<3) return NodeFilter.FILTER_REJECT;
      for(let p=n.parentNode;p&&p!==root;p=p.parentNode)
        if(SKIP_TERMS.has(p.nodeName)||(p.classList&&p.classList.contains('noterm')))
          return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }});
  const targets=[];
  while(walker.nextNode()) targets.push(walker.currentNode);
  const esc=t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const button=(entry,word)=>{
    /* data-pic carries the term's everyday comparison, for the section picture (figs.js enhance) */
    const btn=h('button',{class:'term',type:'button',title:'What does this mean?','data-pic':String(T(entry.def)||'').replace(/<[^>]+>/g,''),
      onclick:e=>{e.stopPropagation();
        if(btn.querySelector('.termpop')) closeTerm(); else openTerm(btn,entry,here);}},word);
    return btn;
  };
  targets.forEach(node=>{
    const text=node.nodeValue;
    const marks=[];
    for(const entry of terms){
      if(marks.length>=PER_BLOCK) break;
      const k=entry.term.toLowerCase();
      if(seen.has(k)) continue;
      /* Prose says "tokens" and "chunks"; the glossary lists the singular. */
      const plural=entry.term.length>3&&!/s$/i.test(entry.term)?'s?':'';
      const m=new RegExp('\\b'+esc(entry.term)+plural+'\\b','i').exec(text);
      if(!m) continue;
      const start=m.index, end=start+m[0].length;
      /* terms are sorted longest first, so a longer phrase claims its span
         before a word inside it can */
      if(marks.some(x=>start<x.end&&end>x.start)) continue;
      marks.push({start,end,entry,word:m[0]});
      seen.add(k);
    }
    if(!marks.length) return;
    marks.sort((a,b)=>a.start-b.start);
    const frag=document.createDocumentFragment();
    let pos=0;
    marks.forEach(mk=>{
      if(mk.start>pos) frag.appendChild(document.createTextNode(text.slice(pos,mk.start)));
      frag.appendChild(button(mk.entry,mk.word));
      pos=mk.end;
    });
    if(pos<text.length) frag.appendChild(document.createTextNode(text.slice(pos)));
    node.parentNode.replaceChild(frag,node);
  });
  return root;
}

/* ---------------- inline checkpoints ---------------- */
function lastAttempt(id){
  for(let i=S.att.length-1;i>=0;i--) if(S.att[i].i===id) return S.att[i];
  return null;
}
function cpHead(kind, note){
  return h('div',{class:'cphead'},[h('span',{class:'cpk',text:kind}),
    note?h('span',{class:'cpn',text:note}):null]);
}

/* A real question from the bank, asked here. Same engine as a drill: it moves
   mastery, schedules its own review, and records how sure you were. */
function cpQuestion(ids){
  const box=h('div',{class:'cp'});
  box.appendChild(cpHead('checkpoint', ids.length>1?ids.length+' questions':'counts towards your mastery'));
  ids.forEach(id=>box.appendChild(qSlot(id)));
  return box;
}
function qSlot(id){
  const slot=h('div',{class:'qslot'});
  function draw(force){
    slot.innerHTML='';
    const it=window.ENG&&window.ENG.byItem[id];
    if(!it){slot.appendChild(h('p',{class:'dim',text:'Question '+id+' is not in the bank.'}));return;}
    const shown=force?null:S.cp['shown:'+id];
    if(shown && !lastAttempt(id)){
      slot.appendChild(h('div',{class:'qdone'},[
        h('div',{class:'qparked'},[
          h('span',{class:'pill',text:shown.skipped?'parked for later':'answer shown'}),
          h('span',{text:shown.skipped
            ? 'You set this aside. It is not a gap in your record — it will come back.'
            : 'Shown rather than answered, so nothing was scored against you.'})]),
        h('div',{class:'qstem qsm',html:it.stem}),
        shown.skipped?null:h('div',{class:'why'},[
          h('span',{class:'lbl',text:it.type==='judge'?'Model answer':'Why'}),
          h('p',{html:it.type==='judge'?it.ans:(it.why||'')})]),
        h('button',{class:'sm',onclick:()=>{delete S.cp['shown:'+id];save();draw(true);
          updateProgress();refreshCpBars();}},'Try it properly now')]));
      return;
    }
    const a=force?null:lastAttempt(id);
    if(a){
      slot.appendChild(h('div',{class:'qdone'},[
        h('div',{class:'qmeta'},[
          h('span',{class:'pill '+(a.k?'ok':'red'),text:a.k?'answered · correct':'answered · missed'}),
          h('span',{class:'dim',style:'font-size:.75rem',text:relTime(a.t)})]),
        h('div',{class:'qstem qsm',html:it.stem}),
        h('div',{class:'why'},[h('span',{class:'lbl',text:it.type==='judge'?'Model answer':'Why'}),
          h('p',{html:it.type==='judge'?it.ans:(it.why||'')})]),
        h('button',{class:'sm',onclick:()=>draw(true)},'Ask me again')]));
      return;
    }
    const card=window.VIEWS.questionCard(it,{inline:true,
      onSettled:()=>{updateProgress();refreshCpBars();}});
    slot.appendChild(card);
    /* The way out that is not the close button.

       Being stuck on a question is the moment people leave, and the only thing
       that reliably prevents it is somewhere else to go that is still inside
       the app. Neither of these is scored: being shown a worked answer is not
       the same as claiming you knew it, so mastery is untouched and the
       question comes back later, which is what you would want anyway. */
    const stuck=h('div',{class:'stuck'},[h('span',{class:'stucklbl',text:'Stuck?'})]);
    const note=h('p',{class:'stucknote'});
    stuck.append(
      h('button',{class:'sm',onclick:()=>{
        S.cp['shown:'+id]={v:'shown',at:Date.now()};
        if(window.ENG.scheduleItem) window.ENG.scheduleItem(S,id,2);   // resurface soon
        save();
        card.querySelectorAll('button,input,textarea').forEach(x=>x.disabled=true);
        card.appendChild(h('div',{class:'why'},[
          h('span',{class:'lbl',text:it.type==='judge'?'Model answer':'The answer, and why'}),
          h('p',{html:it.type==='judge'?it.ans:(it.why||'')})]));
        stuck.querySelectorAll('button').forEach(b=>b.remove());
        note.textContent='Shown, not scored — your mastery is untouched. It will come back in a day or two, and you will probably have it then.';
        updateProgress(); refreshCpBars();
      }},'Show me the answer'),
      h('button',{class:'sm',onclick:()=>{
        S.cp['shown:'+id]={v:'parked',skipped:true,at:Date.now()};
        save(); draw();
        updateProgress(); refreshCpBars();
      }},'Park it and move on'),
      note);
    slot.appendChild(stuck);
  }
  draw();
  return slot;
}

/* Predict, then look. Writing a number down before you see the answer is what
   turns reading into a measurement of your own intuition — and the gap between
   the two is the thing worth knowing. */
function cpPredict(o){
  const box=h('div',{class:'cp cp-pred'});
  function draw(){
    box.innerHTML='';
    box.appendChild(cpHead('predict','commit before you look'));
    box.appendChild(h('div',{class:'prose cpq',html:T(o.ask)}));
    const cur=S.cp[o.id];
    if(cur&&cur.v!=null){
      box.appendChild(h('div',{class:'cpans'},[
        h('span',{class:'lbl',text:'You predicted'}),h('p',{text:cur.v})]));
      box.appendChild(h('div',{class:'why'},[
        h('span',{class:'lbl',text:'What actually happens'}),h('p',{html:T(o.reveal)})]));
      if(o.then)box.appendChild(h('p',{class:'prose cpthen',html:T(o.then)}));
      /* A narrower question, from the reveal. A tutor asks the next, smaller
         question rather than a bigger one; the answer comes after you try. */
      if(o.ladder&&o.ladder.length){
        const lad=h('div',{class:'ladder'},[h('span',{class:'lbl',text:T('A narrower question')})]);
        const step=i=>{
          if(i>=o.ladder.length) return;
          const q=o.ladder[i];
          const ta=h('textarea',{rows:2,placeholder:T('Your answer in a sentence')});
          const show=h('button',{class:'sm',type:'button',disabled:'true'},T('Show a strong answer'));
          ta.addEventListener('input',()=>{show.disabled=ta.value.trim().length<8;});
          show.addEventListener('click',()=>{ta.disabled=true;show.remove();
            lad.appendChild(h('div',{class:'why'},[h('p',{html:T(q[1])})]));step(i+1);});
          lad.append(h('p',{class:'prose cpq',html:T(q[0])}),ta,show);
        };
        step(0);
        box.appendChild(lad);
      }
      box.appendChild(h('button',{class:'sm',onclick:()=>{delete S.cp[o.id];save();draw();refreshCpBars();}},
        'Predict again'));
      return;
    }
    const inp=o.short
      ? h('input',{type:'text',placeholder:T(o.ph)||'Your prediction'})
      : h('textarea',{rows:3,placeholder:T(o.ph)||'Your prediction — one line is enough'});
    const go=h('button',{class:'primary',disabled:'true',onclick:()=>{
      S.cp[o.id]={v:inp.value.trim(),at:Date.now()};save();draw();updateProgress();refreshCpBars();}},
      'Commit prediction');
    inp.addEventListener('input',()=>{go.disabled=inp.value.trim().length<1;});
    box.append(inp,go);
  }
  draw();
  return box;
}

/* One question from earlier in the course, at the end of a lesson, with no
   notice beforehand: what you can still do cold is what you know. At most one
   a day. It is never from the chapter you are in, and a miss lowers the score
   (and so the level) like any other answer. */
function popQuiz(c,onDone){
  const eng=window.ENG, V=window.VIEWS;
  if(!eng||!V||!V.questionCard) return null;
  S.pop=S.pop||{};
  const day=new Date().toISOString().slice(0,10);
  if(S.pop.day===day) return null;
  const here=new Set(!c?[]:(window.SKILLS||[]).filter(s=>(s.ch||[]).some(x=>String(x)===String(c.num))).map(s=>s.id));
  const mcq=i=>i.type==='mcq'&&!here.has(i.sk);
  let pool=eng.dueList(S).filter(mcq);
  if(!pool.length){
    const tested=(window.SKILLS||[]).filter(s=>!here.has(s.id)&&eng.skillState(S,s.id).n>0)
      .sort((a,b)=>eng.shown(S,a.id)-eng.shown(S,b.id));
    for(const s of tested){ const its=(eng.bySkill[s.id]||[]).filter(mcq); if(its.length){ pool=[its[Math.floor(Math.random()*its.length)]]; break; } }
  }
  if(!pool.length) return null;
  pool.sort((a,b)=>((S.srs[a.id]||{}).due||0)-((S.srs[b.id]||{}).due||0));
  return h('section',{class:'popquiz'},[
    h('span',{class:'cplbl',text:T('A question from earlier')}),
    h('p',{class:'dim small',text:T('No warning, on purpose. What you can still do cold is what you know.')}),
    V.questionCard(pool[0],{inline:true,showSkill:false,onAnswered:()=>{S.pop={day};save();if(onDone)onDone();}})]);
}

window.POPQ={ask:popQuiz, doneToday:()=>(S.pop||{}).day===new Date().toISOString().slice(0,10)};

/* A small piece of work, done here, kept. Not graded — the point is that you
   produced something rather than recognised something. */
function cpTry(o){
  const box=h('div',{class:'cp cp-try'});
  function draw(){
    box.innerHTML='';
    box.appendChild(cpHead('your turn', o.mins?('~'+o.mins+' min'):null));
    box.appendChild(h('div',{class:'prose cpq',html:T(o.task)}));
    const cur=S.cp[o.id]||{};
    const ta=h('textarea',{rows:o.rows||4,placeholder:T(o.ph)||'Write it here'});
    ta.value=cur.v||'';
    const saved=h('span',{class:'saved',text:'saved'});
    let t=null;
    ta.addEventListener('input',()=>{
      clearTimeout(t);
      t=setTimeout(()=>{S.cp[o.id]={v:ta.value,at:Date.now()};save();flash(saved);
        gate();updateProgress();refreshCpBars();},400);
    });
    box.appendChild(ta);
    const row=h('div',{class:'cprow'});
    const rev=h('button',{class:'sm',onclick:()=>{
      rev.remove();
      box.appendChild(h('div',{class:'why'},[
        h('span',{class:'lbl',text:'What a strong answer contains'}),h('p',{html:T(o.after)})]));
    }},'Show what a strong answer contains');
    function gate(){
      const enough=(ta.value||'').trim().length>=(o.min||15);
      rev.disabled=!enough;
      rev.title=enough?'':'Write your own answer first — that is the whole exercise.';
    }
    if(o.after){row.appendChild(rev);gate();}
    row.appendChild(saved);
    box.appendChild(row);
  }
  draw();
  return box;
}

function relTime(t){
  const s=Math.floor((Date.now()-t)/1000);
  if(s<3600)return Math.max(1,Math.floor(s/60))+' min ago';
  if(s<86400)return Math.floor(s/3600)+' h ago';
  return Math.floor(s/86400)+' d ago';
}

/* Every interactive block in a chapter, and how many are behind you. */
function cpWalk(c){
  const out=[];
  const scan=list=>(list||[]).forEach(b=>{
    if(!Array.isArray(b))return;
    if(b[0]==='q')b.slice(1).flat().forEach(id=>out.push({k:'q',id}));
    else if(b[0]==='pred'||b[0]==='try')out.push({k:b[0],id:b[1].id});
  });
  scan(c.story);
  (c.handson||[]).forEach(st=>scan(st.b));
  return out;
}
function cpProgress(c){
  const all=cpWalk(c);
  const done=all.filter(x=>x.k==='q'
    ? (!!lastAttempt(x.id) || !!S.cp['shown:'+x.id])
    : !!(S.cp[x.id]&&String(S.cp[x.id].v||'').trim())).length;
  return {total:all.length, done};
}
let cpBars=[];
function refreshCpBars(){ cpBars.forEach(f=>{try{f();}catch(e){}}); }

function labBlock(key){
  const L=(window.LABS||{})[key]; if(!L)return null;
  const body=h('div',{class:'labbody'});
  const box=h('div',{class:'lab'},[
    h('div',{class:'labhead'},[h('span',{class:'k',text:L.k||'lab'}),h('h4',{text:T(L.title)})]),body]);
  box.dataset.lab=key;          /* so a duplicate on one page is detectable */
  box.id='lab-'+key;
  try{L.render(body);}catch(e){body.appendChild(h('p',{class:'dim',text:'Lab unavailable.'}));}
  if(L.note)body.appendChild(h('p',{class:'labnote',html:T(L.note)}));
  return box;
}

/* ---------------- PM view and Code view ----------------
   A non-coding PM reads a cell as what goes in, what happens and what comes
   out. The steps are worked out from the code itself (which calls it makes,
   what it prints), so every cell in the course gets one without hand-writing
   75 chapters of summaries. The code stays one click away, still runnable.
   PM view is the default on the Experienced route; Code view elsewhere. */
function viewMode(){ return S.view==='pm'||S.view==='code'?S.view:(S.route==='experienced'?'pm':'code'); }
window.VIEWMODE=viewMode;
const TRACE_RULES=[
  [/chat\.completions\.create|responses\.create|messages\.create|\bask\(|\bchat\(/, 'Sends a message to the model and gets its reply'],
  [/embeddings\.create|\bembed\(/, 'Turns text into lists of numbers (embeddings)'],
  [/cosine|np\.dot|similarity/, 'Scores how alike two pieces of text are'],
  [/rerank/i, 'Re-orders the results with a second, sharper check'],
  [/sorted\(|\.sort\(|argsort|heapq/, 'Ranks the results, best first'],
  [/\bre\.(search|findall|sub|match|compile)/, 'Finds patterns in the text with a regular expression'],
  [/json\.loads|model_validate|pydantic|BaseModel/, 'Reads the reply as structured data and checks its shape'],
  [/tiktoken|\.encode\(|count_tokens|len\(.*token/, 'Counts tokens, the pieces the model reads'],
  [/time\.(time|perf_counter)/, 'Times how long each step takes'],
  [/def chunk|chunk_text|chunker|\.split\(\s*["']\\n/, 'Cuts long text into smaller pieces'],
  [/tools\s*=|tool_calls|function_call/, 'Lets the model ask for a tool, then runs it'],
  [/\bwhile\b|max_steps|max_turns/, 'Repeats in a loop until a stopping rule is met'],
  [/\braise\b|\bassert\b/, 'Stops with an error when a rule is broken'],
  [/csv|read_csv|open\(/, 'Reads data from a file'],
  [/sum\(|mean\(|\/\s*len\(/, 'Works out a score or an average'],
  [/\bfor\b.+\bin\b/, 'Does the same thing for each item in a list']];
function traceOf(src){
  const code=String(src||''), lines=code.split('\n');
  const inputs=[], does=[], outs=[];
  for(const ln of lines){
    const m=ln.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(\[|\{|"|'|\d|f"|f')/);
    if(m&&!/^[A-Z_]+$/.test(m[1])&&inputs.length<3&&!inputs.includes(m[1])) inputs.push(m[1]);
    const d=ln.match(/^def\s+([A-Za-z_][A-Za-z0-9_]*)/); if(d&&does.length<6) does.push(['def',d[1]]);
  }
  TRACE_RULES.forEach(([re,say])=>{ if(re.test(code)&&does.filter(x=>x[0]==='say').length<3) does.push(['say',say]); });
  for(const m of code.matchAll(/print\(\s*f?["']([^"'{]{3,60})/g)){ const t=m[1].replace(/[:=\s]+$/,'').trim(); if(t&&outs.length<3&&!outs.includes(t)) outs.push(t); }
  return {inputs,does,outs,prints:/print\(/.test(code)};
}
function traceCard(src,codeHost){
  const t=traceOf(src);
  const col=(cls,lbl,items)=>h('div',{class:'trc '+cls},[h('span',{class:'trl',text:lbl}),h('ul',{class:'plain'},items.map(x=>h('li',{},x)))]);
  const say=t.does.filter(x=>x[0]==='say').map(x=>T(x[1]));
  const defs=t.does.filter(x=>x[0]==='def').map(x=>h('span',{},[T('Sets up a helper called')+' ',h('code',{text:x[1]})]));
  const ins=t.inputs.length?t.inputs.map(n=>h('span',{},[T('Values you can change')+': ',h('code',{text:n})])):[T('What the cells above prepared')];
  const outs=t.outs.length?t.outs.map(o=>h('span',{},[T('Shows')+': \u201c'+o+'\u2026\u201d'])):[t.prints?T('Prints what it found'):T('Gets things ready for the next cell')];
  const det=h('details',{class:'pmfold'},[h('summary',{text:T('View or run the Python code')}),codeHost]);
  return h('div',{class:'trace'},[
    h('div',{class:'trrow'},[col('in',T('Input'),ins),h('span',{class:'trarrow','aria-hidden':'true',text:'\u2192'}),
      col('mid',T('What happens'),defs.concat(say.length?say:[T('Runs a few lines of Python')])),h('span',{class:'trarrow','aria-hidden':'true',text:'\u2192'}),
      col('out',T('Output'),outs)]),det]);
}
function applyView(){
  const m=viewMode(); document.body.classList.toggle('pmview',m==='pm');
  const b=document.getElementById('viewbtn');
  if(b){ b.querySelectorAll('.vgo').forEach((x,i)=>x.classList.toggle('on',(i===0)===(m==='pm'))); b.setAttribute('aria-label',T(m==='pm'?'PM view is on: code is folded into pictures':'Code view is on: every Python cell is open')); }
}
window.APPLY_VIEW=applyView;

/* ---------------- figures in chapters ----------------
   Each chapter's diagrams are listed in FIGPLACE (src/data/figs-*.js) with a
   place: 'h:N' after the first paragraph under the Nth heading, 'key' after
   the key line, 'top' after the first paragraph. Keeping them out of the
   chapter text means a figure can be moved without touching the prose. */
function withFigs(c,skipFirst){
  const st=(c.story||[]).slice(), P0=(window.FIGPLACE||{})[c.id];
  if(!P0||!window.FIGS) return st;
  const P=skipFirst?P0.filter(x=>x[0]!==skipFirst):P0;
  const isA=(b,k)=>Array.isArray(b)&&b[0]===k;
  const at=rule=>{
    let from=0;
    if(rule==='key'){ const i=st.findIndex(b=>isA(b,'key')); if(i>=0) return i+1; }
    const m=/^h:(\d+)$/.exec(rule||'');
    if(m){ let n=0; for(let i=0;i<st.length;i++) if(isA(st[i],'h')&&++n===+m[1]){ from=i+1; break; } }
    for(let i=from;i<st.length;i++){ if(isA(st[i],'h')&&i>from) return i; if(isA(st[i],'p')) return i+1; }
    return st.length;
  };
  P.map(([id,rule],j)=>[id,at(rule),j]).sort((a,b)=>b[1]-a[1]||b[2]-a[2]).forEach(([id,i])=>st.splice(i,0,['fig',id]));
  (INLINE[c.id]||[]).filter(([k])=>window.LABS&&window.LABS[k]).map(([k,rule])=>[k,at(rule)]).sort((a,b)=>b[1]-a[1]).forEach(([k,i])=>st.splice(i,0,['lab',k]));
  return st;
}
window.withFigs=withFigs;
/* The opener: the chapter's first figure, moved to the top, and its first lab
   named with a link down to it. Every chapter has at least one figure. */
/* The simulators and decision tools from the visual-learning brief (src/labs2.js):
   FEATURED opens the chapter (above the fold, in place of its first figure,
   which then stays in the text); INLINE adds one more inside the text, placed
   like a figure. */
const FEATURED={ch115:'ttftrace',ch15:'routesim',ch10c:'ctxbudget',ch11r:'aclpipe',ch13a:'packetflow',ch14p:'mcpa2a',ch17o:'oteltree',
  c1:'raci',c2:'spikegates',c4:'archtree',c6:'incidentclock',ch185:'tco',ch19:'escalator',ch20:'confui'};
const INLINE={ch11r:[['packetflow','h:2']]};
function featuredLab(c){ const k=FEATURED[c.id]; return k&&window.LABS&&window.LABS[k]?k:null; }
function openerFig(c){
  if(featuredLab(c)) return null;
  const P=(window.FIGPLACE||{})[c.id];
  return P&&P.length&&window.FIGS&&window.FIGS.has(P[0][0])?P[0][0]:null;
}
function openerOf(c){
  const feat=featuredLab(c);
  if(feat){ const b=labBlock(feat); if(!b) return null;
    return h('section',{class:'opener oplabbed'},[
      h('div',{class:'ophead'},[h('span',{class:'oplbl',text:'\u25b6 '+T('Try it')}),
        h('span',{class:'dim',text:T('Move the controls and watch what changes.')})]),b]); }
  const fig=openerFig(c); if(!fig) return null;
  const labs=[];
  const scan=b=>{ if(!Array.isArray(b)) return; if(b[0]==='lab') labs.push(b[1]); else if(b[0]==='do') (b[2]||[]).forEach(scan); };
  (c.story||[]).forEach(scan);
  const lab=labs.find(k=>window.LABS&&window.LABS[k]);
  return h('section',{class:'opener'},[
    h('div',{class:'ophead'},[h('span',{class:'oplbl',text:'\u25b6 '+T('Try it')}),
      h('span',{class:'dim',text:T('Step through the picture.')})]),
    h('div',{class:'chfig','data-fig':fig}),
    lab?h('a',{class:'oplab',href:'#lab-'+lab,text:T('Then try the lab')+': '+T(window.LABS[lab].title)+' \u2193'}):null]);
}

/* ---------------- chapter page ---------------- */
function sectionHead(idx,title,time){
  return h('div',{class:'parthead'},[h('span',{class:'idx',text:idx}),h('h2',{text:T(title)}),
    time?h('span',{class:'t',text:time}):null]);
}

/* Where this chapter sits in the course, with a way out: back to the map, and
   to the chapters either side. The reader is always told which part they are
   in, how far through it, and how to get to the next thing, without opening
   the sidebar. */
/* The reading edition lives beside the app on the hosted site (book/). The
   single-file build and the artifact have no such folder, so they never offer
   the link; the hosted build is recognisable by its web manifest. */
function bookHere(){
  return !!(window.BOOK&&document.querySelector('link[rel="manifest"]'));
}
function bookEntry(id){
  return bookHere()?window.BOOK.chapters[id]||null:null;
}
/* Readers who have the app in Hinglish are sent to the Hinglish edition. */
function bookBase(){
  return S.lang==='hi'&&window.BOOK.hiBase?window.BOOK.hiBase:window.BOOK.base;
}
function chapterTrail(c){
  const part=partOf(c.part), inPart=CH.filter(x=>x.part===c.part);
  const i=CH.indexOf(c), prev=CH[i-1], next=CH[i+1];
  const story=bookEntry(c.id);
  return h('nav',{class:'chtrail','aria-label':T('Where you are in the course')},[
    h('a',{href:'#/library',text:T('The course map')}),
    h('span',{class:'sep',text:'/'}),
    h('a',{href:'#/library#part-'+c.part,text:partName(c.part)+' \u00b7 '+T(part.title)}),
    h('span',{class:'sep',text:'/'}),
    h('span',{class:'here',text:T('chapter')+' '+(inPart.indexOf(c)+1)+' '+T('of')+' '+inPart.length}),
    h('span',{class:'sp'}),
    story?h('a',{class:'tnav story',href:bookBase()+story.file,title:story.n?T('The same ideas, told as Story')+' '+story.n+': '+story.title:story.title,text:'\u275d '+T('Read it as a story')}):null,
    prev?h('a',{class:'tnav',href:'#/ch/'+prev.id,title:prev.num+'. '+T(prev.title),text:'\u2190 '+T('Previous')}):null,
    next?h('a',{class:'tnav',href:'#/ch/'+next.id,title:next.num+'. '+T(next.title),text:T('Next')+' \u2192'}):null]);
}
/* Check yourself (audit plan, Phase 3a). A learner who already knows a basics
   chapter answers a short quiz instead of reading it. At the pass mark the
   chapter can be marked known, which also marks it done, so every progress
   count and the route treat it the same as a chapter read. Below the pass
   mark, the quiz names the parts of the chapter behind each miss, and each
   name scrolls to that part. Answers are kept, so the result survives a
   reload; nothing here is scored into the question bank. */
function selfCheck(c){
  const sc=c.selfcheck, items=sc.items||[], key='self:'+c.id, refresher=sc.kind==='refresher';
  /* Refresher (Phase 3b): a Track A or B chapter for someone who has done the
     job before. Its pass also opens the chapter on one page, which always has
     a section on what changes when AI is involved, so an experienced PM who
     passes on old habits still meets the new ones. */
  const summary=()=>sc.summary?h('div',{class:'scsum'},[
    h('h4',{text:T('This chapter on one page')}),
    h('ul',{},(sc.summary.core||[]).map(x=>h('li',{html:T(x)}))),
    h('h4',{text:T('What changes when AI is involved')}),
    h('ul',{class:'scai'},(sc.summary.ai||[]).map(x=>h('li',{html:T(x)})))]):null;
  S.known=S.known||{};
  const box=h('details',{class:'selfcheck'});
  box.appendChild(h('summary',{},[h('span',{text:T(refresher?'Refresher: already know this chapter?':'Already know this? Check yourself')}),
    h('span',{class:'pill',style:'margin-left:auto',text:items.length+' '+T('questions')})]));
  const body=h('div',{class:'scbody'});
  box.appendChild(body);
  const goSec=see=>{
    const el=see?[...document.querySelectorAll('[data-sec]')].find(x=>x.getAttribute('data-sec')===see):document.querySelector('.chead');
    if(el) el.scrollIntoView({behavior:'smooth',block:'start'});
  };
  const seeName=see=>!see?T('The opening of the chapter'):/^\d+(\.\d+)*$/.test(see)?T('Unit')+' '+see:T(see);
  function draw(){
    body.innerHTML='';
    const rec=S.cp[key];
    if(S.known[c.id]){
      body.appendChild(h('div',{class:'scres ok'},[
        h('span',{class:'pill ok',text:T('Known: you passed the check')+' · '+S.known[c.id].score+'/'+items.length}),
        h('button',{class:'sm',onclick:()=>{delete S.known[c.id];S.done[c.id]=false;save();updateProgress();draw();}},T('Unmark'))]));
      if(refresher) body.appendChild(summary());
      return;
    }
    body.appendChild(h('p',{class:'dim',text:T(refresher?'Pass mark 80%. Some questions ask what changes when AI is involved. If you pass, you get this chapter on one page and can mark it as known.':'Pass mark 80%. If you pass, you can mark this chapter as known and move on. If not, the check names the parts to read.')}));
    const picks=rec&&rec.ans?rec.ans.slice():items.map(()=>-1);
    items.forEach((it,i)=>{
      const q=h('fieldset',{class:'scq'},[h('legend',{},[h('span',{html:(i+1)+'. '+T(it.q)}),
        it.ai?h('span',{class:'scaitag',text:T('What changes with AI')}):null])]);
      it.opts.forEach((o,j)=>{
        const id='sc-'+c.id+'-'+i+'-'+j;
        const inp=h('input',{type:'radio',name:'sc-'+c.id+'-'+i,id,value:String(j)});
        if(picks[i]===j) inp.checked=true;
        if(rec&&rec.ans) inp.disabled=true;
        inp.addEventListener('change',()=>{picks[i]=j;});
        const lab=h('label',{for:id,class:'scopt'+(rec&&rec.ans?(j===it.a?' right':picks[i]===j?' wrong':''):'')},[inp,h('span',{html:' '+T(o)})]);
        q.appendChild(lab);
      });
      if(rec&&rec.ans&&picks[i]!==it.a) q.appendChild(h('p',{class:'scwhy'},[h('b',{text:T('Why')+': '}),h('span',{html:T(it.why)})]));
      body.appendChild(q);
    });
    if(!rec||!rec.ans){
      const msg=h('p',{class:'dim scmsg'});
      body.appendChild(h('div',{class:'scact'},[h('button',{class:'sm on sccheck',onclick:()=>{
        if(picks.some(x=>x<0)){msg.textContent=T('Answer every question first.');return;}
        const score=items.filter((it,i)=>picks[i]===it.a).length;
        S.cp[key]={ans:picks.slice(),score,at:Date.now()};save();draw();}},T('Check my answers')),msg]));
      return;
    }
    const pass=rec.score>=Math.ceil((sc.pass||0.8)*items.length-1e-9);
    const res=h('div',{class:'scres '+(pass?'ok':'red')},[
      h('p',{},[h('b',{text:T('Your score')+': '+rec.score+' / '+items.length})])]);
    if(pass){
      res.appendChild(h('p',{text:T('You passed. This chapter can count as done.')}));
      if(refresher) res.appendChild(summary());
      res.appendChild(h('button',{class:'sm on scknown',onclick:()=>{
        S.known[c.id]={at:Date.now(),score:rec.score};
        if(!S.done[c.id]){S.done[c.id]=true;S.sittings.push({ch:c.id,at:Date.now()});}
        save();updateProgress();draw();}},T('Mark this chapter as known')));
    } else {
      const seen=[...new Set(items.filter((it,i)=>rec.ans[i]!==it.a).map(it=>it.see||''))];
      res.appendChild(h('p',{text:T('Not yet. Read these parts, then try again:')}));
      res.appendChild(h('ul',{class:'scsee'},seen.map(see=>h('li',{},h('button',{type:'button',class:'linkish',onclick:()=>goSec(see),text:seeName(see)})))));
    }
    res.appendChild(h('button',{class:'sm scagain',onclick:()=>{delete S.cp[key];save();draw();}},T('Try again')));
    body.appendChild(res);
  }
  draw();
  return box;
}

/* Which route fits you (audit plan, Phase 3c). A twelve-question starting
   check, drawn from the chapters' own quizzes: seven on the product side and
   five on the basics. At 10 of 12 (80%, the course's pass mark everywhere) it
   suggests the Experienced route; below, the full one. The learner chooses,
   and can switch at any time: ticks, known chapters and notes never move. */
const START_CHECK=[['a2',1],['a3',0],['a5',0],['a6',1],['a7',1],['b1',0],['b3',1],
  ['a1g',2],['a4s',2],['chpy',1],['ch8f',1],['ch8f',3]];
function routeHours(name){
  const C0=(ROUTE_BASE&&ROUTE_BASE.COUNTS||{}).routes||{}, r=name==='experienced'?C0.experienced:C0.full;
  const n=name==='experienced'?(ROUTE_BASE.EXP_WEEKS||[]).length:(ROUTE_BASE.WEEKS||[]).length;
  return {weeks:n, avg:(r&&r.hours||{}).avg, max:(r&&r.hours||{}).max};
}
function routeLine(name){
  const x=routeHours(name);
  return T(name==='experienced'?'Experienced route: {n} weeks, about {avg} hours a week (the busiest week is about {max}).':'Full route: {n} weeks, about {avg} hours a week (the busiest week is about {max}).')
    .replace('{n}',x.weeks).replace('{avg}',x.avg).replace('{max}',x.max);
}
function routePicker(){
  const box=h('section',{class:'routepick',id:'routepick'});
  const key='start-check';
  let openCheck=false;
  function setRoute(name){
    if(name==='experienced') S.route='experienced'; else delete S.route;
    save(); applyRoute(); updateProgress(); route();
  }
  function draw(){
    box.innerHTML='';
    const cur=S.route==='experienced'?'experienced':'full';
    box.appendChild(h('h2',{class:'sec',text:T('Which route fits you?')}));
    box.appendChild(h('p',{class:'dim',text:T('Both routes end with the same project and the same proof. The Experienced route is for people who have done product work before: the product chapters become short refresher quizzes.')}));
    box.appendChild(h('div',{class:'rpopts'},['full','experienced'].map(n=>h('div',{class:'rpopt'+(cur===n?' on':'')},[
      h('p',{class:'rpline',text:routeLine(n)+' '+T("That is the course itself. Extra practice, reviews and the plan's parking lot are on top, and up to you.")}),
      cur===n?h('span',{class:'pill ok',text:T('Your route')})
        :h('button',{class:'sm rpuse rpuse-'+n,onclick:()=>setRoute(n)},T(n==='experienced'?'Use the Experienced route':'Use the Full route'))]))));
    box.appendChild(h('p',{class:'dim small',text:T('You can switch at any time. Your ticks, known chapters and notes stay as they are.')}));
    const items=START_CHECK.map(([id,i])=>{const c=byId[id];return c&&c.selfcheck?c.selfcheck.items[i]:null;}).filter(Boolean);
    const rec=S.cp[key];
    const det=h('details',{class:'selfcheck startcheck'});
    if(rec||openCheck) det.open=true;
    det.addEventListener('toggle',()=>{openCheck=det.open;});
    det.appendChild(h('summary',{},[h('span',{text:T('Not sure? Take the starting check')}),
      h('span',{class:'pill',style:'margin-left:auto',text:items.length+' '+T('questions')})]));
    const body=h('div',{class:'scbody'});
    det.appendChild(body);
    const picks=rec?rec.ans.slice():items.map(()=>-1);
    items.forEach((it,i)=>{
      const q=h('fieldset',{class:'scq'},[h('legend',{html:(i+1)+'. '+T(it.q)})]);
      it.opts.forEach((o,j)=>{
        const id='stc-'+i+'-'+j;
        const inp=h('input',{type:'radio',name:'stc-'+i,id,value:String(j)});
        if(picks[i]===j) inp.checked=true;
        if(rec) inp.disabled=true;
        inp.addEventListener('change',()=>{picks[i]=j;});
        q.appendChild(h('label',{for:id,class:'scopt'+(rec?(j===it.a?' right':picks[i]===j?' wrong':''):'')},[inp,h('span',{html:' '+T(o)})]));
      });
      body.appendChild(q);
    });
    if(!rec){
      const msg=h('p',{class:'dim scmsg'});
      body.appendChild(h('div',{class:'scact'},[h('button',{class:'sm on stcheck',onclick:()=>{
        if(picks.some(x=>x<0)){msg.textContent=T('Answer every question first.');return;}
        const score=items.filter((it,i)=>picks[i]===it.a).length;
        S.cp[key]={ans:picks.slice(),score,at:Date.now()};save();draw();}},T('Check my answers')),msg]));
    } else {
      const exp=rec.score>=Math.ceil(0.8*items.length-1e-9);
      body.appendChild(h('div',{class:'scres '+(exp?'ok':'')},[
        h('p',{},[h('b',{text:T('Your score')+': '+rec.score+' / '+items.length})]),
        h('p',{class:'stsuggest',text:T(exp?'We suggest the Experienced route. You already know most of the product side and the basics.':'We suggest the Full route. It teaches the product side and the basics properly before the AI half.')}),
        h('button',{class:'sm scagain',onclick:()=>{delete S.cp[key];save();draw();}},T('Try again'))]));
    }
    box.appendChild(det);
  }
  draw();
  return box;
}
window.ROUTE_PICKER=routePicker;

/* The learner home's one progress bar (audit plan, Phase 5.1): steps done on
   your route, counting app chapters finished, book chapters read, and the
   tasks and look-backs ticked on the worksheet, the plan or the route. The
   book, the plan and the worksheet show the same number in their signpost
   (src/progress.js), from the same rule (route.mjs progressOf). */
function routeProgress(){ const R=window.ROUTE; return R&&R.progressOf?R.progressOf(S,R.STEPS):null; }
function progressText(r){ return T('{n} of {of} steps done').replace('{n}',r.done).replace('{of}',r.total); }
function progressCard(){
  const R=window.ROUTE; if(!R||!R.progressOf) return null;
  const r=R.progressOf(S,R.STEPS);
  const part=(cls,label,x,href)=>h('a',{class:'hpart '+cls,href},[
    h('b',{text:x.d+' / '+x.n}),h('span',{text:T(label)})]);
  const hi=S.lang==='hi';
  const box=h('section',{class:'homeprog','aria-label':T('Your progress')},[
    h('div',{class:'hprow'},[
      h('h2',{class:'sec',text:T('Your progress')}),
      h('span',{class:'hpn',text:T('{n} of {of} steps done').replace('{n}',r.done).replace('{of}',r.total)})]),
    h('div',{class:'hpbar',role:'progressbar','aria-valuemin':'0','aria-valuemax':String(r.total),'aria-valuenow':String(r.done)},
      h('i',{style:'width:'+r.pct+'%'})),
    h('div',{class:'hparts'},[
      part('hp-ch','App chapters finished',r.chapters,'#/library'),
      r.book.n?part('hp-book','Book chapters read',r.book,bookHere()?bookBase():(hi?'/book/hi/':'/book/')):null,
      part('hp-task','Tasks and look-backs ticked',r.tasks,hi?'/worksheet/hi/':'/worksheet/')]),
    h('p',{class:'dim small',text:T('One bar for the whole course. The book, the plan and the worksheet show the same number at the top.')})]);
  if(R.name!=='experienced'&&R.TRACKC_WEEKS){
    const tc=R.progressOf(S,R.TRACKC_WEEKS.flatMap(w=>w.steps));
    box.appendChild(h('p',{class:'dim small hptc'},[T('Two optional delivery chapters')+': '+T('{n} of {of} steps done').replace('{n}',tc.done).replace('{of}',tc.total)+' ',
      h('a',{href:'#/start#trackc',text:T('See them')+' →'})]));
  }
  return box;
}
window.PROGRESS_CARD=progressCard;

/* One step at a time (the learner's own request, Nov 2026): the home opens on
   the step you are on and nothing else. One button opens it; another marks it
   done and shows the next, with an Undo in case it was pressed by mistake.
   The rest of the home (progress, route picker, skill tracker, the parts) is
   one click away under "See the whole course", and that choice is kept. */
let focusUndo=null;
function stepKey(x){ return x.kind==='chapter'?['done',x.ch]:x.kind==='read'?['read',x.book]:['steps',x.id]; }
function stepTitle(x){ const hi=S.lang==='hi'; return x.kind==='chapter'?x.num+'. '+T(x.title):(hi&&x.titleHi?x.titleHi:T(x.title)); }
window.STEP_TITLE=stepTitle;
/* The home is this week as a trail (Dec 2026, src/trail.js): one stop per step
   of the week your next step is in, each worked in place (what you will be
   able to do, the chapter's picture, a warm-up question or your guess first),
   with one button to open it and one to say it is done. Future weeks and the
   chapter outline stay behind "See the whole course". */
function trailInfo(st){
  if(st.kind==='read'){ const b=((window.BOOK||{}).list||[]).find(x=>x.file===st.book);
    return b?{blurb:S.lang==='hi'&&b.summaryHi?b.summaryHi:b.summary}:{}; }
  if(st.kind!=='chapter'||!byId[st.ch]) return {};
  const c=byId[st.ch], o={};
  if(c.concept) o.blurb=T(c.concept);
  const keep=(c.plan&&c.plan.artifact)||(c.capstone&&c.capstone.title); if(keep) o.keep=T(keep);
  const ask=c.ask||(window.ASK||{})[c.id]; if(ask) o.ask=ask.map(q=>T(q));
  if((c.takeaway||[]).length) o.goals=c.takeaway.slice(0,4).map(t=>T(t));
  { const nw=window.WN?window.WN.of(c.id):[]; if(nw.length) o.fresh=nw.map(s=>({h:T(s.head),d:T(s.do),href:'#/ch/'+c.id+'#'+window.WN.id(s)})); }
  const f=((window.FIGPLACE||{})[c.id]||[])[0]; if(f) o.fig=f[0];
  const all=(window.ENG&&window.ENG.ITEMS)||[], ids=(c.story||[]).filter(b=>Array.isArray(b)&&b[0]==='q').flatMap(b=>b.slice(1).flat());
  const mcq=ids.map(id=>all.find(i=>i.id===id)).filter(i=>i&&i.type==='mcq'&&typeof i.ans==='number'&&Array.isArray(i.opts)).sort((x,y)=>x.diff-y.diff);
  const sc=c.selfcheck&&(c.selfcheck.items||[])[0];
  if(mcq.length) o.quiz={q:T(mcq[0].stem),opts:mcq[0].opts.map(x=>T(x)),a:mcq[0].ans,why:T(mcq[0].why)};
  else if(sc&&Array.isArray(sc.opts)&&typeof sc.a==='number') o.quiz={q:T(sc.q),opts:sc.opts.map(x=>T(x)),a:sc.a,why:T(sc.why)};
  else { const pb=(c.story||[]).find(b=>Array.isArray(b)&&b[0]==='pred'); if(pb&&pb[1]&&pb[1].ask) o.pred={ask:T(pb[1].ask),reveal:T(pb[1].reveal)}; }
  return o;
}
/* The Today page (Dec 2026, "make it welcoming"): a hello, how far you have
   come in two chips, this week as a slim strip with one "Up next" card and
   one big button, and where the course is taking you. The full trail with
   goals and pictures stays on the worksheet; the lesson has all of it too. */
function greeting(){ const h=new Date().getHours(); return T(h<5?'Good evening':h<12?'Good morning':h<17?'Good afternoon':'Good evening'); }
/* The story start (Dec 2026, "make it visually engaging, with proper storytelling"):
   the Today page opens like the first page of a story. A drawn scene says where the
   story is and gives one line of it, with one button to carry on and the five people
   in it; the cast is introduced on a first visit; the book's parts are a winding road
   below, done ones ticked, yours lit, and a tap on any part tells what happens there. */
function firstLine(t){ const m=String(t||'').replace(/\s+/g,' ').trim().match(/^.{12,200}?[.!?](\s|$)/); return m?m[0].trim():String(t||''); }
const PART_ICONS=['target','chip','search','tool','shield','gear','rocket'];
function storyParts(R){
  const B=window.BOOK||{}, secs=(B.sections||[]).filter(x=>x.from<48), list=B.list||[], hi=S.lang==='hi';
  /* the part you are in: the one holding the first story on your route you have not read */
  const nextRead=(R.STEPS||[]).find(x=>x.kind==='read'&&!R.stepDone(x,S)&&(list.find(b=>b.file===x.book)||{}).n>0);
  const nn=nextRead?(list.find(b=>b.file===nextRead.book)||{}).n:null;
  const cur=nn?Math.max(0,secs.findIndex(x=>nn>=x.from&&nn<=x.to)):secs.length-1;
  return {cur,parts:secs.map((x,i)=>{ const first=list.find(b=>b.n===x.from)||{};
    return {n:i+1,title:hi&&x.titleHi?x.titleHi:T(x.title),blurb:hi&&x.blurbHi?x.blurbHi:x.blurb||'',
      hook:firstLine(hi&&first.summaryHi?first.summaryHi:first.summary),icon:PART_ICONS[i]||'book'}; })};
}
function storyHero(R,nx,sp,href){
  const TR=window.TRAIL, hi=S.lang==='hi', U=TR.STORY[hi?'hi':'en'], pr=R.progressOf(S,R.STEPS), fresh=pr.done===0;
  const sd=window.ENG&&window.ENG.streakDetail?window.ENG.streakDetail(S):{days:0}, total=(R.WEEKS||[]).length, mins=nx&&nx.mins?nx.mins:10;
  const box=h('header',{class:'shero'}), p=sp.parts[sp.cur]||{}, fill=(t,o)=>t.replace(/\{(\w+)\}/g,(_,k)=>o[k]);
  const cfg={lang:hi?'hi':'en',fresh};
  if(!nx){ Object.assign(cfg,{kicker:fill(U.partOf,{n:sp.parts.length,m:sp.parts.length}),title:U.finTitle,lead:U.fin,cta:{label:U.finCta,href:'#/certificate'}}); }
  else if(fresh){ Object.assign(cfg,{kicker:fill(U.premiseKick,{p:sp.parts.length,w:total,m:mins}),title:U.premiseTitle,lead:U.premise,
    cta:{label:U.start,href,cls:'fopen'},meta:U.next+': '+stepTitle(nx),castId:'story-cast',chips:[TR.chip('bolt',T('Start your streak today'),'fstreak')]}); }
  else Object.assign(cfg,{kicker:greeting()+' · '+fill(U.partOf,{n:sp.cur+1,m:sp.parts.length}),title:p.title,lead:p.blurb||p.hook,
    cta:{label:U.cont,href,cls:'fopen'},meta:U.next+': '+stepTitle(nx)+' · ~'+mins+' min',
    chips:[TR.chip('bolt',sd.days?'<b>'+sd.days+'</b> '+(sd.days>1?T('days in a row'):T('day in a row')):T('Start your streak today'),'fstreak'),
      TR.chip('map',T('Week {w} of {n}').replace('{w}',nx.week).replace('{n}',total))]});
  TR.hero(box,cfg);
  return box;
}
function storyMapBox(R,sp){
  const TR=window.TRAIL, hi=S.lang==='hi', U=TR.STORY[hi?'hi':'en'];
  const box=h('section',{class:'smap storymap','aria-label':U.mapLabel});
  TR.map(box,{lang:hi?'hi':'en',label:U.mapLabel,count:T('Part {n} of {m}').replace('{n}',sp.cur+1).replace('{m}',sp.parts.length),
    stops:sp.parts.map((x,i)=>({n:x.n,kind:U.part,title:x.title,hook:x.blurb||x.hook,icon:x.icon,state:i<sp.cur?'done':i===sp.cur?'now':'next',href:'#/library#part-'+x.n})),
    end:'<b>'+T('By week {n}').replace('{n}',(R.WEEKS||[]).length)+':</b> '+T('Ship it, and get the job')});
  return box;
}
function focusCard(){
  const R=window.ROUTE; if(!R||!R.nextStep) return null;
  S.steps=S.steps||{}; S.read=S.read||{};
  const hi=S.lang==='hi', box=h('section',{class:'focus','aria-label':T('What to study now')});
  const tbox=h('div',{class:'ftrail',id:'home-trail'});
  const draw=()=>{
    box.innerHTML='';
    const nx=R.nextStep(S), sp=storyParts(R), fresh=R.progressOf(S,R.STEPS).done===0;
    box.appendChild(storyHero(R,nx,sp,nx?R.stepHref(nx,hi).replace(/^\/app\/(#\/)/,'$1'):''));
    if(fresh&&nx){ const c=h('section',{class:'scast',id:'story-cast'}); window.TRAIL.cast(c,hi?'hi':'en'); box.appendChild(c); }
    if(!nx){ box.appendChild(storyMapBox(R,sp)); }
    else {
      const wk=(R.WEEKS||[]).find(w=>w.n===nx.week)||{n:nx.week,steps:[nx]};
      const stops=wk.steps.map(st=>({id:st.id,kind:['chapter','read','try'].includes(st.kind)?st.kind:'look',title:stepTitle(st),mins:st.mins,
        what:st.what?T(st.what):'',done:R.progressOf(S,[st]).done===1,href:R.stepHref(st,hi).replace(/^\/app\/(#\/)/,'$1'),st}));
      box.appendChild(tbox);
      window.TRAIL.mount(tbox,{lang:hi?'hi':'en',compact:true,week:{n:wk.n,title:T(wk.title||''),why:T(wk.why||wk.job||''),ship:T(wk.ship||'')},stops,
        info:x=>trailInfo(x.st),goClass:'fopen',doneClass:'fdone',
        onDone:(x,on)=>{
          const key=stepKey(x.st); S[key[0]]=S[key[0]]||{};
          if(on){ S[key[0]][key[1]]=key[0]==='done'?true:Date.now(); if(key[0]==='done') S.sittings.push({ch:x.st.ch,at:Date.now()}); }
          else if(key[0]==='done') S.done[key[1]]=false; else delete S[key[0]][key[1]];
          save(); updateProgress(); draw(); }});
      box.appendChild(storyMapBox(R,sp));
    }
    /* a path chosen on #/paths: one line, with its next chapter */
    const P=S.path&&window.PATHS&&pathOf(S.path);
    if(P){ const st=pathStats(P);
      box.appendChild(h('p',{class:'fpath'},[h('b',{text:T('Your path')+': '}),T(P.title)+' \u00b7 '+st.done+'/'+st.cs.length+' ',
        st.next?h('a',{href:'#/ch/'+st.next.id,text:T('Next')+': '+st.next.num+'. '+shortTitle(T(st.next.title))+' \u2192'}):h('span',{text:T('Path complete')})])); }
    /* which route this is, and the way to change it (the picker is on the whole-course view) */
    box.appendChild(h('p',{class:'dim small froute'},[routeLine(S.route==='experienced'?'experienced':'full')+' ',
      h('a',{href:'#/#routepick',onclick:()=>{S.homeAll=true;save();}},T('Change route')+' →'),' \u00b7 ',
      h('a',{href:'#/paths'},T('Paths by goal')+' →'),' \u00b7 ',
      h('a',{href:'#/offline'},T('Use it offline')+' →')]));
  };
  draw();
  return box;
}
window.FOCUS_CARD=focusCard;
window.HOME_ALL=v=>{ if(v===undefined) return !!S.homeAll; if(v) S.homeAll=true; else delete S.homeAll; save(); route(); };

function renderChapter(c){
  const w=h('div',{class:'wrap'});
  CTX={ch:c.id,i:0,bar:false,files:true,noModel:!!c.noModel};
  const part=partOf(c.part);
  cpBars=[];                       // stale refreshers from the last chapter
  w.appendChild(chapterTrail(c));
  w.appendChild(h('header',{class:'chead'},[
    h('div',{class:'eyebrow'},[h('span',{text:partName(c.part)+' · '+T(part.title)}),
      h('span',{class:'dot'}),
      /* The playbook's chapters are measured in hours of work, not minutes of
         reading, and saying "one sitting" of a 14-hour chapter is a lie. */
      h('span',{text:c.minutes>=120?'~'+Math.round(c.minutes/60)+' hours':'~'+c.minutes+' min'}),
      h('span',{class:'dot'}),h('span',{text:T(c.minutes>=120?'Several sittings':'One sitting')})]),
    h('div',{class:'chnum',text:String(c.num).padStart(2,'0')}),
    h('h1',{text:T(c.title)}),
    /* on a phone the summary shows three lines; a tap shows the rest */
    h('p',{class:'concept',text:T(c.concept),onclick:e=>e.currentTarget.classList.toggle('open')}),
    h('a',{class:'tutorchip',href:'#/tutor/'+c.id,text:T('Learn this chapter by questions, with an AI tutor')+' \u2192'})]));
  { const nw=window.WN?window.WN.of(c.id):[];
    if(nw.length) w.appendChild(h('section',{class:'newhere','aria-label':T('New in this chapter')},[
      h('span',{class:'cplbl',text:T('New in this chapter')}),
      h('ul',{},nw.map(s=>h('li',{},[h('a',{href:'#/ch/'+c.id+'#'+window.WN.id(s),text:T(s.head)}),h('span',{class:'dim small',text:' \u00b7 '+T(s.do)})])))])); }
  /* where you are in the machine: the hop, the pass, and why the idea exists.
     Useful context, so it waits in "More about this chapter" (Dec 2026 UX audit). */
  if(window.ATLASUI){ const ap=window.ATLASUI.pill(c); if(ap) w.appendChild(h('div',{class:'atlasline'},[ap])); }
  /* Play first, read second: the chapter's first picture opens it, before any
     long prose, with its lab one tap away (the visual-learning brief, Dec 2026). */
  { const op=openerOf(c); if(op) w.appendChild(op); }
  if(SYNTH_FIRST.has(c.id)) w.appendChild(synthBanner());
  /* Where this chapter sits on the route, and what the route asks of it. */
  if(window.ROUTE){
    const rs=window.ROUTE.STEPS.find(x=>x.ch===c.id);
    if(rs){
      const bk=window.BOOK&&window.BOOK.chapters[c.id];
      w.appendChild(h('div',{class:'routeline'},[
        h('span',{class:'lbl',text:T('Your route')}),
        h('span',{class:'pt',text:T('Week')+' '+rs.week+(rs.firstPass&&rs.mins<=30?' \u00b7 '+T('first pass, about 20 minutes: read it and answer the boxes. The Build it section is optional.'):' \u00b7 ~'+fmtMins(rs.mins))}),
        h('span',{class:'go'},[
          h('a',{href:'#/start#week-'+rs.week,text:T('See the week')+' \u2192'}),
          bk?h('a',{href:(S.lang==='hi'?'/book/hi/':'/book/')+bk.file,text:T('The story')+(bk.n?': '+T('Story')+' '+bk.n:'')+' \u2192'}):null,
          h('a',{href:planBase()+'#w'+rs.week,text:T('In the plan')+' \u2192'})]),
        /* why this chapter comes now: what the week builds on, and what it adds */
        ((window.ROUTE.WEEKS[rs.week-1]||{}).why||(window.ROUTE.WEEKS[rs.week-1]||{}).job)?h('details',{class:'rwhyd'},[
          h('summary',{text:T('Why this comes now, and what it is for')}),
          (window.ROUTE.WEEKS[rs.week-1]||{}).why?h('p',{class:'rwhy'},[h('b',{text:T('Why now')+': '}),
            h('span',{text:T(window.ROUTE.WEEKS[rs.week-1].why)})]):null,
          (window.ROUTE.WEEKS[rs.week-1]||{}).job?h('p',{class:'rwhy'},[h('b',{text:T('For the job')+': '}),
            h('span',{text:T(window.ROUTE.WEEKS[rs.week-1].job)})]):null]):null]));
    }
  }

  /* Which stage of the project this chapter belongs to, with a way to see the
     whole project. The capstone below is a question about that stage. */
  const ps=stageOfChapter(c.id);
  if(ps) w.appendChild(h('a',{class:'projline',href:'#/project#stage-'+ps.id},[
    h('span',{class:'lbl',text:T('Your project')}),
    h('span',{class:'pt',text:T('Bharat Privacy Guard')+' · '+T('Stage')+' '+ps.n+'/'+ps.total+' — '+T(ps.title)}),
    h('span',{class:'go',text:T('See the whole project')+' →'})]));

  if(c.selfcheck) w.appendChild(selfCheck(c));

  /* "Before this / You are here / Next": the v4.3 chapter graph, kept
     separate from the richer prose "Prerequisites" section below — this is
     the two-second version, prerequisites[]/nextUnits[] resolved straight to
     chips, no explanation attached. Mobile-first on purpose: a strip of
     chips, not a graph. */
  {
    const before=(c.prerequisites||[]).map(id=>byId[id]).filter(Boolean);
    const after=(c.nextUnits||[]).map(id=>byId[id]).filter(Boolean);
    if(before.length||after.length){
      const trail=h('nav',{class:'chaintrail','aria-label':T('Chapter sequence')});
      if(before.length) trail.appendChild(h('div',{class:'chainrow'},[
        h('span',{class:'chainlbl',text:T('Before this')}),
        h('div',{class:'chiprow'},before.map(b=>h('a',{class:'chip',href:'#/ch/'+b.id,
          text:b.num+'. '+T(b.title)})))]));
      trail.appendChild(h('div',{class:'chainrow hererow'},[
        h('span',{class:'chainlbl',text:T('You are here')}),
        h('span',{class:'chip done',text:c.num+'. '+T(c.title)})]));
      if(after.length) trail.appendChild(h('div',{class:'chainrow'},[
        h('span',{class:'chainlbl',text:T('Next')}),
        h('div',{class:'chiprow'},after.map(a=>h('a',{class:'chip',href:'#/ch/'+a.id,
          text:a.num+'. '+T(a.title)})))]));
      w.appendChild(trail);
    }
  }

  /* What you will be able to do, before you start. The same list closes the
     chapter as "You can now"; stating it at the top is what every technical
     book does, because a reader who knows where a chapter is going can tell
     when they have got there. */
  if((c.takeaway||[]).length){
    w.appendChild(h('section',{class:'learn'},[
      h('span',{class:'cplbl',text:T('In this chapter')}),
      h('ul',{class:'plain'},c.takeaway.map(t=>h('li',{html:T(t)})))]));
  }
  /* What you keep (Dec 2026, from the outside audit: every lesson ends in an
     artifact you keep). The chapter's own artifact, or its project task. */
  {
    const keep=(c.plan&&c.plan.artifact)||(c.capstone&&c.capstone.title);
    if(keep) w.appendChild(h('p',{class:'keepline'},[
      h('span',{class:'keepic',html:window.FIGS&&window.FIGS.iconSvg?window.FIGS.iconSvg('doc','keepsvg'):''}),
      h('span',{},[h('b',{text:T('You keep')+': '}),h('span',{html:T(keep)})])]));
  }

  /* The lab-first plan, from v4.1 of the workbook.

     The edition's whole argument is that you open the notebook before you
     read, not after: predict, build, break, keep the artifact, and know what
     you have to be able to do before the chapter counts as finished. It sits
     above the prerequisites because it is what you do first, and it is
     deliberately terse — five lines you can act on, not a summary.

     English-only for now, by request, so it is not part of the translated
     walk. */
  if(c.plan){
    /* Every line here goes through the translator like the rest of the
       chapter. It did not at first, so the plan stayed in English on a
       translated page — which reads as the language switch half-working. */
    const rows=[[T('Lab first'),c.plan.first],[T('Build'),c.plan.build],
                [T('Break'),c.plan.brk],[T('Artifact'),c.plan.artifact],
                [T('Exit gate'),c.plan.gate]].filter(r=>r[1]);
    if(rows.length){
      const pl=h('section',{class:'plan'});
      pl.appendChild(h('div',{class:'planhead'},[
        h('span',{class:'cplbl',text:T('Before you read')}),
        h('span',{class:'dim',style:'font-size:.78rem',
          text:T('open the notebook first — the reading is here to explain what you just watched happen')})]));
      pl.appendChild(h('dl',{class:'planlist'},rows.flatMap(([k,v])=>[
        h('dt',{text:k}),h('dd',{html:T(v)})])));
      w.appendChild(pl);
    }
  }

  /* What this chapter stands on.

     A word you do not know announces itself; a concept you missed three
     chapters ago does not — the sentence still parses, so you read on and
     understand a little less each paragraph until the whole thing feels like it
     was written for somebody else. Naming the load-bearing ideas up front makes
     losing the thread visible, and going back a normal move rather than an
     admission. */
  /* The declared prerequisites are the two or three ideas you genuinely cannot
     proceed without — a curated list, because a wall of ten is its own way of
     losing someone. But a chapter also mentions others in passing, and a
     reader who does not recognise one of those has the same problem in a
     smaller size. So the rest are derived from the prose itself, every render:
     nothing to maintain, and it cannot drift from what the chapter actually
     says. */
  const alsoRefs=(()=>{
    const declared=new Set((c.needs||[]).map(n=>n[2]));
    const text=[];
    const push=b=>{ if(!Array.isArray(b))return; const [k,...r]=b;
      if(k==='p'||k==='key'||k==='x')text.push(String(r[0]||''));
      else if(k==='l'||k==='n')text.push((r[0]||[]).join(' '));
      else if(k==='c')text.push(String(r[1]||''));
      else if(k==='pred')text.push([r[0].ask,r[0].reveal,r[0].then].filter(Boolean).join(' '));
      else if(k==='try')text.push([r[0].task,r[0].after].filter(Boolean).join(' ')); };
    (c.story||[]).forEach(push);
    (c.handson||[]).forEach(st=>(st.b||[]).forEach(push));
    const joined=text.join(' ').replace(/<[^>]+>/g,' ');
    const found=new Set();
    const re=/Chapters?\s*\.?\s*\d+(?:\s*(?:,|and|to|–|-)\s*\d+)*/gi;
    let m;
    while((m=re.exec(joined))!==null)
      (m[0].match(/\d+/g)||[]).forEach(n=>{const v=+n;
        if(byNum[v] && ORDER[byNum[v].id]<ORDER[c.id] && !declared.has(v)) found.add(v);});
    return [...found].sort((a,b)=>ORDER[byNum[a].id]-ORDER[byNum[b].id]);
  })();

  if((c.needs||[]).length||alsoRefs.length){
    const nd=h('section',{class:'needs'});
    nd.appendChild(h('div',{class:'needshead'},[
      h('span',{class:'cplbl',text:T('Prerequisites')}),
      h('span',{class:'dim',style:'font-size:.78rem',
        text:T('If any of these are unfamiliar, review them first. It saves time.')})]));
    if((c.needs||[]).length)
      nd.appendChild(h('ul',{class:'needlist'},c.needs.map(([what,why,ch])=>
        h('li',{},[
          h('div',{},[h('strong',{text:T(what)}),
            h('span',{class:'needwhy',text:' — '+T(why)})]),
          /* A chapter can also stand on the setup, which is not a chapter. */
          ch==='setup'
            ? h('a',{class:'chip',href:'#/setup',text:'Setup →'})
            : h('a',{class:'chip',href:chHref(ch)||'#/map',text:'Chapter '+ch+' →'})]))));
    if(alsoRefs.length){
      const row=h('div',{class:'alsoref'},[
        h('span',{class:'needwhy',text:T('It also refers back to')+' '})]);
      alsoRefs.forEach((n,i)=>{
        row.appendChild(h('a',{href:chHref(n)||'#/map',text:'Chapter '+n}));
        if(i<alsoRefs.length-2) row.appendChild(document.createTextNode(', '));
        else if(i===alsoRefs.length-2) row.appendChild(document.createTextNode(' and '));
      });
      row.appendChild(document.createTextNode('. '+T('If any are unfamiliar, open them in another tab.')));
      nd.appendChild(row);
    }
    w.appendChild(nd);
  }

  /* A chapter is not a thing you read to the end of; it is a thing you answer
     your way through. This says how far through the answering you are. */
  const cpStrip=h('div',{class:'cpstrip'});
  const drawStrip=()=>{
    const {total,done}=cpProgress(c);
    cpStrip.innerHTML='';
    if(!total){cpStrip.hidden=true;return;}
    cpStrip.hidden=false;
    cpStrip.append(
      h('span',{class:'cplbl',text:'Checkpoints'}),
      h('span',{class:'bar',style:'flex:1;max-width:220px'},
        [h('i',{style:'width:'+Math.round(done/total*100)+'%'})]),
      h('span',{class:'cpcount mono',text:done+' / '+total}),
      h('span',{class:'dim',style:'font-size:.78rem',
        text:done>=total?'all done — the questions still come back for review'
          :'answer them as you meet them, not at the end'}));
  };
  drawStrip(); cpBars.push(drawStrip);
  w.appendChild(cpStrip);

  let n=1;
  // Story
  const story=h('section',{class:'part',id:'story'});
  /* A chapter with nothing but its reading is one flow, so it gets no section
     headings to navigate between — there is only one place to be. */
  const plain=!((c.words||[]).length||(c.wrong||[]).length||(c.homework||[]).length
    ||(c.check||[]).length);
  if(!plain) story.appendChild(sectionHead(c.num+'.'+n++,'Walkthrough'));
  const seenTerms=new Set();
  story.appendChild(markTerms(h('div',{class:'prose'},[blocks(withFigs(c,openerFig(c)))]),seenTerms,c.num));
  w.appendChild(story);

  /* Your own cells for this chapter: the "Build it" work, the homework's code,
     anything the chapter asks you to try that it does not print for you. Here,
     on the page, rather than in a notebook in another window. */
  if(wantsNotebook(c)){
    const nb=h('section',{class:'part',id:'notebook'});
    nb.appendChild(sectionHead(c.num+'.'+n++,'Your notebook for this chapter'));
    nb.appendChild(h('p',{class:'dim',style:'font-size:.87rem;margin:0 0 .8rem',
      html:T('Write and run your own code for this chapter here. It shares the session with the cells above, so <code>client</code> and everything you defined are ready. Bigger experiments have the <a href="#/workbench">Workbench</a>; prompts without code have the <a href="#/playground">Playground</a>.')}));
    /* in PM view the notebook waits behind one click, like every other cell */
    const nbHost=viewMode()==='pm'?h('details',{class:'pmfold'},[h('summary',{text:T('View or run the Python code')})]):nb;
    if(!CTX.bar){ CTX.bar=true; nbHost.appendChild(window.PY.bar({files:true})); }
    nbHost.appendChild(window.PY.scratch(c.id));
    if(nbHost!==nb) nb.appendChild(nbHost);
    w.appendChild(nb);
  }

  /* A chapter that asks for a spreadsheet gets one here, and one that asks
     you to answer out loud gets a recorder: no other tab, no phone app. */
  const said=JSON.stringify([c.story,c.capstone,c.homework,c.plan]||'');
  if(window.SHEETS && /\bspreadsheet/i.test(said) && !(c.story||[]).some(b=>Array.isArray(b)&&b[0]==='sheet')){
    const sh=h('section',{class:'part',id:'sheet'});
    sh.appendChild(sectionHead(c.num+'.'+n++,'Your sheet for this chapter'));
    sh.appendChild(h('p',{class:'dim',style:'font-size:.87rem;margin:0 0 .8rem',
      html:T('Where this chapter says “spreadsheet”, use this one. It is saved with your progress, your notebook can read it, and <a href="#/sheets">Sheets</a> keeps all of them.')}));
    sh.appendChild(window.SHEETS.panel(c.id,c.num+' '+shortTitle(c.title)));
    w.appendChild(sh);
  }
  if(window.RECORDER && /\brecord yourself\b/i.test(said)){
    const rc=h('section',{class:'part',id:'record'});
    rc.appendChild(sectionHead(c.num+'.'+n++,'Record yourself'));
    rc.appendChild(h('p',{class:'dim',style:'font-size:.87rem;margin:0 0 .8rem',
      text:T('Where this chapter says to answer out loud and record yourself, do it here. Keep an eye on the clock, then listen back.')}));
    rc.appendChild(window.RECORDER.panel(c.id));
    w.appendChild(rc);
  }

  // Words
  if((c.words||[]).length){
  const words=h('section',{class:'part',id:'words'});
  words.appendChild(sectionHead(c.num+'.'+n++,'Key terms'));
  words.appendChild(h('dl',{class:'words noterm'},c.words.map(([t,d])=>
    h('div',{class:'word'},[h('dt',{text:t}),h('dd',{html:d})]))));
  w.appendChild(words);
  }

  // Hands-on
  /* The labs run here, in the page, needing nothing. The code runs here too
     (src/pyrun.js), and needs only a key from the setup page. */
  /* A lab placed inline in the reading must not appear a second time in its own
     section — the same tool twice on one page reads as a mistake, and is. */
  const inlineLabs=new Set();
  /* Descends into hands-on beats too — a lab used inside one is still used,
     and listing it again under "Try it yourself" renders the same widget twice
     on the same page. */
  const scanLabs=list=>(list||[]).forEach(b=>{
    if(!Array.isArray(b))return;
    if(b[0]==='lab') inlineLabs.add(b[1]);
    else if(b[0]==='do') scanLabs(b[2]);
  });
  scanLabs(c.story);
  const spareLabs=(c.labs||[]).filter(k=>!inlineLabs.has(k));
  if(spareLabs.length){
    const lb=h('section',{class:'part',id:'tools'});
    lb.appendChild(sectionHead(c.num+'.'+n++,'Try it yourself'));
    spareLabs.forEach(k=>{const b=k==='redmap'?redMapBlock():labBlock(k);if(b)lb.appendChild(b);});
    w.appendChild(lb);
  }

  /* One project per chapter that uses everything in it. Homework is a list of
     tasks; a capstone is a thing you have built and can check. */
  if(c.capstone){
    const cp=c.capstone;
    const cs2=h('section',{class:'part capstone',id:'capstone'});
    cs2.appendChild(sectionHead(c.num+'.'+n++,'Capstone — '+T(cp.title)));
    /* Written like an exam question: the situation, then the task, then what to
       hand in. Where the work happens is named next to the task, because a
       step such as "write the schema" means different things in a notebook and
       on paper. */
    cs2.appendChild(h('div',{class:'qblock'},[
      h('span',{class:'cplbl',text:T('The situation')}),
      h('div',{class:'prose'},[h('p',{class:'concept',html:T(cp.brief)})])]));
    if(cp.where)
      cs2.appendChild(h('div',{class:'planhead'},[
        h('span',{class:'cplbl',text:T('Where you do this')}),
        h('span',{class:'dim',style:'font-size:.85rem',html:T(cp.where)})]));
    if((cp.steps||[]).length)
      cs2.appendChild(h('div',{class:'qblock'},[
        h('span',{class:'cplbl',text:T('Your task')}),
        h('div',{class:'prose'},[h('ol',{class:'num'},cp.steps.map(x=>h('li',{html:T(x)})))])]));
    if((cp.done||[]).length)
      cs2.appendChild(h('div',{class:'takeaway'},[
        h('span',{class:'cplbl',text:T('What to hand in')}),
        h('ul',{class:'plain'},cp.done.map(x=>h('li',{html:T(x)})))]));
    const pst=stageOfChapter(c.id);
    if(pst) cs2.appendChild(h('p',{class:'dim projfoot'},[
      document.createTextNode(T('This answer is part of Bharat Privacy Guard, stage')+' '+pst.n+': '),
      h('a',{href:'#/project#stage-'+pst.id,text:T(pst.title)})]));
    cs2.appendChild(notebookBlock(c,'capstone',T('What you produced, and anything that surprised you'),
      T('Rough notes. The artifact above, code or written, is the deliverable, not this box.')));
    w.appendChild(cs2);
  }

  // If something goes wrong
  if(c.wrong&&c.wrong.length){
    const sw=h('section',{class:'part',id:'wrong'});
    sw.appendChild(sectionHead(c.num+'.'+n++,'Troubleshooting'));
    const t=h('table');
    t.appendChild(h('thead',{},h('tr',{},[h('th',{text:'What you see'}),
      h('th',{text:'Most likely cause'}),h('th',{text:'Fix'})])));
    t.appendChild(h('tbody',{},c.wrong.map(r=>h('tr',{},Tl(r).map(x=>h('td',{html:x}))))));
    sw.appendChild(h('div',{class:'tblwrap',tabindex:'0'},t));
    w.appendChild(sw);
  }

  // Homework
  if((c.homework||[]).length){
  const hw=h('section',{class:'part',id:'homework'});
  hw.appendChild(sectionHead(c.num+'.'+n++,'Homework'));
  hw.appendChild(h('div',{class:'cards'},c.homework.map(([t,d])=>
    h('div',{class:'card'},[h('h3',{text:T(t)}),h('p',{html:T(d)})]))));
  hw.appendChild(notebookBlock(c,'hw','Homework notes — rough, five bullets maximum',
    'The Rough-Notes Law applies. If it looks presentable it cost too much.'));
  w.appendChild(hw);
  }

  // Check yourself
  if((c.check||[]).length){
  const cy=h('section',{class:'part',id:'check'});
  cy.appendChild(sectionHead(c.num+'.'+n++,'Check your understanding'));
  cy.appendChild(h('p',{class:'dim',style:'font-size:.87rem;margin:0 0 1rem',
    text:'Answer aloud before opening. Grade yourself honestly — this is private and nothing is reported anywhere.'}));
  c.check.forEach((qa,i)=>{
    const gk=c.id+':'+i;
    const gwrap=h('div',{class:'grade'});
    const mk=(lbl,val,cls)=>{
      const b=h('button',{class:'sm '+cls+(S.grades[gk]===val?' on':''),text:lbl,
        onclick:()=>{S.grades[gk]=S.grades[gk]===val?null:val;save();
          [...gwrap.querySelectorAll('button')].forEach(x=>x.classList.remove('on'));
          if(S.grades[gk])b.classList.add('on');updateProgress();}});
      return b;};
    gwrap.append(h('span',{text:'self-grade'}),mk('Got it','y',''),mk('Shaky','m',''),mk('Missed','n','red'));
    cy.appendChild(h('details',{class:'qa'},[
      h('summary',{text:T(qa[0])}),h('div',{class:'ans',html:T(qa[1])}),gwrap]));
  });
  w.appendChild(cy);
  }

  /* What this chapter owes the evidence pack. The artifact index is useless as
     a list at the back of a book — it becomes work when it appears in the
     chapter that produces the thing, with the template that shapes it one tap
     away. Chapters that produce nothing get nothing. */
  const ev=evidenceBlock(c);
  if(ev){ ev.insertBefore(sectionHead(c.num+'.'+n++,'What this chapter produces'),ev.firstChild);
    w.appendChild(ev); }

  /* Going deeper: where this chapter's idea decided something in the real
     world, and the research it comes from (src/data/reading.js). Last before
     closing the sitting, so it is there when you want more and not before. */
  const rd=readingBlock(c.id);
  if(rd){ rd.insertBefore(sectionHead(c.num+'.'+n++,'Go deeper: the real world and the research'),rd.firstChild); w.appendChild(rd); }

  // Close the sitting
  const cs=h('section',{class:'part',id:'close'});
  if(!plain){
    cs.appendChild(sectionHead(c.num+'.'+n++,'Close the sitting'));
    cs.appendChild(h('p',{class:'prose',html:T('Write three short lines, then stop, even if you want to keep going. If you stop while you still have energy, it is easier to come back next time.')}));
    cs.appendChild(notebookBlock(c,'close','Three lines: what confused me / what clicked / what to try next',
      'Three minutes. Then close it.'));
  }

  if((c.takeaway||[]).length){
    cs.appendChild(h('div',{class:'takeaway'},[
      h('span',{class:'cplbl',text:'You can now'}),
      h('ul',{class:'plain'},c.takeaway.map(t=>h('li',{html:T(t)})))]));
  }
  /* Three questions to ask your team (Dec 2026, src/data/ask.js): the
     chapter, taken to work. Tick one when you have asked it; the ticks are
     yours and count towards nothing. */
  /* (Dec 2026 UX audit) the end of a chapter: what you can now do, then one
     row to finish it. The extras (questions for your team, rating yourself,
     the note about sittings) fold into one line under it. */
  const further=h('details',{class:'further'},[h('summary',{text:T('Take it further: questions for your team, and rate yourself')})]);
  /* where this chapter's skills stand: a plain-text map, in the same style as My skills */
  try{
    const sks=(window.SKILLS||[]).filter(s=>(s.ch||[]).some(x=>String(x)===String(c.num)));
    if(sks.length&&window.VIEWS&&window.VIEWS.skillMap)
      further.appendChild(window.VIEWS.skillMap(sks.map(s=>({name:s.n,skills:[s]})),'Skills this chapter builds'));
  }catch(e){}
  const askQs=c.ask||(window.ASK||{})[c.id];
  if(askQs&&askQs.length){
    S.asked=S.asked||{};
    const got=()=>S.asked[c.id]||[];
    const card=h('section',{class:'askteam'},[
      h('div',{class:'askhead'},[h('span',{class:'askic',html:window.FIGS&&window.FIGS.iconSvg?window.FIGS.iconSvg('chat','askicsvg'):''}),
        h('div',{},[h('span',{class:'cplbl',text:T('Three questions to ask your team')}),
          h('p',{class:'dim small',text:T('Take the chapter to work. Ask these on Monday, and tick each one you asked.')})])])]);
    const ol=h('ol',{class:'asklist'});
    askQs.forEach((q,i)=>{
      const b=h('button',{type:'button',class:'askq'+(got().includes(i)?' on':''),'aria-pressed':String(got().includes(i))},[
        h('span',{class:'askn',text:String(i+1)}),h('span',{class:'askt',text:T(q)}),h('i',{class:'askk','aria-hidden':'true',text:'\u2713'})]);
      b.addEventListener('click',()=>{const a=got().slice(),k=a.indexOf(i);if(k>=0)a.splice(k,1);else a.push(i);S.asked[c.id]=a;save();
        b.classList.toggle('on',k<0);b.setAttribute('aria-pressed',String(k<0));});
      ol.appendChild(h('li',{},b));
    });
    card.appendChild(ol);
    const cp=h('button',{type:'button',class:'sm askcopy',text:T('Copy the three questions')});
    cp.addEventListener('click',()=>{const t=askQs.map((q,i)=>(i+1)+'. '+T(q)).join('\n');
      try{navigator.clipboard.writeText(t).then(()=>{cp.textContent=T('Copied');},()=>{});}catch(e){} });
    card.appendChild(cp);
    further.appendChild(card);
  }
  /* Chapters built from numbered units carry their own per-unit mastery
     control inline (see the 'unit' block renderer above); everything else
     gets one chapter-level rating here instead of none at all. */
  const hasUnits=(c.story||[]).some(b=>Array.isArray(b)&&b[0]==='unit');
  if(!hasUnits) further.appendChild(masteryControl(c.id,'Read it (1) → tried the exercises (2) → could defend it cold (3)'));
  const doneRow=h('div',{class:'chdonerow',style:'display:flex;gap:.6rem;align-items:center;margin-top:1.2rem;flex-wrap:wrap'});
  const db=h('button',{class:'primary',id:'chdone',onclick:()=>{
    S.done[c.id]=!S.done[c.id];
    if(S.done[c.id])S.sittings.push({ch:c.id,at:Date.now()});
    save();updateProgress();renderRail();
    db.textContent=S.done[c.id]?'✓ Chapter complete':'Mark chapter complete';
    db.classList.toggle('on',!!S.done[c.id]);
    guard.innerHTML=sittingGuard();
  }},S.done[c.id]?'✓ Chapter complete':'Mark chapter complete');
  if(S.done[c.id])db.classList.add('on');
  const next=CH[CH.indexOf(c)+1];
  doneRow.append(db);
  /* "Next" is the next step on the route, which is often the next chapter's
     story in the book rather than the next chapter here. */
  const ra=routeAfter(c.id);
  if(ra)doneRow.appendChild(h('a',{class:'chip',href:ra.href,
    text:T('Next on your route')+': '+ra.label+' →'}));
  else if(next)doneRow.appendChild(h('a',{class:'chip',href:'#/ch/'+next.id,
    text:T('Next')+': '+next.num+'. '+T(next.title)+' →'}));
  cs.appendChild(doneRow);
  /* a question from earlier, without warning; then the optional AI tutor */
  try{ if(window.TUTOR) cs.insertBefore(window.TUTOR.card(c),cs.firstChild); }catch(e){}
  try{ const pq=popQuiz(c); if(pq) cs.insertBefore(pq,cs.firstChild); }catch(e){}
  const guard=h('div',{style:'margin-top:.8rem',html:sittingGuard()});
  further.appendChild(guard);
  cs.appendChild(further);
  w.appendChild(cs);

  CTX=null;
  w.appendChild(h('div',{class:'foot'},[
    CH[CH.indexOf(c)-1]?h('a',{href:'#/ch/'+CH[CH.indexOf(c)-1].id,
      text:'← '+CH[CH.indexOf(c)-1].num+'. '+T(CH[CH.indexOf(c)-1].title)}):h('span'),
    next?h('a',{href:'#/ch/'+next.id,text:next.num+'. '+T(next.title)+' →'}):h('span')]));
  /* the part on one page and its boss level close the last chapter of a part (P1-8, P2-12) */
  if(window.PLAYUI&&CH.filter(x=>x.part===c.part).slice(-1)[0]===c){
    const end=h('section',{class:'part partend'},[window.PLAYUI.milestone(c.part),window.PLAYUI.cheat(c.part)].filter(Boolean));
    if(end.children.length) w.insertBefore(end,w.lastChild);
  }
  return w;
}

/* ---------------- the other long pages, one thing at a time ----------------
   Same idea as the home and lesson mode (Dec 2026): what you need now comes
   first and open; everything else folds into one line each. Nothing is
   removed, and a link to anything inside a fold opens it. */
function foldBox(cls,summary,nodes,open){
  const d=h('details',{class:'pfold '+(cls||'')},[h('summary',{},summary)]);
  const b=h('div',{class:'pfoldbody'}); nodes.forEach(n=>b.appendChild(n)); d.appendChild(b);
  if(open) d.open=true;
  return d;
}
function simplifyPage(key,node){
  const root=node&&node.firstElementChild&&node.firstElementChild.tagName!=='HEADER'?node:node;
  const box=node.querySelector('.phead')?node.querySelector('.phead').parentElement:node;
  if(key==='start'){
    if(S.routeAll){ box.insertBefore(h('p',{class:'lessonswitch'},[h('button',{class:'linkbtn routeone',onclick:()=>{delete S.routeAll;save();route();}},T('Show this month first'))]),box.querySelector('.phead').nextSibling); return node; }
    const months=[...box.querySelectorAll(':scope > section.hubmonth')];
    const here=months.find(m=>m.querySelector('.gday.today'))||months.find(m=>m.querySelector('.gday:not(.done)'))||months[0];
    const rest=[...box.children].filter(n=>!n.classList.contains('coursetabs')&&!n.classList.contains('phead')&&!n.classList.contains('gprog')&&!n.classList.contains('gstate')&&!n.classList.contains('startkeep')&&n!==here);
    const wk=(window.ROUTE&&window.ROUTE.WEEKS||[]).length;
    const fold=foldBox('routerest',[T('See all {n} weeks, the book and plan links, and calendar settings').replace('{n}',wk)],rest,false);
    fold.addEventListener('toggle',()=>{ if(fold.open){ S.routeAll=true; save(); } });
    if(here) here.after(fold); else box.appendChild(fold);
    return node;
  }
  if(key==='project'){
    const cur=window.ENG&&window.ENG.currentChapter?window.ENG.currentChapter(S):null;
    const stg=cur&&window.stageOfChapter?window.stageOfChapter(cur.c.id):null;
    const stages=[...box.querySelectorAll(':scope > section.stagebox')];
    const about=[...box.querySelectorAll(':scope > section.part:not(.stagebox)')];
    stages.forEach(sec=>{
      const n=(sec.id||'').replace('stage-s',''), t=(sec.querySelector('h2,h3')||{}).textContent||'';
      const open=stg?sec.id==='stage-'+stg.id:n==='1';
      const d=foldBox('stagefold'+(open?' now':''),[h('span',{class:'sfn',text:n}),h('span',{class:'sft',text:t.replace(/^\d+/,'').trim()}),open?h('span',{class:'pill ok',text:T('You are here')}):null],[],open);
      sec.replaceWith(d); d.querySelector('.pfoldbody').appendChild(sec);
    });
    if(about.length){
      const first=about[0];
      const holder=h('div',{class:'aboutfolds'});
      first.before(holder);
      about.forEach(sec=>{ const t=((sec.querySelector('h2,h3')||{}).textContent||'').replace(/^◈/,'').trim();
        holder.appendChild(foldBox('aboutfold',[t],[sec],false)); });
      holder.before(h('h2',{class:'sec',text:T('About the project')}));
    }
    return node;
  }
  if(key==='skills'){
    const doms=[...box.querySelectorAll(':scope > section.part')];
    let opened=false;
    doms.forEach(sec=>{
      const head=sec.querySelector('.parthead,.domhead')||sec.firstElementChild;
      const name=(sec.querySelector('h2')||{}).textContent||sec.id, idx=(sec.querySelector('.idx')||{}).textContent||'';
      const n=sec.querySelectorAll('.skrow,.skillrow,a[href^="#/skill/"]').length;
      const d=foldBox('domfold',[h('span',{class:'dfn',text:name}),h('span',{class:'dfm',text:idx+(n?' · '+n+' '+T('skills'):'')})],[],!opened);
      opened=true;
      sec.replaceWith(d); d.querySelector('.pfoldbody').appendChild(sec);
    });
    return node;
  }
  return node;
}

/* ---------------- lesson mode: one part at a time ----------------

   The learner's own ask (Dec 2026): a chapter was one page of 13,000 to
   18,000 pixels, opened by a stack of route and project boxes, with no sense
   of how far through you were. Lesson mode keeps every block exactly as the
   chapter renders it, and only arranges the page:
   - the chapter info (where it sits, what it stands on, checkpoints) folds
     into one line, "About this chapter";
   - the walkthrough splits at its own section headings into parts, and the
     project task and wrap-up after it become the last parts;
   - one part shows at a time, with "Part 2 of 6 · about 8 min left" and a
     bar at the top, and Back / Continue at the bottom;
   - Finish marks the chapter complete and opens a "Chapter done" screen with
     what you can now do, your progress, your streak and the next step.
   S.lessonAll shows the whole chapter on one page instead; S.lpos keeps your
   place in each chapter. Links into a part (#/ch/x#id) open that part. */
let LESSON=null;
/* One lesson template (Dec 2026 UX audit). Above the lesson: the title, what
   it is about, what you will be able to do and what you keep. Nothing else.
   Everything that used to stand in front of the first paragraph (the era and
   pass, the refresher quiz, the story link, the route, project and plan
   lines, the chapter graph, the route note) folds into one closed line,
   "More about this chapter". The opening picture moves into the lesson,
   after the first paragraph, so you know what you are looking at. */
function leanTop(w,c){
  const story=w.querySelector('#story');
  if(!story) return null;
  const pre=[]; for(const n of [...w.children]){ if(n===story) break; pre.push(n); }
  const has=(n,k)=>n.classList&&n.classList.contains(k);
  /* the head, the goals, what you keep, and the one-line "Already know this?" test-out stay in view */
  const keep=new Set(pre.filter(n=>['chead','learn','keepline','synth','lessonswitch','selfcheck','newhere'].some(k=>has(n,k))));
  const opener=pre.find(n=>has(n,'opener'));
  const info=h('details',{class:'chinfo'},[h('summary',{text:T('More about this chapter: the story, a quick refresher, where it fits')})]);
  const body=h('div',{class:'chinfobody'}); info.appendChild(body);
  pre.forEach(n=>{ if(!keep.has(n)&&n!==opener) body.appendChild(n); });
  [...story.querySelectorAll('.callout')].forEach(cl=>{ const l=cl.querySelector('.lbl'); if(l&&l.textContent.trim()===T('On your route')) body.appendChild(cl); });
  /* every lesson reads the same way: title and goals, then Try it, then the story */
  if(opener) story.insertBefore(opener,story.firstChild);
  /* the test-out follows the goals: read what the chapter teaches, then decide whether to skip it */
  const sc=pre.find(n=>has(n,'selfcheck')); if(sc) w.insertBefore(sc,story);
  if(body.childNodes.length) w.insertBefore(info,story);
  return {info};
}
function lessonize(w,c){
  window.LESSON_REVEAL=null; LESSON=null;
  const lean=leanTop(w,c);
  if(S.lessonAll){
    w.insertBefore(h('p',{class:'lessonswitch'},[h('button',{class:'linkbtn lsone',onclick:()=>{delete S.lessonAll;save();route();}},T('Show one part at a time'))]),w.firstChild);
    return w;
  }
  const story=w.querySelector('#story');
  if(!story) return w;
  const words=el=>(el.textContent||'').trim().split(/\s+/).filter(Boolean).length;
  const live=el=>!!(el.querySelector&&el.querySelector('input,textarea,button,select,.qslot,.chfig,[data-fig]'));
  /* 1. what comes before the walkthrough */
  const pre=[]; for(const n of [...w.children]){ if(n===story) break; pre.push(n); }
  const head=pre.find(n=>n.classList&&n.classList.contains('chead'));
  /* leanTop has already folded everything but the head, the goals and the fold itself */
  const keep=new Set(pre);
  const info=lean&&lean.info;
  /* 2. the walkthrough, split at its headings */
  const heads=[...story.querySelectorAll('h3.sh')];
  const segs=[];
  if(heads.length){
    const box=heads[0].parentElement;
    let cur={title:T('Getting started'),nodes:[]};
    [...box.childNodes].forEach(n=>{
      if(n.nodeType===1&&n.matches('h3.sh')&&n.parentElement===box){ if(cur.nodes.length) segs.push(cur); cur={title:n.textContent.trim(),nodes:[n]}; }
      else cur.nodes.push(n);
    });
    if(cur.nodes.length) segs.push(cur);
    /* anything in the story outside that box (a section label) goes with the first part */
    const outside=[...story.childNodes].filter(n=>!n.contains(box));
    if(segs[0]) segs[0].nodes=outside.concat(segs[0].nodes);
  } else segs.push({title:T('The chapter'),nodes:[...story.childNodes]});
  /* fold a tiny part with nothing to do into the next one */
  for(let i=0;i<segs.length-1;i++){
    const tmp=h('div'); segs[i].nodes.forEach(n=>tmp.appendChild(n.cloneNode(true)));
    if(words(tmp)<45&&!live(tmp)){ segs[i+1].nodes=segs[i].nodes.concat(segs[i+1].nodes); segs[i+1].title=segs[i].title===T('Getting started')?segs[i+1].title:segs[i+1].title; segs.splice(i,1); i--; }
  }
  /* 3. after the walkthrough: the project task, then everything else */
  const post=[]; let seen=false;
  for(const n of [...w.children]){ if(n===story){seen=true;continue;} if(seen) post.push(n); }
  const cap=post.filter(n=>n.classList&&n.classList.contains('capstone'));
  const rest=post.filter(n=>!cap.includes(n));
  if(cap.length) segs.push({title:T('Your project task'),nodes:cap});
  segs.push({title:T('Wrap up'),nodes:rest,last:true});
  /* 4. build the page */
  const out=h('div',{class:'wrap lesson'});
  const total=segs.reduce((a,s)=>{ const t=h('div'); s.nodes.forEach(n=>t.appendChild(n.cloneNode(true))); s.w=Math.max(1,words(t)); return a+s.w; },0);
  const mins=c.minutes||30;
  const bar=h('div',{class:'lessonbar'});
  out.appendChild(bar);
  const p1=h('div',{class:'lpart lfirst'});
  if(head) p1.appendChild(head);
  pre.filter(n=>keep.has(n)&&n!==head).forEach(n=>p1.appendChild(n));
  /* (the story link now waits in "More about this chapter" with the rest) */
  const parts=segs.map((sg,i)=>{
    const el=i===0?p1:h('div',{class:'lpart'});
    const body=h('div',{class:sg.last||sg.title===T('Your project task')?'lbody':'lbody prose'});
    sg.nodes.forEach(n=>body.appendChild(n));
    el.appendChild(body);
    return el;
  });
  const done=h('div',{class:'lessondone',hidden:'hidden'});
  parts.forEach(p=>out.appendChild(p));
  out.appendChild(done);
  const fmt=m=>m>=90?T('about {h} hours').replace('{h}',Math.round(m/30)/2):T('about {m} min').replace('{m}',Math.max(1,Math.round(m)));
  let at=Math.min((S.lpos||{})[c.id]||0,parts.length-1);
  if(S.done[c.id]&&!(S.lpos||{})[c.id]) at=0;
  function nav(i){
    const row=h('div',{class:'lnav'});
    row.appendChild(i>0?h('button',{class:'lback',onclick:()=>show(i-1,true)},'‹ '+T('Back')):h('span'));
    if(i<parts.length-1) row.appendChild(h('button',{class:'primary lnext',onclick:()=>show(i+1,true)},[h('span',{class:'lnk',text:T('Continue')}),h('span',{class:'lnt',text:': '+segs[i+1].title+' →'})]));
    else row.appendChild(h('button',{class:'primary lfinish',onclick:finish},S.done[c.id]?T('See your progress')+' →':'Mark chapter complete ✓'));
    return row;
  }
  parts.forEach((p,i)=>{ p.appendChild(nav(i)); });
  function drawBar(i){
    const before=segs.slice(0,i).reduce((a,s)=>a+s.w,0), left=mins*(total-before)/total;
    bar.innerHTML='';
    bar.append(
      h('div',{class:'lbt'},[h('span',{class:'lnum',text:String(c.num)}),h('span',{class:'ltitle',text:T(c.title)})]),
      h('div',{class:'lprog',role:'progressbar','aria-label':T('Your progress'),'aria-valuemin':'0','aria-valuemax':String(parts.length),'aria-valuenow':String(i+1)},
        segs.map((s,j)=>h('i',{class:j<i?'past':j===i?'now':'',style:'flex:'+s.w,title:s.title}))),
      h('div',{class:'lmeta'},[h('span',{class:'lpos',text:T('Part {i} of {n}').replace('{i}',i+1).replace('{n}',parts.length)+' · '+fmt(left)+' '+T('left')}),
        h('button',{class:'linkbtn lsall',onclick:()=>{S.lessonAll=true;save();route();}},T('Whole chapter'))]));
  }
  function show(i,scroll){
    at=i; done.hidden=true;
    parts.forEach((p,j)=>p.classList.toggle('on',j===i));
    bar.hidden=false; drawBar(i);
    S.lpos=S.lpos||{}; S.lpos[c.id]=i; save();
    if(scroll) window.scrollTo(0,0);
  }
  function finish(){
    if(!S.done[c.id]){ S.done[c.id]=true; S.sittings.push({ch:c.id,at:Date.now()}); updateProgress(); renderRail(); }
    S.lpos=S.lpos||{}; delete S.lpos[c.id]; save();
    parts.forEach(p=>p.classList.remove('on')); bar.hidden=true;
    done.innerHTML=''; done.hidden=false;
    const R=window.ROUTE, pr=R&&R.progressOf?R.progressOf(S,R.STEPS):null, nx=R&&R.nextStep?R.nextStep(S):null;
    const sd=window.ENG&&window.ENG.streakDetail?window.ENG.streakDetail(S):{days:0};
    const hi=S.lang==='hi';
    done.append(
      h('div',{class:'ldburst','aria-hidden':'true'},[h('span',{class:'ldcheck',text:'✓'})].concat(Array.from({length:12},(_,k)=>h('i',{style:'--a:'+(k*30)+'deg'})))),
      h('p',{class:'ldcheer',text:T(['Nice work.','Well done.','Good going.','One more step behind you.'][(String(c.num).charCodeAt(0)+String(c.num).length)%4])}),
      h('h2',{class:'ldtitle',text:T('Chapter {n} done').replace('{n}',c.num)}),
      h('p',{class:'ldsub',text:T(c.title)}),
      (c.takeaway||[]).length?h('div',{class:'ldcan'},[h('h3',{text:T('You can now')}),h('ul',{class:'plain'},c.takeaway.map(t=>h('li',{html:T(t)})))]):null,
      h('div',{class:'ldstats'},[
        pr?h('div',{class:'ldstat'},[h('b',{text:pr.done+' / '+pr.total}),h('span',{text:T('steps done on your route')}),h('span',{class:'cpbar big'},h('i',{style:'width:'+pr.pct+'%'}))]):null,
        h('div',{class:'ldstat'},[h('b',{text:String(sd.days||1)}),h('span',{text:T(sd.days>1?'days in a row':'day in a row: come back tomorrow to make it two')})])]),
      h('div',{class:'ldact'},[
        nx?h('a',{class:'btnlink ldnext',href:R.stepHref(nx,hi).replace(/^\/app\/(#\/)/,'$1')},T('Next')+': '+stepTitle(nx)+' →'):h('a',{class:'btnlink',href:'#/'},T('Back to your home')+' →'),
        h('button',{class:'linkbtn ldagain',onclick:()=>show(0,true)},T('Look back over the chapter'))]),
      h('div',{class:'ldguard',html:sittingGuard()}));
    window.scrollTo(0,0);
  }
  /* a link to something inside a part opens that part */
  window.LESSON_REVEAL=el=>{ const i=parts.findIndex(p=>p.contains(el)); if(i>=0&&!parts[i].classList.contains('on')) show(i,false); };
  LESSON={show,finish,parts};
  show(at,false);
  return out;
}

/* The step after a chapter on the route, with a label and a link. */
function routeAfter(chId){
  const R=window.ROUTE; if(!R) return null;
  const i=R.STEPS.findIndex(x=>x.ch===chId); if(i<0) return null;
  const x=R.STEPS[i+1]; if(!x) return null;
  const hi=S.lang==='hi';
  const kind={chapter:T('Lesson'),read:T('Story'),try:T('Try'),look:T('Look back')}[x.kind];
  const title=x.kind==='chapter'?x.num+'. '+T(x.title):x.kind==='look'?T('three lines in your notepad'):(hi&&x.titleHi?x.titleHi:T(x.title));
  const href=x.kind==='look'?'#/start#week-'+x.week:R.stepHref(x,hi).replace(/^\/app\/(#\/)/,'$1');
  return {href, label:kind+' \u00b7 '+title};
}
function readingBlock(id){
  const list=(window.READING||{})[id];
  if(!list||!list.length) return null;
  const hi=S.lang==='hi';
  const sec=h('section',{class:'part reading',id:'reading'});
  const group=(kind,title)=>{
    const rows=list.filter(r=>r[0]===kind);
    if(!rows.length) return;
    sec.appendChild(h('h3',{class:'rdh',text:T(title)}));
    sec.appendChild(h('ul',{class:'rdlist'},rows.map(([,t,who,url,why,whyHi])=>h('li',{},[
      h('a',{href:url,target:'_blank',rel:'noopener',text:t}),
      h('span',{class:'rdwho',text:' · '+who}),
      h('p',{text:hi&&whyHi?whyHi:why})]))));
  };
  group('case','In the real world');
  group('paper','Research');
  group('learn','Learn it hands-on');
  return sec;
}

/* A chapter gets a notebook of its own if it has code to run, stands on the
   setup, or asks for work in a notebook in its own words. */
function wantsNotebook(c){
  if(!window.PY) return false;
  const all=[];
  const walk=b=>{ if(!Array.isArray(b))return; if(b[0]==='code') all.push(b[1]); else if(b[0]==='do') (b[2]||[]).forEach(walk); };
  (c.story||[]).forEach(walk);
  if(all.some(window.PY.isPython)) return true;
  if((c.needs||[]).some(n=>n[2]==='setup')) return true;
  return /\bnotebook\b/i.test(JSON.stringify([c.story,c.plan,c.capstone]||''));
}

/* The artifacts this chapter produces and the templates that shape them,
   rendered inside the chapter rather than only on the tracker page. The status
   button writes the same S.arts row the tracker reads, so ticking it here
   moves the count there. */
function evidenceBlock(c){
  const A=window.APPENDIX||{};
  const mine=(A.artifacts||[]).filter(a=>a[3]===c.id);
  const tpls=(A.templates||[]).filter(t=>t.ch===c.id);
  if(!mine.length&&!tpls.length)return null;
  S.arts=S.arts||{}; S.tpl=S.tpl||{};
  const sec=h('section',{class:'part',id:'evidence'});
  sec.appendChild(h('p',{class:'prose',
    html:T('Not notes \u2014 things. Each one goes in the pack you finish the course with; mark it here and it moves on <a href="#/evidence">the artifact index</a> too.')}));
  const list=h('div',{class:'arts'});
  mine.forEach(([num,title,detail,,tplKey])=>{
    const st=S.arts[num]=S.arts[num]||{s:0,where:''};
    const tpl=tplById(tplKey);
    const row=h('div',{class:'art s'+st.s});
    const label=()=>[T('Not started'),T('In progress'),T('Finished')][st.s];
    const cyc=h('button',{class:'artstate',title:T('Change status'),text:label()});
    cyc.addEventListener('click',()=>{st.s=(st.s+1)%3;cyc.textContent=label();
      row.className='art s'+st.s;save();});
    row.appendChild(h('div',{class:'artn',text:String(num)}));
    row.appendChild(h('div',{class:'artmain'},[
      h('div',{class:'arttitle'},[h('strong',{text:T(title)})]),
      h('div',{class:'dim',style:'font-size:.82rem;margin:.15rem 0 .45rem',text:T(detail)}),
      h('div',{class:'chiprow'},[
        tpl?h('a',{class:'chip',href:'#/templates/'+tpl.key,
          text:T('template')+' \u00b7 '+T(tpl.name)}):null])]));
    row.appendChild(cyc);
    list.appendChild(row);
  });
  if(mine.length)sec.appendChild(list);
  if(tpls.length){
    sec.appendChild(h('p',{class:'prose',style:'font-size:.95rem;margin-top:1rem',
      html:T('Templates this chapter puts in your hands:')}));
    sec.appendChild(h('div',{class:'chiprow'},tpls.map(t=>
      h('a',{class:'chip',href:'#/templates/'+t.key,
        text:T(t.name)+(tplCopies(t.key).length?' \u00b7 '+tplCopies(t.key).length:'')}))));
  }
  return sec;
}

function sittingGuard(){
  /* Standing rule one, kept but measured in time, not chapters: a ten-minute
     chapter is no reason to stop, and the rule should never sit under a
     "Next" button telling you to go away (Dec 2026, "make it motivating"). */
  const recent=S.sittings.filter(s=>Date.now()-s.at<10*3600*1000);
  const mins=recent.reduce((a,s)=>a+((byId[s.ch]||{}).minutes||30),0);
  if(recent.length>=3||mins>=180)return '<div class="callout" style="border-left-color:var(--red)"><span class="lbl">'+T('Standing rule one')+'</span><p>'+T('That is {n} chapters in one sitting. The rule exists because the energy you spend tonight is the energy that brings you back next time. Stop here.').replace('{n}',recent.length)+'</p></div>';
  if(mins>=75)return '<p class="dim" style="font-size:.9rem">'+T('Good work today. This is a good place to stop: your place is saved for tomorrow.')+'</p>';
  return '';
}

/* ---------------- notebook field ---------------- */
function notebookBlock(c,kind,label,hint){
  const k=c.id+':'+kind;
  const ta=h('textarea',{rows:kind==='close'?3:5,placeholder:hint||''},S.notes[k]||'');
  const saved=h('span',{class:'saved',text:'saved'});
  ta.addEventListener('input',()=>{S.notes[k]=ta.value;save();flash(saved);updateProgress();});
  return h('div',{class:'nbentry',style:'margin-top:1.2rem'},[
    h('h3',{},[document.createTextNode(label),saved]),ta]);
}

/* ---------------- red-mark map ---------------- */
function redMapBlock(){
  const box=h('div',{class:'lab'});
  box.appendChild(h('div',{class:'labhead'},[h('span',{class:'k',text:'the credential'}),
    h('h4',{text:'Red-Mark Map'})]));
  const body=h('div',{class:'labbody'});
  const pipe=h('div',{class:'pipe'});
  const marks=h('div',{class:'marks'});
  const summary=h('div');
  let filter=null;
  function counts(){const m={};window.REDMARKS.forEach(r=>{
    if(S.marks[r.id])m[r.node]=(m[r.node]||0)+1;});return m;}
  function drawPipe(){
    const cnt=counts(); pipe.innerHTML='';
    window.PIPELINE.forEach(nd=>{
      const el=h('div',{class:'pnode'+(filter===nd.id?' sel':''),onclick:()=>{
        filter=filter===nd.id?null:nd.id;drawPipe();drawMarks();}},[
        h('span',{class:'pl',text:nd.label}),h('span',{class:'ps',text:nd.sub}),
        h('span',{class:'pc',text:'Ch '+nd.ch})]);
      if(cnt[nd.id])el.appendChild(h('span',{class:'badge',text:String(cnt[nd.id])}));
      pipe.appendChild(el);
    });
  }
  function drawMarks(){
    marks.innerHTML='';
    const list=window.REDMARKS.filter(r=>!filter||r.node===filter);
    list.forEach(r=>{
      const cb=h('input',{type:'checkbox','aria-label':'Ch '+r.ch+': '+r.t});
      cb.checked=!!S.marks[r.id];
      cb.addEventListener('change',()=>{S.marks[r.id]=cb.checked?1:0;save();
        drawPipe();drawMarks();updateProgress();});
      marks.appendChild(h('div',{class:'mark'+(S.marks[r.id]?' got':'')},[
        cb,h('span',{class:'mc',text:'Ch '+r.ch}),h('span',{class:'mt',text:r.t})]));
    });
    const got=window.REDMARKS.filter(r=>S.marks[r.id]).length;
    summary.innerHTML='';
    summary.appendChild(h('div',{class:'stats'},[
      h('div',{class:'stat'},[h('span',{class:'l',text:'marked from memory'}),
        h('span',{class:'v '+(got>=20?'ok':got>=6?'':'red'),text:got+' / '+window.REDMARKS.length}),
        h('span',{class:'s',text:got>=20?'architect':got>=6?'passing — Ch.7 threshold':'below the Ch.7 threshold of six'})])]));
  }
  body.append(h('p',{style:'font-size:.87rem;color:var(--ink-2);margin:0 0 .9rem;line-height:1.55'},
    'Draw the pipeline on paper first, from memory, and mark where you have personally watched it fail. Only then tick them here. Click a stage to filter.'),
    h('div',{class:'mapwrap'},pipe),summary,marks);
  box.appendChild(body);
  box.appendChild(h('div',{class:'labbody',style:'padding-top:0'},
    h('p',{class:'labnote',html:'Anyone can draw the boxes. <strong>The red ink is the credential</strong> — every mark should have an evidence line in your notebook: <em>saw it, Chapter X, my document, my numbers.</em>'})));
  drawPipe();drawMarks();
  return box;
}

/* ---------------- pages ---------------- */
function pageHome(){
  const w=h('div',{class:'wrap-wide cmap'});
  const eng=window.ENG, pp=eng.partProgress(S);
  const doneN=CH.filter(c=>S.done[c.id]).length;
  const cur=eng.currentChapter(S), target=cur?cur.c:null;
  const wanted=(location.hash.split('#')[2]||'').match(/^part-(\d+)$/);
  const openN=wanted?+wanted[1]:(target?target.part:null);

  w.appendChild(courseTabs('library'));
  w.appendChild(h('header',{class:'hero'},[
    h('div',{class:'kicker',text:CH.length+' '+T('chapters')+' \u00b7 '+pp.length+' '+T('parts')}),
    h('h1',{text:T('The course map')}),
    h('p',{class:'sub',text:T('One path through the whole course, in order. Every chapter ends with a capstone question that builds one piece of your project.')})]));

  /* How it all connects: four eras and one request (the visual-learning brief, P0-1). */
  /* (Dec 2026 UX audit) the eras and passes are a second way of slicing the
     course; they fold away under the parts, and open when linked to. */
  let atlasFold=null;
  if(window.ATLASUI){
    const sub=location.hash.split('#')[2]||'', hm=sub.match(/^hop-(\w+)$/), em=sub.match(/^era-(\w+)$/);
    atlasFold=h('details',{class:'atfold'},[h('summary',{text:T('The big picture: four eras, four passes and one request')}),
      window.ATLASUI.hub({hop:hm?hm[1]:null,era:em?(em[1]==='w'?'w':'e'+em[1]):null})]);
    if(hm||em){ atlasFold.open=true; setTimeout(()=>{ const a=document.getElementById('atlas'); if(a) a.scrollIntoView({block:'start'}); },0); }
  }
  /* The parts, in reading order, one open at a time by default. */
  w.appendChild(h('h2',{class:'sec',text:T('The parts, in order')}));
  pp.forEach(g=>{
    const det=h('details',{class:'cpart'+(g.complete?' done':''),id:'part-'+g.n});
    if(g.n===openN) det.open=true;
    det.appendChild(h('summary',{},[
      h('span',{class:'mpn',text:String(g.step)}),
      h('span',{class:'cpt'},[
        h('span',{class:'mpk',text:partLabel(g.part)+' \u00b7 '+g.total+' '+T('chapters')}),
        h('span',{class:'cph',text:T(g.part.title)})]),
      h('span',{class:'cpp'},[
        h('span',{class:'cpbar'},h('i',{style:'width:'+Math.round(g.done*100/g.total)+'%'})),
        h('span',{text:g.done+'/'+g.total})])]));
    det.appendChild(h('p',{class:'cpb',text:T(g.part.blurb)}));
    det.appendChild(h('ol',{class:'crows'},g.chs.map(c=>{
      const isNext=target&&c.id===target.id, isDone=!!S.done[c.id];
      return h('li',{},h('a',{class:'crow'+(isDone?' done':'')+(isNext?' next':''),href:'#/ch/'+c.id},[
        h('span',{class:'crn',text:String(c.num)}),
        h('span',{class:'crt',text:T(c.title)}),
        h('span',{class:'crm',text:fmtMin(c)}),
        h('span',{class:'crs',text:isDone?'\u2713':isNext?T('next'):''})]));
    })));
    w.appendChild(det);
  });

  if(atlasFold) w.appendChild(atlasFold);
  const about=h('details',{class:'cabout'},[
    h('summary',{text:T('About this course')}),
    h('div',{class:'meta'},[
      h('div',{},[h('span',{class:'l',text:T('For')}),h('span',{class:'v',text:T('Product managers, analysts, consultants, team leads')})]),
      h('div',{},[h('span',{class:'l',text:T('Length')}),h('span',{class:'v',text:CH.length+' '+T('chapters')+' \u00b7 '+T('one per sitting')})]),
      h('div',{},[h('span',{class:'l',text:T('Prerequisites')}),h('span',{class:'v',text:T('A browser, a Google account, a willingness to type')})]),
      h('div',{},[h('span',{class:'l',text:T('Cost')}),h('span',{class:'v',text:T('None \u2014 free tiers throughout')})])]),
    h('div',{class:'prose',style:'max-width:66ch'},[blocks([
      ['p','This course teaches you to build, test and discuss AI products using evidence. You build one project, Bharat Privacy Guard, a little at a time, and every chapter ends with a capstone question about it.'],
      ['p','Go in order. Track A gives you the product basics. Parts I and II build and then test a system that answers questions from documents. Part III covers evaluation, cost, governance and specs. Part IV covers the product decisions that stay yours. Part V repeats the same ideas at production depth, and Track B takes the product to real users, a price and a job.'],
      ['key','Learn each term after you have seen the thing it names. A term learned first is easy to repeat but hard to defend.']
    ])])]);
  w.appendChild(about);

  w.appendChild(h('h2',{style:'font-family:var(--serif);font-size:1.5rem;font-weight:500;margin:2.5rem 0 1rem',text:T('The standing rules')}));
  w.appendChild(h('div',{class:'cards'},window.RULES.map(([t,d])=>
    h('div',{class:'card'},[h('h3',{text:t}),h('p',{text:d})]))));
  return w;
}

function pageSetup(){
  const w=h('div',{class:'wrap'});
  const S2=window.SETUP;
  w.appendChild(h('header',{class:'phead'},[
    h('div',{class:'eyebrow'},[h('span',{text:T('Before Chapter 1')}),h('span',{class:'dot'}),
      h('span',{text:T('~10 min, once')})]),
    h('h1',{text:T(S2.title)}),h('p',{text:T(S2.blurb)})]));
  w.appendChild(h('div',{class:'callout'},[h('span',{class:'lbl',text:T('In one sentence')}),
    h('p',{text:T(S2.oneline)})]));
  CTX={ch:'setup',i:0,bar:false,files:false};
  S2.sections.forEach((s,i)=>{
    const sec=h('section',{class:'part'});
    sec.appendChild(sectionHead(String(i+1).padStart(2,'0'),s.h,s.t));
    sec.appendChild(h('div',{class:'prose'},[blocks(s.b)]));
    w.appendChild(sec);
  });
  CTX=null;
  const t=h('table');
  t.appendChild(h('thead',{},h('tr',{},[h('th',{text:T('Error')}),h('th',{text:T('Likely cause')}),h('th',{text:T('Fix')})])));
  t.appendChild(h('tbody',{},S2.trouble.map(r=>h('tr',{},Tl(r).map(x=>h('td',{html:x}))))));
  const sec=h('section',{class:'part'});
  sec.appendChild(sectionHead('★','If something goes wrong'));
  sec.appendChild(h('div',{class:'tblwrap',tabindex:'0'},t));
  w.appendChild(sec);
  w.appendChild(h('div',{class:'foot'},[h('a',{href:'#/playground',text:'← '+T('Playground')}),h('a',{href:'#/ch/ch1',text:T('Chapter')+' 1 →'})]));
  return w;
}

function pageNotebook(){
  const w=h('div',{class:'wrap'});
  w.appendChild(h('header',{class:'phead'},[
    h('div',{class:'eyebrow'},[h('span',{text:'One notebook of record'})]),
    h('h1',{text:'My notes'}),
    h('p',{html:'Everything you wrote, in one place. Chapter 18 will ask you to return to the first entry — the distance between what you wrote then and what you understand now is the honest measurement of this book.'})]));
  const ex=h('button',{class:'primary',onclick:exportNotebook},'Export as Markdown');
  w.appendChild(h('div',{style:'display:flex;gap:.5rem;margin-bottom:1.5rem;flex-wrap:wrap'},[ex,
    h('button',{onclick:()=>{if(confirm('Clear every notebook entry? This cannot be undone.')){
      S.notes={};save();route();}}},'Clear all entries')]));
  let any=false;
  CH.forEach(c=>{
    const hw=S.notes[c.id+':hw'],cl=S.notes[c.id+':close'];
    if(!hw&&!cl)return; any=true;
    w.appendChild(h('div',{class:'nbentry'},[
      h('h3',{},[h('a',{href:'#/ch/'+c.id,style:'text-decoration:none',
        text:c.num+'. '+T(c.title)})]),
      hw?h('div',{},[h('label',{text:'homework'}),
        h('div',{class:'mono',style:'font-size:.82rem;white-space:pre-wrap;line-height:1.6;color:var(--ink-2)',text:hw})]):null,
      cl?h('div',{style:'margin-top:.7rem'},[h('label',{text:'close the sitting'}),
        h('div',{class:'mono',style:'font-size:.82rem;white-space:pre-wrap;line-height:1.6;color:var(--ink-2)',text:cl})]):null]));
  });
  if(!any)w.appendChild(h('p',{class:'empty',text:'Nothing written yet. Entries appear here as you complete each chapter\'s homework and three-line close.'}));
  return w;
}

function exportNotebook(){
  let md='# AI From Zero — Notebook of Record\n\n_Exported '+new Date().toISOString().slice(0,10)+'_\n\n';
  const doneN=CH.filter(c=>S.done[c.id]).length;
  const marked=window.REDMARKS.filter(r=>S.marks[r.id]);
  md+='Chapters complete: '+doneN+'/'+CH.length+'  \nRed marks claimed: '+marked.length+'/'+window.REDMARKS.length+'\n\n---\n\n';
  if(S.pred.length){
    md+='## Prediction Ledger\n\n| Chapter | What | Predicted | Measured | Gap |\n|---|---|---|---|---|\n';
    S.pred.forEach(p=>md+='| '+p.ch+' | '+p.what+' | '+p.pred+' | '+(p.act||'—')+' | '+
      (p.act!==''&&p.act!=null?(Number(p.act)-Number(p.pred)).toFixed(1):'—')+' |\n');
    md+='\n';
  }
  CH.forEach(c=>{
    const hw=S.notes[c.id+':hw'],cl=S.notes[c.id+':close'];
    if(!hw&&!cl)return;
    md+='## '+c.num+'. '+c.title+'\n\n';
    if(hw)md+='**Homework**\n\n'+hw+'\n\n';
    if(cl)md+='**Close the sitting**\n\n'+cl+'\n\n';
  });
  if(marked.length){
    md+='---\n\n## What I know breaks\n\n';
    marked.forEach(r=>md+='- '+r.t+' _(Ch. '+r.ch+')_\n');
  }
  const unmarked=window.REDMARKS.filter(r=>!S.marks[r.id]);
  if(unmarked.length){
    md+='\n## Not yet witnessed first-hand\n\n';
    unmarked.forEach(r=>md+='- '+r.t+' _(Ch. '+r.ch+')_\n');
  }
  const still=window.LATER.filter(l=>!l.resolved);
  md+='\n## What this book did not cover — my next syllabus\n\n';
  still.forEach(l=>md+='- '+l.t+'\n');
  download('notebook-of-record.md',md);
}
function download(name,text){
  const b=new Blob([text],{type:'text/markdown'});
  const a=h('a',{href:URL.createObjectURL(b),download:name});
  document.body.appendChild(a);a.click();a.remove();
}

function pageLedger(){
  const w=h('div',{class:'wrap'});
  w.appendChild(h('header',{class:'phead'},[
    h('div',{class:'eyebrow'},[h('span',{text:'Standing rule four'})]),
    h('h1',{text:'My predictions vs reality'}),
    h('p',{html:'Every measurement in this book is preceded by a written guess. The gap between the two <em>is</em> the lesson — without the guess, a number is just a number. Most people over-predict, and the record of how much is the most useful thing you will build about yourself.'})]));

  const form=h('div',{class:'nbentry'});
  const ch=h('select'),what=h('input',{placeholder:'e.g. hits at k=3, out of 9'}),
        pv=h('input',{type:'number',step:'any',placeholder:'your guess'});
  CH.forEach(c=>ch.appendChild(h('option',{value:c.num},c.num+'. '+c.title)));
  form.append(h('h3',{text:'Commit a prediction — before you run anything'}),
    h('div',{class:'ctl'},[ctlL('chapter',ch),ctlL('what you are predicting',what),ctlL('prediction',pv),
      h('div',{style:'flex:0'},[h('label',{text:' '}),h('button',{class:'primary',onclick:()=>{
        if(!what.value)return;
        S.pred.push({ch:+ch.value,what:what.value,pred:pv.value,act:''});save();route();}},'Commit')])]));
  w.appendChild(form);

  if(!S.pred.length){w.appendChild(h('p',{class:'empty',
    text:'No predictions yet. Chapters 6, 8, 10, 11, 13, 14, 15 and 16 each ask for one before you measure.'}));return w;}
  const t=h('table');
  t.appendChild(h('thead',{},h('tr',{},['Ch','What','Predicted','Measured','Gap',''].map(x=>h('th',{text:x})))));
  const tb=h('tbody');
  let gaps=[];
  S.pred.forEach((p,i)=>{
    const av=h('input',{type:'number',step:'any',value:p.act||'',style:'max-width:90px'});
    av.addEventListener('input',()=>{S.pred[i].act=av.value;save();
      const g=av.value!==''?(Number(av.value)-Number(p.pred)):null;
      gc.textContent=g===null?'—':(g>0?'+':'')+g.toFixed(1);
      gc.style.color=g===null?'':(Math.abs(g)>0.001?'var(--red)':'var(--verified)');});
    const g0=p.act!==''&&p.act!=null?(Number(p.act)-Number(p.pred)):null;
    if(g0!==null)gaps.push(g0);
    const gc=h('td',{class:'num',text:g0===null?'—':(g0>0?'+':'')+g0.toFixed(1),
      style:g0===null?'':'color:'+(Math.abs(g0)>0.001?'var(--red)':'var(--verified)')});
    tb.appendChild(h('tr',{},[h('td',{class:'num',text:p.ch}),h('td',{text:p.what}),
      h('td',{class:'num',text:p.pred}),h('td',{},av),gc,
      h('td',{},h('button',{class:'sm',onclick:()=>{S.pred.splice(i,1);save();route();}},'×'))]));
  });
  t.appendChild(tb);
  w.appendChild(h('div',{class:'tblwrap',tabindex:'0',style:'margin-top:1.2rem'},t));
  if(gaps.length){
    const over=gaps.filter(g=>g<0).length;
    const mean=gaps.reduce((a,b)=>a+b,0)/gaps.length;
    w.appendChild(h('div',{class:'stats'},[
      h('div',{class:'stat'},[h('span',{class:'l',text:'measured'}),h('span',{class:'v',text:gaps.length})]),
      h('div',{class:'stat'},[h('span',{class:'l',text:'over-predicted'}),
        h('span',{class:'v '+(over>gaps.length/2?'red':''),text:over+'/'+gaps.length})]),
      h('div',{class:'stat'},[h('span',{class:'l',text:'mean gap'}),
        h('span',{class:'v '+(Math.abs(mean)>1?'red':'ok'),text:(mean>0?'+':'')+mean.toFixed(1)})])]));
    w.appendChild(h('p',{class:'labnote',html:over>gaps.length/2
      ?'You over-predict. So does almost everyone — and that is precisely why a demo should never again close a decision in your presence.'
      :'Well calibrated so far. Keep logging; calibration is the one skill in this book that compounds.'}));
  }
  return w;
}
function ctlL(l,n){return h('div',{},[h('label',{text:l}),n]);}

/* ---------------- your route: everything in one view ----------------
   The 28 weeks of src/data/route.mjs with all three views of each week side
   by side: the playbook chapters (what each covers), the book chapters (their
   summaries), and the plan's side of the week (what to have by Sunday, the
   how-to, optional reading, your note and link). Months carry the
   curriculum's goal and the monthly review. Every tick comes from the one
   progress record; the note, link and review save into the plan's record, so
   /plan/ shows them too. */
function istDate(){return new Date(Date.now()+19800000).toISOString().slice(0,10);}

/* The plan's own record (notes, links, monthly reviews), shared with /plan/. */
const PLAN_KEY='aipm-plan-v1';
const PLANS={st:null,timer:null,pulled:false};
function planLoad(){
  if(PLANS.st) return PLANS.st;
  let d=null; try{d=JSON.parse(localStorage.getItem(PLAN_KEY)||'null');}catch(e){}
  PLANS.st={weeks:(d&&d.weeks)||{},gates:(d&&d.gates)||{},parking:(d&&d.parking)||{}};
  return PLANS.st;
}
function planMerge(a,b){
  const out={weeks:{},gates:{},parking:{}};
  ['weeks','gates','parking'].forEach(k=>{
    new Set([...Object.keys(a[k]||{}),...Object.keys(b[k]||{})]).forEach(x=>{
      const p=(a[k]||{})[x], q=(b[k]||{})[x];
      out[k][x]=!p?q:!q?p:((q.u||0)>=(p.u||0)?q:p);});});
  return out;
}
function planApi(method,body){
  return fetch('/api/plan',{method,credentials:'same-origin',
    headers:Object.assign({'x-aifz':'1'},body?{'content-type':'application/json'}:{}),
    body:body?JSON.stringify(body):undefined}).then(r=>r.ok?r.json():null).catch(()=>null);
}
function planTouch(part,key,patch){
  const st=planLoad(), cur=st[part][key]||{};
  st[part][key]=Object.assign({},cur,patch,{u:Date.now()});
  try{localStorage.setItem(PLAN_KEY,JSON.stringify(st));}catch(e){}
  clearTimeout(PLANS.timer);
  PLANS.timer=setTimeout(()=>{
    if(!(window.REMOTE&&window.REMOTE.user)) return;
    planApi('PUT',{data:planLoad()}).then(r=>{ if(r&&r.data){ PLANS.st=planMerge(planLoad(),r.data);
      try{localStorage.setItem(PLAN_KEY,JSON.stringify(PLANS.st));}catch(e){} } });
  },700);
}
function planPull(){
  if(PLANS.pulled||!(window.REMOTE&&window.REMOTE.user)) return;
  PLANS.pulled=true;
  planApi('GET').then(r=>{ if(!r||!r.data) return;
    PLANS.st=planMerge(r.data,planLoad());
    try{localStorage.setItem(PLAN_KEY,JSON.stringify(PLANS.st));}catch(e){}
    if(/^#\/start/.test(location.hash)) route(); });
}

function pageStart(){
  const R=window.ROUTE, X=window.PLANX||{how:{},further:{},gates:[]}, B=window.BOOK||{list:[],chapters:{}};
  const w=h('div',{class:'wrap gentle hub'});
  if(!R){ w.appendChild(h('p',{text:'The route is not in this build.'})); return w; }
  S.steps=S.steps||{}; S.read=S.read||{};
  planPull();
  const PL=planLoad(), hi=S.lang==='hi';
  const all=R.STEPS, doneN=all.filter(x=>R.stepDone(x,S)).length;
  /* week 1 starts on the route's own date, or the day you restarted it from */
  const st=R.startOf?R.startOf(S):R.START;
  const nx=R.nextStep(S), cal=Math.max(1,Math.min(R.WEEKS.length,R.weekOf(istDate(),st)||1));
  const at=nx?nx.week:R.WEEKS.length+1, gap=nx?cal-at:0;
  const anchor=(location.hash.split('#')[2]||'').match(/^week-(\d+)$/), want=anchor?+anchor[1]:null;
  const bookOf=f=>B.list.find(x=>x.file===f);
  const bookBaseHere=hi?'/book/hi/':'/book/';
  const href=x=>R.stepHref(x,hi).replace(/^\/app\/(#\/)/,'$1');

  w.appendChild(courseTabs('start'));
  w.appendChild(h('header',{class:'phead'},[
    h('h1',{text:T('Your route')}),
    /* which route, and its hours a week (Phase 3c and 3.4); change it on the home page */
    h('p',{class:'routewhich'},[h('b',{text:routeLine(R.name==='experienced'?'experienced':'full')+' '}),h('span',{class:'dim',text:T("That is the course itself. Extra practice, reviews and the plan's parking lot are on top, and up to you.")+' '}),
      h('a',{href:'#/',text:T('Change route')+' \u2192'})]),
    R.name==='experienced'?h('p',{text:T('Each week does its chapters in order. The product chapters and the basics are short quizzes: pass one and the chapter counts as known, with the product ones on one page. Every AI chapter is kept whole. The book stays open beside you, but it is not on this route.')}):h('p',{text:T('Each week reads a story from the book, then does the lesson here that practises it, the same day or the next. Month 1 is the product half, with no code and nothing to install. On a day when ten minutes feels like too much, do one page and tick it anyway.')})]));
  w.appendChild(h('div',{class:'gprog'},[
    h('span',{class:'cpbar big'},h('i',{style:'width:'+Math.round(doneN*100/all.length)+'%'})),
    h('span',{class:'dim',text:doneN+' / '+all.length+' '+T('steps done')})]));
  w.appendChild(h('p',{class:'gstate'+(gap>0?' behind':''),text:
    !nx?T('Every step is done. Well done.')
    :gap>0?T('This is calendar week {cal}, and you are on week {at}. That is fine: carry on from the first open step, and never miss twice.').replace('{cal}',cal).replace('{at}',at)
    :gap<0?T('You are ahead of the calendar. Keep the pace that keeps you coming back.')
    :T('You are on schedule. Do the step marked today.')}));
  w.appendChild(restartBox(st));

  /* one step: what it is, what to do, and its twin in the other view */
  const stepRow=x=>{
    const ok=R.stepDone(x,S), isNext=nx&&nx.id===x.id;
    const kindLbl={chapter:T('Lesson'),read:T('Story'),try:T('Try'),look:T('Look back')}[x.kind];
    const title=x.kind==='chapter'?x.num+'. '+T(x.title):(hi&&x.titleHi?x.titleHi:T(x.title));
    let tick;
    if(x.kind!=='chapter'){
      tick=h('input',{type:'checkbox','aria-label':T('Done')+': '+title});
      tick.checked=ok;
      tick.addEventListener('change',()=>{
        if(x.kind==='read'&&!x.part){ if(tick.checked) S.read[x.book]=S.read[x.book]||Date.now(); else delete S.read[x.book]; }
        if(tick.checked) S.steps[x.id]=S.steps[x.id]||Date.now(); else delete S.steps[x.id];
        save(); route();
      });
    } else tick=h('span',{class:'gdone',text:ok?'✓':'',title:T('Ticks itself when you mark the chapter complete')});
    /* what it covers: the book's summary, or the chapter's own one-line concept */
    let about='', twin=[];
    if(x.kind==='read'){
      const b=bookOf(x.book);
      if(b){ about=hi&&b.summaryHi?b.summaryHi:b.summary;
        twin=(b.course||[]).map(id=>byId[id]).filter(Boolean).map(c=>h('a',{class:'chip',href:'#/ch/'+c.id,text:T('Do it')+': '+c.num+'. '+T(c.title)}));}
    } else if(x.kind==='chapter'){
      const c=byId[x.ch];
      if(c) about=T(c.concept);
      const b=B.chapters[x.ch];
      if(b) twin=[h('a',{class:'chip',href:bookBaseHere+b.file,text:T('The story')+': '+(b.n?T('Story')+' '+b.n+'. ':'')+(hi&&(bookOf(b.file)||{}).titleHi||b.title)})];
    }
    const go=x.kind==='look'?null:h('a',{class:isNext?'btnlink':'chip',href:href(x),
      text:(x.kind==='read'?T('Read the story'):x.kind==='chapter'?T('Open the chapter'):T('Open'))+' →'});
    return h('li',{class:'gday'+(ok?' done':'')+(isNext?' today':''),id:'step-'+x.id.replace(/[^\w-]/g,'_')},[
      h('label',{class:'gtick'},[tick,h('span',{class:'gn',text:kindLbl})]),
      h('div',{class:'gbody'},[
        h('div',{class:'gt'},[h('strong',{text:title}),h('span',{class:'dim',text:' · ~'+fmtMins(x.mins)}),
          isNext?h('span',{class:'gtoday',text:T('next')}):null]),
        h('p',{text:T(x.what)}),
        about?h('p',{class:'gabout',text:about}):null,
        h('div',{class:'chiprow gtwins'},[go].concat(twin).filter(Boolean))])]);
  };

  /* the plan's side of a week */
  const planSide=wk=>{
    const pw=PL.weeks[wk.n]||{};
    const note=h('input',{type:'text',value:pw.note||'',placeholder:T('What blocked you, what you learned'),'aria-label':T('Your note')});
    note.addEventListener('change',()=>planTouch('weeks',wk.n,{note:note.value.trim().slice(0,500)}));
    const link=h('input',{type:'url',value:pw.link||'',placeholder:'https://…','aria-label':T('Link to what you made')});
    link.addEventListener('change',()=>{const v=link.value.trim(); planTouch('weeks',wk.n,{link:/^https?:\/\//i.test(v)?v.slice(0,500):''});});
    const further=(R.name==='experienced'?[]:(X.further[wk.n]||[])).filter(Boolean);
    return h('div',{class:'hubplan'},[
      h('p',{},[h('strong',{text:T('By Sunday')+': '}),h('span',{text:T(wk.ship)})]),
      h('p',{class:'small'},[h('strong',{text:T('How to')+': '})].concat(wk.how.map((id,i)=>[i?h('span',{text:' · '}):null,
        h('a',{href:planBase()+'#'+id,text:T(X.how[id]||id)})]).flat().filter(Boolean))),
      further.length?h('p',{class:'small'},[h('strong',{text:T('Going further (optional)')+': '})].concat(further.map((r,i)=>[i?h('span',{text:' · '}):null,
        h('a',{href:r[1],target:'_blank',rel:'noopener noreferrer',text:r[0]})]).flat().filter(Boolean))):null,
      h('div',{class:'hubfields'},[
        h('label',{},[h('span',{text:T('Your note')}),note]),
        h('label',{},[h('span',{text:T('Link to what you made')}),link])]),
      h('p',{class:'small'},[h('a',{href:planBase()+'#w'+wk.n,text:T('This week in the plan')+' →'})])]);
  };

  const weekBlock=wk=>{
    const done=wk.steps.filter(x=>R.stepDone(x,S)).length;
    const det=h('details',{class:'part gweek'+(done===wk.steps.length?' done':''),id:'week-'+wk.n});
    if(wk.n===(want||at)||(!want&&wk.n===cal)) det.open=true;
    det.appendChild(h('summary',{},[
      h('span',{class:'gwn',text:T('Week')+' '+wk.n}),
      h('span',{class:'gwt',text:T(wk.title)}),
      h('span',{class:'gwd',text:R.datesOf(wk.n,wk.n,st)+' · '+fmtMins(wk.mins)+' · '+done+'/'+wk.steps.length})]));
    if(wk.why) det.appendChild(h('p',{class:'gwhy'},[h('b',{text:T('Why now')+': '}),h('span',{text:T(wk.why)})]));
    if(wk.job) det.appendChild(h('p',{class:'gwhy'},[h('b',{text:T('For the job')+': '}),h('span',{text:T(wk.job)})]));
    det.appendChild(h('ol',{class:'gdays'},wk.steps.map(stepRow)));
    det.appendChild(planSide(wk));
    return det;
  };

  /* Track C (audit plan, 4.13): optional weeks shown right after the core week
     they build on, on the full route only (the Experienced route has Track C
     inside its own 16 weeks). They are outside the core count and the next step. */
  const TCW=R.name==='experienced'?[]:(R.TRACKC_WEEKS||[]);
  const tcBlock=(tw,i)=>{
    const done=tw.steps.filter(x=>R.stepDone(x,S)).length;
    const det=h('details',{class:'part gweek gopt'+(done===tw.steps.length?' done':''),id:'trackc-'+(i+1)});
    det.appendChild(h('summary',{},[
      h('span',{class:'gwn',text:T('Optional')}),
      h('span',{class:'gwt',text:T(tw.title)}),
      h('span',{class:'gwd',text:T('after week')+' '+tw.after+' · '+fmtMins(tw.mins)+' · '+done+'/'+tw.steps.length})]));
    if(tw.why) det.appendChild(h('p',{class:'gwhy'},[h('b',{text:T('Why here')+': '}),h('span',{text:T(tw.why)})]));
    det.appendChild(h('ol',{class:'gdays'},tw.steps.map(stepRow)));
    return det;
  };

  /* months, with the curriculum's goal and the monthly review */
  R.MONTHS.forEach(m=>{
    const g=R.name==='experienced'?null:(X.gates||[]).find(x=>x.month===m.n)||null, pg=g?(PL.gates[g.id]||{}):{};
    const sec=h('section',{class:'hubmonth',id:'month-'+m.n});
    sec.appendChild(h('h2',{class:'hubmh',text:T(m.name)}));
    const mdates=R.datesOf(m.from,m.to,st,true);
    sec.appendChild(h('p',{class:'hubmg'},[h('span',{class:'dim',text:mdates+'. '}),h('span',{text:T(m.goal)+' '}),
      h('a',{href:planBase()+'#m'+m.n,text:T('Why this month')+' →'})]));
    R.WEEKS.filter(wk=>wk.n>=m.from&&wk.n<=m.to).forEach(wk=>{
      sec.appendChild(weekBlock(wk));
      TCW.forEach((tw,i)=>{ if(tw.after===wk.n) sec.appendChild(tcBlock(tw,i)); });
    });
    if(g){
      const cb=h('input',{type:'checkbox'}); cb.checked=!!pg.passed;
      cb.addEventListener('change',()=>planTouch('gates',g.id,{passed:cb.checked}));
      sec.appendChild(h('div',{class:'hubreview'},[
        h('span',{class:'lbl',text:T('Monthly review')+' · '+mdates.split(' – ')[1]}),
        h('p',{text:T(g.pass)}),
        h('p',{class:'small dim',text:T('If behind')+': '+T(g.cut)}),
        h('p',{class:'small'},[h('b',{text:T('Ask yourself')+': '}),h('span',{text:(g.ask||[]).map(T).join(' ')})]),
        h('label',{class:'chk'},[cb,h('span',{text:T('Reviewed')})])]));
    }
    w.appendChild(sec);
  });
  /* Track C as one block: the same optional weeks, listed together, for anyone
     who would rather take Track C after the core route. */
  if(TCW.length){
    const total=TCW.reduce((a,tw)=>a+tw.mins,0);
    w.appendChild(h('section',{class:'hubtrackc',id:'trackc'},[
      h('h2',{class:'hubmh',text:T('Two optional delivery chapters')}),
      h('p',{class:'hubmg',text:WK(T('The {weeks} weeks above already hold the six delivery chapters that employers ask for most. These two are extra. Take each after the week it builds on, or both at the end: about {c} weeks in all.')).replace('{c}',(R.COUNTS.routes.full||{}).withTrackCWeeks||'')+' '+fmtMins(total)}),
      h('ol',{class:'gdays'},TCW.map((tw,i)=>h('li',{class:'gday'},[
        h('a',{href:'#/start#trackc-'+(i+1),text:T(tw.title)}),
        h('span',{class:'dim',text:' · '+T('after week')+' '+tw.after+' · '+fmtMins(tw.mins)})])))]));
  }
  w.appendChild(h('p',{class:'dim gpath'},[h('span',{text:T('The plan has the same weeks, plus the parking lot and the rules.')+' '}),
    h('a',{href:planBase(),text:T('Open the plan')+' →'})]));
  return w;
}
function fmtMins(m){return m>=90?(Math.round(m/30)/2)+' h':m+' min';}

/* Restart the calendar. Fallen behind the dates? Week 1 can start again on any
   day you pick; the ticks and notes stay, only the dates move. Saved in the
   progress record (S.routeStart), so the plan, the book and every device
   follow the same dates. */
function fmtDay(d){return new Date(d+'T00:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});}
function restartBox(st){
  const R=window.ROUTE, custom=st!==R.START;
  const inp=h('input',{type:'date',value:istDate(),'aria-label':T('The day week 1 starts')});
  const go=h('button',{class:'primary sm',type:'button'},T('Start week 1 on this day'));
  go.addEventListener('click',()=>{
    const v=inp.value; if(!/^\d{4}-\d{2}-\d{2}$/.test(v)) return;
    if(!confirm(T('Week 1 will start on {day}. Your ticks and notes stay as they are; only the dates move.').replace('{day}',fmtDay(v)))) return;
    if(v===R.START) delete S.routeStart; else S.routeStart=v;
    save(); route();
  });
  const back=custom?h('button',{class:'sm',type:'button'},T('Back to the original dates')+' ('+fmtDay(R.START)+')'):null;
  if(back) back.addEventListener('click',()=>{ delete S.routeStart; save(); route(); });
  return h('details',{class:'restart'+(custom?' on':''),id:'restart'},[
    h('summary',{text:T('Restart the calendar')+(custom?' · '+T('week 1 started on')+' '+fmtDay(st):'')}),
    h('p',{class:'small',text:T('Fallen behind the dates? Start week 1 again on any day you choose. Your ticks and notes stay as they are; only the dates move, so the week you are on becomes this week.')}),
    h('div',{class:'restartrow'},[inp,go,back].filter(Boolean))]);
}

function pageLater(){
  const w=h('div',{class:'wrap'});
  w.appendChild(h('header',{class:'phead'},[
    h('div',{class:'eyebrow'},[h('span',{text:T('Permission to not know things')})]),
    h('h1',{text:T('Not yet')}),
    h('p',{html:T('Everything on this page is something you will hear people say, and none of it is something you need today. That is the whole point of the page: the anxious feeling that everyone else knows a list of things you do not is the main reason people give up on a subject, and the list is usually shorter and later than it feels. Items unlock as the chapter covering them is finished. The rest stay parked, deliberately.')})]));
  const doneNum=n=>!!(byNum[n]&&S.done[byNum[n].id]);
  const unlocked=window.LATER.filter(l=>l.resolved&&doneNum(l.resolved));
  const pending=window.LATER.filter(l=>l.resolved&&!doneNum(l.resolved));
  const parked=window.LATER.filter(l=>!l.resolved);
  const group=(title,items,cls)=>{
    if(!items.length)return null;
    const sec=h('section',{class:'part'});
    sec.appendChild(sectionHead(String(items.length),title));
    sec.appendChild(h('div',{class:'marks'},items.map(l=>
      h('div',{class:'mark'+(cls==='got'?' got':'')},[
        h('span',{class:'mc',text:l.resolved?'Ch '+l.resolved:'—'}),
        h('span',{class:'mt'},[h('strong',{text:T(l.t)}),
          h('div',{class:'dim',style:'font-size:.8rem;margin-top:.2rem',text:T(l.note)})]),
        l.resolved?h('a',{class:'chip',href:chHref(l.resolved)||'#/map',text:'Ch '+l.resolved}):null]))));
    return sec;};
  const g1=group('Collected — you did the chapter',unlocked,'got');if(g1)w.appendChild(g1);
  const g2=group('Unlocks later in this book',pending);if(g2)w.appendChild(g2);
  const g3=group('Still parked — your next syllabus',parked);if(g3)w.appendChild(g3);
  w.appendChild(h('div',{class:'callout',style:'margin-top:2rem'},[
    h('span',{class:'lbl',text:'The rough-notes law'}),
    h('p',{html:'Five bullets maximum. No formatting. No headings. No polish. If a note looks presentable, it consumed time and energy that belonged to the next experiment. For professionals whose working life rewards polished output, this is the hardest rule in the book — and the most protective.'})]));
  return w;
}

/* ---------------- the project ----------------

   Every capstone is a question about one project. The chapter-to-stage table
   lives in window.PROJECT.stages and nowhere else, so the chapter page, the
   capstone and this page cannot disagree about where a chapter belongs. */
function stageOfChapter(id){
  const st=(window.PROJECT&&window.PROJECT.stages)||[];
  const i=st.findIndex(x=>x.chapters.indexOf(id)>=0);
  return i<0?null:Object.assign({n:i+1,total:st.length},st[i]);
}
window.stageOfChapter=stageOfChapter;
/* Made-up data only. Shown before the first call to an outside model (Chapter
   1) and on the project page, because the project is about real identity
   numbers and a beginner may otherwise test it with their own. */
const SYNTH_FIRST=new Set(['ch1']);
function synthBanner(){
  return h('aside',{class:'synth',role:'note'},[
    h('strong',{text:T('Use made-up data only')}),
    h('p',{text:T('Never paste a real Aadhaar, PAN, phone, bank or address into an outside AI service. Whatever you send is copied and kept by the company that runs the model. Use the made-up data provided; Chapter 16.5 explains the rules.')}),
    h('a',{href:'../data/synthetic-indian-pii.csv',download:'synthetic-indian-pii.csv',text:T('Download the made-up Indian data (CSV)')})]);
}
function pageProject(){
  const P=window.PROJECT||{};
  const w=h('div',{class:'wrap'});
  w.appendChild(h('header',{class:'phead'},[
    h('div',{class:'eyebrow'},[h('span',{text:T(P.eyebrow)})]),
    h('h1',{text:T(P.title)})].concat((P.lead||[]).map(t=>h('p',{html:T(t)})))));
  w.appendChild(synthBanner());

  const tbl=(head,rows,tr)=>{
    const t=h('table');
    t.appendChild(h('thead',{},h('tr',{},head.map(x=>h('th',{text:T(x)})))));
    t.appendChild(h('tbody',{},rows.map(r=>h('tr',{},r.map((cell,i)=>
      tr[i]?h('td',{html:T(String(cell))}):h('td',{text:String(cell)}))))));
    return h('div',{class:'tblwrap',tabindex:'0'},t);};
  const sec=(mark,title,id)=>{
    const s=h('section',{class:'part'});
    if(id)s.id=id;
    s.appendChild(sectionHead(mark,title));
    return s;};
  const paras=(el,list)=>{ (list||[]).forEach(t=>el.appendChild(h('div',{class:'prose'},[h('p',{html:T(t)})]))); };
  const bullets=(list)=>h('ul',{class:'plain'},(list||[]).map(x=>h('li',{html:T(x)})));

  let s1=sec('◈',P.why.title); paras(s1,P.why.paras); w.appendChild(s1);
  let s2=sec('◈',P.notThis.title); paras(s2,P.notThis.paras); w.appendChild(s2);

  const hw=P.how;
  let s3=sec('◈',hw.title);
  s3.appendChild(h('div',{class:'prose'},[h('p',{html:T(hw.intro)})]));
  const flow=h('div',{class:'flow'});
  hw.flow.forEach((t,i)=>{
    flow.appendChild(h('div',{class:'flowbox'+(i===0||i===hw.flow.length-1?' end':'')},T(t)));
    if(i<hw.flow.length-1) flow.appendChild(h('span',{class:'flowarrow',text:'→'}));});
  s3.appendChild(flow);
  s3.appendChild(h('div',{class:'cards'},hw.parts.map((pt,i)=>
    h('div',{class:'card'},[
      h('h3',{text:(i+1)+'. '+T(pt.name)}),
      h('p',{style:'font-weight:500;color:var(--ink)',text:T(pt.plain)}),
      h('p',{style:'margin-top:.35rem',html:T(pt.body)}),
      h('p',{class:'dim',style:'margin-top:.45rem;font-size:.78rem',text:T(pt.tech)})]))));
  w.appendChild(s3);

  const sc=P.scope;
  let s4=sec('◈',sc.title);
  s4.appendChild(h('div',{class:'prose'},[h('p',{html:T(sc.intro)})]));
  s4.appendChild(h('div',{class:'scopegrid'},[
    h('div',{class:'card scope-in'},[h('h3',{text:T(sc.inTitle)}),bullets(sc.inItems)]),
    h('div',{class:'card'},[h('h3',{text:T(sc.designedTitle)}),bullets(sc.designedItems)]),
    h('div',{class:'card'},[h('h3',{text:T(sc.laterTitle)}),bullets(sc.laterItems)])]));
  w.appendChild(s4);

  const ids=P.ids;
  let s5=sec('◈',ids.title);
  s5.appendChild(h('div',{class:'prose'},[h('p',{html:T(ids.intro)})]));
  s5.appendChild(tbl(ids.head,ids.rows,[true,false,true]));
  w.appendChild(s5);

  const sm=P.samples;
  let s6=sec('◈',sm.title,'samples');
  s6.appendChild(h('div',{class:'prose'},[h('p',{html:T(sm.intro)})]));
  s6.appendChild(tbl(sm.head,sm.rows,[false,true,false,true]));
  /* The spreadsheet the project asks for, made here rather than in another tab. */
  if(window.SHEETS) s6.appendChild(h('p',{},[h('button',{type:'button',class:'primary',onclick:()=>{ location.hash='#/sheets/'+window.SHEETS.newAnswerKey(); }},
    T('Open these ten as your answer key, in Sheets'))]));
  w.appendChild(s6);

  const ak=P.answerKey;
  let s7=sec('◈',ak.title,'answer-key'); paras(s7,ak.paras);
  s7.appendChild(tbl(ak.versionsHead,ak.versions,[false,false,true,true]));
  s7.appendChild(h('h3',{class:'subhead',text:T(ak.trickyTitle)}));
  s7.appendChild(bullets(ak.tricky));
  w.appendChild(s7);

  let s8=sec('◈',P.reading.title); paras(s8,P.reading.paras); w.appendChild(s8);

  w.appendChild(h('div',{class:'prose',style:'margin-top:2.2rem'},[
    h('h2',{class:'stagesh',text:T(P.stagesTitle)}),
    h('p',{html:T(P.stagesIntro)})]));
  (P.stages||[]).forEach((st,i)=>{
    const chs=st.chapters.map(id=>byId[id]).filter(Boolean);
    const done=chs.filter(c=>S.done[c.id]).length;
    const box=h('section',{class:'part stagebox',id:'stage-'+st.id});
    box.appendChild(sectionHead(String(i+1),st.title));
    box.appendChild(h('div',{class:'prose'},[h('p',{html:T(st.plain)})]));
    box.appendChild(h('div',{class:'chiprow'},chs.map(c=>
      h('a',{class:'chip'+(S.done[c.id]?' done':''),href:'#/ch/'+c.id,
        text:(S.done[c.id]?'✓ ':'')+c.num+'. '+T(c.title)}))));
    box.appendChild(h('p',{class:'dim',style:'font-size:.8rem;margin:.6rem 0 0',
      text:done+' / '+chs.length+' '+T('chapters finished')}));
    box.appendChild(h('div',{class:'takeaway'},[
      h('span',{class:'cplbl',text:T('When this stage is finished you will have')}),
      bullets(st.endWith)]));
    w.appendChild(box);});

  let s9=sec('◈',P.wordsTitle);
  s9.appendChild(h('dl',{class:'words noterm'},(P.words||[]).map(([t,d])=>
    h('div',{class:'word'},[h('dt',{text:T(t)}),h('dd',{html:T(d)})]))));
  w.appendChild(s9);
  return w;
}

/* ---------------- the appendices ----------------

   Three of the six are instruments rather than pages, and they live at
   #/evidence and #/templates: a worksheet is ticked when you can demonstrate
   the row, an artifact index is worked through, and a template is filled. What
   is left on this page is the competency worksheet — same principle, real
   checkboxes — the question bank, the sources, and a pointer at the parking
   lot, which is one list and therefore lives in one place. */
function pageAppendix(){
  const A=window.APPENDIX||{};
  const rows=A.competency||[], cols=A.columns||[];
  const w=h('div',{class:'wrap-wide'});
  w.appendChild(h('header',{class:'phead'},[
    h('div',{class:'eyebrow'},[h('span',{text:T('Appendices')})]),
    h('h1',{text:T('The back of the book')}),
    h('p',{html:T('Six appendices. Three of them are not reading at all — the study map, the artifact index and the templates are things you fill in, so they have pages of their own. What is left here is the worksheet you mark yourself against, the questions to take into a design review, and where the claims came from.')})]));

  /* The two appendices that became instruments rather than pages. They are at
     the top because reading about a tracker is not the point of it. */
  const doors=h('div',{class:'cards doors',style:'margin-bottom:2rem'});
  const artsDone=(A.artifacts||[]).filter(a=>(S.arts&&S.arts[a[0]]||{}).s===2).length;
  const tplCount=Object.keys(S.tpl||{}).length;
  doors.appendChild(h('a',{class:'card door',href:'#/evidence'},[
    h('div',{class:'eyebrow'},[h('span',{text:T('Appendices A and B')})]),
    h('h3',{text:T('The evidence pack')}),
    h('p',{class:'dim',style:'font-size:.85rem',
      html:T('The course in 10 blocks, and the twenty-nine artifacts you finish holding, each linked to the chapter that makes it.')}),
    h('span',{class:'mono dim',style:'font-size:.75rem',
      text:artsDone+' / '+(A.artifacts||[]).length+' '+T('finished')})]));
  doors.appendChild(h('a',{class:'card door',href:'#/templates'},[
    h('div',{class:'eyebrow'},[h('span',{text:T('Appendix C')})]),
    h('h3',{text:T('The workbench')}),
    h('p',{class:'dim',style:'font-size:.85rem',
      html:T('{n} reusable templates — experiment records, failure findings, decision records, the AI PRD, and the Track C delivery forms — as forms you fill and export.').replace('{n}',(A.templates||[]).length)}),
    h('span',{class:'mono dim',style:'font-size:.75rem',
      text:tplCount+' '+T(tplCount===1?'copy started':'copies started')})]));
  w.appendChild(doors);

  S.appx = S.appx || {};
  const total=rows.length*cols.length;
  const count=()=>rows.reduce((n,_,i)=>n+cols.reduce((m,__,j)=>m+(S.appx[i+':'+j]?1:0),0),0);
  const tally=h('span',{class:'v',text:count()+' / '+total});

  const secA=h('section',{class:'part'});
  secA.appendChild(sectionHead('◍',T('Master competency worksheet')));
  secA.appendChild(h('div',{class:'stat',style:'margin-bottom:.9rem'},[
    h('span',{class:'l',text:T('demonstrable')}),tally,
    h('span',{class:'s',text:T('four ways to own one idea: explain it, build it, measure it, defend it')})]));
  const t=h('table',{class:'cmptable'});
  t.appendChild(h('thead',{},h('tr',{},[h('th',{text:T('Competency')})]
    .concat(cols.map(c=>h('th',{class:'cmpcol'},[
      h('span',{class:'cmplong',text:T(c[0])}),
      h('span',{class:'cmpshort',text:T(c[1])})]))))));
  const cmpCh=A.competencyCh||{};
  t.appendChild(h('tbody',{},rows.map((r,i)=>h('tr',{},[h('td',{},cmpCh[r]&&byId[cmpCh[r]]?[
      h('span',{text:T(r)+' '}),h('a',{class:'chip cmpch',href:'#/ch/'+cmpCh[r],text:byId[cmpCh[r]].num})]:[h('span',{text:T(r)})])]
    .concat(cols.map((c,j)=>{
      const key=i+':'+j;
      const box=h('input',{type:'checkbox',
        'aria-label':r+' — '+c[0],
        onchange:e=>{ if(e.target.checked) S.appx[key]=1; else delete S.appx[key];
          save(); tally.textContent=count()+' / '+total; }});
      if(S.appx[key]) box.checked=true;
      return h('td',{class:'cmpcell'},box);
    }))))));
  secA.appendChild(h('div',{class:'tblwrap',tabindex:'0'},t));
  w.appendChild(secA);

  /* Appendix D is thirty-one questions, and the fifteen that were here before
     are the subset you can actually get through in one live review. Both, with
     the short list first, because that is the one somebody needs on a Tuesday. */
  const secD=h('section',{class:'part'});
  secD.appendChild(sectionHead('D',T('The question bank')));
  secD.appendChild(h('p',{class:'prose',style:'font-size:1rem',
    html:T('Fifteen for a live review, thirty-one to study against. You do not need all of them every time — but any one that cannot be answered is a finding, and several of these have stopped systems that demonstrated beautifully.')}));
  secD.appendChild(h('h3',{class:'subh',text:T('The short list, for a design review')}));
  secD.appendChild(h('ol',{class:'num'},(A.review||[]).map(q=>h('li',{text:T(q)}))));
  const bank=h('details',{class:'qa'},[
    h('summary',{},[h('span',{text:T('The full bank — thirty-one questions')}),
      h('span',{class:'pill',style:'margin-left:auto',text:String((A.questions||[]).length)})]),
    h('ol',{class:'num',style:'margin-top:.6rem'},(A.questions||[]).map(q=>h('li',{text:T(q)})))]);
  secD.appendChild(bank);
  w.appendChild(secD);

  const secE=h('section',{class:'part'});
  secE.appendChild(sectionHead('E',T('Current reference points')));
  secE.appendChild(h('p',{class:'prose',style:'font-size:1rem',
    html:T('Where the applied chapters came from. Treat this as a living set rather than a bibliography, and use the current official documentation when you run a provider- or protocol-specific lab — model names, pricing, context limits, protocol versions and free-tier terms all move faster than a book does.')}));
  secE.appendChild(h('div',{class:'marks'},(A.sources||[]).map(([who,what,url,ver])=>
    h('div',{class:'mark'},[
      h('span',{class:'mt'},[h('strong',{text:T(who)}),
        h('div',{class:'dim',style:'font-size:.8rem;margin-top:.2rem',text:T(what)}),
        ver?h('div',{class:'dim verified',style:'font-size:.75rem;margin-top:.15rem',text:T('Last verified')+': '+ver}):null]),
      h('a',{class:'chip',href:url,target:'_blank',rel:'noopener noreferrer',text:'open ↗'})]))));
  secE.appendChild(h('div',{class:'callout',style:'margin-top:1.2rem'},[
    h('span',{class:'lbl',text:T('Before you cite any of this')}),
    h('p',{html:T('A reference is not a substitute for running the experiment. Every one of these was current when this edition was written; verify the detail you are about to rely on at the time you rely on it.')})]));
  w.appendChild(secE);

  const secF=h('section',{class:'part'});
  secF.appendChild(sectionHead('F',T('The parking lot')));
  secF.appendChild(h('p',{class:'prose',style:'font-size:1rem',
    html:T('Appendix F lives on the <a href="#/later">Not yet</a> page with everything else you have deliberately parked, because splitting one parking lot across two pages defeats the purpose of having one. The rule there is the rule here: a topic stays parked until the thing you are building has a measurable reason to need it.')}));
  w.appendChild(secF);
  return w;
}
function pageGlossary(){
  const w=h('div',{class:'wrap-wide'});
  w.appendChild(h('header',{class:'phead'},[
    h('div',{class:'eyebrow'},[h('span',{text:window.GLOSSARY.length+' terms'})]),
    h('h1',{text:'Glossary of every term'}),
    h('p',{html:'Test yourself from memory. The answer to each term is <em>the chapter where you built it</em> — because a definition you can recite and a thing you have done are different possessions.'})]));
  const q=h('input',{placeholder:'Filter terms…',style:'max-width:320px'});
  const drill=h('button',{onclick:()=>{mode=mode==='drill'?'list':'drill';
    drill.textContent=mode==='drill'?'Show definitions':'Drill from memory';
    drill.classList.toggle('on',mode==='drill');render();}},'Drill from memory');
  /* Delivery & Governance: the terms a project or delivery manager is asked
     about (rules, standards, serving and cost numbers), tagged 'dg' as the
     glossary's fourth field. The drill can run on these alone. */
  const isDG=g=>g[3]==='dg'||(Array.isArray(g[3])&&g[3].includes('dg'));
  let onlyDG=false;
  const dg=h('button',{type:'button',class:'sm dgonly',onclick:()=>{onlyDG=!onlyDG;dg.classList.toggle('on',onlyDG);render();}},
    T('Delivery & Governance only')+' ('+window.GLOSSARY.filter(isDG).length+')');
  const body=h('div');
  let mode=(location.hash.split('#')[2]||'')==='clusters'?'clusters':'list';
  /* families of terms side by side (P1-10) */
  const cl=h('button',{type:'button',class:'sm'+(mode==='clusters'?' on':''),onclick:()=>{mode=mode==='clusters'?'list':'clusters';
    cl.classList.toggle('on',mode==='clusters');cl.textContent=T(mode==='clusters'?'A to Z':'Visual clusters');render();}},T(mode==='clusters'?'A to Z':'Visual clusters'));
  function render(){
    const f=q.value.toLowerCase();
    if(mode==='clusters'&&window.PLAYUI){ body.innerHTML=''; body.appendChild(window.PLAYUI.clusters()); return; }
    const items=window.GLOSSARY.filter(g=>(!onlyDG||isDG(g))&&(!f||g[0].toLowerCase().includes(f)||g[1].toLowerCase().includes(f)));
    body.innerHTML='';
    if(mode==='drill'){
      const known=Object.values(S.drill).filter(v=>v==='y').length;
      body.appendChild(h('div',{class:'stats'},[
        h('div',{class:'stat'},[h('span',{class:'l',text:'held from memory'}),
          h('span',{class:'v '+(known>60?'ok':''),text:known+' / '+window.GLOSSARY.length})])]));
      items.forEach(([t,d,ch])=>{
        const key=t;
        const ans=h('div',{class:'ans',style:'display:none'},[
          h('div',{html:T(d)}),h('div',{class:'dim',style:'margin-top:.4rem;font-size:.82rem',
            text:'Built in Chapter '+ch})]);
        const btns=h('div',{class:'grade',style:'display:none'},[
          h('span',{text:'did you have it?'}),
          h('button',{class:'sm'+(S.drill[key]==='y'?' on':''),onclick:e=>{
            S.drill[key]='y';save();render();}},'Yes'),
          h('button',{class:'sm red'+(S.drill[key]==='n'?' on':''),onclick:e=>{
            S.drill[key]='n';save();render();}},'Not really')]);
        const sum=h('summary',{},[h('span',{text:t}),
          S.drill[key]?h('span',{class:'pill '+(S.drill[key]==='y'?'ok':'red'),
            style:'margin-left:auto',text:S.drill[key]==='y'?'held':'revisit'}):null]);
        const det=h('details',{class:'qa'},[sum,ans,btns]);
        det.addEventListener('toggle',()=>{ans.style.display=det.open?'':'none';
          btns.style.display=det.open?'':'none';});
        body.appendChild(det);
      });
    } else {
      const t=h('table');
      t.appendChild(h('thead',{},h('tr',{},[h('th',{text:'Term'}),h('th',{text:'Plain definition'}),
        h('th',{text:'Built in'})])));
      t.appendChild(h('tbody',{},items.map(([term,d,ch])=>h('tr',{},[
        h('td',{},h('strong',{text:term})),h('td',{html:T(d)}),
        h('td',{},h('a',{class:'chip',href:chHref(ch)||'#/map',text:'Ch '+ch}))]))));
      body.appendChild(h('div',{class:'tblwrap',tabindex:'0'},t));
    }
  }
  q.addEventListener('input',render);
  /* a search result for a glossary term opens the glossary filtered to it (#/glossary#q=term) */
  const pre=(location.hash.split('#')[2]||'').match(/^q=(.*)$/);
  if(pre){ try{ q.value=decodeURIComponent(pre[1]); }catch(e){ q.value=pre[1]; } }
  w.append(h('div',{class:'ctl'},[ctlL('filter',q),h('div',{style:'flex:0'},[h('label',{text:' '}),drill]),
    h('div',{style:'flex:0'},[h('label',{text:' '}),dg]),h('div',{style:'flex:0'},[h('label',{text:' '}),cl])]),body);
  render();
  return w;
}

function pageVendor(){
  const w=h('div',{class:'wrap-wide'});
  w.appendChild(h('header',{class:'phead'},[
    h('div',{class:'eyebrow'},[h('span',{text:window.VENDOR.length+' claims'})]),
    h('h1',{text:'Questions to ask vendors'}),
    h('p',{html:'Every claim you will hear in an AI vendor meeting, with the questions that separate a specification from evidence. Each one is earned by a chapter you did — take it into the room.'})]));
  const q=h('input',{placeholder:'Search claims and questions…',style:'max-width:340px'});
  const tags=['all','retrieval','evidence','cost','security','agents','governance','capability','hype'];
  const sel=h('select',{},tags.map(t=>h('option',{value:t},t==='all'?'All categories':t)));
  const body=h('div',{class:'cards'});
  function render(){
    const f=q.value.toLowerCase(),tg=sel.value;
    body.innerHTML='';
    const items=window.VENDOR.filter(v=>(tg==='all'||v.tag===tg)&&
      (!f||v.claim.toLowerCase().includes(f)||v.qs.join(' ').toLowerCase().includes(f)));
    if(!items.length){body.appendChild(h('p',{class:'empty',text:'No claims match.'}));return;}
    items.forEach(v=>{
      body.appendChild(h('div',{class:'card'},[
        h('div',{style:'display:flex;gap:.5rem;align-items:center;margin-bottom:.5rem;flex-wrap:wrap'},[
          h('span',{class:'pill red',text:v.tag}),
          h('a',{class:'pill',href:chHref(v.ch)||'#/library',style:'text-decoration:none',text:'Ch '+v.ch})]),
        h('h3',{style:'font-family:var(--serif);font-size:1.08rem;font-weight:500',text:v.claim}),
        h('ul',{class:'bul',style:'font-size:.9rem;margin:.6rem 0 0'},v.qs.map(x=>h('li',{text:x})))]));
    });
  }
  q.addEventListener('input',render);sel.addEventListener('change',render);
  w.append(h('div',{class:'ctl'},[ctlL('search',q),ctlL('category',sel),
    h('div',{style:'flex:0'},[h('label',{text:' '}),
      h('button',{onclick:()=>window.print()},'Print deck')])]),body);
  render();
  return w;
}

/* Pick a failure: the hop where it breaks lights up, and one switch shows the
   pipeline before and after the guardrail that stops it (P2-11). */
function guardMap(){
  const G=(window.PLAY||{}).guards||{}, P=window.PIPELINE||[], R=window.REDMARKS||[];
  let pick=R[0]&&R[0].id, after=false;
  const box=h('section',{class:'gmap'});
  const draw=()=>{
    box.innerHTML='';
    const r=R.find(x=>x.id===pick)||R[0]; if(!r) return;
    box.appendChild(h('div',{class:'gmhead'},[h('h2',{class:'sec',text:T('Before and after the guardrail')}),
      h('div',{class:'l2seg'},[[false,'Before'],[true,'After']].map(([v,t])=>h('button',{type:'button',class:after===v?'on':'',onclick:()=>{after=v;draw();}},T(t))))]));
    box.appendChild(h('ol',{class:'gmpipe'},P.map(nd=>h('li',{class:'gmn'+(nd.id===r.node?(after?' fixed':' broke'):'')},[
      h('b',{text:nd.label}),h('span',{text:nd.sub}),nd.id===r.node?h('i',{class:'gmmark','aria-hidden':'true',text:after?'\u2713':'\u2715'}):null]))));
    const nd=P.find(x=>x.id===r.node)||{};
    box.appendChild(h('p',{class:'gmsay '+(after?'ok':'bad')},[h('b',{text:(after?T('After'):T('Before'))+' \u00b7 '+(nd.label||'')+': '}),
      after?T(G[r.node]||''):r.t]));
    box.appendChild(h('label',{class:'gmpick'},[h('span',{text:T('Pick a failure')}),
      h('select',{onchange:e=>{pick=e.target.value;after=false;draw();}},R.map(x=>{ const o=h('option',{value:x.id,text:'Ch '+x.ch+' \u00b7 '+x.t}); if(x.id===pick) o.selected=true; return o; }))]));
  };
  draw();
  return box;
}
function pageMap(){
  const w=h('div',{class:'wrap-wide'});
  w.appendChild(h('header',{class:'phead'},[
    h('div',{class:'eyebrow'},[h('span',{text:'Chapters 7 and 18'})]),
    h('h1',{text:'Where AI systems break'}),
    h('p',{html:'The complete 2027 pipeline and every place it is known to bleed. Draw it on paper from memory first — then come here and tick only what you have <em>personally watched fail</em>. The boxes are the easy half.'})]));
  w.appendChild(guardMap());
  w.appendChild(redMapBlock());
  return w;
}

function pageCard(){
  const w=h('div',{class:'wrap'});
  w.appendChild(h('header',{class:'phead'},[
    h('div',{class:'eyebrow'},[h('span',{text:'Chapter 17 deliverable'})]),
    h('h1',{text:'Governance doc builder'}),
    h('p',{html:'The single most portable artifact in this book. Every section below is already in your notebook — Chapters 6, 12, 13, 14 and 15 were the research; this is the write-up. Someone who skipped those chapters can only fill this page with adjectives.'})]));
  const F=[['name','System name','e.g. Policy Answer Assistant'],
    ['purpose','Purpose — what it does, for whom','Two sentences.'],
    ['scope','Explicitly out of scope','Three to five bullets. The most valuable section — it prevents use-case drift.'],
    ['tier','Risk tier and why','Minimal / limited / high — and the one sentence justifying it.'],
    ['data','Data — sources, right to use, retention, residency',''],
    ['eval','Evaluation — your Ch.6 numbers, at a stated k, on a stated date','e.g. 7/9 correct-chunk hits at k=3, 41% precision, measured 12 Nov against a 10-question ground truth including 1 unanswerable.'],
    ['limits','Known limitations','Your red marks, in plain sentences, each with the evidence that produced it.'],
    ['oversight','Human oversight — which outputs, by whom, seeing what, with what authority',''],
    ['security','Security posture — trifecta audit and the leg you broke',''],
    ['cost','Unit economics — cost/query, p50, p95',''],
    ['logging','Logging and incident path',''],
    ['change','Change control — model pinned, prompts versioned, eval re-run on change','']];
  const fields=h('div',{class:'fields'});
  F.forEach(([k,l,ph])=>{
    const saved=h('span',{class:'saved',text:'saved'});
    const el=k==='name'?h('input',{placeholder:ph,value:S.card[k]||''})
      :h('textarea',{rows:k==='purpose'||k==='tier'?2:3,placeholder:ph},S.card[k]||'');
    el.addEventListener('input',()=>{S.card[k]=el.value;save();flash(saved);});
    fields.appendChild(h('div',{},[h('label',{},[document.createTextNode(l),saved]),el]));
  });
  w.appendChild(h('div',{class:'nbentry'},[fields]));
  w.appendChild(h('div',{style:'display:flex;gap:.5rem;margin-top:1rem;flex-wrap:wrap'},[
    h('button',{class:'primary',onclick:()=>{
      let md='# System Card — '+(S.card.name||'Untitled')+'\n\n_Generated '+new Date().toISOString().slice(0,10)+'_\n\n';
      F.slice(1).forEach(([k,l])=>{md+='## '+l.split(' — ')[0]+'\n\n'+(S.card[k]||'_Not documented._')+'\n\n';});
      const marked=window.REDMARKS.filter(r=>S.marks[r.id]);
      if(marked.length){md+='## Failure modes witnessed first-hand\n\n';
        marked.forEach(r=>md+='- '+r.t+' _(Ch. '+r.ch+')_\n');}
      download('system-card.md',md);}},'Export system card'),
    h('a',{class:'chip',href:'#/ch/ch17',style:'padding:.4rem .8rem',text:'Back to Chapter 17'})]));
  w.appendChild(h('div',{class:'callout',style:'margin-top:1.5rem'},[
    h('span',{class:'lbl',text:'The test of this document'}),
    h('p',{html:'Read the <strong>Known limitations</strong> section back. If it could have been written about any AI system, it was written from imagination. Real ones name a specific failure, on a specific document, with a number beside it.'})]));
  return w;
}

function pageProgress(){
  const w=h('div',{class:'wrap-wide'});
  const doneN=CH.filter(c=>S.done[c.id]).length;
  const marked=window.REDMARKS.filter(r=>S.marks[r.id]).length;
  const graded=Object.values(S.grades).filter(Boolean);
  const notes=Object.values(S.notes).filter(v=>v&&v.trim()).length;
  const held=Object.values(S.drill).filter(v=>v==='y').length;
  w.appendChild(h('header',{class:'phead'},[
    h('div',{class:'eyebrow'},[h('span',{text:'Private — stored only in this browser'})]),
    h('h1',{text:'Where You Are'}),
    h('p',{html:'Nothing here is reported anywhere. The only audience for these numbers is you, and the only useful way to read them is honestly.'})]));
  w.appendChild(h('div',{class:'stats'},[
    tile('chapters complete',doneN+' / '+CH.length,doneN===CH.length?'ok':''),
    tile('red marks claimed',marked+' / '+window.REDMARKS.length,marked>=20?'ok':marked>=6?'':'red',
      marked>=20?'architect':marked>=6?'above the Ch.7 threshold':'below six'),
    tile('glossary held',held+' / '+window.GLOSSARY.length,held>60?'ok':''),
    tile('notebook entries',notes),
    tile('predictions logged',S.pred.length),
    tile('self-graded answers',graded.length)]));

  const byPart=h('div',{class:'cards'});
  window.PARTS.forEach(p=>{
    const chs=CH.filter(c=>c.part===p.n);
    const d=chs.filter(c=>S.done[c.id]).length;
    byPart.appendChild(h('div',{class:'card'},[
      h('div',{style:'display:flex;align-items:baseline;gap:.6rem'},[
        h('h3',{style:'flex:1',text:partName(p.n)+' — '+T(p.title)}),
        h('span',{class:'mono dim',style:'font-size:.75rem',text:d+'/'+chs.length})]),
      h('div',{class:'bar',style:'margin:.5rem 0 .7rem'},
        [h('i',{style:'width:'+(d/chs.length*100)+'%'})]),
      h('div',{class:'chips'},chs.map(c=>h('a',{class:'chip'+(S.done[c.id]?' done':''),
        href:'#/ch/'+c.id,text:String(c.num)})))]));
  });
  w.appendChild(byPart);

  const miss=Object.entries(S.grades).filter(([k,v])=>v==='n'||v==='m');
  if(miss.length){
    w.appendChild(h('h2',{style:'font-family:var(--serif);font-size:1.4rem;font-weight:500;margin:2.2rem 0 .8rem',
      text:'Questions you marked shaky or missed'}));
    w.appendChild(h('div',{class:'marks'},miss.map(([k,v])=>{
      const [cid,i]=k.split(':'); const c=byId[cid]; if(!c||!c.check[+i])return null;
      return h('div',{class:'mark'+(v==='n'?' got':'')},[
        h('span',{class:'mc',text:'Ch '+c.num}),
        h('span',{class:'mt'},[h('a',{href:'#/ch/'+cid,style:'text-decoration:none',text:c.check[+i][0]})]),
        h('span',{class:'pill '+(v==='n'?'red':''),text:v==='n'?'missed':'shaky'})]);
    }).filter(Boolean)));
  }
  w.appendChild(h('div',{style:'display:flex;gap:.5rem;margin-top:2rem;flex-wrap:wrap'},[
    h('button',{class:'primary',onclick:exportNotebook},'Export findings + notebook'),
    h('a',{class:'chip',href:'#/data#reset',text:T('Start the course again')+' \u2192'})]));
  return w;
}
/* Reset used to clear localStorage and reload, and it did not work — twice
   over.

   Reloading fires pagehide and beforeunload, both of which call writeNow, and
   writeNow wrote the still-populated in-memory state straight back into the
   key that had just been removed. The page came back with everything intact.

   And for anyone signed in it could not have worked anyway: on the next boot
   autoSync sees an empty local against a full remote, treats that as a device
   with nothing on it, and pulls the whole lot back down. Wiping the synced
   copy is therefore part of resetting, not an extra. */
async function resetEverything(opts){
  /* Progress lives in three places and a reset that misses any one of them is
     undone on the next load — which is what happened twice. localStorage, the
     signed-in account on the server, and the optional GitHub gist. The
     worksheet's and the plan's own notes are cleared too, so "start again"
     really is the very beginning. Called with {confirmed:true} only by the
     guarded panel below, which has already asked twice. */
  const onAccount = !!(window.ACCOUNT && window.ACCOUNT.user);
  const onGist = !!(window.SYNC && window.SYNC.gh && window.SYNC.gh.config().gistId);
  const where = [onAccount && 'your account', onGist && 'your GitHub backup']
    .filter(Boolean).join(' and ');
  const msg = where
    ? 'Reset ALL progress, notes, marks and predictions — on this device and in '
      + where + '?\n\nClearing ' + where + ' is what stops it coming back on the '
      + 'next load. This cannot be undone.'
    : 'Reset ALL progress, notes, marks and predictions? This cannot be undone.';
  if(!(opts&&opts.confirmed) && !confirm(msg)) return;

  try{ if(window.SYNC && window.SYNC.takeSessionBackup) window.SYNC.takeSessionBackup(); }catch(e){}
  ['aifz-worksheet-v1','aipm-plan-v1','aifz-ws-showall'].forEach(k=>{ try{ localStorage.removeItem(k); }catch(e){} });
  /* replace() swaps the contents of the live state object, so the engine and
     views keep working against the same reference, and writes the blank
     through — which is what the reload will then read. */
  window.STORE.replace({});

  const failed=[];
  if(onAccount){
    try{ await window.ACCOUNT.wipeServer(); }
    catch(e){ failed.push('your account (' + e.message + ')'); }
  }
  if(onAccount){
    try{ const r=await fetch('/api/plan',{method:'PUT',credentials:'same-origin',headers:{'content-type':'application/json','x-aifz':'1'},
      body:JSON.stringify({data:{},reset:true})}); if(!r.ok) throw new Error('status '+r.status); }
    catch(e){ failed.push('your worksheet and plan notes (' + e.message + ')'); }
  }
  if(onGist){
    try{ await window.SYNC.gh.push(); }
    catch(e){ failed.push('your GitHub backup (' + e.message + ')'); }
  }
  if(failed.length){
    alert('Cleared on this device, but not in ' + failed.join(' or ') + '.\n\n' +
          'That copy will restore this device on the next load. Reset again once ' +
          'you are online, or sign out first.');
  }
  location.reload();
}
/* The one reset path. There used to be a second, inline on the data page, and
   it still did the original localStorage.removeItem + reload — so fixing this
   function fixed the button nobody presses while the one under the heading
   "Reset" stayed broken. Anything offering to reset calls this. */
window.RESET_EVERYTHING = resetEverything;

/* Start the course again, with restraints (the learner's own ask, Nov 2026):
   it cannot happen by one stray click. The panel is folded shut; inside it
   you first save a backup (or tick that you do not want one), then type a
   word, and only then does the red button switch on. */
const RESET_WORD='RESTART';
function resetPanel(){
  const SY=window.SYNC;
  const det=h('details',{class:'resetbox',id:'reset'});
  det.appendChild(h('summary',{text:T('Start the course again from the very beginning')}));
  const body=h('div',{class:'rsbody'});
  det.appendChild(body);
  body.appendChild(h('p',{text:T('This erases everything you have done: ticks, chapters marked complete, quiz and question answers, notes, filled templates, sheets, and the worksheet and plan notes. It erases them on this device and in your account. Your language and colour settings stay.')}));
  let saved=false;
  const btn=h('button',{class:'red rsgo',disabled:'disabled',onclick:()=>{ if(ok()) window.RESET_EVERYTHING({confirmed:true}); }},T('Erase everything and start again'));
  const word=h('input',{type:'text',class:'rsword',autocomplete:'off',spellcheck:'false','aria-label':T('Type the word to confirm')});
  const none=h('input',{type:'checkbox',class:'rsnone',id:'rsnone'});
  const msg=h('span',{class:'dim rsmsg'});
  const ok=()=> (saved||none.checked) && word.value.trim().toUpperCase()===RESET_WORD;
  const upd=()=>{ if(ok()) btn.removeAttribute('disabled'); else btn.setAttribute('disabled','disabled'); };
  word.addEventListener('input',upd); none.addEventListener('change',upd);
  body.appendChild(h('ol',{class:'rssteps'},[
    h('li',{},[h('b',{text:T('Save a backup first.')}),' ',T('If you change your mind, you can bring everything back with “Import a backup file” above.'),
      h('div',{class:'rsrow'},[
        h('button',{class:'rsbackup',onclick:async()=>{
          if(SY.canDownload()) SY.exportFile(); else await SY.copyText(SY.exportText());
          saved=true; msg.textContent=T('Backup saved.'); upd(); }},T('Save a backup')),
        msg]),
      h('label',{class:'rsrow',for:'rsnone'},[none,' '+T('I do not need a backup')])]),
    h('li',{},[h('b',{text:T('Type RESTART to confirm.')}),h('div',{class:'rsrow'},[word])]),
    h('li',{},[btn])]));
  return det;
}
window.RESET_PANEL=resetPanel;

function tile(l,v,cls,s){return h('div',{class:'stat'},[h('span',{class:'l',text:l}),
  h('span',{class:'v '+(cls||''),text:v}),s?h('span',{class:'s',text:s}):h('span')]);}

/* The 20-step GPT-2 Transformer Explainer from chapter A8: the clearest picture
   of how a model works. On the Experienced route Track A is a quick quiz, which
   used to hide it; this card keeps it one tap from the route and the labs. */
function explainerCard(where){
  const url='https://poloclub.github.io/transformer-explainer/';
  const card=h('section',{class:'xcard startkeep',id:where==='labs'?'explainer':'explainer-card'},[
    h('span',{class:'cplbl',text:T('Visual foundation: start here')}),
    h('h2',{text:T('See inside a real model: the Transformer Explainer')}),
    h('p',{text:T('A live GPT-2 model you can poke: how words become numbers, how attention picks what matters, and how the next word is chosen. Twenty steps, no code, no key.')}),
    h('div',{class:'xact'},[
      where==='labs'?null:h('a',{class:'btnlink',href:'#/labs#explainer',text:T('Open the Transformer Explainer')+' \u2192'}),
      h('a',{class:where==='labs'?'btnlink':'sm',href:'#/ch/a8#explainer',text:T('With its chapter: A8')+' \u2192'})])]);
  if(where==='labs') card.appendChild(h('figure',{class:'embed'},[
    h('iframe',{src:url,title:'Transformer Explainer',loading:'lazy',referrerpolicy:'no-referrer',style:'height:640px'}),
    h('figcaption',{},[h('span',{text:'Transformer Explainer \u00b7 Polo Club of Data Science, Georgia Tech'}),
      h('a',{href:url,target:'_blank',rel:'noopener',text:T('Open on its own')+' \u2197'})])]));
  return card;
}
/* ---------------- the course in airplane mode (Dec 2026) ----------------
   One download puts every file of the site on this device: the app, the
   book in English and Hinglish, the worksheet, the plan, Python with numpy,
   and the fonts. The service worker (sw.js) serves them when there is no
   network. offline.json lists every file with a hash, so an update fetches
   only what changed. What still needs the internet is said plainly. */
const OFFKEY='aifz-offline-pack', OFFCACHE='aifz-offline-v1';
function offlineState(){ try{ return JSON.parse(localStorage.getItem(OFFKEY)||'null'); }catch(e){ return null; } }
function offlineSave(x){ try{ localStorage.setItem(OFFKEY,JSON.stringify(x)); }catch(e){} }
const mb=b=>(b/1048576).toFixed(b>10485760?0:1)+' MB';
async function offlineManifest(){ const r=await fetch('../offline.json',{cache:'no-store'}); if(!r.ok) throw new Error('offline.json '+r.status); return r.json(); }
/* Python's own files, and the packages the lessons import, with what they depend on */
async function pythonList(py){
  const out=py.core.map(f=>py.base+f);
  try{
    const lock=await (await fetch(py.base+'pyodide-lock.json',{mode:'cors'})).json(), P=lock.packages||{}, seen=new Set();
    const add=n=>{ const k=String(n).toLowerCase(); if(seen.has(k)||!P[k]) return; seen.add(k); out.push(py.base+P[k].file_name); (P[k].depends||[]).forEach(add); };
    py.packages.forEach(add);
  }catch(e){}
  return out;
}
async function fontList(css){
  const out=[];
  for(const u of css){ out.push(u);
    try{ const t=await (await fetch(u,{mode:'cors'})).text(); for(const m of t.matchAll(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g)) out.push(m[1]); }catch(e){} }
  return [...new Set(out)];
}
async function offlineDownload(man,opt,onProg){
  const cache=await caches.open(OFFCACHE);
  const old=offlineState()||{}, have=old.h||{};
  const jobs=man.files.filter(f=>have[f.u[0]]!==f.h||!opt.keep).map(f=>({urls:f.u,b:f.b,h:f.h,key:f.u[0]}));
  if(opt.python&&man.python) (await pythonList(man.python)).forEach(u=>jobs.push({urls:[u],b:0,ext:true}));
  if(opt.fonts) (await fontList(man.fonts||[])).forEach(u=>jobs.push({urls:[u],b:0,ext:true}));
  let done=0, bytes=0, failed=[], extFailed=[];
  const h=Object.assign({},have);
  const one=async j=>{
    try{
      /* Python and the fonts are versioned: a copy already here is kept */
      if(j.ext&&await cache.match(j.urls[0])){ done++; onProg(done,jobs.length,bytes); return; }
      const res=await fetch(j.urls[0],j.ext?{mode:'cors',credentials:'omit'}:{cache:'reload'});
      if(!res.ok) throw new Error(res.status);
      const blob=await res.blob(); bytes+=blob.size;
      for(const u of j.urls) await cache.put(u,new Response(blob,{headers:{'content-type':res.headers.get('content-type')||''}}));
      if(j.key) h[j.key]=j.h;
    }catch(e){ (j.ext?extFailed:failed).push(j.urls[0]); }
    done++; onProg(done,jobs.length,bytes);
  };
  const q=jobs.slice(), N=4;
  await Promise.all(Array.from({length:N},async()=>{ while(q.length) await one(q.shift()); }));
  const st={v:man.v,at:Date.now(),h,python:!!opt.python,fonts:!!opt.fonts,failed:failed.length,files:man.files.length};
  offlineSave(st);
  return {failed,extFailed,bytes,count:jobs.length};
}
async function offlineCheck(man){
  const cache=await caches.open(OFFCACHE); let ok=0;
  for(const f of man.files) if(await cache.match(f.u[0],{ignoreSearch:true})) ok++;
  return {ok,of:man.files.length};
}
/* The Android app (android/): the whole site inside one app that needs no internet.
   Built by .github/workflows/android.yml on every change to main. */
const APK_URL='https://github.com/notrishabhjain/Relevel/releases/latest/download/ai-from-zero.apk';
const IN_APP=()=>/AIFZApp\//.test(navigator.userAgent);
function apkBox(){
  return h('section',{class:'offneeds apkbox',id:'android-app'},[h('h2',{class:'sec',text:T('Get the Android app')}),
    h('p',{text:T('One app with the whole course inside it: the lessons, the story book, the worksheet, the plan and Python. It works with no internet at all.')}),
    h('ol',{},[T('Open this page on your Android phone and press the button below.'),
      T('Open the downloaded file, and allow the install when the phone asks.'),
      T('Open AI From Zero from your app list. Your progress on this phone stays in the app.')].map(t=>h('li',{text:t}))),
    h('p',{},[h('a',{class:'primary apkget',href:APK_URL,text:T('Download the app (APK)')})]),
    h('p',{class:'dim small',text:T('Android may warn that the app is not from the Play Store. That is expected for an app you install from a file.')})]);
}
function pageOffline(){
  const w=h('div',{class:'wrap'});
  if(IN_APP()){
    w.appendChild(h('header',{class:'phead'},[h('h1',{text:T('Use the course offline')}),
      h('p',{class:'lead',text:T('You are using the Android app. Everything is already on this phone: every chapter, the book in English and Hinglish, the worksheet, the plan, the labs and Python. There is nothing to download.')})]));
    w.appendChild(h('section',{class:'offneeds'},[h('h2',{class:'sec',text:T('What still needs the internet')}),
      h('ul',{},[T('Calls to a model (Connect a model, and code cells that call one). Everything else in those lessons works.'),
        T('Outside links, such as further reading and the Transformer Explainer.')].map(t=>h('li',{text:t})))]));
    return w;
  }
  w.appendChild(h('header',{class:'phead'},[h('h1',{text:T('Use the course offline')}),
    h('p',{class:'lead',text:T('Download the whole course once. Then it works in airplane mode, with no notifications to pull you away: lessons, labs, the book in English and Hinglish, the worksheet, the plan, and Python for the code cells.')})]));
  const box=h('section',{class:'offbox'}); w.appendChild(box);
  const needs=h('section',{class:'offneeds'},[h('h2',{class:'sec',text:T('What still needs the internet')}),
    h('ul',{},[
      T('Calls to a model (Connect a model, and code cells that call one). Everything else in those lessons works.'),
      T('Signing in, and saving to your account. Your progress is kept on this device and saves to your account when you are back online.'),
      T('Recorded narration in the book. The phone’s own voice still reads every chapter aloud.'),
      T('Outside links, such as further reading and the Transformer Explainer.'),
      T('Installing new Python packages with pip. numpy and the libraries the lessons use are downloaded with the course.')].map(t=>h('li',{text:t})))]);
  w.appendChild(needs);
  w.appendChild(apkBox());
  w.appendChild(h('section',{class:'offneeds'},[h('h2',{class:'sec',text:T('Tips for airplane mode')}),
    h('ul',{},[
      T('Add the app to your home screen first. Phones keep an installed app’s downloads; a browser tab’s downloads can be cleared after a few weeks unused.'),
      T('Open the app once while online after an update, then press Update here, so the offline copy matches.'),
      T('Your notes, ticks and answers are saved on this device as you go. Make a backup now and then from My data and backups.')].map(t=>h('li',{text:t})))]));
  const draw=async()=>{
    box.innerHTML='';
    const st=offlineState();
    const online=navigator.onLine!==false;
    let man=null; try{ man=await offlineManifest(); }catch(e){}
    if(!('caches' in window)){ box.appendChild(h('p',{class:'warnline',text:T('This browser cannot keep files for offline use. Try Chrome, Edge or Safari.')})); return; }
    const total=man?man.files.reduce((a,f)=>a+f.b,0):0;
    const changed=man&&st?man.files.filter(f=>(st.h||{})[f.u[0]]!==f.h):[];
    const ready=st&&man&&!changed.length&&!st.failed;
    const head=h('div',{class:'offhead'},[
      h('span',{class:'offic'+(ready?' ok':''),html:window.FIGS&&window.FIGS.iconSvg?window.FIGS.iconSvg(ready?'check':'cloud','offsvg'):''}),
      h('div',{},[h('b',{text:ready?T('Ready for airplane mode'):st?T('An update is waiting'):T('Not downloaded yet')}),
        h('p',{class:'dim small',text:st?T('Downloaded')+' '+new Date(st.at).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})+(changed.length?' · '+changed.length+' '+T('files changed since'):''):(man?T('About')+' '+mb(total)+' '+T('for the course, and about 17 MB for Python.'):'')})])]);
    box.appendChild(head);
    if(man){
      const G={app:['The course app, labs and figures','app'],book:['The book in English','book'],bookhi:['The book in Hinglish','book'],worksheet:['The worksheet, English and Hinglish','grid'],plan:['The {weeks}-week plan','calendar']};
      const ul=h('ul',{class:'offgroups'});
      Object.keys(G).forEach(g=>{ const fs=man.files.filter(f=>f.g===g); if(!fs.length) return;
        const got=st?fs.filter(f=>(st.h||{})[f.u[0]]===f.h).length:0;
        ul.appendChild(h('li',{class:got===fs.length?'ok':''},[h('span',{class:'offgi',html:window.FIGS&&window.FIGS.iconSvg?window.FIGS.iconSvg(G[g][1],'offsvg'):''}),
          h('span',{class:'offgt',text:WK(T(G[g][0]))}),h('span',{class:'dim small',text:mb(fs.reduce((a,f)=>a+f.b,0))}),h('span',{class:'offtick',text:got===fs.length?'✓':''})])); });
      box.appendChild(ul);
    }
    const py=h('input',{type:'checkbox',id:'offpy'}); py.checked=st?st.python!==false:true;
    box.appendChild(h('label',{class:'offopt'},[py,h('span',{text:T('Include Python and numpy for the code cells (about 17 MB)')})]));
    const bar=h('div',{class:'offprog',hidden:'hidden'},[h('span',{class:'cpbar big'},h('i',{style:'width:0%'})),h('span',{class:'offpt dim small'})]);
    const msg=h('p',{class:'offmsg',role:'status'});
    const go=h('button',{class:'primary'},ready?T('Download again'):st?T('Update the offline copy'):(T('Download everything')+(man?' ('+mb(total)+')':'')));
    go.disabled=!online||!man;
    go.addEventListener('click',async()=>{
      go.disabled=true; bar.hidden=false; msg.textContent='';
      try{ if(navigator.storage&&navigator.storage.persist) await navigator.storage.persist(); }catch(e){}
      try{
        const r=await offlineDownload(man,{python:py.checked,fonts:true,keep:!!st&&!ready},(d,n,b)=>{
          bar.querySelector('i').style.width=Math.round(d*100/Math.max(n,1))+'%';
          bar.querySelector('.offpt').textContent=d+' / '+n+' '+T('files')+' · '+mb(b); });
        const c=await offlineCheck(man);
        msg.textContent=(r.failed.length?T('Some files did not download. Press the button again to retry them.')+' ('+r.failed.length+')':T('Done. Every file is on this device:'))+' '+c.ok+' / '+c.of+'.'+
          (r.extFailed.length?' '+T('Python or the fonts could not be fetched just now; the course works without them, using your device\u2019s own fonts. Try again later to add them.'):'');
      }catch(e){ msg.textContent=T('The download stopped. Check the connection and press the button again.'); }
      setTimeout(draw,1600);
    });
    box.appendChild(h('div',{class:'pathact'},[go,
      st?h('button',{class:'sm',onclick:async()=>{ const c=await offlineCheck(man); msg.textContent=T('Files on this device')+': '+c.ok+' / '+c.of+'.'; }},T('Check the offline copy')):null,
      st?h('button',{class:'sm quiet',onclick:async()=>{ try{ await caches.delete(OFFCACHE); }catch(e){} try{ localStorage.removeItem(OFFKEY); }catch(e){} draw(); }},T('Remove it')):null].filter(Boolean)));
    box.appendChild(bar); box.appendChild(msg);
    if(!online) box.appendChild(h('p',{class:'warnline',text:T('You are offline now. Downloading needs a connection.')}));
    if(navigator.storage&&navigator.storage.estimate){ try{ const e=await navigator.storage.estimate(); const pers=navigator.storage.persisted?await navigator.storage.persisted():false;
      box.appendChild(h('p',{class:'dim small',text:T('Storage used by this site')+': '+mb(e.usage||0)+(e.quota?' '+T('of about')+' '+mb(e.quota):'')+' · '+T(pers?'kept safe from automatic clearing':'may be cleared by the browser if space runs low')})); }catch(e){} }
  };
  draw();
  return w;
}
/* online or not: one quiet line under the top bar */
function offlineBanner(){
  let b=$('#offbar');
  if(!b){ b=h('div',{class:'offbar',id:'offbar',role:'status',hidden:'hidden'}); const m=$('#main'); if(m&&m.parentNode) m.parentNode.insertBefore(b,m); }
  const off=navigator.onLine===false, st=offlineState();
  document.body.classList.toggle('isoffline',off);
  if(!off){ b.hidden=true; return; }
  b.hidden=false; b.innerHTML='';
  b.appendChild(h('span',{text:'✈ '+T(st?'Offline. The course on this device works; model calls and saving to your account wait for the internet.':'Offline. Only pages you have opened before will load.')+' '}));
  b.appendChild(h('a',{href:'#/offline',text:T(st?'Offline copy':'How to use it offline')+' →'}));
}
addEventListener('online',()=>{ try{offlineBanner();}catch(e){} });
addEventListener('offline',()=>{ try{offlineBanner();}catch(e){} });
/* ---------------- one course, three views (Dec 2026 UX audit) ----------------
   The route (by week), the course map (by part) and the paths (by goal) were
   three separate pages that each looked like "the course". They are one
   place now: the same header, three tabs. */
function courseTabs(active){
  const tabs=[['start','By week','#/start'],['library','By part','#/library'],['paths','By goal','#/paths']];
  return h('div',{class:'coursetabs'},[
    h('span',{class:'ctlbl',text:T('The course')}),
    h('nav',{class:'ctnav','aria-label':T('The course')},tabs.map(([k,l,href])=>{
      const a=h('a',{href,class:'ctab'+(k===active?' on':'')},T(l));
      if(k===active) a.setAttribute('aria-current','page');
      return a; }))]);
}
/* ---------------- paths by goal, and the placement quiz (Dec 2026) ----------------
   From the outside audit: one goal at a time instead of the whole map. A path
   is a shorter way through chapters that already exist (src/data/paths.js);
   the placement quiz says which route and which path to start with. */
/* the plan comes in both languages too */
function planBase(){ return S.lang==='hi'?'/plan/hi/':'/plan/'; }
function pathOf(id){ return (window.PATHS||[]).find(p=>p.id===id); }
function pathChapters(p){ return p.route?window.ROUTE.STEPS.filter(s=>s.kind==='chapter').map(s=>byId[s.ch]).filter(Boolean):(p.chapters||[]).map(id=>byId[id]).filter(Boolean); }
/* the whole course is timed by its route (a first pass of the long chapters), so
   this page and the plan say the same hours */
function pathStats(p){ const cs=pathChapters(p); return {cs,done:cs.filter(c=>S.done[c.id]).length,mins:p.route?window.ROUTE.WEEKS.reduce((a,w)=>a+w.mins,0):cs.reduce((a,c)=>a+(c.minutes||0),0),
  next:cs.find(c=>!S.done[c.id])}; }
function pathCard(p,open){
  const st=pathStats(p), mine=(S.path||'full')===p.id, pct=st.cs.length?st.done/st.cs.length:0, R=20, C=2*Math.PI*R;
  const card=h('section',{class:'pathcard'+(mine?' mine':''),id:'path-'+p.id});
  card.appendChild(h('div',{class:'pathhead'},[
    h('span',{class:'pathic',html:window.FIGS&&window.FIGS.iconSvg?window.FIGS.iconSvg(p.icon||'map','pathsvg'):''}),
    h('div',{class:'pathm'},[h('h3',{text:T(p.title)}),h('p',{class:'dim',text:WK(T(p.who))}),
      h('p',{class:'pathmeta',text:(p.route?WK(T('The {weeks}-week plan')):st.cs.length+' '+T('chapters'))+' · '+T('about')+' '+fmtMins(st.mins)+' · '+st.done+'/'+st.cs.length+' '+T('done')})]),
    h('span',{class:'pathring',html:'<svg viewBox="0 0 48 48" aria-hidden="true"><circle class="bg" cx="24" cy="24" r="'+R+'"/><circle class="fg" cx="24" cy="24" r="'+R+'" stroke-dasharray="'+(C*pct).toFixed(1)+' '+C.toFixed(1)+'" transform="rotate(-90 24 24)"/></svg>'})]));
  if(!p.route){
    /* the path as a row of stops: one per chapter, ticked when done */
    const trail=h('ol',{class:'pathtrail'});
    st.cs.forEach(c=>trail.appendChild(h('li',{class:S.done[c.id]?'done':st.next===c?'now':''},[
      h('a',{href:'#/ch/'+c.id,title:c.num+'. '+T(c.title)},[h('b',{text:String(c.num)}),h('span',{text:shortTitle(T(c.title))})])])));
    card.appendChild(trail);
  }
  const act=h('div',{class:'pathact'});
  if(p.route) act.appendChild(h('a',{class:'btnlink',href:'#/start',text:WK(T('See the {weeks}-week route'))+' →'}));
  else if(st.next) act.appendChild(h('a',{class:'btnlink',href:'#/ch/'+st.next.id,text:T(st.done?'Continue':'Start')+': '+st.next.num+'. '+shortTitle(T(st.next.title))+' →'}));
  else act.appendChild(h('span',{class:'pill ok',text:T('Path complete')}));
  if(mine) act.appendChild(h('span',{class:'pill',text:T('Your path')}));
  else act.appendChild(h('button',{class:'sm',onclick:()=>{ if(p.id==='full') delete S.path; else S.path=p.id; save(); route(); }},T('Make this my path')));
  card.appendChild(act);
  return card;
}
function pagePaths(){
  const w=h('div',{class:'wrap'});
  w.appendChild(courseTabs('paths'));
  w.appendChild(h('header',{class:'phead'},[h('h1',{text:T('Paths by goal')}),
    h('p',{class:'lead',text:T('You do not need to read all {n} chapters. Pick the one goal you have now. Each path is a shorter way through the same chapters, and you can change it any time.').replace('{n}',CH.length)})]));
  const pl=S.placement;
  w.appendChild(h('section',{class:'pathquiz'},[
    h('span',{class:'pathic',html:window.FIGS&&window.FIGS.iconSvg?window.FIGS.iconSvg('target','pathsvg'):''}),
    h('div',{},[h('b',{text:T(pl?'Your placement result is below each path.':'Not sure which path? Take the 10-question placement quiz.')}),
      h('p',{class:'dim small',text:T('About three minutes. It suggests a route and a path, and changes nothing until you choose.')})]),
    h('a',{class:'btnlink',href:'#/placement',text:T(pl?'Take it again':'Find my starting point')+' →'})]));
  (window.PATHS||[]).forEach(p=>w.appendChild(pathCard(p)));
  return w;
}
function placementResult(sc){
  const route=sc.pm>=4?'experienced':'full';
  const path=sc.pm<4&&sc.ai<4?'full':sc.pm>=4&&sc.ai<6?'aiess':sc.ship<4?'evals':'agents';
  return {route,path};
}
function pagePlacement(){
  const w=h('div',{class:'wrap'}), Q=window.PLACEMENT||[];
  w.appendChild(h('header',{class:'phead'},[h('h1',{text:T('Find your starting point')}),
    h('p',{class:'lead',text:T('Ten quick questions about what you have done and what you know. Answer honestly: “Not sure” is a useful answer.')})]));
  const box=h('section',{class:'placebox'}); w.appendChild(box);
  let i=0; const ans=[];
  function draw(){
    box.innerHTML='';
    const dots=h('div',{class:'placedots','aria-hidden':'true'});
    Q.forEach((_,j)=>dots.appendChild(h('i',{class:j<i?'done':j===i?'now':''})));
    box.appendChild(dots);
    if(i<Q.length){
      const q=Q[i];
      box.appendChild(h('p',{class:'dim small',text:T('Question')+' '+(i+1)+' / '+Q.length}));
      box.appendChild(h('h2',{class:'placeq',text:T(q.q)}));
      const opts=h('div',{class:'placeopts'});
      q.o.forEach((o,j)=>opts.appendChild(h('button',{type:'button',class:'placeopt',onclick:()=>{ans[i]=j;i++;draw();}},[h('span',{class:'placel',text:String.fromCharCode(65+j)}),h('span',{text:T(o)})])));
      box.appendChild(opts);
      if(i>0) box.appendChild(h('button',{type:'button',class:'sm quiet',onclick:()=>{i--;draw();}},'← '+T('Back')));
      return;
    }
    const sc={pm:0,ai:0,ship:0};
    Q.forEach((q,j)=>{ const a=ans[j]; sc[q.a]+=q.k==null?a:(a===q.k?2:0); });
    const r=placementResult(sc); S.placement={at:Date.now(),...sc,...r}; save();
    const P=pathOf(r.path);
    box.appendChild(h('h2',{class:'placeq',text:T('Your starting point')}));
    const bar=(k,label,max)=>h('div',{class:'placebar'},[h('span',{text:T(label)}),h('span',{class:'cpbar'},h('i',{style:'width:'+Math.round(sc[k]*100/max)+'%'})),h('b',{text:sc[k]+'/'+max})]);
    box.appendChild(bar('pm','Product work',6)); box.appendChild(bar('ai','AI basics',8)); box.appendChild(bar('ship','Shipping AI safely',6));
    box.appendChild(h('p',{text:T(r.route==='experienced'?'You have done product work before, so the Experienced route fits: the product chapters become short refresher quizzes.':'Start with the Full route: it builds the product habits the AI chapters lean on.')}));
    box.appendChild(h('p',{text:T('Suggested path')+': ',},[h('b',{text:T(P.title)})]));
    box.appendChild(h('div',{class:'pathact'},[
      h('button',{class:'primary',onclick:()=>{ if(r.route==='experienced') S.route='experienced'; else delete S.route; if(r.path==='full') delete S.path; else S.path=r.path; save(); applyRoute(); updateProgress(); location.hash='#/paths'; }},T('Use this route and path')),
      h('a',{class:'chip',href:'#/paths',text:T('See every path')+' →'})]));
  }
  draw();
  return w;
}
function pageLabs(){
  const w=h('div',{class:'wrap-wide'});
  w.appendChild(h('header',{class:'phead'},[
    h('div',{class:'eyebrow'},[h('span',{text:'No API key required'})]),
    h('h1',{text:'Interactive tools'}),
    h('p',{html:'Every simulation here is shaped to reproduce the behaviour its chapter teaches, so you can meet each failure with your own hands before — or without — spending a single credit. They are not substitutes for the notebook work; they are rehearsals for it.'})]));
  w.appendChild(explainerCard('labs'));
  /* every lab, ticked once played, with the boss-level badges (moved here from the route, Dec 2026) */
  if(window.PLAYUI) w.appendChild(window.PLAYUI.arcade());
  const order=[['tokenizer',1],['receipt',1],['temperature',2],['chunker',3],['meaningmap',5],
    ['prdial',6],['schema',8],['agentloop',9],['contextrot',10],['cache',10],['reasoning',11],
    ['fusion',12],['injection',13],['trifecta',13],['judge',14],['costmodel',15],
    ['ttftrace',11.5],['routesim',15],['tco',18.5],['escalator',19],['confui',20],['ctxbudget',23],['aclpipe',24],['packetflow',24],
    ['approve',26],['mcpa2a',27],['regress',29],['oteltree',30],['launchday',33],['permmodes',31],['raci','C1'],['spikegates','C2'],['archtree','C4'],['brief10','C4'],['incidentclock','C6']];
  order.forEach(([k,ch])=>{
    const L=window.LABS[k];if(!L)return;
    const b=labBlock(k);
    b.querySelector('.labhead').appendChild(
      h('a',{class:'pill',style:'margin-left:auto;text-decoration:none',href:chHref(ch)||'#/library',text:'Ch '+ch}));
    w.appendChild(b);
  });
  return w;
}

/* ---------------- shell ---------------- */
/* The sidebar has three jobs and each gets its own block: the five places you
   go every day, the course itself as an outline you can open anywhere, and a
   drawer for everything else, grouped by what it is for rather than listed.
   Every label is a plain phrase for what the page does, and the same phrase is
   the page's heading and its breadcrumb, so the name you click is the name you
   land on. */
let railFocus=null, railOpen={};
function railOutline(){
  const eng=window.ENG, pp=eng.partProgress(S), cur=eng.currentChapter(S);
  const hereId=(location.hash.match(/^#\/ch\/([^/#]+)/)||[])[1];
  const hereCh=hereId&&byId[hereId];
  const focus=hereCh?hereCh.part:(cur?cur.c.part:null);
  /* Opening or closing a part is a choice about the part you are in; moving to
     another part starts again from the part you are in. */
  if(focus!==railFocus){ railFocus=focus; railOpen={}; }
  const box=h('div',{class:'railsec railcourse'},[
    h('h2',{text:T('The course')})]);
  /* Folded by default (Dec 2026): the home shows this week, so the list of
     every chapter waits until asked for. */
  box.appendChild(h('button',{class:'railtog railall','aria-expanded':String(!!S.railAll),
    onclick:()=>{S.railAll=!S.railAll;save();renderRail();}},(S.railAll?'\u25be ':'\u25b8 ')+T(S.railAll?'Hide the chapter list':'Browse all chapters')));
  if(!S.railAll) return box;
  pp.forEach(g=>{
    const open=railOpen[g.n]!==undefined?railOpen[g.n]:g.n===focus;
    box.appendChild(h('button',{class:'railpart'+(g.n===focus?' cur':'')+(g.complete?' done':''),
      'aria-expanded':String(open),
      onclick:()=>{railOpen[g.n]=!open;renderRail();}},[
      h('span',{class:'rpc',text:open?'\u25be':'\u25b8'}),
      h('span',{class:'rpt'},[h('b',{text:partLabel(g.part)}),' ',T(g.part.title)]),
      h('span',{class:'rpp',text:g.done+'/'+g.total})]));
    if(open) box.appendChild(h('ul',{class:'navlist railchs'},g.chs.map(c=>
      h('li',{},[h('a',{href:'#/ch/'+c.id,title:c.num+'. '+T(c.title),
        class:'rch'+(hereId===c.id?' on':'')},[
        h('span',{class:'nnum',text:String(c.num)}),
        h('span',{style:'flex:1',text:shortTitle(T(c.title))}),
        S.done[c.id]?h('span',{class:'ndone',text:'\u2713'}):null])]))));
  });
  return box;
}
function renderRail(){
  const r=$('#rail');r.innerHTML='';
  /* the same one progress number as the learner home (Phase 5.1) */
  const pr=routeProgress();
  r.appendChild(h('div',{class:'brand'},[
    h('a',{href:'#/',style:'text-decoration:none;color:inherit'},[h('h1',{text:'AI From Zero'})]),
    h('a',{class:'prog',href:'#/',style:'display:block;text-decoration:none;color:inherit'},[h('div',{class:'bar'},[h('i',{style:'width:'+(pr?pr.pct:0)+'%'})]),
      h('span',{class:'pct',text:pr?progressText(pr):''})])]));
  /* what is new, one tap from anywhere (Dec 2026) */
  if(window.WHATSNEW) r.appendChild(h('a',{class:'railnewpill',href:'#/new'},[
    h('span',{class:'rnstar',html:window.FIGS&&window.FIGS.iconSvg?window.FIGS.iconSvg('star','rnsvg'):''}),
    h('span',{text:T('What’s new')}),h('b',{text:String(window.WHATSNEW.sections.length)})]));
  if(window.FOCUS) r.appendChild(h('a',{class:'railnewpill railfocus',href:'#/focus'},[
    h('span',{class:'rnstar',text:'\u25B6'}),h('span',{text:T('Just 5 minutes')}),h('b',{text:String(window.FOCUS.streak())})]));
  /* achievements: level and XP, one tap to the badges and the certificate */
  if(window.REWARDS){ try{ const sm=window.REWARDS.summary();
    r.appendChild(h('a',{class:'railnewpill railrw',href:'#/rewards'},[
      h('span',{class:'rnstar',text:'\u{1F3C6}'}),h('span',{text:T('Level')+' '+sm.level.n+' \u00b7 '+T(sm.level.name)}),h('b',{text:(sm.xp>=1000?(sm.xp/1000).toFixed(1)+'k':String(sm.xp))})])); }catch(e){} }
  /* line icons in the menu, not text symbols (Dec 2026, "make it welcoming") */
  const ico=n=>window.FIGS&&window.FIGS.iconSvg?window.FIGS.iconSvg(n,'navsvg'):'';
  const here0='#'+(location.hash.split('#')[1]||'/');
  /* the course's three views (by week, by part, by goal) are one place in the menu */
  const here=['#/library','#/paths','#/placement'].includes(here0)?'#/start':here0;
  const sec=(title,items,cls)=>{
    const s=h('div',{class:'railsec'+(cls?' '+cls:'')},[h('h2',{text:T(title)})]);
    s.appendChild(h('ul',{class:'navlist'},items.map(([href,num,label])=>
      h('li',{},[h('a',{href,class:here===href?'on':''},[
        h('span',{class:'nnum',html:ico(num)}),h('span',{style:'flex:1',text:T(label)})])]))));
    return s;};
  const dueN=window.ENG?window.ENG.dueList(S).length:0;

  /* About eight places in two short groups (audit plan, Phase 5.2): the ones
     that say what to do next, then the ones for practising and checking.
     The chapter outline sits below them as a reference, and everything else
     is under "More", grouped by what it is for. Every old address still
     opens the same page. */
  /* One course, one map (Dec 2026 UX audit): today's week, the course in
     its three views, and the project. The book, the worksheet and the plan
     are other formats of the same course, so they sit together, quietly. */
  r.appendChild(sec('Learn',[
    ['#/','home','Today'],
    ['#/start','map','The course'],
    ['#/project','rocket','Your project']]));

  r.appendChild(sec('Practise',[
    ['#/practice','target','Practice questions'],
    ['#/interview','chat','Interview practice'],
    ['#/tutor','bolt','AI tutor'],
    ['#/skills','chart','My skills'],
    ['#/setup','key','Connect a model']]));

  r.appendChild(sec('Other formats',[
    ...(bookHere()?[[bookBase(),'book','Read it as a story']]:[]),
    [S.lang==='hi'?'/worksheet/hi/':'/worksheet/','doc','Worksheet to print and tick'],
    [planBase(),'clock','Plan with dates and reviews']],'railformats'));

  const openMore=!!S.railmore;
  const nDraft=window.STUDIO?window.STUDIO.dirtyKinds().length:0;
  const more=h('div',{class:'railsec'});
  /* An unpublished draft is not something to hide behind a disclosure. */
  more.appendChild(h('button',{class:'railtog',onclick:()=>{S.railmore=!S.railmore;save();renderRail();}},
    (openMore?'▾ ':'▸ ')+T('More')+
    (nDraft?('  ('+nDraft+' '+T(nDraft>1?'drafts':'draft')+')'):'')));
  if(openMore){
    const group=(title,items)=>{
      more.appendChild(h('h3',{class:'railgrp',text:T(title)}));
      more.appendChild(h('ul',{class:'navlist'},items.map(([href,num,label,extra])=>
        h('li',{},[h('a',{href,class:here===href?'on':''},[
          h('span',{class:'nnum',text:num}),h('span',{style:'flex:1',text:T(label)+(extra||'')})])]))));
    };
    group('Try it here',[
      ['#/workbench','▷','Workbench: run code here'],
      ['#/playground','◌','Playground: try prompts'],
      ['#/sheets','▦','Sheets: spreadsheets here'],
      ['#/labs','▧','Interactive tools'],
      ['#/exercises','✎','Longer exercises'],
      ['#/processes','⟳','Repeatable work routines']]);
    group('Build documents',[
      ['#/templates','▧','Fill-in templates'],
      ['#/card','▣','Governance doc builder'],
      ['#/vendor','⌗','Questions to ask vendors'],
      ['#/map','◆','Where AI systems break']]);
    group('My records',[
      ['#/notebook','✏','My notes'],
      ['#/analytics','◔','How I am doing over time'],
      ['#/ledger','∆','My predictions vs reality'],
      ['#/decisions','◈','Decision log'],
      ['#/failures','✗','Failure log'],
      ['#/evidence','▤','Artifact vault']]);
    group('Look things up',[
      ['#/library','▤','The course map: every chapter'],
      ['#/later','◔','Not yet — what to ignore for now'],
      ['#/glossary','∎','Glossary of every term'],
      ['#/appendix','≡','Worksheet, question bank, sources']]);
    group('Settings',[
      ['#/language','अ','Language: English or Hinglish'],
      ['#/offline','✈','Use the course offline'],
      ['#/install','▢','Install on iPad or phone'],
      ['#/data','⇄','My data and backups'],
      ['#/studio','✦','Edit this course',nDraft?'  ('+nDraft+')':'']]);
  }
  r.appendChild(more);
  /* colours live with the other settings, not in the top bar (Dec 2026 UX audit) */
  r.appendChild(h('div',{class:'railfoot'},[h('button',{class:'railtheme',id:'themebtn','aria-label':T('Theme'),onclick:()=>{
    S.theme=S.theme==='dark'?'light':S.theme==='light'?null:'dark';save();applyTheme();}},[h('span',{class:'thic','aria-hidden':'true',html:ico(S.theme==='dark'?'sun':'moon')}),h('span',{class:'thtx',text:T('Theme')})])]));
  try{ applyTheme(); }catch(e){}
}

function updateProgress(){
  try{renderNextBar();}catch(e){}
  const pr=routeProgress();
  const b=$('.brand .bar i'),p=$('.brand .pct');
  if(b&&pr)b.style.width=pr.pct+'%';
  if(p&&pr)p.textContent=progressText(pr);
}

/* ---------------- install as an app ----------------

   The tracker is a web page that also installs to a home screen, which matters
   more than it sounds: installed, it opens full-screen with no address bar, it
   keeps working on a train, and it sits next to everything else you actually
   open. Android and desktop Chrome offer this themselves. iPhone and iPad never
   prompt — the only route is Share → Add to Home Screen, and a reader who does
   not know that concludes the app simply does not support their tablet. */
let deferredInstall=null;
window.addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); deferredInstall=e;
  const b=$('#installnow'); if(b)b.hidden=false; });

function platformGuess(){
  const ua=navigator.userAgent||'';
  const ios=/iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);   // iPadOS says Mac
  if(ios)return 'ios';
  if(/Android/.test(ua))return 'android';
  return 'desktop';
}
function isInstalled(){
  return window.matchMedia('(display-mode: standalone)').matches || navigator.standalone===true;
}

function pageInstall(){
  const w=h('div',{class:'wrap'});
  const here=platformGuess();
  w.appendChild(h('header',{class:'phead'},[
    h('div',{class:'eyebrow'},[h('span',{text:'Two minutes'}),h('span',{class:'dot'}),
      h('span',{text:'nothing to download'})]),
    h('h1',{text:'Put this on your home screen'}),
    h('p',{text:'It installs as an app — full screen, no address bar, opens offline. '+
      'There is no app store involved and nothing is downloaded; the page you are reading becomes the app.'})]));

  if(isInstalled())
    w.appendChild(h('div',{class:'callout'},[h('span',{class:'lbl',text:'Already installed'}),
      h('p',{text:'You are reading this inside the installed app. Nothing left to do.'})]));

  const step=(title,tag,mine,lines,note)=>{
    const sec=h('section',{class:'part'});
    sec.appendChild(h('div',{class:'parthead'},[
      h('span',{class:'idx',text:tag}),h('h2',{text:title}),
      mine?h('span',{class:'t',text:'you are on this'}):null]));
    const d=h('div',{class:'prose'});
    d.appendChild(h('ol',{class:'num'},lines.map(l=>h('li',{html:l}))));
    if(note)d.appendChild(h('div',{class:'callout'},[h('span',{class:'lbl',text:'Worth knowing'}),h('p',{html:note})]));
    sec.appendChild(d);
    return sec;
  };

  const order=[here].concat(['ios','android','desktop'].filter(x=>x!==here));
  const cards={
    ios: ()=>step('iPad and iPhone','◲',here==='ios',[
      'Open this site in <strong>Safari</strong>. Chrome on iOS cannot add to the home screen reliably — Safari can.',
      'Tap the <strong>Share</strong> button — the square with an arrow coming out of the top. On an iPad it is in the top toolbar; on an iPhone it is at the bottom.',
      'Scroll the share sheet down and tap <strong>Add to Home Screen</strong>.',
      'Tap <strong>Add</strong>. The icon appears on your home screen.'],
      'iOS gives an installed app its own storage, separate from Safari. So the first time you open it from the home screen, sign in again on the <a href="#/data">Progress &amp; Backup</a> page — after that both stay in step, because progress syncs through your account rather than through the browser.'),
    android: ()=>step('Android','◱',here==='android',[
      'Open this site in <strong>Chrome</strong>.',
      'Chrome usually offers <strong>Install app</strong> by itself. If it does, take it and you are done.',
      'Otherwise open the <strong>⋮</strong> menu and choose <strong>Install app</strong> (older versions say <em>Add to Home screen</em>).'],
      null),
    desktop: ()=>step('Windows and Mac','▭',here==='desktop',[
      'In <strong>Chrome</strong> or <strong>Edge</strong>, look for the install icon at the right-hand end of the address bar — a small screen with an arrow.',
      'Or open the menu and choose <strong>Install AI From Zero</strong>. It then opens in its own window, like any other application.'],
      'Safari on a Mac does not install web apps this way. Add it to your Favourites instead, or use Chrome or Edge for the installed version.')
  };
  const btn=h('button',{class:'primary',id:'installnow',hidden:deferredInstall?null:'hidden',
    onclick:async()=>{ if(!deferredInstall)return; deferredInstall.prompt();
      await deferredInstall.userChoice; deferredInstall=null; btn.hidden=true; }},
    'Install it now');
  w.appendChild(h('div',{style:'margin:0 0 1.4rem'},[btn]));
  order.forEach(k=>w.appendChild(cards[k]()));

  /* The book and the plan are apps of their own, with their own icons. They
     sit at /book/ and /plan/, beside this one at /app/, so a phone keeps
     all three side by side. */
  const three=h('section',{class:'part'});
  three.appendChild(sectionHead('◫','The book and the plan are apps too'));
  three.appendChild(h('div',{class:'prose'},[
    h('p',{text:'Each installs as its own app with its own icon, next to this one. Open it, tap Install app, done. All three show the same progress.'}),
    h('ul',{},[
      h('li',{},[h('a',{href:'/book/',text:'The book'}),h('span',{text:': the course told as one story, in English and Hinglish. Installs as AFZ Book.'})]),
      h('li',{},[h('a',{href:planBase(),text:'The plan'}),h('span',{text:WK(': the {weeks} weeks, week by week. Installs as AI PM Plan.')})])])]));
  w.appendChild(three);

  const sec=h('section',{class:'part'});
  sec.appendChild(sectionHead('★','If it does not work'));
  const t=h('table');
  t.appendChild(h('thead',{},h('tr',{},[h('th',{text:'What you see'}),h('th',{text:'Why'}),h('th',{text:'Fix'})])));
  t.appendChild(h('tbody',{},[
    ['No <em>Add to Home Screen</em> in the share sheet','You are in Chrome or another browser on iOS, or in an in-app browser opened from WhatsApp or Gmail','Open the address in Safari itself — tap the ⋯ or the compass icon and choose <em>Open in Safari</em>'],
    ['The icon is a grey screenshot of the page','An older copy of the site is cached on the device','Pull down to refresh the page once, then add it again'],
    ['Chrome says <em>This app is already installed</em> on the book or the plan','This app was installed before 27 October 2026, when it claimed the whole site, the book and the plan included','Remove AI From Zero once (long-press its icon → App info → Uninstall). Install it again from this page, then install the book and the plan from their own pages'],
    ['Installed app shows no progress','Installed apps get their own storage on iOS','Sign in inside the installed app on the <a href="#/data">Progress &amp; Backup</a> page. Your progress is on your account, not on the device'],
    ['No install option on desktop','Safari and Firefox do not install web apps','Use Chrome or Edge, or just bookmark it — everything works the same in a normal tab']
  ].map(r=>h('tr',{},r.map(x=>h('td',{html:x}))))));
  sec.appendChild(h('div',{class:'tblwrap',tabindex:'0'},t));
  w.appendChild(sec);

  w.appendChild(h('div',{class:'foot'},[h('span'),h('a',{href:'#/setup',text:T('Connect a model')+' →'})]));
  return w;
}

/* ---------------- language ---------------- */
function pageLanguage(){
  const w=h('div',{class:'wrap'});
  const cov=hingCoverage();
  w.appendChild(h('header',{class:'phead'},[
    h('div',{class:'eyebrow'},[h('span',{text:'Reading language'})]),
    h('h1',{text:'English or Hinglish'}),
    h('p',{text:'The course is written in English. It can also be read in Hinglish — the '+
      'English-Hindi mix people actually speak at work. The ideas, the questions and the '+
      'order are identical; only the sentences change.'})]));

  const pick=(label,sub,val)=>{
    const on=(S.lang||null)===val;
    return h('button',{class:'opt'+(on?' sel':''),style:'text-align:left',
      onclick:()=>{ S.lang=val; save(); applyLang(); }},
      [h('span',{class:'ok',text:on?'✓':'·'}),
       h('span',{},[h('strong',{text:label}),h('span',{class:'needwhy',text:' — '+sub})])]);
  };
  w.appendChild(h('div',{class:'qbody',style:'margin-bottom:1.6rem'},[
    pick('English','As written. Every line, everywhere.',null),
    pick('Hinglish','Roman script. Technical terms stay in English on purpose.','hi')]));

  w.appendChild(h('div',{class:'callout'},[h('span',{class:'lbl',text:'Which words stay in English'}),
    h('p',{html:'Token, prompt, context, retrieval, embedding, chunk, eval, latency, '+
      'hallucination, agent, injection — and every other term the industry uses. '+
      'Translating those would teach you a vocabulary nobody else speaks, and the whole '+
      'point of the glossary is that you can use these words in a meeting. '+
      'The explanation around them is what changes.'})]));

  const sec=h('section',{class:'part'});
  sec.appendChild(sectionHead('☰','How much is translated so far'));
  sec.appendChild(h('p',{class:'dim',style:'font-size:.87rem;margin:0 0 1rem',
    text: cov.pct >= 100
      ? 'Every line of the course has a Hinglish version. If a line is ever edited in English '+
        'its translation stops applying and that line reads in English again — never blank, '+
        'and the figure below will say so.'
      : 'Hinglish is being added a section at a time. Anything not translated yet is shown '+
        'in English rather than left blank, so nothing is ever missing from a page — you will '+
        'just see the two mixed while this fills in.'}));
  const bar=(label,o)=>{
    const pct=o.total?Math.round(o.have*100/o.total):0;
    return h('div',{class:'skrow'},[
      h('span',{class:'skn'},[h('strong',{text:label})]),
      h('span',{class:'skm'},[
        h('span',{class:'meter'},[h('i',{class:pct>=70?'ok':pct>=30?'':'low',
          style:'width:'+Math.max(2,pct)+'%'})]),
        h('span',{class:'skpct',text:pct+'%'})])]);
  };
  const list=h('div',{class:'skrows'});
  cov.groups.forEach(o=>list.appendChild(bar(o.label,o)));
  sec.appendChild(list);
  sec.appendChild(h('div',{class:'stats',style:'margin-top:1rem'},[
    tile('overall',cov.pct+'%',cov.pct>66?'ok':''),
    tile('lines translated',cov.have+' / '+cov.total,'')]));
  w.appendChild(sec);
  return w;
}


/* ---------- The workbench: Appendix C as forms rather than headings ----------

   The book prints nine templates as lists of field names. Printed, they are
   read once and never filled; the whole point of an Experiment Record is that
   there are forty of them by the end. So each one here is a form you can take
   a fresh copy of, every copy persists like everything else, and every copy
   exports as markdown you can paste into a repository.

   State shape: S.tpl['exp:3'] = {v:{'0':'…'}, at:<ms>, done:0}. The copy id
   carries the template key so a template can be removed from the book without
   orphaning somebody's filled-in copies under a numeric index. */
const TPL=()=>((window.APPENDIX||{}).templates||[]);
const tplById=k=>TPL().filter(t=>t.key===k)[0];
function tplCopies(key){
  return Object.keys(S.tpl||{}).filter(id=>id.slice(0,id.indexOf(':'))===key)
    .sort((a,b)=>(S.tpl[a].at||0)-(S.tpl[b].at||0));
}
function tplNew(key){
  let n=1; while(S.tpl[key+':'+n]) n++;
  S.tpl[key+':'+n]={v:{},at:Date.now(),done:0};
  save(); return key+':'+n;
}
function tplFilled(id){
  const c=S.tpl[id]; if(!c)return 0;
  return Object.values(c.v||{}).filter(v=>v&&String(v).trim()).length;
}
/* ---------- Portfolio Pack (audit plan, 4.12) ----------
   One click, one file: every filled template, the Decision Log and the
   Failure Log, the Track C delivery plan, and every sheet as CSV (the cost
   model, the eval scoreboard, the risk register, the sprint plan and the
   rest). A ZIP made here in the page, stored without compression, so no
   library is needed and nothing leaves the browser. */
const CRC32T=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0;}return t;})();
function crc32(b){let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=CRC32T[(c^b[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0;}
function zipBlob(files){
  const enc=new TextEncoder(), parts=[], central=[];
  const u16=n=>[n&255,(n>>>8)&255], u32=n=>[n&255,(n>>>8)&255,(n>>>16)&255,(n>>>24)&255];
  let off=0, csize=0;
  for(const f of files){
    const name=enc.encode(f.name), data=enc.encode(f.text), crc=crc32(data);
    /* version 20, UTF-8 names (bit 11), stored, date 1 Jan 1980 */
    const common=[...u16(0x0800),...u16(0),...u16(0),...u16(0x21),...u32(crc),...u32(data.length),...u32(data.length),...u16(name.length),...u16(0)];
    const local=new Uint8Array([...u32(0x04034b50),...u16(20),...common]);
    parts.push(local,name,data);
    const cen=new Uint8Array([...u32(0x02014b50),...u16(20),...u16(20),...common,...u16(0),...u16(0),...u16(0),...u32(0),...u32(off)]);
    central.push(cen,name); csize+=cen.length+name.length;
    off+=local.length+name.length+data.length;
  }
  const end=new Uint8Array([...u32(0x06054b50),...u16(0),...u16(0),...u16(files.length),...u16(files.length),...u32(csize),...u32(off),...u16(0)]);
  return new Blob([...parts,...central,end],{type:'application/zip'});
}
function portfolioFiles(){
  S.tpl=S.tpl||{};
  const day=new Date().toISOString().slice(0,10), files=[];
  const filled=Object.keys(S.tpl).filter(id=>tplFilled(id)>0).sort();
  const log=(key,title)=>{
    const ids=filled.filter(id=>id.startsWith(key+':'));
    return '# '+title+'\n\n'+(ids.length?ids.map(id=>tplMarkdown(id).replace(/^# /,'## ')).join('\n---\n\n'):'_No entries yet._\n');
  };
  filled.forEach(id=>{ const [k,n]=id.split(':'); files.push({name:'templates/'+k+'-'+n+'.md',text:tplMarkdown(id)}); });
  files.push({name:'decision-log.md',text:log('adr','Decision Log')});
  files.push({name:'failure-log.md',text:log('fail','Failure Log')});
  files.push({name:'track-c/delivery-plan.md',text:log('delivery','Track C delivery plan')});
  files.push({name:'interview-practice.md',text:interviewMarkdown()});
  const sheets=(window.SHEETS&&window.SHEETS.files)?window.SHEETS.files():[];
  sheets.forEach(f=>files.push({name:'sheets/'+f.name,text:f.csv}));
  const readme='# AI From Zero: portfolio pack\n\n_Exported '+day+'_\n\n'+
    '- '+filled.length+' filled template copies, in `templates/`\n'+
    '- The Decision Log and the Failure Log\n'+
    '- The Track C delivery plan, in `track-c/`\n'+
    '- Your interview practice drafts\n'+
    '- '+sheets.length+' sheets as CSV, in `sheets/`\n\n'+
    'Check every file for keys and real personal data before you publish any of it.\n';
  files.unshift({name:'README.md',text:readme});
  return files;
}
/* ---------------- interview practice (the audit's hiring proof) ----------------
   Twelve questions an AI project or product manager is asked (src/data/interview.js),
   each with the four points a strong answer covers and the chapter that teaches
   it. One question open at a time; the draft and the ticks are saved in S.iv, a
   two-minute timer helps you say it out loud, and the case study template is the
   material every answer should draw on. Drafts go into the Portfolio Pack. */
function interviewMarkdown(){
  const IV=window.INTERVIEW||{questions:[],groups:[]}; S.iv=S.iv||{};
  let md='# '+T('Interview practice: your drafts')+'\n\n';
  IV.questions.forEach(q=>{ const r=S.iv[q.id]||{};
    md+='## '+T(q.q)+'\n\n'+((r.a||'').trim()||'_'+T('Not drafted yet.')+'_')+'\n\n';
    md+=q.covers.map((c,i)=>'- ['+((r.c||[])[i]?'x':' ')+'] '+T(c)).join('\n')+'\n\n'; });
  return md;
}
function pageInterview(){
  const IV=window.INTERVIEW||{questions:[],groups:[]}; S.iv=S.iv||{};
  const w=h('div',{class:'wrap interview'});
  w.appendChild(h('header',{class:'phead'},[h('h1',{text:T('Interview practice')}),
    h('p',{text:T('Twelve questions an AI project or product manager is asked, with what a strong answer covers. Draft your answer, tick what it covers, then say it out loud in two minutes.')})]));
  const sum=h('div',{class:'ivsum'}); w.appendChild(sum);
  const drawSum=()=>{ const qs=IV.questions, drafted=qs.filter(q=>((S.iv[q.id]||{}).a||'').trim().length>20).length;
    const pts=qs.reduce((a,q)=>a+((S.iv[q.id]||{}).c||[]).filter(Boolean).length,0), all=qs.length*4;
    sum.innerHTML='';
    sum.append(h('div',{class:'ivstat'},[h('b',{text:T('{n} of {of} questions drafted').replace('{n}',drafted).replace('{of}',qs.length)}),h('span',{class:'cpbar big'},h('i',{style:'width:'+Math.round(drafted*100/qs.length)+'%'}))]),
      h('div',{class:'ivstat'},[h('b',{text:T('{n} of {of} points covered').replace('{n}',pts).replace('{of}',all)}),h('span',{class:'cpbar big'},h('i',{style:'width:'+Math.round(pts*100/all)+'%'}))])); };
  drawSum();
  if(window.PLAYUI){
    const fc=window.PLAYUI.flash(IV.questions,id=>'#/ch/'+id);
    const seg=h('div',{class:'l2seg ivmode'},[['write','Write your answers'],['flash','Flash cards']].map(([k,t])=>h('button',{type:'button',class:k==='write'?'on':'',
      onclick:()=>{ w.classList.toggle('flashmode',k==='flash'); [...seg.children].forEach(b=>b.classList.toggle('on',b.textContent===T(t))); }},T(t))));
    w.appendChild(seg); w.appendChild(fc);
  }
  w.appendChild(h('div',{class:'callout ivcase'},[h('span',{class:'lbl',text:T('Build your answers on your own case study first:')}),
    h('p',{},[h('a',{href:'#/templates/casestudy',text:T('Open the case study template')+' →'}),' ',T('Never use real names, ID numbers, case numbers or confidential figures. Round numbers or give ranges.')])]));
  let timer=null;
  IV.groups.forEach(([g,title])=>{
    w.appendChild(h('h2',{class:'sec',text:T(title)}));
    IV.questions.filter(q=>q.g===g).forEach(q=>{
      const r=S.iv[q.id]=S.iv[q.id]||{a:'',c:[]};
      const det=h('details',{class:'ivq',id:'iv-'+q.id});
      const cnt=h('span',{class:'ivcnt'});
      const upd=()=>{ const n=(r.c||[]).filter(Boolean).length; cnt.textContent=n+' / 4'; cnt.classList.toggle('ok',n===4); det.classList.toggle('drafted',(r.a||'').trim().length>20); drawSum(); };
      det.appendChild(h('summary',{},[h('span',{class:'ivqt',text:T(q.q)}),cnt]));
      const ta=h('textarea',{rows:5,class:'ivans',placeholder:T('Your answer, in a few lines')}); ta.value=r.a||'';
      ta.addEventListener('input',()=>{r.a=ta.value;save();upd();});
      const ul=h('ul',{class:'ivcov'},q.covers.map((c,i)=>{
        const cb=h('input',{type:'checkbox',id:'ivc-'+q.id+'-'+i}); cb.checked=!!(r.c||[])[i];
        cb.addEventListener('change',()=>{r.c=r.c||[];r.c[i]=cb.checked;save();upd();});
        return h('li',{},[cb,h('label',{for:'ivc-'+q.id+'-'+i,text:' '+T(c)})]); }));
      const tm=h('span',{class:'ivtime'});
      const tb=h('button',{class:'sm ivtimer',onclick:()=>{
        if(timer){clearInterval(timer.id); const was=timer.b; timer.t.textContent=''; was.textContent=T('Start a 2-minute timer'); timer=null; if(was===tb)return;}
        let left=120; tb.textContent=T('Stop'); tm.textContent='2:00';
        timer={b:tb,t:tm,id:setInterval(()=>{ left--; tm.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
          if(left<=0){clearInterval(timer.id); tm.textContent=T('Time is up. Say your last sentence and stop.'); tb.textContent=T('Start a 2-minute timer'); timer=null;} },1000)}; }},T('Start a 2-minute timer'));
      const ch=byId[q.ch];
      det.appendChild(h('div',{class:'ivbody'},[
        h('p',{class:'ivlbl',text:T('A strong answer covers')}), ul, ta,
        h('div',{class:'ivrow'},[tb,tm, ch?h('a',{class:'ivlearn',href:'#/ch/'+ch.id,text:T('Learn it in')+' '+ch.num+'. '+T(ch.title)+' →'}):null])]));
      det.addEventListener('toggle',()=>{ if(det.open) w.querySelectorAll('details.ivq[open]').forEach(o=>{ if(o!==det) o.open=false; }); });
      upd();
      w.appendChild(det);
    });
  });
  const first=IV.questions.find(q=>((S.iv[q.id]||{}).a||'').trim().length<=20);
  if(first){ const d=w.querySelector('#iv-'+first.id); if(d) d.open=true; }
  w.appendChild(packButton());
  return w;
}
function exportPortfolioPack(){
  const a=h('a',{href:URL.createObjectURL(zipBlob(portfolioFiles())),download:'ai-from-zero-portfolio-pack.zip'});
  document.body.appendChild(a); a.click(); a.remove();
}
const packButton=()=>h('div',{class:'packbar'},[
  h('button',{class:'primary sm packbtn',type:'button',onclick:exportPortfolioPack},T('Export Portfolio Pack')),
  h('span',{class:'dim small',text:T('One ZIP: every filled template, the Decision Log, the Failure Log, the Track C delivery plan, and your sheets as CSV.')})]);

function tplMarkdown(id){
  const t=tplById(id.slice(0,id.indexOf(':'))), c=S.tpl[id];
  if(!t||!c)return '';
  let md='# '+t.name+'\n\n_'+new Date(c.at||Date.now()).toISOString().slice(0,10)+'_\n\n';
  t.fields.forEach((f,i)=>{md+='## '+f[0]+'\n\n'+((c.v[i]||'').trim()||'_Not filled in._')+'\n\n';});
  return md;
}
/* A template copy, as a form. Returns the node; the caller decides where it
   sits, because this is rendered both on the workbench and inline on a
   chapter page. */
function tplForm(id,onGone,onEdit){
  const key=id.slice(0,id.indexOf(':')), t=tplById(key), c=S.tpl[id];
  if(!t||!c)return h('div');
  const fields=h('div',{class:'fields'});
  t.fields.forEach((f,i)=>{
    const saved=h('span',{class:'saved',text:T('saved')});
    const long=f[2]==='long';
    const el=long?h('textarea',{rows:3,placeholder:T(f[1]||'')},c.v[i]||'')
                 :h('input',{placeholder:T(f[1]||''),value:c.v[i]||''});
    el.addEventListener('input',()=>{
      if(el.value.trim())c.v[i]=el.value; else delete c.v[i];
      save();flash(saved);
      if(count)count.textContent=tplFilled(id)+' / '+t.fields.length;
      /* The collapsed summary carries the copy's name and how much of it is
         filled. Both are computed at render, so without this they stayed at
         "Copy 1 · 0 / 11" for the whole sitting and only came right on a
         reload — which reads as the form not saving. */
      if(onEdit)onEdit();});
    fields.appendChild(h('div',{},[
      h('label',{},[document.createTextNode(T(f[0])),saved]),el]));
  });
  const count=h('span',{class:'mono dim',style:'font-size:.75rem',
    text:tplFilled(id)+' / '+t.fields.length});
  const tools=h('div',{class:'tplbar'},[
    count,
    h('button',{class:'sm',onclick:()=>download(
      key+'-'+id.split(':')[1]+'.md',tplMarkdown(id))},T('Export')),
    h('button',{class:'sm red',onclick:()=>{
      if(tplFilled(id)&&!confirm(T('Delete this copy? What you typed into it is not kept anywhere else.')))return;
      delete S.tpl[id];save();if(onGone)onGone();}},T('Delete'))]);
  return h('div',{class:'nbentry'},[fields,tools]);
}

function pageTemplates(which){
  const w=h('div',{class:'wrap-wide'});
  S.tpl=S.tpl||{};
  const all=TPL();
  const copies=Object.keys(S.tpl).length;
  const filled=Object.keys(S.tpl).filter(id=>tplFilled(id)).length;
  w.appendChild(h('header',{class:'phead'},[
    h('div',{class:'eyebrow'},[h('span',{text:T('Appendix C')})]),
    h('h1',{text:T('The workbench')}),
    h('p',{html:T('{n} shapes that the work of this course keeps taking. Take a fresh copy whenever you run an experiment, find a failure, or make a decision you would not want to re-argue in six months. Every copy is saved on this device and exports as markdown, so the evidence pack at the end is something you assemble rather than something you write.').replace('{n}',all.length)})]));
  w.appendChild(h('div',{class:'stats'},[
    tile(T('copies started'),String(copies)),
    tile(T('copies with something in them'),String(filled),filled?'ok':''),
    tile(T('templates used'),new Set(Object.keys(S.tpl).map(k=>k.split(':')[0])).size+' / '+all.length)]));

  w.appendChild(packButton());
  const jump=h('div',{class:'chiprow',style:'margin:1rem 0 1.6rem'});
  all.forEach(t=>jump.appendChild(h('a',{class:'chip',href:'#/templates/'+t.key,
    text:T(t.name)+(tplCopies(t.key).length?' · '+tplCopies(t.key).length:'')})));
  w.appendChild(jump);

  const list=all.filter(t=>!which||t.key===which);
  if(which&&!list.length) return pageTemplates(null);
  if(which) w.appendChild(h('div',{style:'margin-bottom:1rem'},
    h('a',{class:'chip',href:'#/templates',text:T('← All {n} templates').replace('{n}',all.length)})));

  list.forEach(t=>{
    const sec=h('section',{class:'part tplsec',id:'t-'+t.key});
    const body=h('div');
    const redraw=()=>{
      body.innerHTML='';
      const mine=tplCopies(t.key);
      if(!mine.length){
        body.appendChild(h('p',{class:'dim',style:'font-size:.85rem;margin:.2rem 0 .6rem',
          text:T('What it asks for:')}));
        body.appendChild(h('ul',{class:'tplpeek'},
          t.fields.map(f=>h('li',{text:T(f[0])}))));
      } else {
        mine.forEach(id=>{
          const n=tplFilled(id), tot=t.fields.length;
          const first=(S.tpl[id].v[0]||'').trim();
          const name=h('span',{text:first||(T('Copy')+' '+id.split(':')[1])});
          const pill=h('span',{class:'pill '+(n===tot?'ok':n?'':'red'),
            style:'margin-left:auto',text:n+' / '+tot});
          const sum=h('summary',{},[name,pill]);
          const refresh=()=>{
            const f=tplFilled(id), v=(S.tpl[id].v[0]||'').trim();
            name.textContent=v||(T('Copy')+' '+id.split(':')[1]);
            pill.textContent=f+' / '+tot;
            pill.className='pill '+(f===tot?'ok':f?'':'red');};
          const det=h('details',{class:'qa tplcopy'},[sum]);
          let built=false;
          det.addEventListener('toggle',()=>{
            if(det.open&&!built){built=true;det.appendChild(tplForm(id,redraw,refresh));}});
          body.appendChild(det);
        });
      }
      body.appendChild(h('div',{class:'tplbar'},[
        h('button',{class:'primary sm',onclick:()=>{
          const id=tplNew(t.key);redraw();
          const d=body.querySelector('details.tplcopy:last-of-type');
          if(d)d.open=true;}},T(tplCopies(t.key).length?'Another copy':'Start one')),
        tplCopies(t.key).length>1?h('button',{class:'sm',onclick:()=>download(
          t.key+'-all.md',tplCopies(t.key).map(tplMarkdown).join('\n---\n\n'))},
          T('Export all')):null]));
    };
    sec.appendChild(sectionHead(String(all.indexOf(t)+1),t.name));
    sec.appendChild(h('p',{class:'prose',style:'font-size:1rem',html:T(t.why)}));
    const ch=byId[t.ch];
    if(ch)sec.appendChild(h('div',{class:'chiprow',style:'margin:.2rem 0 .8rem'},
      h('a',{class:'chip',href:'#/ch/'+ch.id,
        text:T('Built in')+' · '+ch.num+'. '+T(ch.title)})));
    sec.appendChild(body);
    redraw();
    w.appendChild(sec);
  });
  return w;
}

/* ---------- The evidence pack: appendices A and B, plus the exit test ----------

   Appendix A is a calendar and appendix B is a list of twenty-two things you
   are meant to finish holding. Neither is reading material. Both are here as
   trackers, and every artifact row links to the chapter that produces it and
   the template that shapes it — which is the only thing that turns a list of
   nouns into something you can work through. */
/* Which of the four v4.3 artifact classes a row belongs to, and how the vault
   labels it. Kept here rather than only in data so a row with no class (an
   older or hand-edited one) still renders instead of throwing. */
const ARTCLASS={experiment:'Experiment',engineering:'Engineering',decision:'Decision',evidence:'Evidence'};

/* ---------- Decision Log and Failure Log ----------

   Both are the same shape: every copy of one Appendix C template (adr, fail),
   read as a running log instead of one entry among nine templates. No second
   state, no second form — S.tpl and tplForm are the only place either one is
   ever written, so a decision or failure logged from a chapter page, the
   workbench, or here all land in the same list. */
function pageLog(key,opts){
  const t=tplById(key);
  const w=h('div',{class:'wrap-wide'});
  if(!t) return w;
  w.appendChild(h('header',{class:'phead'},[
    h('div',{class:'eyebrow'},[h('span',{text:opts.eyebrow})]),
    h('h1',{text:opts.title}),
    h('p',{html:T(opts.blurb)})]));
  const stats=h('div',{class:'stats'});
  const redrawStats=()=>{
    const mine=tplCopies(key);
    const complete=mine.filter(id=>tplFilled(id)===t.fields.length).length;
    stats.innerHTML='';
    [tile(T('entries'),String(mine.length)),
     tile(T('complete'),complete+' / '+mine.length,mine.length&&complete===mine.length?'ok':'')]
      .forEach(x=>stats.appendChild(x));
  };
  redrawStats();
  w.appendChild(stats);
  const ch=byId[t.ch];
  if(ch) w.appendChild(h('div',{class:'chiprow',style:'margin:.2rem 0 1rem'},
    h('a',{class:'chip',href:'#/ch/'+ch.id,text:T('Usually starts in')+' · '+ch.num+'. '+T(ch.title)})));

  const list=h('div',{class:'arts'});
  const redraw=()=>{
    list.innerHTML='';
    const mine=tplCopies(key);
    if(!mine.length){
      list.appendChild(h('p',{class:'dim',style:'font-size:.9rem',text:opts.empty}));
    }
    mine.slice().reverse().forEach(id=>{
      const c=S.tpl[id], n=tplFilled(id), tot=t.fields.length;
      const headline=(c.v[0]||'').trim()||T('Untitled')+' — '+id.split(':')[1];
      const when=new Date(c.at||Date.now()).toISOString().slice(0,10);
      const det=h('details',{class:'qa tplcopy logentry'});
      const pill=h('span',{class:'pill '+(n===tot?'ok':n?'':'red'),text:n+' / '+tot});
      det.appendChild(h('summary',{},[
        h('span',{class:'logwhen',text:when}),
        h('span',{class:'logtitle',text:headline}),
        pill]));
      let built=false;
      det.addEventListener('toggle',()=>{
        if(det.open&&!built){built=true;det.appendChild(tplForm(id,redraw,()=>{}));}
      });
      list.appendChild(det);
    });
  };
  redraw();
  w.appendChild(list);
  w.appendChild(h('div',{class:'tplbar',style:'margin-top:1rem'},[
    h('button',{class:'primary sm',onclick:()=>{
      tplNew(key);redraw();redrawStats();
      const d=list.querySelector('details.tplcopy:first-of-type');
      if(d)d.open=true;}},opts.cta),
    h('a',{class:'sm chip',href:'#/templates/'+key,text:T('Open as a template instead')})]));
  return w;
}
function pageDecisionLog(){
  return pageLog('adr',{
    eyebrow:T('Decision Log'),
    title:T('Every decision you would not want to re-argue'),
    blurb:T('One entry for each Architecture Decision Record you have written: a note of one big choice, and why you made it. For example: the model, the retrieval strategy, workflow or agent, build or buy, vendor risk, or anything costly to undo. It is the same form the workbench uses. This page shows it as a log, not a template.'),
    empty:T('No decisions logged yet. Write one the first time you hear yourself defending a choice out loud. That is the sign it belongs here.'),
    cta:T('+ Log a decision')
  });
}
function pageFailureLog(){
  return pageLog('fail',{
    eyebrow:T('Failure Log'),
    title:T('What broke, and what you did about it'),
    blurb:T('One entry for each Failure Finding. It is the build, break, measure and fix loop this course keeps coming back to, written down instead of fixed and forgotten. A full failure log is often the most convincing thing you bring to a review.'),
    empty:T('No failures logged yet. A good first one: the thing you break on purpose in the Break stage of Chapter 21.'),
    cta:T('+ Log a failure')
  });
}

function pageEvidence(){
  const A=window.APPENDIX||{};
  const map=A.studymap||[], arts=A.artifacts||[], exit=A.exit||[];
  S.arts=S.arts||{}; S.smap=S.smap||{}; S.exit=S.exit||{};
  const w=h('div',{class:'wrap-wide'});
  w.appendChild(h('header',{class:'phead'},[
    h('div',{class:'eyebrow'},[h('span',{text:T('Appendices A and B')})]),
    h('h1',{text:T('The Artifact Vault')}),
    h('p',{html:T('Every time the course asks you to build, break or decide something, the result lands here. There are twenty-nine artifacts (pieces of work). Each is an experiment, a piece of engineering, a decision, or evidence. This page holds the running list, the course in 10 blocks, and the thirteen things you should be able to do at the end. Your decisions and your failures also get a page each. Those two are worth reading as a log, not a list.')})]));
  w.appendChild(h('div',{class:'chiprow',style:'margin:0 0 1.2rem'},[
    h('a',{class:'chip',href:'#/decisions',text:T('→ Decision Log')}),
    h('a',{class:'chip',href:'#/failures',text:T('→ Failure Log')})]));
  w.appendChild(packButton());

  const artDone=()=>arts.filter(a=>(S.arts[a[0]]||{}).s===2).length;
  const artWip=()=>arts.filter(a=>(S.arts[a[0]]||{}).s===1).length;
  const stats=h('div',{class:'stats'});
  const redrawStats=()=>{stats.innerHTML='';
    [tile(T('artifacts finished'),artDone()+' / '+arts.length,artDone()===arts.length?'ok':''),
     tile(T('in progress'),String(artWip())),
     tile(T('study blocks cleared'),Object.values(S.smap).filter(Boolean).length+' / '+map.length),
     tile(T('exit test'),Object.values(S.exit).filter(Boolean).length+' / '+exit.length,
       Object.values(S.exit).filter(Boolean).length===exit.length?'ok':'')]
      .forEach(t=>stats.appendChild(t));};
  redrawStats();
  w.appendChild(stats);

  /* ---- B first: it is the one people come back to ---- */
  const secB=h('section',{class:'part'});
  secB.appendChild(sectionHead('B',T('Master artifact index')));
  secB.appendChild(h('p',{class:'prose',style:'font-size:1rem',
    html:T('Twenty-nine artifacts. Mark one finished only when someone else could pick it up and see what you did — the measurement, not the claim. <em>Where it lives</em> is for the repository path or the link, so that the pack assembles itself.')}));
  const artList=h('div',{class:'arts'});
  arts.forEach(([n,title,detail,chId,tplKey,cls])=>{
    const st=S.arts[n]=S.arts[n]||{s:0,where:''};
    const ch=byId[chId], tpl=tplById(tplKey);
    const row=h('div',{class:'art s'+st.s});
    const cyc=h('button',{class:'artstate',title:T('Change status')});
    const label=()=>[T('Not started'),T('In progress'),T('Finished')][st.s];
    cyc.textContent=label();
    cyc.addEventListener('click',()=>{st.s=(st.s+1)%3;cyc.textContent=label();
      row.className='art s'+st.s;save();redrawStats();});
    const saved=h('span',{class:'saved',text:T('saved')});
    const where=h('input',{class:'artwhere',placeholder:T('where it lives — a path or a link'),
      value:st.where||''});
    where.addEventListener('input',()=>{st.where=where.value;save();flash(saved);});
    row.appendChild(h('div',{class:'artn',text:String(n)}));
    row.appendChild(h('div',{class:'artmain'},[
      h('div',{class:'arttitle'},[h('strong',{text:T(title)}),saved]),
      h('div',{class:'dim',style:'font-size:.82rem;margin:.15rem 0 .45rem',text:T(detail)}),
      h('div',{class:'chiprow'},[
        ARTCLASS[cls]?h('span',{class:'chip artcls',text:T(ARTCLASS[cls])}):null,
        ch?h('a',{class:'chip',href:'#/ch/'+ch.id,text:ch.num+'. '+T(ch.title)}):null,
        tpl?h('a',{class:'chip',href:'#/templates/'+tpl.key,
          text:T('template')+' · '+T(tpl.name)}):null]),
      where]));
    row.appendChild(cyc);
    artList.appendChild(row);
  });
  secB.appendChild(artList);
  w.appendChild(secB);

  /* ---- A: the calendar the artifacts hang off ---- */
  const secA=h('section',{class:'part'});
  secA.appendChild(sectionHead('A',T('The course in 10 blocks')));
  secA.appendChild(h('p',{class:'prose',style:'font-size:1rem',
    html:WK(T('This is the course in 10 blocks: a summary of the technical chapters, not a second schedule. Your weeks and dates are on the route ({weeks} weeks). Tick a block when its evidence exists, not when time has passed.'))}));
  const mapList=h('div',{class:'smap'});
  map.forEach((b,i)=>{
    const box=h('input',{type:'checkbox','aria-label':b.when+' — '+b.focus});
    if(S.smap[i])box.checked=true;
    box.addEventListener('change',()=>{
      if(box.checked)S.smap[i]=1; else delete S.smap[i];
      save();redrawStats();row.classList.toggle('on',!!S.smap[i]);});
    const chips=h('div',{class:'chiprow'},(b.chs||[]).map(id=>byId[id]
      ?h('a',{class:'chip',href:'#/ch/'+id,text:String(byId[id].num)}):null));
    const row=h('div',{class:'smaprow'+(S.smap[i]?' on':'')},[
      h('label',{class:'smapbox'},box),
      h('div',{class:'smapbody'},[
        h('div',{class:'smapwhen'},[h('strong',{text:T(b.when)}),
          h('span',{class:'dim',text:' — '+T(b.focus)})]),
        h('div',{class:'smapev',html:T(b.evidence)}),
        chips])]);
    mapList.appendChild(row);
  });
  secA.appendChild(mapList);
  w.appendChild(secA);

  /* ---- the exit test ---- */
  const secX=h('section',{class:'part',id:'exit-test'});
  secX.appendChild(sectionHead('✓',T('Final exit test')));
  secX.appendChild(h('p',{class:'prose',style:'font-size:1rem',
    html:T('Thirteen things, each of which is something you do rather than something you know. Tick one when you could do it in front of a stranger, with an unfamiliar system, without reaching for jargon.')}));
  const xl=h('ol',{class:'xtest'});
  exit.forEach((e,i)=>{
    const box=h('input',{type:'checkbox','aria-label':e});
    if(S.exit[i])box.checked=true;
    const li=h('li',{class:S.exit[i]?'on':''},[h('label',{},[box,h('span',{text:T(e)})])]);
    box.addEventListener('change',()=>{
      if(box.checked)S.exit[i]=1; else delete S.exit[i];
      li.classList.toggle('on',box.checked);save();redrawStats();});
    xl.appendChild(li);
  });
  secX.appendChild(xl);
  if(A.exitNote)secX.appendChild(h('div',{class:'callout',style:'margin-top:1.2rem'},[
    h('span',{class:'lbl',text:T('What you end up with')}),
    h('p',{html:T(A.exitNote)})]));
  w.appendChild(secX);
  return w;
}


const V=()=>window.VIEWS;
/* What's new (Dec 2026): every recent addition, grouped by chapter, with one thing to do with each. */
function pageNew(){
  const W=window.WHATSNEW, w=h('div',{class:'wrap newpage'});
  w.appendChild(h('header',{class:'phead'},[
    h('div',{class:'eyebrow'},[h('span',{text:T('Learn')}),h('span',{class:'dot'}),h('span',{text:T(W.date)})]),
    h('h1',{text:T('What’s new')}),
    h('p',{text:T('Everything added to the course lately, with one thing to do with each. Tap a title to open the section.')})]));
  const byCh=[]; W.sections.forEach(s=>{ let g=byCh.find(x=>x.ch===s.ch); if(!g){g={ch:s.ch,items:[]};byCh.push(g);} g.items.push(s); });
  w.appendChild(h('h2',{text:T('New sections in the chapters')+' ('+W.sections.length+')'}));
  byCh.forEach(g=>{ const c=byId[g.ch]; if(!c) return;
    w.appendChild(h('div',{class:'nwchap'},[
      h('h3',{},[h('a',{href:'#/ch/'+c.id,text:c.num+'. '+T(c.title)})]),
      h('ul',{class:'nwlist'},g.items.map(s=>h('li',{},[
        h('a',{class:'nwhead',href:'#/ch/'+c.id+'#'+window.WN.id(s),text:T(s.head)}),
        h('p',{class:'dim small',text:T('Try it')+': '+T(s.do)}),
        h('p',{class:'nbact'},[
          h('a',{class:'sm',href:'#/ch/'+c.id+'#'+window.WN.id(s),text:T('Open the section')+' \u2192'}),
          h('a',{class:'sm',href:'#/tutor/'+c.id+'?topic='+encodeURIComponent(s.head),text:T('Ask the tutor about this')+' \u2192'}),
          h('a',{class:'sm',href:'#/practice/skill/'+s.skill,text:T('Practise this')+' \u2192'})])])))]));});
  w.appendChild(h('h2',{text:T('Study tools')}));
  w.appendChild(h('div',{class:'nwtools'},W.tools.map(t=>h('div',{class:'lhcard'},[
    h('h3',{text:T(t.title)}),h('p',{text:T(t.body)}),h('a',{class:'sm',href:t.href,text:T(t.cta)+' \u2192'})]))));
  w.appendChild(h('p',{class:'dim small'},[T('The worksheet shows the same new sections under each topic.')+' ',h('a',{href:(S.lang==='hi'?'/worksheet/hi/':'/worksheet/'),text:T('Open the worksheet')+' \u2192'})]));
  return w;
}
/* the boss levels (src/play.js): #/scenarios, or #/scenarios/<id> to play one */
function pageScenarios(){ const sub=(location.hash.match(/^#\/scenarios\/([\w-]+)/)||[])[1]; return window.PLAYUI?window.PLAYUI.scenarios(sub):h('div'); }
const ROUTES={'':()=>V().dashboard(),'library':pageHome,'start':pageStart,'scenarios':pageScenarios,
  'skills':()=>V().skills(),'tutor':()=>window.TUTOR.page(location.hash.replace(/^#\/tutor\/?/,'').split('#')[0]),'new':pageNew,'focus':()=>window.FOCUS.page(),'rewards':()=>window.REWARDS.page(),'certificate':()=>window.REWARDS.certPage(),
  'verify':()=>window.REWARDS.verifyPage((location.hash.match(/^#\/verify\/([A-Za-z0-9-]+)/)||[])[1]||''),'analytics':()=>V().analytics(),
  'exercises':()=>V().exercises(),'processes':()=>V().processes(),
  'setup':pageSetup,'install':pageInstall,'language':pageLanguage,
  'workbench':()=>window.PY.page(),'playground':()=>window.PLAYGROUND.page(),
  'notebook':pageNotebook,'ledger':pageLedger,
  'project':pageProject,
  'later':pageLater,'interview':pageInterview,'glossary':pageGlossary,'vendor':pageVendor,'map':pageMap,'card':pageCard,
  'appendix':pageAppendix,'evidence':pageEvidence,
  'decisions':pageDecisionLog,'failures':pageFailureLog,
  'progress':pageProgress,'labs':pageLabs,'paths':pagePaths,'placement':pagePlacement,'offline':pageOffline,'data':()=>V().data(),
  'studio':()=>window.STUDIO.studio([])};
const CRUMB={'':'Today','tutor':'AI tutor','new':'What’s new','focus':'Focus','rewards':'Achievements','certificate':'Certificate','verify':'Check a credential','scenarios':'Boss levels','interview':'Interview practice','library':'The course · by part','start':'The course · by week','skills':'My skills','analytics':'How I am doing over time',
  'exercises':'Longer exercises','processes':'Repeatable work routines','practice':'Practice','skill':'Skill',
  'data':'My data and backups','studio':'Edit this course','install':'Install on iPad or phone',
  'language':'Language','setup':'Connect a model','workbench':'Workbench','playground':'Playground','sheets':'Sheets','appendix':'Worksheet, question bank, sources','project':'Your project',
  'evidence':'Artifact vault','templates':'Fill-in templates','decisions':'Decision log','failures':'Failure log',
  'paths':'The course · by goal','placement':'Find your starting point','offline':'Use the course offline',
  'labs':'Interactive tools','glossary':'Glossary of every term','map':'Where AI systems break',
  'ledger':'My predictions vs reality','card':'Governance doc builder','vendor':'Questions to ask vendors',
  'notebook':'My notes','later':'Not yet \u2014 what to ignore for now','progress':'Where you are'};

function route(){
  applyRoute(); if(document.getElementById("viewbtn")) applyView();
  document.body.classList.toggle('oncode',/^#\/(ch|workbench)\b/.test(location.hash));
  const hash=location.hash.replace(/^#\/?/,'').split('#')[0];
  const parts=hash.split('/').filter(Boolean);
  const main=$('#main');main.innerHTML='';
  Thit=0; Tmiss=0;
  let node,crumb='Dashboard';
  /* Chapters that moved: an old link still lands somewhere real. B8 was folded
     into Chapter 34 (its one exercise now lives there, under the same id). */
  const MOVED={b8:'ch21cap'};
  if(parts[0]==='ch'&&MOVED[parts[1]]){location.replace('#/ch/'+MOVED[parts[1]]);return;}
  if(parts[0]==='ch'&&byId[parts[1]]){
    const c=byId[parts[1]];node=lessonize(renderChapter(c),c);
    crumb=partName(c.part)+' · Chapter '+c.num;
    document.title=c.num+'. '+c.title+' — AI From Zero';
  } else if(parts[0]==='practice'){
    node = parts[1] ? V().practice(parts[1],parts[2]) : V().practiceMenu();
    crumb='Practice'+(parts[1]?' · '+parts[1]:'');
    document.title='Practice — AI From Zero';
  } else if(parts[0]==='studio'){
    node=window.STUDIO.studio(parts);
    crumb='Content Studio'+(parts[1]?' · '+parts[1]:'');
    document.title='Content Studio — AI From Zero';
  } else if(parts[0]==='templates'){
    node=pageTemplates(parts[1]||null);
    const t=parts[1]?tplById(parts[1]):null;
    crumb='The workbench'+(t?' \u00b7 '+t.name:'');
    document.title='The workbench — AI From Zero';
  } else if(parts[0]==='sheets'){
    node=window.SHEETS.page(parts[1]?decodeURIComponent(parts[1]):null);
    crumb='Sheets';
    document.title='Sheets — AI From Zero';
  } else if(parts[0]==='skill'&&parts[1]){
    node=V().skillPage(parts[1]);
    crumb='Skill · '+parts[1];
    document.title='Skill — AI From Zero';
  } else {
    const f=ROUTES[parts[0]||''];
    node=(f||(()=>V().dashboard()))();
    crumb=CRUMB[parts[0]||'']||(parts[0]?parts[0][0].toUpperCase()+parts[0].slice(1):'Dashboard');
    document.title='AI From Zero — 2027 Edition';
  }
  main.appendChild(node);
  pageVisual(parts[0]||'',parts[1]||'',node);
  if(['start','project','skills'].includes(parts[0])&&!parts[1]) simplifyPage(parts[0],node);
  if(window.FIGS) window.FIGS.mount(main,{lang:S.lang==='hi'?'hi':'en'});
  /* every section opens with a picture, and lists become steps and cards (Dec 2026) */
  if(window.FIGS&&window.FIGS.enhance) window.FIGS.enhance(main,{heads:'#story h3.sh',term:'.term[data-pic]',lists:'.learn ul.plain, #story ol.num, #story ul.bul, .partend ol, .ubody ol, .ubody ul',lang:S.lang==='hi'?'hi':'en'});
  /* Hinglish on and not one line of this page had a translation. That is a
     real fault — most likely this device is reading content the translations
     were not written against — and it used to look exactly like the switch
     doing nothing. Say so, on the page, rather than leaving it to be guessed. */
  if(S.lang==='hi' && Thit===0 && Tmiss>3){
    const warn=h('div',{class:'callout',style:'border-color:var(--red);margin-bottom:1.2rem'},[
      h('span',{class:'lbl',text:'Hinglish is on, but nothing here is translated'}),
      h('p',{html:'Every line on this page fell back to English. That normally means the '+
        'text on this device is not the text the translations were written against. '+
        '<a href="#/language">The Language page</a> shows how much of the course this '+
        'device can actually translate.'})]);
    main.insertBefore(warn, main.firstChild);
  }
  const cb=$('#crumb');if(cb)cb.textContent=T(crumb);
  renderRail();
  /* before the anchor jump below, which returns early: a sidebar link to a
     place on a page (#/labs#lab-tco) must close the sidebar too */
  setRail(false);
  /* a secondary hash (#/exercises#E01) targets an element on the rendered page */
  const anchor=location.hash.split('#')[2];
  if(anchor){const el=document.getElementById(anchor);
    if(el){if(window.LESSON_REVEAL)window.LESSON_REVEAL(el);for(let a=el;a;a=a.parentElement){if(a.tagName==='DETAILS')a.open=true;}el.scrollIntoView({block:'start'});const h0=location.hash;[500,1500].forEach(ms=>setTimeout(()=>{if(location.hash===h0&&el.isConnected)el.scrollIntoView({block:'start'});},ms));return;}}
  window.scrollTo(0,0);
  try{if(window.FOCUS)window.FOCUS.sync();}catch(e){}
  try{if(window.REWARDS)window.REWARDS.check();}catch(e){}
  try{renderNextBar();}catch(e){}
}

/* ---------------- pictures on the other pages ----------------
   The home page and the route show the 28 weeks as one strip, coloured by
   what is done; the course map and the project page show their parts as one
   path with how far along each is; the tool pages each get the diagram of the
   idea they serve. */
const PAGE_FIG={setup:'api-call',practice:'spaced-review',workbench:'py-shapes',playground:'temp-scale',sheets:'tickets-calc'};
function weekStrip(){
  const R=window.ROUTE; if(!R||!window.FIGS) return null;
  const st=R.startOf(S), today=new Date(Date.now()+19800000).toISOString().slice(0,10), cur=R.weekOf(today,st), hi=S.lang==='hi';
  const L={done:T('Done'),now:T('This week'),behind:T('Behind'),part:T('Started'),todo:T('Not yet')};
  const weeks=R.WEEKS.map(w=>{
    const n=w.steps.length, d=w.steps.filter(x=>R.stepDone(x,S)).length;
    const s=d===n?'done':w.n===cur?'now':w.n<cur?'behind':d?'part':'todo';
    return {n:w.n,title:T(w.title),status:s,statusL:L[s],pct:d/n};
  });
  const el=h('div',{class:'pagevis weekstrip'});
  el._draw=()=>window.FIGS.weeks(el,{weeks,lang:hi?'hi':'en',label:WK(T('Your {weeks} weeks')),
    months:R.MONTHS.map(m=>({from:m.from,to:m.to,l:T(m.name).replace(/^Month \d+: /,'')})),
    legend:[['done',L.done],['now',L.now],['behind',L.behind],['part',L.part]],
    onPick:n=>{ const t=document.getElementById('week-'+n); if(t) t.scrollIntoView({behavior:'smooth',block:'start'}); else location.hash='#/start#week-'+n; }});
  return el;
}
function partPath(){
  if(!window.ENG||!window.FIGS) return null;
  const pp=window.ENG.partProgress(S), el=h('div',{class:'pagevis'});
  el._draw=()=>window.FIGS.journey(el,{label:T('The course map'),nodes:pp.map((g,i)=>({id:String(g.n),n:g.part.label||String(i+1),label:T(g.part.title),pct:g.total?g.done/g.total:0})),
    onPick:id=>{ const g=pp.find(x=>String(x.n)===id); const c=g&&(g.chs.find(x=>!S.done[x.id])||g.chs[0]); if(c) location.hash='#/ch/'+c.id; }});
  return el;
}
function stagePath(){
  const P=(window.REF||{}).PROJECT||window.PROJECT; if(!P||!P.stages||!window.FIGS) return null;
  const el=h('div',{class:'pagevis'});
  el._draw=()=>window.FIGS.journey(el,{label:T(P.stagesTitle||'Stages'),nodes:P.stages.map((s,i)=>{ const chs=(s.chapters||[]).filter(id=>byId[id]); return {id:s.id,n:String(i+1),label:T(s.title),pct:chs.length?chs.filter(id=>S.done[id]).length/chs.length:0}; }),
    onPick:id=>{ const t=document.getElementById('stage-'+id); if(t) t.scrollIntoView({behavior:'smooth',block:'start'}); }});
  return el;
}
function pageVisual(key,sub,node){
  if(!window.FIGS||!node||!node.querySelector) return;
  /* below the page's title, never above the course tabs */
  const head=node.querySelector('.phead, header.hero')||node.querySelector('.coursetabs');
  const put=el=>{ if(!el) return; if(head&&head.parentNode) head.parentNode.insertBefore(el,head.nextSibling); else node.insertBefore(el,node.firstChild); if(el._draw) el._draw(); };
  /* the focused home is one step and nothing else; the strip is on the whole-course view */
  if((key===''&&S.homeAll)||key==='start') put(weekStrip());
  else if(key==='library') put(partPath());
  else if(key==='project') put(stagePath());
  else if(PAGE_FIG[key]&&!sub) put(h('div',{class:'pagevis','data-fig':PAGE_FIG[key]}));
}

/* ---------------- command palette ---------------- */
function buildIndex(){
  const idx=[];
  idx.push({k:'page',t:'Dashboard',h:'#/'},{k:'page',t:'Practice',h:'#/practice'},
    {k:'page',t:'Skill Matrix',h:'#/skills'},{k:'page',t:'Analytics',h:'#/analytics'},
    {k:'page',t:'Exercises',h:'#/exercises'},{k:'page',t:'Processes',h:'#/processes'},
    {k:'page',t:'The course map — '+CH.length+' chapters, in order',h:'#/library'},{k:'page',t:'Your project: Bharat Privacy Guard',h:'#/project'},
    {k:'page',t:'Progress & Backup',h:'#/data'},
    {k:'page',t:'Your route: {weeks} weeks, one order',h:'#/start'},
    {k:'page',t:'Content Studio — edit the curriculum',h:'#/studio'},
    {k:'page',t:'Setup: connect a model',h:'#/setup'},
    {k:'page',t:'Workbench: run Python in the page',h:'#/workbench'},
    {k:'page',t:'Playground: try prompts, mark a test set',h:'#/playground'},
    {k:'page',t:'Sheets: the answer key, cost model and other spreadsheets',h:'#/sheets'},
    {k:'page',t:'The Labs',h:'#/labs'},{k:'page',t:'Red-Mark Map',h:'#/map'},
    {k:'page',t:'Prediction Ledger',h:'#/ledger'},{k:'page',t:'Notebook',h:'#/notebook'},
    {k:'page',t:'System Card',h:'#/card'},{k:'page',t:'Vendor Deck',h:'#/vendor'},
    {k:'page',t:'Glossary',h:'#/glossary'},{k:'page',t:'Interview practice',h:'#/interview'},
    {k:'page',t:'Where You Are',h:'#/progress'},
    {k:'page',t:'Appendices',h:'#/appendix'},
    {k:'page',t:'The Artifact Vault \u2014 29 artifacts and the study map',h:'#/evidence'},
    {k:'page',t:'Decision Log \u2014 every ADR I have written',h:'#/decisions'},
    {k:'page',t:'Failure Log \u2014 what broke, and what I did about it',h:'#/failures'},
    {k:'page',t:'The Workbench \u2014 fill-in templates',h:'#/templates'});
  /* Each template and each artifact is findable by its own name \u2014 the point
     of the palette is that you do not have to remember which page holds it. */
  ((window.APPENDIX||{}).templates||[]).forEach(t=>idx.push(
    {k:'template',t:T(t.name),d:T(t.why),h:'#/templates/'+t.key}));
  ((window.APPENDIX||{}).artifacts||[]).forEach(a=>idx.push(
    {k:'artifact',t:T(a[1]),d:T(a[2]),h:'#/evidence'}));
  CH.forEach(c=>{
    idx.push({k:'ch '+c.num,t:T(c.title),d:T(c.concept),h:'#/ch/'+c.id});
    /* Guarded: a chapter is allowed to carry neither, and an unguarded read
       here took down the whole command palette rather than that one chapter. */
    (c.words||[]).forEach(([t,d])=>idx.push({k:'term',t,d:'Ch '+c.num+' · '+d.replace(/<[^>]+>/g,''),h:'#/ch/'+c.id}));
    (c.check||[]).forEach(q=>idx.push({k:'question',t:q[0],d:'Ch '+c.num,h:'#/ch/'+c.id}));
  });
  window.VENDOR.forEach(v=>idx.push({k:'claim',t:v.claim,d:'Ch '+v.ch,h:'#/vendor'}));
  window.REDMARKS.forEach(r=>idx.push({k:'failure',t:r.t,d:'Ch '+r.ch,h:'#/map'}));
  window.SKILLS.forEach(s=>idx.push({k:'skill',t:s.n,d:s.core,h:'#/skill/'+s.id}));
  /* the glossary of every term, by name and by what it means (the audit found search skipped it) */
  (window.GLOSSARY||[]).forEach(g=>idx.push({k:'glossary',t:T(g[0]),d:String(T(g[1])||'').replace(/<[^>]+>/g,''),h:'#/glossary#q='+encodeURIComponent(g[0])}));
  window.EXERCISES.forEach(e=>idx.push({k:'exercise',t:e.t,d:'~'+e.mins+' min',h:'#/exercises#'+e.id}));
  window.PROCESSES.forEach(p=>idx.push({k:'process',t:p.n,d:p.cad,h:'#/processes#'+p.id}));
  return idx;
}
let palCur=0,palItems=[];
function openPal(){
  const p=$('#pal');p.classList.add('open');
  const i=$('#palinput');i.value='';i.focus();palSearch('');
}
function closePal(){$('#pal').classList.remove('open');}
function palSearch(q){
  if(!IDX)IDX=buildIndex();
  const res=$('#palres');res.innerHTML='';palCur=0;
  const f=q.toLowerCase().trim();
  palItems=(f?IDX.filter(x=>x.t.toLowerCase().includes(f)||(x.d||'').toLowerCase().includes(f))
    :IDX.filter(x=>x.k==='page'||x.k.startsWith('ch'))).slice(0,40);
  palItems.forEach((x,i)=>{
    res.appendChild(h('a',{href:x.h,class:i===0?'cur':'',onclick:()=>closePal()},[
      h('span',{class:'pk',text:x.k}),h('span',{style:'flex:1',text:x.t}),
      x.d?h('span',{class:'pd',text:x.d.slice(0,42)}):null]));
  });
  if(!palItems.length)res.appendChild(h('div',{class:'empty',style:'padding:1rem',text:'Nothing found.'}));
}
function palMove(d){
  const as=[...$('#palres').querySelectorAll('a')];if(!as.length)return;
  as[palCur]&&as[palCur].classList.remove('cur');
  palCur=(palCur+d+as.length)%as.length;
  as[palCur].classList.add('cur');as[palCur].scrollIntoView({block:'nearest'});
}

/* ---------------- theme ---------------- */
function applyTheme(){
  if(S.theme)document.documentElement.setAttribute('data-theme',S.theme);
  else document.documentElement.removeAttribute('data-theme');
  const b=$('#themebtn');
  const lbl=S.theme==='dark'?'Light':S.theme==='light'?'Dark':'Theme';
  if(b){ const t=b.querySelector('.thtx'); if(t) t.textContent=lbl; else b.textContent=lbl; b.title=lbl;
    const ic=b.querySelector('.thic'); if(ic&&window.FIGS&&window.FIGS.iconSvg) ic.innerHTML=window.FIGS.iconSvg(S.theme==='dark'?'sun':'moon','navsvg'); }
}

/* The button says the language you would switch to, like the theme button. */
function applyLang(reroute){
  const b=$('#langbtn');
  if(b){ const o=b.querySelectorAll('.lgo');
    if(o[0])o[0].classList.toggle('on',S.lang!=='hi');
    if(o[1])o[1].classList.toggle('on',S.lang==='hi'); }
  document.documentElement.setAttribute('data-lang',S.lang==='hi'?'hi':'en');
  if(reroute!==false){ TERMS=null; route(); renderRail(); }
}

/* Every line the Hinglish layer could carry, in reading order, grouped the way
   a reader thinks about the course. Derived from the content itself rather than
   listed by hand, so it cannot drift — it is what drives both the coverage
   figures on the Language page and the editor in the Studio. */
function hingStrings(){
  const groups=[], seen=new Set();
  const g=label=>{ const o={label,strings:[]}; groups.push(o); return o; };
  const add=(o,v)=>{ if(typeof v!=='string')return; const k=v.trim();
    if(!k||seen.has(k))return; seen.add(k); o.strings.push(k); };
  /* An id is a key, not a sentence: translating "ch0-tap" would break the
     checkpoint it names. */
  const SKIPKEY=new Set(['id']);
  const walk=(o,v)=>{ if(typeof v==='string')return add(o,v);
    if(Array.isArray(v))return v.forEach(x=>walk(o,x));
    if(v&&typeof v==='object')
      Object.keys(v).forEach(k=>{ if(!SKIPKEY.has(k))walk(o,v[k]); }); };

  (window.PARTS||[]).forEach(p=>{
    const o=g(partName(p.n)+' — '+p.title);
    add(o,p.title); add(o,p.blurb);
    CH.filter(c=>c.part===p.n).forEach(c=>{
      add(o,c.title); add(o,c.concept);
      walk(o,c.takeaway);
      (c.needs||[]).forEach(n=>{ add(o,n[0]); add(o,n[1]); });
      /* code samples are code, and a lab or question block is only an id */
      const prose=b=>{ if(!Array.isArray(b))return;
        if(['code','lab','q','embed'].includes(b[0]))return;
        if(b[0]==='do'){ add(o,b[1]); (b[2]||[]).forEach(prose); return; }
        walk(o,b.slice(1)); };
      (c.story||[]).forEach(prose);
      (c.handson||[]).forEach(st=>{ add(o,st.h); (st.b||[]).forEach(prose); });
      if(c.capstone){ add(o,c.capstone.title); add(o,c.capstone.brief); add(o,c.capstone.where);
        walk(o,c.capstone.steps); walk(o,c.capstone.done); }
    });
  });

  const q=g('Practice questions');
  ((window.ENG&&window.ENG.ITEMS)||[]).forEach(i=>{
    add(q,i.stem); add(q,i.why);
    if(i.type==='judge') add(q,i.ans);
    else if(i.type!=='num') walk(q,i.opts);
  });

  const su=g('Setup walkthrough');
  const S2=window.SETUP||{};
  add(su,S2.title); add(su,S2.blurb); add(su,S2.oneline);
  (S2.sections||[]).forEach(x=>{ add(su,x.h);
    (x.b||[]).forEach(b=>{ if(b[0]==='code')return; walk(su,b.slice(1)); }); });
  walk(su,S2.trouble);

  /* What each skill claims you can do, and the ladder of levels under it. The
     names of skills and domains are labels rather than prose, and stay in
     English along with the rest of the interface. */
  const sk=g('Skills and levels');
  (window.DOMAINS||[]).forEach(d=>add(sk,d.blurb));
  (window.SKILLS||[]).forEach(x=>{ add(sk,x.core); walk(sk,x.L); });
  (window.LEVEL_NAMES||[]).forEach(x=>add(sk,x));

  const lb=g('In-page tools');
  Object.values(window.LABS||{}).forEach(l=>{ add(lb,l.title); add(lb,l.note); });

  const gl=g('Glossary definitions');
  (window.GLOSSARY||[]).forEach(x=>add(gl,x[1]));
  return groups;
}
window.HINGSTRINGS=hingStrings;

function hingCoverage(){
  const H=window.HING||{};
  const groups=hingStrings().map(o=>({label:o.label,total:o.strings.length,
    have:o.strings.filter(k=>H[k]!==undefined).length}));
  const have=groups.reduce((a,o)=>a+o.have,0), total=groups.reduce((a,o)=>a+o.total,0);
  return {groups,have,total,pct:total?Math.round(have*100/total):0};
}

/* ---------------- the next-step bar ----------------
   One thing to do next, on every page, so you never have to hunt for it.
   It names the next step on the route and carries one button that changes with
   where you are: on that chapter's own page the button takes you to "Mark
   chapter complete"; anywhere else it opens the step. It follows progress, so
   the moment a step is ticked the bar moves on. */
function renderNextBar(){
  /* One next step, in one place: Today (the home). The bar that repeated it
     at the foot of every page is retired (Dec 2026 UX audit). */
  { const b0=$('#nextbar'); if(b0) b0.hidden=true; document.body.classList.remove('hasnext'); return; }
  const R=window.ROUTE; let bar=$('#nextbar');
  if(!R||!window.ENG){ if(bar) bar.hidden=true; return; }
  S.steps=S.steps||{}; S.read=S.read||{};
  const nx=R.nextStep(S), hi=S.lang==='hi';
  if(!bar){
    bar=h('div',{class:'nextbar',id:'nextbar',role:'region','aria-label':T('Your next step')});
    document.body.appendChild(bar);
  }
  bar.innerHTML='';
  document.body.classList.toggle('hasnext',!!nx);
  /* the focused home already shows this step as its whole page */
  const homeNow=(location.hash.replace(/^#\/?/,'').split('#')[0]==='')&&!S.homeAll;
  /* a chapter in lesson mode has its own Continue button; the bar would compete with it */
  const inLesson=/^#\/ch\//.test(location.hash)&&!S.lessonAll;
  if(!nx||homeNow||inLesson){ bar.hidden=true; document.body.classList.toggle('hasnext',false); return; }
  bar.hidden=false;
  const title=nx.kind==='chapter'?nx.num+'. '+T(nx.title):(hi&&nx.titleHi?nx.titleHi:T(nx.title));
  const kind={chapter:T('Lesson'),read:T('Story'),try:T('Try'),look:T('Look back')}[nx.kind]||'';
  const here=location.hash.replace(/^#\/?/,'').split('#')[0];
  const onIt=nx.kind==='chapter'&&here==='ch/'+nx.ch;
  bar.appendChild(h('div',{class:'nbtext'},[
    h('span',{class:'nblbl',text:T('Your next step')+' · '+T('Week')+' '+nx.week}),
    h('span',{class:'nbtitle',text:title}),
    h('span',{class:'nbmeta',text:kind+(nx.mins?' · ~'+nx.mins+' '+T('min'):'')})]));
  if(onIt){
    bar.appendChild(h('button',{class:'primary nbgo',onclick:()=>{
      const d=$('#chdone'); if(d){ if(window.LESSON_REVEAL)window.LESSON_REVEAL(d); d.scrollIntoView({block:'center',behavior:'smooth'}); d.focus({preventScroll:true}); }
    }},T('Finished? Mark it complete')+' ↓'));
  } else {
    bar.appendChild(h('a',{class:'primary nbgo',href:R.stepHref(nx,hi).replace(/^\/app\/(#\/)/,'$1')},
      T(nx.kind==='read'?'Read it':nx.kind==='chapter'?'Do it':'Open it')+' →'));
  }
}

/* The sidebar on a phone or a narrow window slides over the page. It closes
   on a tap anywhere outside it, on Escape, on the phone's Back button (the
   Android app asks the page first, src/dock.js) and when a link is followed. */
function setRail(on){
  const r=$('#rail'); if(!r) return;
  r.classList.toggle('open',!!on);
  const s=$('#railscrim'); if(s) s.hidden=!on;
  const b=document.querySelector('.railtoggle'); if(b) b.setAttribute('aria-expanded',on?'true':'false');
}
window.__aifzPageBack=()=>{ const r=$('#rail'); if(r&&r.classList.contains('open')){ setRail(false); return true; } return false; };

/* ---------------- boot ---------------- */
function boot(){
  document.body.appendChild(h('div',{class:'shell'},[
    h('nav',{class:'rail',id:'rail'}),
    h('div',{},[
      h('div',{class:'tbar'},[
        h('button',{class:'sm railtoggle','aria-controls':'rail','aria-expanded':'false','aria-label':T('Menu'),
          onclick:()=>setRail(!$('#rail').classList.contains('open'))},'☰'),
        h('span',{class:'crumb',id:'crumb'}),
        h('a',{class:'savewarn',id:'savewarn',hidden:'hidden',href:'#/data',
          text:'⚠ Progress is not being saved — open Progress & Backup'}),
        h('span',{class:'sp'}),
        h('a',{class:'syncpill',id:'syncpill',href:'#/data',hidden:'hidden'}),
        h('button',{class:'sm srchbtn',title:'Search (⌘K)','aria-label':T('Search'),onclick:openPal},[h('span',{class:'srchic','aria-hidden':'true',text:'⌕'}),h('span',{class:'srchtx',text:T('Search')}),h('span',{class:'kbd',text:'  ⌘K'})]),
        /* Both languages, always visible, the live one filled in. The old
           button showed only the one you would switch to, which read as a
           label for the language you were already in. */
        h('button',{class:'sm langtog',id:'langbtn',title:'Reading language',
          onclick:()=>{ S.lang=S.lang==='hi'?null:'hi';save();applyLang(); }},
          [h('span',{class:'lgo',text:'EN'}),h('span',{class:'lgo',text:'HI'})]),
        /* PM view folds code into pictures; Code view opens every cell (P0-3) */
        h('button',{class:'sm langtog viewtog',id:'viewbtn',title:T('PM view or Code view'),
          onclick:()=>{ S.view=viewMode()==='pm'?'code':'pm'; save(); applyView(); if(/^#\/(ch|workbench)\b|^#\/ch\//.test(location.hash)) route(); }},
          [h('span',{class:'vgo'},[T('PM'),h('span',{class:'vlong',text:' '+T('view')})]),h('span',{class:'vgo'},[T('Code'),h('span',{class:'vlong',text:' '+T('view')})])]),
]),
      h('main',{class:'main',id:'main'})])]));
  document.body.appendChild(h('div',{class:'pal',id:'pal',onclick:e=>{if(e.target.id==='pal')closePal();}},
    [h('div',{class:'palbox'},[
      h('input',{id:'palinput',placeholder:'Search chapters, terms, questions, vendor claims, failures…',
        oninput:e=>palSearch(e.target.value)}),
      h('div',{class:'palres',id:'palres'})])]));
  /* the page behind the open sidebar, dimmed: a tap anywhere on it closes the sidebar */
  document.body.appendChild(h('div',{class:'railscrim',id:'railscrim',hidden:'hidden','aria-hidden':'true',onclick:()=>setRail(false)}));
  document.addEventListener('keydown',e=>{
    if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openPal();return;}
    if(e.key==='Escape'&&!$('#pal').classList.contains('open')&&$('#rail').classList.contains('open')){setRail(false);return;}
    if(!$('#pal').classList.contains('open'))return;
    if(e.key==='Escape')closePal();
    else if(e.key==='ArrowDown'){e.preventDefault();palMove(1);}
    else if(e.key==='ArrowUp'){e.preventDefault();palMove(-1);}
    else if(e.key==='Enter'){const a=$('#palres a.cur');if(a){location.hash=a.getAttribute('href');closePal();}}
  });
  applyTheme(); applyView();
  applyLang(false);
  try{ offlineBanner(); }catch(e){}
  window.addEventListener('hashchange',route);
  route();
  ACCOUNT.boot().then(()=>{ if(ACCOUNT.state==='off') runAutoSync(); });
}
function setSyncPill(state,text,cls){
  const el=$('#syncpill'); if(!el)return;
  if(state==='off'){el.hidden=true;return;}
  el.hidden=false; el.textContent=text;
  el.className='syncpill'+(cls?' '+cls:'');
}
/* ---------------- account sync ----------------
   The server is the record when signed in; this device is a cache. On open we
   pull, on change we push, and a version mismatch means another device wrote
   first — we never resolve that silently. */
const ACCOUNT=(function(){
  let state='off';          // off | signedout | syncing | ok | offline | conflict | error
  let detail='';
  let pushT=null, inFlight=false, dirty=false, serverCopy=null;

  const M=()=>window.REMOTE.meta();
  const setM=m=>window.REMOTE.setMeta(m);
  const marker=()=>S.updatedAt||0;
  /* version 0 is a real, synced state — the server simply has no row yet — so
     "never synced" has to be the absence of a version, not a falsy one. */
  const localChanged=()=>{const m=M();
    return m.version==null || (S.updatedAt||0)!==(m.marker||0);};

  function show(st,d){ state=st; detail=d||''; paint(); }
  function paint(){
    const el=$('#syncpill'); if(!el)return;
    const map={
      /* no account service here (the GitHub Pages copy): say where work lives */
      off:      ['Saved in this browser only','quiet'],
      signedout:['Sign in to keep your work on every device','quiet'],
      syncing:  ['Saving to your account…','busy'],
      ok:       ['Saved to your account','ok'],
      pulled:   ['Saved to your account: your latest work is loaded','ok'],
      offline:  ['Offline: it will save to your account later','warn'],
      conflict: ['Another device saved first: open to choose','warn'],
      error:    ['Could not save to your account: open','warn']
    };
    const v=map[state];
    if(!v){el.hidden=true;return;}
    /* a short form for a phone's one-line top bar (Dec 2026) */
    const SHORT={off:'Not saved',signedout:'Sign in',syncing:'Saving…',ok:'Saved',pulled:'Saved',offline:'Offline',conflict:'Choose a copy',error:'Not saved'};
    el.hidden=false; el.textContent=''; el.className='syncpill '+v[1]; el.title=T(v[0]);
    el.appendChild(h('span',{class:'splong',text:T(v[0])})); el.appendChild(h('span',{class:'spshort',text:T(SHORT[state])}));
  }

  /* The page renders before this probe resolves, so any view that shows account
     state has to be redrawn once we know it. */
  function reroute(){ if(location.hash.indexOf('#/data')===0||location.hash.indexOf('#/start')===0) route(); }
  async function boot(){
    if(!window.REMOTE){ show('off'); return; }
    const a=await window.REMOTE.probe();
    if(!a){ show('off'); reroute(); return; }
    const u=await window.REMOTE.me();
    if(!u){ clearIfStale(); show('signedout'); reroute(); return; }
    show('syncing');
    try{
      const srv=await window.REMOTE.pull();
      if(srv.signedOut){ show('signedout'); return; }
      await reconcile(srv);
    }catch(e){ show(navigator.onLine?'error':'offline', e.message); }
    reroute();
  }
  /* Signed out on a device that had synced: keep the data, drop the pointer. */
  function clearIfStale(){ const m=M(); if(m.version) window.REMOTE.clearMeta(); }

  async function reconcile(srv){
    /* save() waits a moment before it writes. Something typed just as the
       account's copy arrives has to count as a local change, or it is lost. */
    if(saveT) writeNow();
    const m=M();
    const localEmpty=window.SYNC.isEmptyState(S);
    const serverEmpty=!srv.data || window.SYNC.isEmptyState(srv.data);

    if(serverEmpty && !localEmpty) return pushNow(srv.version, 'ok');
    if(serverEmpty && localEmpty){ setM({version:srv.version, marker:marker()}); return show('ok'); }

    if(localEmpty || !localChanged()){
      window.SYNC.takeSessionBackup();
      /* ticks made on this device while signed out (the book, the route) are
         kept: they only ever add, so they are folded into the server's copy */
      const extra={read:Object.assign({},S.read), steps:Object.assign({},S.steps)};
      replace(srv.data);
      let added=false;
      ['read','steps'].forEach(k=>{S[k]=S[k]||{};Object.keys(extra[k]).forEach(x=>{if(extra[k][x]&&!S[k][x]){S[k][x]=extra[k][x];added=true;}});});
      setM({version:srv.version, marker:marker()});
      route();
      if(added){ writeNow(); return pushNow(srv.version, localEmpty?'pulled':'ok'); }
      return show(localEmpty?'pulled':'ok');
    }
    /* both sides moved */
    if((m.version||0) === srv.version) return pushNow(srv.version, 'ok');
    serverCopy=srv; show('conflict');
  }

  async function pushNow(baseVersion, okState){
    if(inFlight){ dirty=true; return; }
    inFlight=true;
    try{
      const r=await window.REMOTE.push(S, baseVersion);
      if(r.signedOut){ show('signedout'); return; }
      if(r.tooLarge){ show('error','Progress is too large to save.'); return; }
      if(r.conflict){ serverCopy=r.server; show('conflict'); return; }
      setM({version:r.version, marker:marker()});
      show(okState||'ok');
    }catch(e){ show(navigator.onLine?'error':'offline', e.message); }
    finally{
      inFlight=false;
      if(dirty){ dirty=false; onChange(true); }
    }
  }

  /* Nothing to send is not the same as something to send. Coming back online,
     or leaving a page, used to push an unchanged copy — which spent a version
     and could collide with a device that had actually done some work. */
  function onChange(immediate){
    if(state==='off'||state==='signedout'||state==='conflict') return;
    clearTimeout(pushT);
    const go=()=>{ const m=M();
      if(m.version==null || !localChanged()) return; pushNow(m.version); };
    if(immediate) go(); else pushT=setTimeout(go, 2500);
  }
  function flush(){
    if(state==='off'||state==='signedout'||state==='conflict') return;
    const m=M(); if(m.version==null || !localChanged()) return;
    clearTimeout(pushT);
    /* keepalive lets this outlive the page so the last answers are not stranded */
    try{
      fetch('/api/state',{method:'PUT',keepalive:true,credentials:'same-origin',
        headers:{'content-type':'application/json','x-aifz':'1'},
        body:JSON.stringify({baseVersion:m.version,data:S,device:window.REMOTE.deviceName()})});
    }catch(e){}
  }

  async function takeServer(){
    if(!serverCopy) return;
    window.SYNC.takeSessionBackup();
    replace(serverCopy.data);
    setM({version:serverCopy.version, marker:marker()});
    serverCopy=null; route(); show('pulled');
  }
  async function takeLocal(){
    if(!serverCopy) return;
    const v=serverCopy.version; serverCopy=null;
    await pushNow(v,'ok');
  }

  /* Resetting has to reach the server, or it does not reset.

     reconcile() on the next boot sees an empty local state against a full
     server row, matches `localEmpty || !localChanged()`, and pulls the whole
     lot back down — correctly, because that is exactly what a new device
     looks like. The only way to tell those two situations apart is to empty
     the server row as part of the reset. */
  async function wipeServer(){
    if(!(window.REMOTE && window.REMOTE.user)) return {skipped:true};
    for(let attempt=0; attempt<2; attempt++){
      const r = await window.REMOTE.push(S, M().version);
      if(r.signedOut) return {skipped:true};
      if(r.conflict){                       // another device wrote first
        const srv = await window.REMOTE.pull();
        setM({version:srv.version, marker:marker()});
        continue;                           // retry once against the new version
      }
      setM({version:r.version, marker:marker()});
      return {ok:true};
    }
    throw new Error('another device kept writing while the reset ran');
  }

  return {boot, onChange, flush, paint, takeServer, takeLocal, wipeServer,
    get state(){return state;}, get detail(){return detail;},
    get server(){return serverCopy;}, get user(){return window.REMOTE&&window.REMOTE.user;},
    refresh:boot};
})();
window.ACCOUNT=ACCOUNT;

window.REFRESH_SYNC=function(){ runAutoSync(); };
function runAutoSync(){
  if(!window.SYNC)return;
  const c=window.SYNC.gh.config();
  if(!c.token){setSyncPill('off');return;}
  setSyncPill('busy','syncing…','busy');
  window.SYNC.autoSync().then(r=>{
    if(r.state==='pulled'){
      setSyncPill('ok','synced — pulled newer progress','ok');
      route();                                   // re-render with the pulled state
    }
    else if(r.state==='pushed') setSyncPill('ok','synced','ok');
    else if(r.state==='synced') setSyncPill('ok','synced','ok');
    else if(r.state==='conflict') setSyncPill('warn','this device and your gist differ — compare','warn');
    else if(r.state==='behind') setSyncPill('warn','newer progress in your gist — open to pull','warn');
    else setSyncPill('warn','sync failed — open','warn');
  }).catch(()=>setSyncPill('warn','sync failed — open','warn'));
}
/* Content first, then render — the whole app is built from it. */
function start(){
  const go=()=>{
    const p = window.CONTENT ? window.CONTENT.load() : Promise.resolve({source:'built-in'});
    p.then(()=>{ bindContent(); boot(); })
     .catch(()=>{ bindContent(); boot(); });
  };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',go);
  else go();
}
start();
})();
try{ if(window.FOCUS) window.FOCUS.boot(); }catch(e){}
