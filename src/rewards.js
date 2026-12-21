/* Achievements and the certificate (Dec 2026).

   #/rewards      XP, a level on a ladder named after the job, badges with what
                  is left for each, and how far the certificate is.
   #/certificate  the Professional Certificate in Applied Generative AI for
                  Product Leaders: a preview until it is earned, then the real one,
                  registered with the account so anyone can check it.
   #/verify/<id>  what an employer sees when they check a credential id.

   Nothing here is stored except which badges you have already been shown
   (S.ach) and the certificate you were issued (S.cert). XP is worked out from
   the work itself every time, so it cannot drift from it. The rules of the
   certificate are in src/data/cert.mjs, shared with the server. */
window.REWARDS = (function(){
const h=(t,a,c)=>{const e=document.createElement(t);
  if(a)for(const k in a){if(k==='html')e.innerHTML=a[k];else if(k==='text')e.textContent=a[k];
    else if(k.startsWith('on'))e.addEventListener(k.slice(2),a[k]);else if(a[k]!=null&&a[k]!==false)e.setAttribute(k,a[k]);}
  if(c)(Array.isArray(c)?c:[c]).forEach(x=>{if(x!=null)e.appendChild(typeof x==='string'?document.createTextNode(x):x);});
  return e;};
const S=()=>window.STORE.S, save=()=>window.STORE.save();
const T=s=>(window.T?window.T(s):s);
const C=()=>window.CERT;
const SITE='https://aifromzero.vercel.app';
const fmt=n=>Number(n).toLocaleString('en-IN');
const day=t=>new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});

/* ---------- the evidence, counted ---------- */
function facts(){
  const s=S(), R=window.ROUTE, E=window.ENG, CH=(window.CHAPTERS||[]);
  const done=CH.filter(c=>s.done&&s.done[c.id]).length;
  const steps=Object.keys(s.steps||{}).filter(k=>s.steps[k]).length+Object.keys(s.read||{}).filter(k=>s.read[k]).length;
  const quizzes=Object.keys(s.known||{}).length;
  const lv=(window.SKILLS||[]).map(k=>{ try{ return E&&E.earned?E.earned(s,k.id).level:0; }catch(e){ return 0; } });
  const boss=Object.keys(s.boss||{}).filter(k=>s.boss[k]).length, bossN=(window.SCENARIOS||[]).length;
  const exit=Object.keys(s.exit||{}).filter(k=>s.exit[k]).length;
  const held=Object.values(s.drill||{}).filter(v=>v==='y').length;
  const starts=Object.keys((s.focus&&s.focus.starts)||{}).sort();
  let best=0, run=0, prev=null;
  starts.forEach(d=>{ const t=Date.parse(d+'T12:00:00Z'); run=prev!=null&&Math.round((t-prev)/864e5)===1?run+1:1; prev=t; if(run>best) best=run; });
  const pr=R&&R.progressOf?R.progressOf(s):{done:0,total:0,pct:0};
  const st=C()&&R?window.CERT_STATUS(s,R):{ok:false};
  const parts=(window.PARTS||[]).map(p=>{ const cs=CH.filter(c=>c.part===p.n); return {p,n:cs.length,d:cs.filter(c=>s.done&&s.done[c.id]).length}; }).filter(x=>x.n);
  return {done,chN:CH.length,steps,quizzes,lv,boss,bossN,exit,held,starts:starts.length,best,pr,st,parts,cert:s.cert||null};
}

/* XP: a fixed price for each piece of work, so the number means something */
const PRICE={chapter:100,step:15,quiz:50,level:40,boss:150,exit:60,start:10,held:5,capstone:500,cert:1000};
function xpOf(f){
  const lvSum=f.lv.reduce((a,b)=>a+b,0);
  const parts=[
    [T('Chapters finished'),f.done,PRICE.chapter],
    [T('Route steps ticked'),f.steps,PRICE.step],
    [T('Chapter quizzes passed'),f.quizzes,PRICE.quiz],
    [T('Skill levels earned'),lvSum,PRICE.level],
    [T('Boss levels won'),f.boss,PRICE.boss],
    [T('Exit test abilities'),f.exit,PRICE.exit],
    [T('Days you started'),Math.min(f.starts,365),PRICE.start],
    [T('Glossary terms held'),f.held,PRICE.held],
    [T('Capstone shipped'),f.st.capstone&&f.st.capstone.ok?1:0,PRICE.capstone],
    [T('Certificate earned'),f.cert?1:0,PRICE.cert]];
  return {total:parts.reduce((a,p)=>a+p[1]*p[2],0),parts};
}
/* the ladder, named after the job it leads to */
const LADDER=[[0,'Explorer'],[500,'AI-Literate'],[1500,'Prompt Practitioner'],[3500,'RAG Builder'],[6000,'Evaluation Lead'],
  [9000,'Agent Architect'],[12500,'AI Product Lead'],[16000,'Applied GenAI Leader']];
