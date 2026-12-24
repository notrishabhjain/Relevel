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
    {k:'page',t:'Decision log',h:'#/decisions'},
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
    const C = window.CONTENT;
    const p = C ? Promise.all([C.load(), S.lang==='hi' ? C.ensureHing() : null]) : Promise.resolve();
    p.then(()=>{ bindContent(); boot(); })
     .catch(()=>{ bindContent(); boot(); });
  };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',go);
  else go();
}
start();
})();
try{ if(window.FOCUS) window.FOCUS.boot(); }catch(e){}
