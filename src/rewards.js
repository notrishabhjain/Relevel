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
const h=window.DOM.h;
const S=()=>window.STORE.S, save=()=>window.STORE.save();
const T=s=>(window.T?window.T(s):s);
const C=()=>window.CERT;
const site=()=>window.CERT.site;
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
  /* a certificate counts when the server registered it, or while its evidence is here */
  const cert=s.cert&&(s.cert.verified||st.ok)?s.cert:null;
  return {done,chN:CH.length,steps,quizzes,lv,boss,bossN,exit,held,starts:starts.length,best,pr,st,parts,cert};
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
    [T('Exit list abilities'),f.exit,PRICE.exit],
    [T('Days you started'),Math.min(f.starts,365),PRICE.start],
    [T('Glossary terms held'),f.held,PRICE.held],
    [T('Capstone shipped'),f.st.capstone&&f.st.capstone.chapter?1:0,PRICE.capstone],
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

const badgeIcon=n=>window.FIGS&&window.FIGS.iconSvg?window.FIGS.iconSvg(n,'rwsvg'):'';

/* badges: each says what it takes, and how far you are */
function badges(f){
  const working=f.lv.filter(x=>x>=2).length, prof=f.lv.filter(x=>x>=3).length, auth=f.lv.filter(x=>x>=4).length;
  const B=[
    ['first','flag','First step','Tick any step on your route.',Math.min(f.steps+f.done,1),1,'#/start'],
    ['ch1','book','First chapter','Finish one chapter.',f.done,1,'#/start'],
    ['ch10','layers','Ten chapters','Finish ten chapters.',f.done,10,'#/start'],
    ['half','map','Halfway','Reach half of your route.',f.pr.pct,50,'#/start'],
    ['quiz5','check','Quiz regular','Pass five chapter quizzes.',f.quizzes,5,'#/start'],
    ['quiz20','target','Quiz expert','Pass twenty chapter quizzes.',f.quizzes,20,'#/start'],
    ['work1','tool','Working level','Earn the Working level in any skill.',working,1,'#/skills'],
    ['prof5','gear','Proficient in five','Earn Proficient in five skills.',prof,5,'#/skills'],
    ['auth1','star','Authoritative','Earn the top level in any skill.',auth,1,'#/skills'],
    ['boss1','bolt','First boss level','Win any boss level.',f.boss,1,'#/scenarios'],
    ['bossall','trophy','All boss levels','Win every boss level.',f.boss,f.bossN||1,'#/scenarios'],
    ['streak3','calendar','Three in a row','Start on three days in a row.',f.best,3,'#/focus'],
    ['streak7','calendar','A full week','Start on seven days in a row.',f.best,7,'#/focus'],
    ['streak30','trend','Thirty days','Start on thirty days in a row.',f.best,30,'#/focus'],
    ['gloss50','chat','Fluent','Hold fifty glossary terms.',f.held,50,'#/glossary'],
    ['capstone','shield','Capstone shipped','Finish the Bharat Privacy Guard capstone.',f.st.capstone&&f.st.capstone.chapter?1:0,1,'#/ch/'+(C()?C().capstone:'')],
    ['ftest','target','Final test passed','Get 80% of the final test right.',f.st.test&&f.st.test.ok?1:0,1,'#/practice/exam'],
    ['exit','key','Exit list done','Tick all thirteen abilities on the exit list.',f.exit,C()?C().exitN:13,'#/evidence'],
    ['cert','doc','Certified','Earn the professional certificate.',f.cert?1:0,1,'#/certificate']];
  f.parts.forEach(x=>B.splice(B.length-3,0,['part'+x.p.n,'book',T('Finished')+': '+T(x.p.title),'Finish every chapter in this part.',x.d,x.n,'#/library']));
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
    const b=fresh[0], el=h('a',{class:'achtoast',href:'#/rewards',role:'status'},[h('span',{class:'achic',html:badgeIcon(b.ic)}),
      h('span',{},[h('b',{text:T('Badge earned')}),h('span',{text:T(b.name)+(fresh.length>1?' +'+(fresh.length-1):'')})])]);
    document.body.appendChild(el); setTimeout(()=>el.classList.add('on'),30); setTimeout(()=>{el.classList.remove('on');setTimeout(()=>el.remove(),400);},4200);
  }catch(e){}
}

