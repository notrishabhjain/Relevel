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
  /* the same question keeps the same order all day, so a redraw does not move the options */
  const mix=z=>{ let n=+new Date().toISOString().slice(0,10).replace(/-/g,''); for(const ch of z.q) n=(n*31+ch.charCodeAt(0))>>>0;
    const a=z.opts.map((x,i)=>[x,i]); for(let k=a.length-1;k>0;k--){ n=(n*1103515245+12345)>>>0; const j=(n>>>8)%(k+1); [a[k],a[j]]=[a[j],a[k]]; }
    return Object.assign(z,{opts:a.map(x=>x[0]),a:a.findIndex(x=>x[1]===z.a)}); };
  const mcq=ids.map(id=>all.find(i=>i.id===id)).filter(i=>i&&i.type==='mcq'&&typeof i.ans==='number'&&Array.isArray(i.opts)).sort((x,y)=>x.diff-y.diff);
  const sc=c.selfcheck&&(c.selfcheck.items||[])[0];
  if(mcq.length) o.quiz=mix({q:T(mcq[0].stem),opts:mcq[0].opts.map(x=>T(x)),a:mcq[0].ans,why:T(mcq[0].why)});
  else if(sc&&Array.isArray(sc.opts)&&typeof sc.a==='number') o.quiz=mix({q:T(sc.q),opts:sc.opts.map(x=>T(x)),a:sc.a,why:T(sc.why)});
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
    /* the thread box below says where this chapter starts from; two openings would say it twice */
    window.ANSWERS&&window.ANSWERS.threaded(c)?null:h('p',{class:'concept',text:T(c.concept),onclick:e=>e.currentTarget.classList.toggle('open')}),
    h('a',{class:'tutorchip',href:'#/tutor/'+c.id,text:T('Learn this chapter by questions, with an AI tutor')+' \u2192'}),
    window.PLAYER?window.PLAYER.button(c.id):null]));
  { const nw=window.WN?window.WN.of(c.id):[];
    if(nw.length) w.appendChild(h('section',{class:'newhere','aria-label':T('New in this chapter')},[
      h('span',{class:'cplbl',text:T('New in this chapter')}),
      h('ul',{},nw.map(s=>h('li',{},[h('a',{href:'#/ch/'+c.id+'#'+window.WN.id(s),text:T(s.head)}),h('span',{class:'dim small',text:' \u00b7 '+T(s.do)})])))])); }
  /* from the story to you: what the team did, then what you do (src/data/bridge.mjs) */
  if(window.ANSWERS){ const br=window.ANSWERS.bridge(c); if(br) w.appendChild(br); }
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
      h('span',{class:'cplbl',text:T('By the end you can')}),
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
      else if(k==='try')text.push([r[0].bg,r[0].task,r[0].after].filter(Boolean).join(' ')); };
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
    /* the box the steps call "the notes box below". A step that asks for a file
       gets it from here, already named. */
    const nb=notebookBlock(c,'capstone',T('Notes box: your answer to this task'),T('Write or paste what you made. Rough is fine.'));
    nb.appendChild(h('p',{class:'askgo'},[document.createTextNode(T('Saves itself. You find it later in')+' '),h('a',{href:'#/notebook',text:T('My answers')})]));
    const doc=(JSON.stringify(cp.steps||[]).match(/docs\/([\w-]+\.md)/)||[])[1];
    if(doc) nb.appendChild(h('p',{class:'askgo'},[h('button',{class:'sm',type:'button',onclick:()=>download(doc,S.notes[c.id+':capstone']||'')},T('Download as')+' '+doc),
      document.createTextNode(' '+T('Put it in the docs folder of your repository when you are ready.'))]));
    cs2.appendChild(nb);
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

  /* the open question that leads to the next chapter: the same words that open it */
  if(window.ANSWERS&&window.ANSWERS.after){ const af=window.ANSWERS.after(c); if(af) cs.insertBefore(af,doneRow); }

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
  const keep=new Set(pre.filter(n=>['chead','learn','keepline','synth','lessonswitch','selfcheck','newhere','bridge'].some(k=>has(n,k))));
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
      window.ANSWERS&&window.ANSWERS.after?window.ANSWERS.after(c):null,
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
  const title=x.kind==='chapter'?x.num+'. '+T(x.title):x.kind==='look'?T('three short lines'):(hi&&x.titleHi?x.titleHi:T(x.title));
  const href=x.kind==='look'?'#/start#step-'+x.id.replace(/[^\w-]/g,'_'):R.stepHref(x,hi).replace(/^\/app\/(#\/)/,'$1');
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