function levelOf(xp){
  let i=0; for(let k=0;k<LADDER.length;k++) if(xp>=LADDER[k][0]) i=k;
  const cur=LADDER[i], nx=LADDER[i+1]||null;
  return {n:i+1,name:cur[1],from:cur[0],to:nx?nx[0]:null,next:nx?nx[1]:null,
    pct:nx?Math.round((xp-cur[0])*100/(nx[0]-cur[0])):100};
}

/* badges: each says what it takes, and how far you are */
function badges(f){
  const working=f.lv.filter(x=>x>=2).length, prof=f.lv.filter(x=>x>=3).length, auth=f.lv.filter(x=>x>=4).length;
  const B=[
    ['first','\u{1F331}','First step','Tick any step on your route.',Math.min(f.steps+f.done,1),1,'#/start'],
    ['ch1','\u{1F4D6}','First chapter','Finish one chapter.',f.done,1,'#/start'],
    ['ch10','\u{1F4DA}','Ten chapters','Finish ten chapters.',f.done,10,'#/start'],
    ['half','\u{1F3D4}','Halfway','Reach half of your route.',f.pr.pct,50,'#/start'],
    ['quiz5','\u2705','Quiz regular','Pass five chapter quizzes.',f.quizzes,5,'#/start'],
    ['quiz20','\u{1F3AF}','Quiz expert','Pass twenty chapter quizzes.',f.quizzes,20,'#/start'],
    ['work1','\u{1F9E9}','Working level','Earn the Working level in any skill.',working,1,'#/skills'],
    ['prof5','\u{1F527}','Proficient in five','Earn Proficient in five skills.',prof,5,'#/skills'],
    ['auth1','\u{1F393}','Authoritative','Earn the top level in any skill.',auth,1,'#/skills'],
    ['boss1','\u2B50','First boss level','Win any boss level.',f.boss,1,'#/scenarios'],
    ['bossall','\u{1F3C6}','All boss levels','Win every boss level.',f.boss,f.bossN||1,'#/scenarios'],
    ['streak3','\u{1F525}','Three in a row','Start on three days in a row.',f.best,3,'#/focus'],
    ['streak7','\u26A1','A full week','Start on seven days in a row.',f.best,7,'#/focus'],
    ['streak30','\u{1F48E}','Thirty days','Start on thirty days in a row.',f.best,30,'#/focus'],
    ['gloss50','\u{1F5E3}','Fluent','Hold fifty glossary terms.',f.held,50,'#/glossary'],
    ['capstone','\u{1F6E1}','Capstone shipped','Finish the Bharat Privacy Guard capstone.',f.st.capstone?f.st.capstone.d:0,1,'#/ch/'+(C()?C().capstone:'')],
    ['exit','\u{1F9ED}','Exit test passed','Tick all thirteen abilities in the exit test.',f.exit,C()?C().exitN:13,'#/evidence'],
    ['cert','\u{1F396}','Certified','Earn the professional certificate.',f.cert?1:0,1,'#/certificate']];
  f.parts.forEach(x=>B.splice(B.length-3,0,['part'+x.p.n,'\u{1F4D8}',T('Finished')+': '+T(x.p.title),'Finish every chapter in this part.',x.d,x.n,'#/library']));
  return B.map(([id,ic,name,how,have,need,href])=>({id,ic,name,how,have:Math.min(have,need),need,href,won:have>=need}));
}