/* the rail pill and the Today line */
function summary(){ const f=facts(), x=xpOf(f).total, l=levelOf(x); return {xp:x,level:l,f}; }

/* how close the certificate is, in per cent */
function certPct(f){ const st=(f||facts()).st;
  return st.route?Math.floor((st.route.d/(st.route.n||1)*0.45+st.skills.d/st.skills.n*0.25+st.test.d*0.15+st.exit.d/st.exit.n*0.05+st.capstone.d/st.capstone.n*0.1)*100):0; }

/* Today: one line, level, XP, badges and how close the certificate is */
function todayLine(){
  const f=facts(), X=xpOf(f), L=levelOf(X.total), won=badges(f).filter(b=>b.won).length, st=f.st;
  if(!X.total) return null;
  const pct=certPct(f);
  return h('a',{class:'rwline',href:'#/rewards'},[h('span',{class:'rwlic',html:window.FIGS&&window.FIGS.iconSvg?window.FIGS.iconSvg('trophy','rnsvg'):''}),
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
    h('span',{class:'rwbic',html:badgeIcon(b.won?b.ic:'lock')}),h('b',{text:T(b.name)}),h('span',{class:'small dim',text:T(b.how)}),
    b.won?h('span',{class:'small rwok',text:'\u2713 '+T('Earned')}):h('div',{class:'bar thin'},[h('i',{style:'width:'+Math.round(b.have*100/b.need)+'%'})]),
    b.won?null:h('span',{class:'small dim',text:fmt(b.have)+' / '+fmt(b.need)})])));
  w.appendChild(h('h2',{text:T('Badges')})); w.appendChild(grid);
  /* where XP comes from */
  w.appendChild(h('h2',{text:T('Where your XP comes from')}));
  w.appendChild(h('table',{class:'rwtable'},[h('tbody',{},X.parts.map(p=>h('tr',{},[h('td',{text:p[0]}),h('td',{class:'mono',text:fmt(p[1])+' \u00d7 '+p[2]}),h('td',{class:'mono',text:fmt(p[1]*p[2])})])))]));
  w.appendChild(h('p',{class:'dim small',text:T('The ladder')+': '+LADDER.map((l,i)=>(i+1)+'. '+T(l[1])+' ('+fmt(l[0])+')').join(' \u00b7 ')}));
  return w;
}

function certCard(f,here){
  const st=f.st, c=C(), box=h('section',{class:'rwcert'});
  const row=(ok,label,d,n,href)=>h('a',{class:'rwcrow'+(ok?' ok':''),href},[h('span',{class:'rwck',text:ok?'\u2713':''}),
    h('span',{class:'rwcl',text:T(label)}),h('span',{class:'mono small',text:d+' / '+n}),
    h('div',{class:'bar thin'},[h('i',{style:'width:'+(n?Math.round(d*100/n):0)+'%'})])]);
  box.append(h('div',{class:'rwchead'},[h('span',{class:'rwseal',html:seal(56)}),h('div',{},[
      h('span',{class:'cplbl',text:T('Your certificate')}),h('b',{text:c.title}),h('span',{class:'dim small',text:c.issuer})])]),
    row(st.route.ok,'Every step on your route',st.route.d,st.route.n,'#/start'),
    row(st.skills.ok,'Skills proven: two different questions right in each, answered without having just seen them, and two skills in every area',st.skills.d,st.skills.n,'#/practice'),
    row(st.test.ok,'The final test: 80% of at least 50 mixed questions, with no answers until the end',st.test.d,st.test.n,'#/practice/exam'),
    row(st.exit.ok,'The exit list: what you can do in front of a stranger',st.exit.d,st.exit.n,'#/evidence#exit-test'),
    row(st.capstone.ok,'The capstone finished and published, with its numbers',st.capstone.d,st.capstone.n,st.capstone.chapter?'#/certificate':'#/ch/'+c.capstone),
    st.skills.short.length&&st.skills.d>=c.skillsN-10?h('p',{class:'dim small rwshort'},[T('Areas that still need two skills')+': ',...st.skills.short.map((id,i)=>h('a',{href:'#/skills#'+id,text:(i?', ':'')+T(((window.DOMAINS||[]).find(d=>d.id===id)||{}).name||id)}))]):'',
    here?'':h('a',{class:'primary',href:'#/certificate',text:f.cert?T('View my certificate')+' \u2192':st.ok?T('Claim your certificate')+' \u2192':T('Preview the certificate')+' \u2192'}));
  return box;
}

