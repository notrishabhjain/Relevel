/* The home screen, in the RJ design system (Dec 2026). Built from the system's own
   parts (rj-*, assets/rj); what the system does not have is in src/home.css, written
   with its tokens. One view at a time: what to do now is first and largest, with the
   only filled button; the story map, practice, the tutor and your skills are one tap
   away in the tabs. Same data, same addresses as before. */
let homeTab='story', homeSel=null, homeUndo=null;
const homeIcon=(n,cls)=>window.FIGS&&window.FIGS.iconSvg?window.FIGS.iconSvg(n,'rj-icon'+(cls?' '+cls:'')):'';
const homeFill=(t,o)=>String(t).replace(/\{(\w+)\}/g,(_,k)=>o[k]);
const homeCap=x=>x.charAt(0).toUpperCase()+x.slice(1);
const homeLocal=u=>u.replace(/^\/app\/(#\/)/,'$1');

/* tabs as the system describes them: one stop for Tab, arrows wrap, Home and End */
function homeTabs(label,items){
  const box=h('div',{class:'rj-tabs'}), seg=h('div',{class:'rj-seg',role:'tablist','aria-label':label}), btns=[], pans=[];
  const pick=(k,focus)=>{ homeTab=items[k].id; items.forEach((x,i)=>{ const on=i===k;
      btns[i].setAttribute('aria-selected',String(on)); btns[i].tabIndex=on?0:-1; pans[i].hidden=!on; });
    if(focus) btns[k].focus(); };
  items.forEach((x,i)=>{
    const b=h('button',{type:'button',role:'tab',id:'home-t-'+x.id,'aria-controls':'home-p-'+x.id,text:x.name,onclick:()=>pick(i),
      onkeydown:e=>{ const n=items.length, to={ArrowRight:(i+1)%n,ArrowLeft:(i+n-1)%n,Home:0,End:n-1}[e.key]; if(to==null) return; e.preventDefault(); pick(to,true); }});
    btns.push(b); seg.appendChild(b);
    pans.push(h('div',{role:'tabpanel',id:'home-p-'+x.id,class:'rj-stack',tabindex:'0','aria-labelledby':'home-t-'+x.id},x.body)); });
  box.appendChild(seg); pans.forEach(p=>box.appendChild(p));
  pick(Math.max(0,items.findIndex(x=>x.id===homeTab)));
  return box;
}

/* a stop is ticked, or unticked, where its own page would tick it */
function homeMark(st,on){
  const [a,b]=stepKey(st); S[a]=S[a]||{};
  if(on){ S[a][b]=a==='done'?true:Date.now(); if(a==='done') S.sittings.push({ch:st.ch,at:Date.now()}); }
  else if(a==='done') S.done[b]=false; else delete S[a][b];
  save(); updateProgress();
}

/* the week as a row of stops, and the stop you are at */
function homeNext(R,nx,redraw){
  const TR=window.TRAIL, hi=S.lang==='hi', L=TR.UI[hi?'hi':'en'];
  const wk=(R.WEEKS||[]).find(w=>w.n===nx.week)||{n:nx.week,steps:[nx]};
  const stops=wk.steps.map(st=>({st,id:st.id,kind:['chapter','read','try'].includes(st.kind)?st.kind:'look',title:stepTitle(st),mins:st.mins,
    what:st.what?T(st.what):'',done:R.progressOf(S,[st]).done===1,href:homeLocal(R.stepHref(st,hi))}));
  const first=stops.findIndex(s=>!s.done), doneN=stops.filter(s=>s.done).length;
  let sel=stops.findIndex(s=>s.id===homeSel); if(sel<0) sel=first<0?stops.length-1:first;
  const card=h('section',{class:'rj-card hm-next','aria-label':T('What to study now')});
  card.appendChild(h('div',{class:'hm-week'},[
    h('p',{},[h('b',{text:L.week+' '+wk.n+': '+T(wk.title||'')})]),
    h('p',{class:'rj-small',text:homeFill(L.progress,{d:doneN,n:stops.length})})]));
  const strip=h('div',{class:'hm-strip',role:'tablist','aria-label':L.trail}), panel=h('div',{class:'hm-stop',role:'tabpanel',id:'home-stop'}), dots=[];
  const go=(k,focus)=>{ sel=k; homeSel=stops[k].id;
    dots.forEach((d,i)=>{ d.setAttribute('aria-selected',String(i===k)); d.tabIndex=i===k?0:-1; });
    fill(); if(focus) dots[k].focus(); };
  stops.forEach((s,i)=>{ const n=stops.length;
    const d=h('button',{type:'button',role:'tab',class:'hm-dot'+(s.done?' is-done':'')+(i===first?' is-now':''),'aria-controls':'home-stop','data-stop':s.id,
      'aria-label':homeFill(L.stopOf,{i:i+1,n})+': '+s.title+(s.done?' ('+L.doneTag+')':i===first?' ('+L.upNext+')':''),onclick:()=>go(i),
      onkeydown:e=>{ const to={ArrowRight:(i+1)%n,ArrowLeft:(i+n-1)%n,Home:0,End:n-1}[e.key]; if(to==null) return; e.preventDefault(); go(to,true); }},[
      h('span',{html:homeIcon(s.done?'check':TR.stopIcon(s))}),h('small',{text:L.kinds[s.kind]})]);
    dots.push(d); strip.appendChild(d); });
  card.appendChild(strip); card.appendChild(panel);
  function fill(){
    const s=stops[sel], inf=trailInfo(s.st), now=sel===first; panel.innerHTML='';
    panel.appendChild(h('div',{class:'hm-tag'},[h('span',{class:'rj-status'+(s.done?' rj-status--ok':''),text:s.done?L.doneTag:now?L.upNext:L.later}),
      h('p',{class:'rj-small hm-meta',text:homeCap((L.kinds[s.kind]===s.title?'':L.kinds[s.kind])+(s.mins?(L.kinds[s.kind]===s.title?'':' \u00b7 ')+homeFill(T('about {n}'),{n:s.mins>=90?Math.round(s.mins/30)/2+' '+L.h:s.mins+' '+L.min}):''))})]));
    panel.appendChild(h('h2',{text:s.title}));
    if(inf.blurb||s.what) panel.appendChild(h('p',{class:'hm-what',html:inf.blurb||s.what}));
    const act=h('div',{class:'hm-act'});
    act.appendChild(h('a',{class:'rj-btn rj-btn--primary fopen',href:s.href,text:L.open[s.kind]}));
    if(now&&window.FOCUS&&window.FOCUS.offer()) act.appendChild(h('button',{type:'button',class:'rj-btn hm-five',onclick:()=>window.FOCUS.start()},[
      h('span',{class:'hm-ic',html:homeIcon('play')}),T('Just 5 minutes')]));
    act.appendChild(h('button',{type:'button',class:'rj-btn rj-btn--quiet fdone',text:s.done?L.notDone:T('Mark as done'),onclick:()=>{
      homeUndo=s.done?null:s; homeSel=s.done?s.id:null; homeMark(s.st,!s.done); redraw(!s.done); }}));
    panel.appendChild(act);
    if(now&&window.FOCUS&&window.FOCUS.offer()){ panel.appendChild(h('p',{class:'rj-small',text:window.FOCUS.line()}));
      window.FOCUS.extras().forEach(x=>panel.appendChild(x)); }
    else if(now&&!doneN) panel.appendChild(h('p',{class:'rj-small',text:T('Start your streak today')}));
    const warm=TR.warm(s,inf,hi?'hi':'en');
    if(warm){ const f=h('details',{class:'rj-fold hm-warm'},[h('summary',{},[h('span',{},[warm.title,h('small',{text:warm.optional})])]),h('div',{},[warm.node])]);
      f.open=warm.open; panel.appendChild(f); }
  }
  go(sel);
  return card;
}

/* the story: the book's parts, with the one you are in open */
function homeStory(R,sp){
  const TR=window.TRAIL, hi=S.lang==='hi', U=TR.STORY[hi?'hi':'en'];
  const list=h('ol',{class:'rj-track hm-track'},sp.parts.map((x,i)=>{
    const state=i<sp.cur?'done':i===sp.cur?'now':'next';
    const f=h('details',{},[h('summary',{},[h('b',{text:x.title}),h('small',{text:U.part+' '+x.n+(state==='done'?' \u00b7 '+U.doneTag:state==='now'?' \u00b7 '+U.here:'')})]),
      h('p',{text:x.blurb||x.hook}),h('a',{class:'rj-link',href:'#/library#part-'+x.n,text:T('Open this part')})]);
    f.open=state==='now';
    const li=h('li',{class:state==='done'?'is-done':'',html:homeIcon(state==='done'?'check':x.icon)}); if(state==='now') li.setAttribute('aria-current','step');
    li.appendChild(f); return li; }));
  list.appendChild(h('li',{class:'hm-goal',html:homeIcon('flag')+'<b>'+esc(T('By week {n}').replace('{n}',(R.WEEKS||[]).length)+': '+T('Ship it, and get the job'))+'</b>'}));
  const row=(href,name,sub,on)=>h('li',{},[h('a',{href,onclick:on||(()=>{})},[h('span',{},[name,sub?h('small',{text:sub}):null])])]);
  const P=S.path&&window.PATHS&&pathOf(S.path), ps=P?pathStats(P):null;
  return [
    h('section',{class:'rj-card rj-stack storymap'},[h('div',{class:'rj-row rj-row--ends'},[h('h2',{text:U.mapLabel}),h('p',{class:'rj-small',text:homeFill(U.partOf,{n:sp.cur+1,m:sp.parts.length})})]),list]),
    h('ul',{class:'rj-rows hm-more'},[
      row('#/',T('See the whole course'),T('Every part, your progress and your skill tracker on one page'),e=>{e.preventDefault();window.HOME_ALL(true);}),
      P?row(ps.next?'#/ch/'+ps.next.id:'#/paths',T('Your path')+': '+T(P.title),ps.next?T('Next')+': '+ps.next.num+'. '+shortTitle(T(ps.next.title)):T('Path complete')):null,
      row('#/#routepick',T('Change route'),routeLine(S.route==='experienced'?'experienced':'full'),()=>{S.homeAll=true;save();}),
      row('#/paths',T('Paths by goal')), row('#/offline',T('Use it offline'))])];
}

/* the five people of the story, on a first visit */
function homeTeam(){
  const TR=window.TRAIL, k=S.lang==='hi'?1:0, U=TR.STORY[k?'hi':'en'];
  return [h('div',{},[h('h2',{text:U.cast}),h('p',{class:'rj-small',text:U.castSub})]),
    h('ul',{class:'hm-team',id:'story-cast'},TR.CAST.map(p=>h('li',{class:'rj-person'},[h('span',{class:'rj-avatar',html:TR.face(p)}),h('div',{},[h('h3',{text:p.name}),h('small',{text:p.role[k]}),h('p',{text:p.line[k]})])])))];
}

/* one question from an earlier chapter, a day */
function homePractise(){
  const st=S, out=[]; st.seen=st.seen||{};
  if(!st.seen.socratic){ const n=h('section',{class:'rj-callout rj-stack hm-note'},[h('h2',{text:T('Learning by questions')}),
      h('ul',{},[T('Each day, one question from an earlier chapter turns up here, without warning.'),T('Levels are earned: a level waits until you show it again after a gap.'),
        T('After each answer you see whether your level moved, or why it was held back.'),T('An AI tutor can teach any chapter by asking, one question at a time.')].map(x=>h('li',{text:x}))),
      h('button',{type:'button',class:'rj-btn rj-btn--small',text:T('Got it'),onclick:()=>{st.seen.socratic=true;save();n.remove();}})]); out.push(n); }
  const q=window.POPQ&&!window.POPQ.doneToday()?window.POPQ.ask(null):null;
  out.push(h('section',{class:'rj-card rj-stack hm-quiz'},[h('h2',{text:T('One question from earlier')}),
    q||h('p',{text:window.POPQ&&window.POPQ.doneToday()?T('Today’s question is done. Another one turns up tomorrow.'):T('Answer a few practice questions first. After that, one question from earlier turns up here every day.')}),
    h('a',{class:'rj-btn',href:'#/practice',text:T('Go to practice questions')})]));
  return out;
}
function homeTutor(){
  const l=window.TUTOR&&window.TUTOR.last?window.TUTOR.last():null;
  return [h('section',{class:'rj-card rj-stack'},[h('h2',{text:T('AI tutor')}),
    h('p',{text:T('Be taught a chapter by questions: one at a time, narrower when you are wrong, harder when you are right.')}),
    l?h('div',{class:'rj-meter'},[h('span',{text:l.c.num+'. '+T(l.c.title)}),h('i',{style:'--v:'+l.pct+'%','aria-hidden':'true'}),h('b',{class:'rj-num',text:l.pct+'%'})]):null,
    h('div',{class:'rj-row'},[l?h('a',{class:'rj-btn',href:'#/tutor/'+l.c.id,text:T('Carry on')}):null,h('a',{class:'rj-btn',href:'#/tutor',text:T('Open the AI tutor')})]),
    h('p',{class:'rj-small',text:T('Needs a model connected on the Connect page. The course works without it.')})])];
}
function homeSkills(){
  const E=window.ENG, names=window.LEVEL_NAMES||[], sm=window.REWARDS?window.REWARDS.summary():null;
  const cnt=names.map(()=>0); window.SKILLS.forEach(k=>{cnt[E.earned(S,k.id).level]++;}); const top=Math.max(1,...cnt);
  return [h('section',{class:'rj-card rj-stack'},[h('h2',{text:T('Your skills by level')}),
    h('div',{class:'hm-levels'},cnt.map((n,i)=>h('div',{class:'rj-meter'},[h('span',{text:T(names[i])}),h('i',{style:'--v:'+Math.round(n/top*100)+'%','aria-hidden':'true'}),h('b',{class:'rj-num',text:String(n)})]))),
    h('div',{class:'rj-row'},[h('a',{class:'rj-btn',href:'#/skills',text:T('Open my skills')}),
      h('button',{type:'button',class:'rj-btn',text:T('Copy my study state'),onclick:async e=>{ const b=e.currentTarget; try{ await navigator.clipboard.writeText(window.VIEWS.studySummary()); b.textContent=T('Copied'); }catch(x){ b.textContent=T('Could not copy'); } }})]),
    window.VIEWS&&window.VIEWS.skillMap&&window.DOMAINS?h('details',{class:'rj-fold hm-map'},[h('summary',{},[h('span',{text:T('See the skill map')})]),
      h('div',{},[window.VIEWS.skillMap(window.DOMAINS.map(d=>({name:d.name,skills:window.SKILLS.filter(k=>k.d===d.id)})),'Skill map, by area')])]):null]),
    sm&&sm.xp?h('ul',{class:'rj-rows'},[h('li',{},[h('a',{href:'#/rewards'},[h('span',{},[T('Level')+' '+sm.level.n+': '+T(sm.level.name),
      h('small',{text:sm.xp.toLocaleString('en-IN')+' XP \u00b7 '+window.REWARDS.badges(sm.f).filter(b=>b.won).length+' '+T('badges')})])])])]):null];
}

/* what was added to the chapters, folded to one line until it is read */
function homeNews(){
  const W=window.WHATSNEW; S.seen=S.seen||{}; if(S.seen.pm1||!W||!W.sections.length||!window.WN) return null;
  const box=h('details',{class:'rj-fold hm-news'},[h('summary',{},[h('span',{text:T('{n} new sections across the course').replace('{n}',W.sections.length)})]),
    h('div',{class:'rj-stack'},[h('ul',{class:'rj-rows'},[0,2,4,6,14,16].map(i=>W.sections[i]).filter(Boolean).map(x=>h('li',{},[h('a',{href:'#/ch/'+x.ch+'#'+window.WN.id(x)},[h('span',{},[T(x.head),h('small',{text:T(x.do)})])])]))),
      h('div',{class:'rj-row'},[h('a',{class:'rj-btn rj-btn--small',href:'#/new',text:T('See everything new')}),
        h('button',{type:'button',class:'rj-btn rj-btn--quiet rj-btn--small',text:T('Got it'),onclick:()=>{S.seen.pm1=true;save();box.remove();}})])])]);
  return box;
}

/* the system's tabs show once a script has said it will run them */
document.documentElement.classList.add('rj-js');
function homePage(){
  const R=window.ROUTE; if(!R||!R.nextStep) return null;
  S.steps=S.steps||{}; S.read=S.read||{};
  const TR=window.TRAIL, w=h('div',{class:'today rj rj-home'}), hi=S.lang==='hi', L=TR.UI[hi?'hi':'en'], U=TR.STORY[hi?'hi':'en'];
  const draw=ticked=>{
    const nx=R.nextStep(S), sp=storyParts(R), pr=R.progressOf(S,R.STEPS), fresh=pr.done===0, p=sp.parts[sp.cur]||{}, weeks=(R.WEEKS||[]).length;
    const sd=window.ENG&&window.ENG.streakDetail?window.ENG.streakDetail(S):{days:0};
    const kick=!nx?homeFill(U.partOf,{n:sp.parts.length,m:sp.parts.length}):fresh?homeFill(U.premiseKick,{p:sp.parts.length,w:weeks,m:nx.mins||10}):greeting()+' \u00b7 '+homeFill(U.partOf,{n:sp.cur+1,m:sp.parts.length});
    const head=h('header',{class:'hm-head'},[h('div',{},[h('p',{class:'rj-small hm-kick',text:kick}),h('h1',{text:!nx?U.finTitle:fresh?U.premiseTitle:p.title}),
        h('p',{class:'hm-lead',text:!nx?U.fin:fresh?U.premise:p.blurb||p.hook}),
        !nx?h('a',{class:'rj-btn rj-btn--primary',href:'#/certificate',text:U.finCta}):null]),
      h('div',{class:'hm-art',html:TR.art()})]);
    const kpi=(href,name,v,sub)=>h('a',{class:'rj-kpi',href},[h('span',{text:name}),h('b',{class:'rj-num',text:v}),h('small',{text:sub})]);
    /* anyone with something to count sees it, even before the first step is finished */
    const facts=fresh&&!(window.REWARDS&&window.REWARDS.summary().xp)?null:h('nav',{class:'hm-facts','aria-label':T('Your progress')},[
      kpi('#/rewards',T('Streak'),String(sd.days),T(sd.days===1?'day':'days')),
      kpi('#/start',T('Route'),String(pr.done),homeFill(T('of {n} steps'),{n:pr.total})),
      window.REWARDS?kpi('#/rewards',T('Certificate'),window.REWARDS.certPct()+'%',T('of the way')):null]);
    let undo=null;
    if(homeUndo){ const was=homeUndo; undo=h('div',{class:'rj-callout hm-undo',role:'status'},[h('span',{text:L.marked+' '+was.title}),
      h('button',{type:'button',class:'rj-btn rj-btn--small',text:L.undo,onclick:()=>{ homeUndo=null; homeSel=was.id; homeMark(was.st,false); draw(true); }})]); }
    w.replaceChildren(...[head,undo,h('div',{class:'hm-now'+(facts&&nx?'':' is-one')},[nx?homeNext(R,nx,draw):null,facts].filter(Boolean)),
      homeNews(),homeTabs(T('More on this page'),[{id:'story',name:T('Story'),body:homeStory(R,sp)},...(fresh?[{id:'team',name:T('Team'),body:homeTeam()}]:[]),{id:'practise',name:T('Practise'),body:homePractise()},
        {id:'tutor',name:T('Tutor'),body:homeTutor()},{id:'skills',name:T('Skills'),body:homeSkills()}])].filter(Boolean));
    homeUndo=null;
    if(ticked){ const f=w.querySelector('.hm-undo button')||w.querySelector('.fopen'); if(f) f.focus({preventScroll:true}); }
  };
  draw();
  return w;
}
window.HOME_PAGE=homePage;