/* new badges since last time: a short toast, once each */
function check(){
  try{
    const s=S(); if(!window.CERT||!window.ROUTE) return;
    const won=badges(facts()).filter(b=>b.won);
    if(!won.length) return;
    if(!s.ach){ s.ach={}; won.forEach(b=>s.ach[b.id]=Date.now()); save(); return; }   // first look: no flood of toasts
    const fresh=won.filter(b=>!s.ach[b.id]);
    if(!fresh.length) return;
    fresh.forEach(b=>s.ach[b.id]=Date.now()); save();
    const b=fresh[0], el=h('a',{class:'achtoast',href:'#/rewards',role:'status'},[h('span',{class:'achic',text:b.ic}),
      h('span',{},[h('b',{text:T('Badge earned')}),h('span',{text:T(b.name)+(fresh.length>1?' +'+(fresh.length-1):'')})])]);
    document.body.appendChild(el); setTimeout(()=>el.classList.add('on'),30); setTimeout(()=>{el.classList.remove('on');setTimeout(()=>el.remove(),400);},4200);
  }catch(e){}
}

/* the rail pill and the Today line */
function summary(){ const f=facts(), x=xpOf(f).total, l=levelOf(x); return {xp:x,level:l,f}; }

/* Today: one line, level, XP, badges and how close the certificate is */
function todayLine(){
  const f=facts(), X=xpOf(f), L=levelOf(X.total), won=badges(f).filter(b=>b.won).length, st=f.st;
  if(!X.total) return null;
  const pct=st.route?Math.round((st.route.d/(st.route.n||1)*0.7+st.exit.d/st.exit.n*0.2+st.capstone.d*0.1)*100):0;
  return h('a',{class:'rwline',href:'#/rewards'},[h('span',{class:'rwlic',text:'\u{1F3C6}'}),
    h('span',{},[h('b',{text:T('Level')+' '+L.n+' \u00b7 '+T(L.name)}),' \u00b7 '+fmt(X.total)+' XP \u00b7 '+won+' '+T('badges')]),
    h('span',{class:'rwlcert',text:f.cert?T('Certified')+' \u2713':T('Certificate')+': '+pct+'%'}),
    h('span',{class:'fslink',text:T('Achievements')+' \u2192'})]);
}

/* ---------- #/rewards ---------- */
function page(){
  const f=facts(), X=xpOf(f), L=levelOf(X.total), B=badges(f), won=B.filter(b=>b.won).length;
  const w=h('div',{class:'wrap rewards'});
  w.appendChild(h('header',{class:'phead'},[h('div',{class:'eyebrow'},[h('span',{text:T('Your progress')})]),
    h('h1',{text:T('Achievements')}),
    h('p',{text:T('Every point here comes from real work: chapters, quizzes, skill levels you earned and projects you shipped. Nothing is given for just opening the app.')})]));
  /* the level */
  w.appendChild(h('section',{class:'rwhero'},[
    h('div',{class:'rwlv'},[h('span',{class:'rwlvn',text:String(L.n)}),h('span',{class:'dim small',text:T('Level')})]),
    h('div',{class:'rwmain'},[h('b',{class:'rwname',text:T(L.name)}),
      h('span',{class:'rwxp',text:fmt(X.total)+' XP'}),
      h('div',{class:'bar'},[h('i',{style:'width:'+L.pct+'%'})]),
      h('span',{class:'dim small',text:L.next?fmt(L.to-X.total)+' XP '+T('to')+' '+T(L.next):T('Top of the ladder.')})])]));
  /* stats */
  const tile=(v,k,href)=>h('a',{class:'rwtile',href},[h('b',{text:v}),h('span',{text:T(k)})]);
  w.appendChild(h('div',{class:'rwtiles'},[
    tile(f.pr.pct+'%','of your route','#/start'),tile(f.done+' / '+f.chN,'chapters','#/library'),
    tile(String(f.lv.filter(x=>x>=3).length),'skills at Proficient or above','#/skills'),
    tile(f.boss+' / '+f.bossN,'boss levels','#/scenarios'),tile(String(f.best),'best streak (days)','#/focus'),
    tile(won+' / '+B.length,'badges','#rwbadges')]));
  /* the certificate */
  w.appendChild(certCard(f));
  /* badges */
  const grid=h('div',{class:'rwbadges',id:'rwbadges'});
  B.forEach(b=>grid.appendChild(h('a',{class:'rwbadge'+(b.won?' won':''),href:b.href},[
    h('span',{class:'rwbic',text:b.won?b.ic:'\u{1F512}'}),h('b',{text:T(b.name)}),h('span',{class:'small dim',text:T(b.how)}),
    b.won?h('span',{class:'small rwok',text:'\u2713 '+T('Earned')}):h('div',{class:'bar thin'},[h('i',{style:'width:'+Math.round(b.have*100/b.need)+'%'})]),
    b.won?null:h('span',{class:'small dim',text:fmt(b.have)+' / '+fmt(b.need)})])));
  w.appendChild(h('h2',{text:T('Badges')})); w.appendChild(grid);
  /* where XP comes from */
  w.appendChild(h('h2',{text:T('Where your XP comes from')}));
  w.appendChild(h('table',{class:'rwtable'},[h('tbody',{},X.parts.map(p=>h('tr',{},[h('td',{text:p[0]}),h('td',{class:'mono',text:fmt(p[1])+' \u00d7 '+p[2]}),h('td',{class:'mono',text:fmt(p[1]*p[2])})])))]));
  w.appendChild(h('p',{class:'dim small',text:T('The ladder')+': '+LADDER.map((l,i)=>(i+1)+'. '+T(l[1])+' ('+fmt(l[0])+')').join(' \u00b7 ')}));
  return w;
}