/* ---------- the seal: an SVG, so it prints sharp ---------- */
let sealN=0;
function seal(size){
  const id='sl'+(++sealN), line=Array.from({length:60},(_,i)=>{ const a=i*Math.PI/30; return 'M'+(60+53*Math.cos(a)).toFixed(1)+' '+(60+53*Math.sin(a)).toFixed(1)+'L'+(60+57*Math.cos(a)).toFixed(1)+' '+(60+57*Math.sin(a)).toFixed(1); }).join('');
  return '<svg class="rj-paper" viewBox="0 0 120 120" width="'+size+'" height="'+size+'" role="img" aria-label="Norvane Institute seal"><defs><path id="'+id+'" d="M60 60m-39.5 0a39.5 39.5 0 1 1 79 0a39.5 39.5 0 1 1 -79 0"/></defs>'+
    '<circle cx="60" cy="60" r="58" fill="none" style="stroke:var(--rj-accent)" stroke-width="1.4"/><path d="'+line+'" style="stroke:var(--rj-accent)" stroke-width="1"/><circle cx="60" cy="60" r="51" style="fill:var(--rj-g7)"/><circle cx="60" cy="60" r="33" fill="none" style="stroke:var(--rj-g1)" stroke-width=".8"/>'+
    '<text style="font-family:var(--rj-font);fill:var(--rj-accent-ink)" font-size="8.4" letter-spacing="1.1" ><textPath href="#'+id+'" textLength="244">NORVANE INSTITUTE \u2022 AI PRODUCT LEADERSHIP \u2022 </textPath></text>'+mark(43.5,43.5,33,'#FFFFFF')+'</svg>';
}
/* the mark: an N built from two pillars and a rising line */
function mark(x,y,w,col){ return '<g transform="translate('+x+' '+y+') scale('+(w/32)+')"><path d="M3 29V3h4.6l16.8 19.4V3H29v26h-4.6L7.6 9.6V29z" style="fill:'+col+'"/><path d="M24.4 3H29v4.6z" style="fill:var(--rj-accent)"/></g>'; }

/* ---------- the certificate itself ----------
   A quiet, left-aligned sheet in the way modern professional certificates are
   laid out: who, what, then the evidence, with the check in one corner. There
   are no signature lines, because no person signs it: the QR code is the proof. */
