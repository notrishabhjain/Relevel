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
function renderRail(){
  const r=$('#rail');r.innerHTML='';
  /* the same one progress number as the learner home (Phase 5.1) */
  const pr=routeProgress();
  r.appendChild(h('div',{class:'brand'},[
    h('a',{href:'#/',style:'text-decoration:none;color:inherit'},[h('div',{class:'bname',text:'AI From Zero'})]),
    h('a',{class:'prog',href:'#/',style:'display:block;text-decoration:none;color:inherit'},[h('div',{class:'bar'},[h('i',{style:'width:'+(pr?pr.pct:0)+'%'})]),
      h('span',{class:'pct',text:pr?progressText(pr):''})])]));
  /* what is new, one tap from anywhere (Dec 2026) */
  const railIc=n=>h('span',{class:'rnstar',html:window.FIGS&&window.FIGS.iconSvg?window.FIGS.iconSvg(n,'rnsvg'):''});
  if(window.WHATSNEW) r.appendChild(h('a',{class:'railnewpill',href:'#/new'},[
    railIc('star'),
    h('span',{text:T('What’s new')}),h('b',{text:String(window.WHATSNEW.sections.length)})]));
  if(window.PLAYER) r.appendChild(h('a',{class:'railnewpill raillisten',href:'#/listen'},[railIc('headphones'),h('span',{text:T('Listen hands-free')})]));
  if(window.FOCUS) r.appendChild(h('a',{class:'railnewpill railfocus',href:'#/focus'},[
    railIc('play'),h('span',{text:T('Just 5 minutes')}),h('b',{text:String(window.FOCUS.streak())})]));
  /* achievements: level and XP, one tap to the badges and the certificate */
  if(window.REWARDS){ try{ const sm=window.REWARDS.summary();
    r.appendChild(h('a',{class:'railnewpill railrw',href:'#/rewards'},[
      railIc('trophy'),h('span',{text:T('Level')+' '+sm.level.n+' \u00b7 '+T(sm.level.name)}),h('b',{text:(sm.xp>=1000?(sm.xp/1000).toFixed(1)+'k':String(sm.xp))})])); }catch(e){} }
  /* line icons in the menu, not text symbols (Dec 2026, "make it welcoming") */
  const ico=n=>window.FIGS&&window.FIGS.iconSvg?window.FIGS.iconSvg(n,'navsvg'):'';
  const here0='#'+(location.hash.split('#')[1]||'/');
  /* the course's three views (by week, by part, by goal) are one place in the menu */
  const here=['#/library','#/paths','#/placement'].includes(here0)?'#/start':here0;
  const sec=(title,items,cls)=>{
    const s=h('div',{class:'railsec'+(cls?' '+cls:'')},[h('div',{class:'railh',text:T(title)})]);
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
    ['#/project','rocket','Your project'],
    ['#/aigp','shield','AIGP exam prep']]));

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
      more.appendChild(h('div',{class:'railgrp',text:T(title)}));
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
      ['#/notebook','✏','My answers'],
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
    window.rjTheme&&window.rjTheme(document.documentElement.getAttribute('data-theme')==='dark'?'light':'dark');applyTheme();}},[h('span',{class:'thic','aria-hidden':'true',html:ico(S.theme==='dark'?'sun':'moon')}),h('span',{class:'thtx',text:T('Theme')})]),
    h('a',{class:'railtheme',id:'looklink',href:'#/look'},[h('span',{class:'thic','aria-hidden':'true',html:ico('look')}),h('span',{text:T('Look')})])]));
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
  w.appendChild(h('div',{style:'margin:0 0 var(--rj-s6)'},[btn]));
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
  w.appendChild(h('div',{class:'qbody',style:'margin-bottom:var(--rj-s6)'},[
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
  sec.appendChild(h('p',{class:'dim',style:'font-size:var(--rj-t-s);margin:0 0 var(--rj-s4)',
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
  sec.appendChild(h('div',{class:'stats',style:'margin-top:var(--rj-s4)'},[
    tile('overall',cov.pct+'%',cov.pct>66?'ok':''),
    tile('lines translated',cov.have+' / '+cov.total,'')]));
  w.appendChild(sec);
  return w;
}