function certCard(f){
  const st=f.st, c=C(), box=h('section',{class:'rwcert'});
  const row=(ok,label,d,n,href)=>h('a',{class:'rwcrow'+(ok?' ok':''),href},[h('span',{class:'rwck',text:ok?'\u2713':''}),
    h('span',{class:'rwcl',text:T(label)}),h('span',{class:'mono small',text:d+' / '+n}),
    h('div',{class:'bar thin'},[h('i',{style:'width:'+(n?Math.round(d*100/n):0)+'%'})])]);
  box.append(h('div',{class:'rwchead'},[h('span',{class:'rwseal',html:seal(56)}),h('div',{},[
      h('span',{class:'cplbl',text:T('Your certificate')}),h('b',{text:c.title}),h('span',{class:'dim small',text:c.issuer})])]),
    row(st.route.ok,'Every step on your route',st.route.d,st.route.n,'#/start'),
    row(st.exit.ok,'The final exit test',st.exit.d,st.exit.n,'#/evidence'),
    row(st.capstone.ok,'The capstone: Bharat Privacy Guard',st.capstone.d,1,'#/ch/'+c.capstone),
    h('a',{class:'primary',href:'#/certificate',text:f.cert?T('View my certificate')+' \u2192':st.ok?T('Claim your certificate')+' \u2192':T('Preview the certificate')+' \u2192'}));
  return box;
}

/* ---------- the seal: an SVG, so it prints sharp ---------- */
function seal(size,year){
  const y=year||new Date().getFullYear(), r=46;
  const teeth=Array.from({length:36},(_,i)=>{const a=i*Math.PI/18, b=a+Math.PI/36;
    return (i?'L':'M')+(60+58*Math.cos(a)).toFixed(1)+' '+(60+58*Math.sin(a)).toFixed(1)+'L'+(60+53*Math.cos(b)).toFixed(1)+' '+(60+53*Math.sin(b)).toFixed(1);}).join('')+'Z';
  return '<svg viewBox="0 0 120 120" width="'+size+'" height="'+size+'" role="img" aria-label="AIFZ Institute seal"><defs>'+
    '<radialGradient id="sg" cx="40%" cy="35%"><stop offset="0" stop-color="#E9C46A"/><stop offset=".6" stop-color="#C8962E"/><stop offset="1" stop-color="#8A6416"/></radialGradient>'+
    '<path id="sc" d="M60 60m-'+(r-7)+' 0a'+(r-7)+' '+(r-7)+' 0 1 1 '+2*(r-7)+' 0a'+(r-7)+' '+(r-7)+' 0 1 1 -'+2*(r-7)+' 0"/></defs>'+
    '<path d="'+teeth+'" fill="url(#sg)"/><circle cx="60" cy="60" r="'+r+'" fill="#0F2A4A"/>'+
    '<circle cx="60" cy="60" r="'+(r-2)+'" fill="none" stroke="#E9C46A" stroke-width="1"/><circle cx="60" cy="60" r="'+(r-13)+'" fill="none" stroke="#E9C46A" stroke-width=".6"/>'+
    '<text font-family="Georgia,serif" font-size="7.6" letter-spacing="1.6" fill="#E9C46A"><textPath href="#sc">AIFZ INSTITUTE \u2022 AI PRODUCT LEADERSHIP \u2022</textPath></text>'+
    '<text x="60" y="58" text-anchor="middle" font-family="Georgia,serif" font-size="13" font-weight="700" fill="#F4E3B5">AIFZ</text>'+
    '<text x="60" y="69" text-anchor="middle" font-family="Georgia,serif" font-size="6" letter-spacing="1" fill="#E9C46A">CERTIFIED</text>'+
    '<text x="60" y="78" text-anchor="middle" font-family="Georgia,serif" font-size="6" fill="#E9C46A">'+y+'</text></svg>';
}