function num(v){ return String(Math.round(v*100)/100); }
function sheet(o){
  const c=C(), sample=!!o.sample, ev=o.evidence, ok=!!(o.verified&&o.id);
  const esc=v=>String(v==null?'':v).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
  const fact=(k,v)=>'<div><dt>'+k+'</dt><dd>'+esc(v)+'</dd></div>';
  const qr=ok&&window.QR?window.QR.svg(verifyUrlOf(o.id),'Scan to check this certificate'):'<div class="cs-noqr"><span>'+(sample?'Your QR code<br>appears here':'QR code appears<br>after sign-in')+'</span></div>';
  return h('div',{class:'certwrap',tabindex:'0',role:'group','aria-label':T('Certificate')},h('div',{class:'rj-paper certsheet'+(sample?' sample':''),html:
    '<div class="cs-side" aria-hidden="true"></div><div class="cs-inner">'+
    '<div class="cs-top"><svg class="cs-logo" viewBox="0 0 32 32" aria-hidden="true">'+mark(0,0,32,'var(--rj-g7)')+'</svg><div><b>Norvane Institute</b><small>for AI Product Leadership</small></div><span class="cs-kind">'+esc(c.level)+' certificate</span></div>'+
    '<div class="cs-main"><div class="cs-left">'+
      '<p class="cs-kicker">This certifies that</p><h2 class="cs-name">'+esc(o.name||'Your Name')+'</h2>'+
      '<p class="cs-body">has completed the requirements of the</p><h3 class="cs-title">'+esc(c.title)+'</h3>'+
      '<p class="cs-body">by finishing a programme planned at '+esc(o.hours||hoursOf())+' hours, answering questions correctly in '+(o.skills?esc(o.skills):'at least '+c.skillsN)+' skills across the eight areas below, '+(o.test?'passing a mixed final test with '+esc(o.test.right)+' of '+esc(o.test.of)+' right, ':'')+'and publishing a working project with its measured results.</p>'+
      '<h4>Areas covered</h4><ul>'+c.competencies.map(x=>'<li>'+esc(x[1])+'</li>').join('')+'</ul>'+
      '<h4>Capstone project</h4><p class="cs-proj"><b>'+esc(c.project.name)+'.</b> '+esc(c.project.line)+(ev?' <span class="cs-ev">Holder\u2019s reported results: '+num(ev.caught)+'% of details caught, '+num(ev.alarms)+'% false alarms, \u20b9'+num(ev.cost)+' a check.</span>':'')+'</p>'+
    '</div><div class="cs-right"><div class="cs-seal">'+seal(120)+'</div><dl>'+
      fact('Credential ID',o.id&&ok?o.id:sample?'NVI-AGP-0000-XXXX-XXXX':'Not registered yet')+fact('Issued',o.issued?day(o.issued):'\u2014')+fact('Valid until',o.expires?day(o.expires):c.validMonths+' months from issue')+fact('For roles such as',c.role)+fact('Relevant to',c.industry)+
    '</dl><div class="cs-qr">'+qr+'<p>'+(ok?'<b>Scan to verify</b><br>'+site().replace(/^https?:\/\//,'')+'<br>/app/#/verify':sample?'<b>Specimen</b><br>Not a certificate':'<b>Not registered yet</b><br>Sign in to register it')+'</p></div></div></div>'+
    '<p class="cs-note">'+esc(c.note)+'</p></div>'+(sample?'<div class="cs-wm" aria-hidden="true">SPECIMEN</div>':'')}));
}
const verifyUrlOf=id=>site()+'/app/#/verify/'+id;

function hoursOf(){ return window.CERT_HOURS(S(),window.ROUTE); }
async function call(method,body){
  const r=await fetch('/api/plan-status?cert=mine',{method,credentials:'same-origin',headers:Object.assign({'x-aifz':'1'},body?{'content-type':'application/json'}:{}),body:body?JSON.stringify(body):undefined});
  let b=null; try{ b=await r.json(); }catch(e){}
  return {status:r.status,body:b};
}

/* ---------- #/certificate ---------- */
const fromServer=x=>({id:x.id,name:x.name,issued:x.issued,expires:x.expires,hours:x.hours,skills:x.skills,test:x.test,evidence:x.evidence,verified:true});
const NOTYET='Your account does not have your latest progress yet. Wait a minute for it to save, then try again.';
/* where the capstone lives, and its three numbers: they go on the certificate */
function evidenceForm(done){
  const s=S(), e=s.capEv||{}, f=(k,label,ph,type,extra)=>{ const i=h('input',Object.assign({type,value:e[k]==null?'':String(e[k]),placeholder:ph,'data-k':k},extra||{}));
    return h('label',{},[h('span',{text:T(label)}),i]); };
  const box=h('form',{class:'fcard certev noprint'},[h('span',{class:'cplbl',text:T('Your published capstone')}),
    h('p',{text:T('Paste the public link to your findings page, and the three headline numbers on it. They are printed on the certificate as your own results, and anyone who scans it can open the link.')}),
    f('url','Link to your findings page','https://','url',{required:'',autocomplete:'off'}),
    h('div',{class:'certnums'},[f('caught','Private details caught (%)','94','number',{min:'0',max:'100',step:'any',required:''}),
      f('alarms','False alarms (%)','6','number',{min:'0',max:'100',step:'any',required:''}),
      f('cost','Cost per check (₹)','0.12','number',{min:'0',step:'any',required:''})])]);
  const m=h('p',{class:'small',role:'status'}); box.append(h('button',{class:'primary',type:'submit'},T('Save my results')),m);
  box.addEventListener('submit',ev=>{ ev.preventDefault(); const v={}; box.querySelectorAll('input').forEach(i=>{ const x=i.value.trim(); v[i.dataset.k]=i.type==='number'?(x===''?null:Number(x)):x; });
    if(!window.CERT_EVIDENCE({capEv:v})){ m.textContent=T('Use a link that starts with https:// and opens for anyone, and fill in all three numbers.'); return; }
    S().capEv=v; save(); done(); });
  return box;
}
function reopen(){ window.dispatchEvent(new HashChangeEvent('hashchange')); }
function certPage(){
  const s=S(), f=facts(), c=C(), w=h('div',{class:'wrap-wide certpage'});
  w.appendChild(h('header',{class:'phead noprint'},[h('div',{class:'eyebrow'},[h('span',{text:T('Certificate')})]),
    h('h1',{text:c.title}),h('p',{class:'dim',text:c.issuer})]));
  const msg=h('p',{class:'small noprint',role:'status'});
  const user=window.REMOTE&&window.REMOTE.user;
  if(!f.cert&&!f.st.ok){
    w.appendChild(h('div',{class:'noprint'},[h('p',{text:T('This is what you will earn. It unlocks when all five parts below are done.')}),certCard(f,true)]));
    if(f.st.capstone.chapter) w.appendChild(evidenceForm(reopen));
    w.appendChild(sheet({sample:true,evidence:f.st.capstone.evidence}));
    return w;
  }
  if(!f.cert){
    const name=h('input',{type:'text',class:'certname',maxlength:'80','aria-label':T('Your full name, as it should appear'),value:s.certName||(user&&(user.name||user.login))||'',placeholder:T('Your full name, as it should appear')});
    const go=h('button',{class:'primary big',type:'button'},T('Issue my certificate'));
    go.onclick=async()=>{
      const n=name.value.trim(); if(n.length<2){ msg.textContent=T('Type your full name first.'); return; }
      S().certName=n; go.disabled=true; msg.textContent=T('Issuing…');
      let cert=null;
      if(user){
        try{ if(window.ACCOUNT&&window.ACCOUNT.flush) await window.ACCOUNT.flush(); }catch(e){}
        const r=await call('POST',{name:n}).catch(()=>({status:0}));
        if(r.status===200&&r.body&&r.body.cert) cert=fromServer(r.body.cert);
        else if(r.status===403&&r.body&&r.body.error==='not_yet'){ go.disabled=false; msg.textContent=T(NOTYET); return; }
      }
      if(!cert){ const t=Date.now(), e=new Date(t); e.setMonth(e.getMonth()+c.validMonths);
        cert={id:'',name:n,issued:t,expires:e.getTime(),hours:hoursOf(),skills:window.CERT_SKILLS(s).n,test:f.st.test.passed,evidence:f.st.capstone.evidence,verified:false}; }
      S().cert=cert; save(); check(); reopen();
    };
    w.appendChild(h('section',{class:'fcard certclaim noprint'},[h('span',{class:'cplbl',text:T('You have earned it')}),
      h('p',{text:T('Type your name exactly as it should be printed. When you are signed in, the certificate is registered and gets its ID and QR code, so anyone can check it.')}),
      name,go,msg,user?null:h('p',{class:'dim small'},[T('You are not signed in, so it will have no ID or QR code yet.')+' ',h('a',{href:'#/data',text:T('Sign in first')})])]));
    w.appendChild(sheet({sample:true,name:name.value,evidence:f.st.capstone.evidence}));
    name.addEventListener('input',()=>{ S().certName=name.value; save(); const n=w.querySelector('.cs-name'); if(n) n.textContent=name.value||'Your Name'; });
    return w;
  }
  const x=f.cert, verifyUrl=verifyUrlOf(x.id), I=new Date(x.issued), E=new Date(x.expires);
  const li='https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name='+encodeURIComponent(c.title)+'&organizationName='+encodeURIComponent(c.issuer)+
    '&issueYear='+I.getFullYear()+'&issueMonth='+(I.getMonth()+1)+'&expirationYear='+E.getFullYear()+'&expirationMonth='+(E.getMonth()+1)+'&certUrl='+encodeURIComponent(verifyUrl)+'&certId='+encodeURIComponent(x.id);
  const acts=h('div',{class:'certacts noprint'},[
    h('button',{class:x.verified?'primary':'sm',type:'button',onclick:()=>{ const t0=document.title; document.title=c.short+' - '+x.name; document.body.classList.add('certprint'); window.print();
      /* Android prints later, from its own dialog: keep the print layout until the page changes */
      const done=()=>{ document.title=t0; document.body.classList.remove('certprint'); window.removeEventListener('hashchange',done); }; window.addEventListener('hashchange',done); window.addEventListener('afterprint',()=>{ if(!/AIFZApp\//.test(navigator.userAgent)) done(); },{once:true}); }},T('Save as PDF')),
    x.verified?h('a',{class:'sm',href:li,target:'_blank',rel:'noopener',text:T('Add to LinkedIn')}):null,
    x.verified?h('a',{class:'sm',href:'#/verify/'+x.id,text:T('See what an employer sees')}):null,
    x.verified?h('button',{class:'sm',type:'button',onclick:async()=>{ try{ await navigator.clipboard.writeText(verifyUrl); msg.textContent=T('Link copied.'); }catch(e){ msg.textContent=verifyUrl; } }},T('Copy the verification link')):null,
    !x.verified&&user?h('button',{class:'primary',type:'button',onclick:async()=>{
      msg.textContent=T('Registering…'); const r=await call('POST',{name:x.name}).catch(()=>({status:0}));
      if(r.status===200&&r.body&&r.body.cert){ S().cert=fromServer(r.body.cert); save(); reopen(); }
      else msg.textContent=T(NOTYET); }},T('Register it, to get the ID and QR code')):null,
    !x.verified&&!user?h('a',{class:'primary btnlink',href:'#/data',text:T('Sign in to get the ID and QR code')}):null]);
  w.appendChild(acts); w.appendChild(msg);
  /* a spelling mistake is put right without changing the ID or the dates */
  const fix=h('input',{type:'text',class:'certname',maxlength:'80',value:x.name,'aria-label':T('Your full name, as it should appear')});
  w.appendChild(h('details',{class:'noprint certfix'},[h('summary',{text:T('Correct the spelling of my name')}),fix,
    h('button',{class:'sm',type:'button',onclick:async()=>{ const n=fix.value.trim(); if(n.length<2){ msg.textContent=T('Type your full name first.'); return; }
      if(!x.verified){ S().cert.name=n; save(); reopen(); return; }
      const r=await call('POST',{name:n}).catch(()=>({status:0}));
      if(r.status===200&&r.body&&r.body.cert){ S().cert=fromServer(r.body.cert); save(); reopen(); } else msg.textContent=T('Could not save the new name. Check that you are signed in and online.'); }},T('Save the name'))]));
  w.appendChild(sheet(x));
  return w;
}

/* ---------- #/verify/<id> ---------- */
function verifyPage(id){
  const c=C(), w=h('div',{class:'wrap verifypage'});
  w.appendChild(h('header',{class:'phead'},[h('div',{class:'eyebrow'},[h('span',{text:c.issuer})]),h('h1',{text:T('Check a credential')})]));
  const out=h('section',{class:'fcard vcard'},[h('p',{class:'dim',text:T('Checking…')})]);
  const form=h('form',{class:'vform'},[h('input',{type:'text',name:'cid',value:id||'','aria-label':T('Credential ID'),placeholder:'NVI-AGP-2026-XXXX-XXXX'}),h('button',{class:'primary',type:'submit'},T('Check'))]);
  form.onsubmit=e=>{ e.preventDefault(); location.hash='#/verify/'+form.elements.cid.value.trim().toUpperCase(); };
  w.appendChild(form); w.appendChild(out);
  if(!id){ out.innerHTML=''; out.appendChild(h('p',{text:T('Type the credential ID printed on the certificate.')})); return w; }
  fetch('/api/plan-status?cert='+encodeURIComponent(id),{headers:{'x-aifz':'1'}}).then(r=>r.json().then(b=>({s:r.status,b}))).then(({s:st,b})=>{
    out.innerHTML='';
    if(st!==200||!b||!b.id){ out.classList.add('bad'); out.append(h('h2',{text:'\u2717 '+T('No credential with this ID')}),h('p',{text:T('Check the ID for typing mistakes. IDs look like NVI-AGP-2026-7K4Q-M2XP.')})); return; }
    const ok=b.status==='valid'; out.classList.add(ok?'good':'bad');
    out.append(h('div',{class:'vhead'},[h('span',{html:seal(64)}),h('div',{},[
        h('h2',{text:(ok?'\u2713 '+T('Valid credential'):'\u26A0 '+T('This credential has expired'))}),h('span',{class:'dim',text:b.issuer})])]),
      h('p',{text:T('Compare the name and the details below with the certificate in front of you. If they differ, trust this page.')}),
      h('dl',{class:'vlist'},[['Holder',b.name],['Credential',b.title],['Credential ID',b.id],['Issued',day(b.issued)],['Valid until',day(b.expires)],
        ['Planned hours',b.hours?b.hours+' hours':null],['Skills proven by questions',b.skills?b.skills+' of '+(window.SKILLS||[]).length:null],['Final test',b.test?b.test.right+' of '+b.test.of+' right':null],['Capstone project',b.project],
        ['Results (reported by the holder)',b.evidence?num(b.evidence.caught)+'% caught, '+num(b.evidence.alarms)+'% false alarms, \u20b9'+num(b.evidence.cost)+' a check':null]]
        .filter(r=>r[1]!=null).map(([k,v])=>h('div',{},[h('dt',{text:T(k)}),h('dd',{text:String(v)})])).concat(b.evidence&&window.CERT_EVIDENCE({capEv:b.evidence})?[h('div',{},[h('dt',{text:T('Published work')}),h('dd',{},[h('a',{href:b.evidence.url,target:'_blank',rel:'noopener noreferrer nofollow',text:b.evidence.url})])])]:[])),
      h('p',{class:'dim small',text:c.note}));
  }).catch(()=>{ out.innerHTML=''; out.append(h('p',{text:T('Could not reach the server. Checking needs an internet connection.')})); });
  return w;
}

return { certPct, page, certPage, verifyPage, check, summary, todayLine, facts, xpOf, levelOf, badges, sheet, seal, LADDER, PRICE };
})();
