/* ---------------- notebook field ---------------- */
function notebookBlock(c,kind,label,hint){
  const k=c.id+':'+kind;
  const ta=h('textarea',{rows:kind==='close'?3:5,placeholder:hint||''},S.notes[k]||'');
  const saved=h('span',{class:'saved',text:'saved'});
  ta.addEventListener('input',()=>{S.notes[k]=ta.value;save();flash(saved);updateProgress();});
  return h('div',{class:'nbentry',style:'margin-top:var(--rj-s5)'},[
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
      marks.appendChild(h('label',{class:'mark'+(S.marks[r.id]?' got':'')},[
        cb,h('span',{class:'mc',text:'Ch '+r.ch}),h('span',{class:'mt',text:r.t})]));
    });
    const got=window.REDMARKS.filter(r=>S.marks[r.id]).length;
    summary.innerHTML='';
    summary.appendChild(h('div',{class:'stats'},[
      h('div',{class:'stat'},[h('span',{class:'l',text:'marked from memory'}),
        h('span',{class:'v '+(got>=20?'ok':got>=6?'':'red'),text:got+' / '+window.REDMARKS.length}),
        h('span',{class:'s',text:got>=20?'architect':got>=6?'passing — Ch.7 threshold':'below the Ch.7 threshold of six'})])]));
  }
  body.append(h('p',{style:'font-size:var(--rj-t-s);color:var(--ink-2);margin:0 0 var(--rj-s4);line-height:1.55'},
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

  w.appendChild(h('h2',{style:'font-family:var(--serif);font-size:var(--rj-t-xl);font-weight:500;margin:var(--rj-s10) 0 var(--rj-s4)',text:T('The standing rules')}));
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
  return window.ANSWERS.page(download,h('button',{class:'sm',type:'button',onclick:exportNotebook},T('Download my guesses and what breaks')));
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
  md+='\n'+window.ANSWERS.markdown().replace(/^# /,'## ').replace(/\n## /g,'\n### ').replace(/\n### (?=.*\n\n_?\d{4})/g,'\n#### ')+'\n';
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
  w.appendChild(h('div',{class:'tblwrap',tabindex:'0',style:'margin-top:var(--rj-s5)'},t));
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
        x.f&&window.ANSWERS?window.ANSWERS.stepBox(x,{ok,next:isNext,done:()=>{S.steps[x.id]=S.steps[x.id]||Date.now();save();route();}}):null,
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
          h('div',{class:'dim',style:'font-size:var(--rj-t-s);margin-top:var(--rj-s1)',text:T(l.note)})]),
        l.resolved?h('a',{class:'chip',href:chHref(l.resolved)||'#/map',text:'Ch '+l.resolved}):null]))));
    return sec;};
  const g1=group('Collected — you did the chapter',unlocked,'got');if(g1)w.appendChild(g1);
  const g2=group('Unlocks later in this book',pending);if(g2)w.appendChild(g2);
  const g3=group('Still parked — your next syllabus',parked);if(g3)w.appendChild(g3);
  w.appendChild(h('div',{class:'callout',style:'margin-top:var(--rj-s8)'},[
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
  /* where the project sits: one chat, three tools (src/data/thread.mjs) */
  { const wb=window.ANSWERS&&window.ANSWERS.world?window.ANSWERS.world():null; if(wb) w.appendChild(wb); }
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
      h('p',{style:'margin-top:var(--rj-s1)',html:T(pt.body)}),
      h('p',{class:'dim',style:'margin-top:var(--rj-s2);font-size:var(--rj-t-s)',text:T(pt.tech)})]))));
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

  w.appendChild(h('div',{class:'prose',style:'margin-top:var(--rj-s8)'},[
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
    box.appendChild(h('p',{class:'dim',style:'font-size:var(--rj-t-s);margin:var(--rj-s2) 0 0',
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