/* ---------- the certificate itself ---------- */
function sheet(o){
  const c=C(), sample=!!o.sample;
  const comp=c.competencies.map(x=>'<li>'+x[1]+'</li>').join('');
  const esc=v=>String(v==null?'':v).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
  const sig='<svg viewBox="0 0 160 40" width="150" height="38" aria-hidden="true"><path d="M5 30c12-22 20-24 22-10s6 14 14-4 10-14 12 0 8 10 18-8 14-10 16 4 10 8 22-10 12-6 30 6" fill="none" stroke="#0F2A4A" stroke-width="1.6" stroke-linecap="round"/></svg>';
  return h('div',{class:'certsheet'+(sample?' sample':''),html:
    '<div class="cs-frame"><div class="cs-inner">'+
    '<div class="cs-top"><div class="cs-issuer"><span class="cs-mark">AIFZ</span><span><b>'+esc(c.issuer)+'</b><small>Professional credentials in applied AI</small></span></div>'+
    '<div class="cs-level">'+esc(c.level)+'</div></div>'+
    '<p class="cs-kicker">This is to certify that</p>'+
    '<h2 class="cs-name">'+esc(o.name||'Your Name')+'</h2>'+
    '<p class="cs-body">has successfully completed all requirements of the</p>'+
    '<h3 class="cs-title">'+esc(c.title)+'</h3>'+
    '<p class="cs-body">demonstrating, through assessed work and a shipped capstone, the competencies of an <b>'+esc(c.role.split(' · ')[0])+'</b> across the full lifecycle of generative AI products.</p>'+
    '<div class="cs-cols"><div><h4>Competencies assessed</h4><ul>'+comp+'</ul></div>'+
    '<div><h4>Capstone project</h4><p><b>'+esc(c.project.name)+'</b><br>'+esc(c.project.line)+'</p>'+
    '<h4>Roles</h4><p>'+esc(c.role)+'</p><h4>Industry relevance</h4><p>'+esc(c.industry)+'</p></div></div>'+
    '<div class="cs-foot"><div class="cs-sig">'+sig+'<span>Programme Director</span></div>'+
    '<div class="cs-seal">'+seal(112,o.issued?new Date(o.issued).getFullYear():null)+'</div>'+
    '<div class="cs-sig">'+sig.replace('M5 30','M5 26')+'<span>Chair, Assessment Board</span></div></div>'+
    '<dl class="cs-meta"><div><dt>Credential ID</dt><dd>'+esc(o.id||'AIFZ-AGP-0000-XXXX-XXXX')+'</dd></div>'+
    '<div><dt>Issued</dt><dd>'+esc(o.issued?day(o.issued):'—')+'</dd></div>'+
    '<div><dt>Valid until</dt><dd>'+esc(o.expires?day(o.expires):c.validMonths+' months from issue')+'</dd></div>'+
    '<div><dt>Learning hours</dt><dd>'+esc(o.hours?o.hours+' hours':'—')+'</dd></div></dl>'+
    '<p class="cs-verify">'+(o.verified?'Verify at '+esc(SITE+'/app/#/verify/'+o.id):o.id?'Not yet registered for online verification':'Specimen')+'</p>'+
    '</div></div>'+(sample?'<div class="cs-wm">SPECIMEN</div>':'')});
}

function hoursOf(){ return Math.round((window.CHAPTERS||[]).reduce((a,c)=>a+(c.minutes||0),0)/60); }
async function call(method,body){
  const r=await fetch('/api/plan-status?cert=mine',{method,credentials:'same-origin',headers:Object.assign({'x-aifz':'1'},body?{'content-type':'application/json'}:{}),body:body?JSON.stringify(body):undefined});
  let b=null; try{ b=await r.json(); }catch(e){}
  return {status:r.status,body:b};
}
function localId(){ const a=new Uint8Array(8); (window.crypto||{}).getRandomValues?crypto.getRandomValues(a):a.forEach((_,i)=>a[i]=Math.random()*256|0);
  return window.CERT_ID(new Date().getFullYear(),a); }

/* ---------- #/certificate ---------- */
function certPage(){
  const s=S(), f=facts(), c=C(), w=h('div',{class:'wrap-wide certpage'});
  w.appendChild(h('header',{class:'phead noprint'},[h('div',{class:'eyebrow'},[h('span',{text:T('Certificate')})]),
    h('h1',{text:c.title}),h('p',{class:'dim',text:c.issuer})]));
  const msg=h('p',{class:'small noprint',role:'status'});
  const user=window.REMOTE&&window.REMOTE.user;
  if(!s.cert&&!f.st.ok){
    w.appendChild(h('div',{class:'noprint'},[h('p',{text:T('This is what you will earn. It unlocks when all three parts below are done.')}),certCard(f)]));
    w.appendChild(sheet({sample:true}));
    return w;
  }
  if(!s.cert){
    const name=h('input',{type:'text',class:'certname',maxlength:'80',value:s.certName||(user&&(user.name||user.login))||'',placeholder:T('Your full name, as it should appear')});
    const go=h('button',{class:'primary big',type:'button'},T('Issue my certificate'));
    go.onclick=async()=>{
      const n=name.value.trim(); if(n.length<2){ msg.textContent=T('Type your full name first.'); return; }
      s.certName=n; go.disabled=true; msg.textContent=T('Issuing…');
      let cert=null;
      if(user){
        try{ if(window.ACCOUNT&&window.ACCOUNT.flush) await window.ACCOUNT.flush(); }catch(e){}
        const r=await call('POST',{name:n}).catch(()=>({status:0}));
        if(r.status===200&&r.body&&r.body.cert){ const x=r.body.cert; cert={id:x.id,name:x.name,issued:x.issued,expires:x.expires,hours:x.hours||hoursOf(),verified:true}; }
        else if(r.status===403&&r.body&&r.body.error==='not_yet'){ go.disabled=false; msg.textContent=T('Your account does not have your latest progress yet. Wait a minute for it to save, then try again.'); return; }
      }
      if(!cert){ const t=Date.now(), e=new Date(t); e.setMonth(e.getMonth()+c.validMonths);
        cert={id:localId(),name:n,issued:t,expires:e.getTime(),hours:hoursOf(),verified:false}; }
      s.cert=cert; save(); check(); location.hash='#/certificate'; window.dispatchEvent(new HashChangeEvent('hashchange'));
    };
    w.appendChild(h('section',{class:'fcard certclaim noprint'},[h('span',{class:'cplbl',text:T('You have earned it')}),
      h('p',{text:T('Type your name exactly as it should be printed. Signed in, the certificate is registered so anyone can check it with its ID.')}),
      name,go,msg,user?null:h('p',{class:'dim small',text:T('You are not signed in, so it will not be registered for online checking yet. Sign in from My data and backups to register it.')})]));
    w.appendChild(sheet({sample:true,name:name.value}));
    name.addEventListener('input',()=>{ const n=w.querySelector('.cs-name'); if(n) n.textContent=name.value||'Your Name'; });
    return w;
  }
  const x=s.cert, verifyUrl=SITE+'/app/#/verify/'+x.id;
  const li='https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name='+encodeURIComponent(c.title)+'&organizationName='+encodeURIComponent(c.issuer)+
    '&issueYear='+new Date(x.issued).getFullYear()+'&issueMonth='+(new Date(x.issued).getMonth()+1)+'&expirationYear='+new Date(x.expires).getFullYear()+'&expirationMonth='+(new Date(x.expires).getMonth()+1)+
    (x.verified?'&certUrl='+encodeURIComponent(verifyUrl):'')+'&certId='+encodeURIComponent(x.id);
  const acts=h('div',{class:'certacts noprint'},[
    h('button',{class:'primary',type:'button',onclick:()=>{ const t0=document.title; document.title=c.short+' - '+x.name; document.body.classList.add('certprint'); window.print();
      /* Android prints later, from its own dialog: keep the print layout until the page changes */
      const done=()=>{ document.title=t0; document.body.classList.remove('certprint'); window.removeEventListener('hashchange',done); }; window.addEventListener('hashchange',done); window.addEventListener('afterprint',()=>{ if(!/AIFZApp\//.test(navigator.userAgent)) done(); },{once:true}); }},T('Save as PDF')),
    h('a',{class:'sm',href:li,target:'_blank',rel:'noopener',text:T('Add to LinkedIn')}),
    x.verified?h('button',{class:'sm',type:'button',onclick:async()=>{ try{ await navigator.clipboard.writeText(verifyUrl); msg.textContent=T('Link copied.'); }catch(e){ msg.textContent=verifyUrl; } }},T('Copy the verification link')):null,
    !x.verified&&user?h('button',{class:'sm',type:'button',onclick:async()=>{
      msg.textContent=T('Registering…'); const r=await call('POST',{name:x.name}).catch(()=>({status:0}));
      if(r.status===200&&r.body&&r.body.cert){ const y=r.body.cert; s.cert={id:y.id,name:y.name,issued:y.issued,expires:y.expires,hours:y.hours||x.hours,verified:true}; save(); location.reload(); }
      else msg.textContent=T('Could not register it yet. Your account needs your latest progress; try again in a minute.'); }},T('Register for online checking')):null]);
  w.appendChild(acts); w.appendChild(msg);
  w.appendChild(sheet(x));
  return w;
}

/* ---------- #/verify/<id> ---------- */
function verifyPage(id){
  const c=C(), w=h('div',{class:'wrap verifypage'});
  w.appendChild(h('header',{class:'phead'},[h('div',{class:'eyebrow'},[h('span',{text:c.issuer})]),h('h1',{text:T('Check a credential')})]));
  const out=h('section',{class:'fcard vcard'},[h('p',{class:'dim',text:T('Checking…')})]);
  const form=h('form',{class:'vform'},[h('input',{type:'text',name:'cid',value:id||'',placeholder:'AIFZ-AGP-2026-XXXX-XXXX'}),h('button',{class:'primary',type:'submit'},T('Check'))]);
  form.onsubmit=e=>{ e.preventDefault(); location.hash='#/verify/'+form.elements.cid.value.trim().toUpperCase(); };
  w.appendChild(form); w.appendChild(out);
  if(!id){ out.innerHTML=''; out.appendChild(h('p',{text:T('Type the credential ID printed on the certificate.')})); return w; }
  fetch('/api/plan-status?cert='+encodeURIComponent(id),{headers:{'x-aifz':'1'}}).then(r=>r.json().then(b=>({s:r.status,b}))).then(({s:st,b})=>{
    out.innerHTML='';
    if(st!==200||!b||!b.id){ out.classList.add('bad'); out.append(h('h2',{text:'\u2717 '+T('No credential with this ID')}),h('p',{text:T('Check the ID for typing mistakes. IDs look like AIFZ-AGP-2026-7K4Q-M2XP.')})); return; }
    const ok=b.status==='valid'; out.classList.add(ok?'good':'bad');
    out.append(h('div',{class:'vhead'},[h('span',{html:seal(64,new Date(b.issued).getFullYear())}),h('div',{},[
        h('h2',{text:(ok?'\u2713 '+T('Valid credential'):'\u26A0 '+T('This credential has expired'))}),h('span',{class:'dim',text:b.issuer})])]),
      h('dl',{class:'vlist'},[['Holder',b.name],['Credential',b.title],['Capstone project',b.project],['Credential ID',b.id],['Issued',day(b.issued)],['Valid until',day(b.expires)],
        ['Learning hours',b.hours?b.hours+' hours':'—']].map(([k,v])=>h('div',{},[h('dt',{text:k}),h('dd',{text:String(v)})]))));
  }).catch(()=>{ out.innerHTML=''; out.append(h('p',{text:T('Could not reach the server. Checking needs an internet connection.')})); });
  return w;
}

return { page, certPage, verifyPage, check, summary, todayLine, facts, xpOf, levelOf, badges, sheet, seal, LADDER, PRICE };
})();
