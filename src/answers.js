/* Everything the learner writes, asked for in one shape and kept in one place.

   The boxes used to ask three to six things in one paragraph over one empty
   field, about a project, a past job or an invented company without saying
   which, and then told the reader to copy the answer into a file. Now every
   box says who it is about, gives the background, asks one thing, and has a
   labelled field for each part. What you type saves itself. An answer that is
   a decision shows up in the Decision log under its own heading, because the
   log reads the same record: nothing is copied, so nothing can disagree.

   Records live in S.cp: a chapter's box under its id, a "do this" box under
   do:<chapter>:<hash>, a route step under its step id. {v: the text, f: the
   fields, at}. Decisions typed straight into the log are in S.dlog. */
(function(){
const S=()=>window.STORE.S, save=()=>window.STORE.save();
const T=s=>(window.T?window.T(s):s);
function h(t,a,k){const e=document.createElement(t);if(a)for(const x in a){const v=a[x];if(v==null)continue;
  if(x==='class')e.className=v;else if(x==='text')e.textContent=v;else if(x==='html')e.innerHTML=v;
  else if(x.slice(0,2)==='on')e.addEventListener(x.slice(2),v);else e.setAttribute(x,v);}
  (Array.isArray(k)?k:k!=null?[k]:[]).forEach(c=>{if(c!=null)e.appendChild(typeof c==='string'?document.createTextNode(c):c);});return e;}

/* who a question is about: the same six labels everywhere */
const ABOUT={project:['Your project','Bharat Privacy Guard'], career:['About you','Your own work, before this course'],
  'case':['Practice case','The facts are given'], known:['A product you know','Any one you have used'],
  practice:['Practice','An idea of your own'], course:['About this course','How you will learn']};
/* what the reader is expected to write about, said the same way under every question */
const SHARE={'career':'Your own work, from any job. It does not have to be about AI. Leave out names and anything confidential.',
  'project':'Bharat Privacy Guard, your course project that finds private details in messages. No work experience is needed; a sensible guess is fine.',
  'case':'The situation described here, not your own life. Everything you need is on this page.',
  'known':'An AI tool or product you have used or seen. No technical knowledge is needed.',
  'practice':'Any real problem you have seen, at work or in daily life. It is only practice, so pick freely.',
  'course':'Yourself and this course. There is no wrong answer.'};
const strip=x=>String(x||'').replace(/<[^>]+>/g,'');
const rec=id=>(S().cp||{})[id]||{};
/* an answer written before the box had fields goes into the first one, whole */
const vals=(o,r)=>r.f?r.f.slice():[r.v||''];
const joined=(o,f)=>o.f?o.f.map((x,i)=>(f[i]||'').trim()?x[0]+': '+f[i].trim():'').filter(Boolean).join('\n'):(f[0]||'');
const written=id=>String(rec(id).v||'').trim().length>0;

function goesTo(o){
  const p=h('p',{class:'askgo'});
  if(o.log) p.append(T('Saves itself. Goes to your Decision log, under')+' ',h('a',{href:'#/decisions'},'\u201c'+T(o.log)+'\u201d'));
  else p.append(T('Saves itself. You find it later in')+' ',h('a',{href:'#/notebook'},T('My answers')));
  return p;
}
/* the fields of one question, bound to its record */
function fields(o,opt){
  opt=opt||{};
  const get=opt.get||(()=>rec(o.id)), set=opt.set||(r=>{S().cp=S().cp||{}; if(!r.v) delete S().cp[o.id]; else S().cp[o.id]=r;});
  const f=vals(o,get()), box=h('div',{class:'askf'}), saved=h('span',{class:'saved',role:'status'},T('saved'));
  let t=null;
  (o.f||[[opt.label||'Your answer',o.ph]]).forEach((x,i)=>{
    const el=h('textarea',{rows:o.f&&o.f.length>1?2:(o.rows||3),placeholder:x[1]?T(x[1]):null});
    el.value=f[i]||'';
    el.addEventListener('input',()=>{ f[i]=el.value; if(opt.typing) opt.typing(f.join('').trim().length); clearTimeout(t);
      t=setTimeout(()=>{ set(Object.assign({v:joined(o,f),at:Date.now()},o.f?{f:f.slice()}:{},opt.extra||{})); save();
        saved.classList.add('show'); setTimeout(()=>saved.classList.remove('show'),1400); if(opt.onSaved) opt.onSaved(); },350); });
    box.appendChild(h('label',{class:'wrl'},[h('span',{class:'wrn'},T(x[0])),el]));
  });
  box.len=()=>f.join('').trim().length; box.saved=saved;
  return box;
}
function about(o){ const a=ABOUT[o.about]; return a?h('span',{class:'askwho ab-'+o.about},[h('b',{},T(a[0])),h('span',{},': '+T(a[1]))]):null; }
const TF=/Theme Finder|ticket example/;
/* a strong answer can be about it without naming it */
const TFA=/Theme Finder|ticket example|\bthemes?\b|ticket batches|Tags are applied/i;
const tfNote=()=>h('p',{class:'askex'},T('This example is about Theme Finder, the tool that reads the cleaned chats each week and reports the complaints. Your own answer is about the guard.'));

/* one writing box in a chapter */
function ask(o,onSaved){
  const box=h('div',{class:'cp cp-try ask',id:'ask-'+o.id});
  box.appendChild(h('div',{class:'cphead'},[h('span',{class:'cpk'},T('Write it')),h('span',{class:'cpn'},(o.mins?T('about {m} min').replace('{m}',o.mins)+' \u00b7 ':'')+T('not scored')),about(o)]));
  if(o.bg) box.appendChild(h('div',{class:'prose askbg',html:T(o.bg)}));
  box.appendChild(h('p',{class:'asklbl'},T('Your task')));
  box.appendChild(h('div',{class:'prose cpq',html:T(o.task)}));
  if(SHARE[o.about]) box.appendChild(h('p',{class:'askshare'},[h('b',{},T('What to write about')+': '),h('span',{},T(SHARE[o.about])+' '+T('Short, rough notes are enough.'))]));
  const row=h('div',{class:'cprow'});
  const show=o.after?h('button',{class:'sm',type:'button'},T('Compare with a strong answer')):null;
  const gate=n=>{ if(!show) return; const ok=n>=Math.min(o.min||15,40); show.disabled=!ok; show.title=ok?'':T('Write your own answer first.'); };
  const f=fields(o,{typing:gate,onSaved});
  if(show) show.addEventListener('click',()=>{ show.remove(); box.appendChild(h('div',{class:'why'},[h('span',{class:'lbl'},T('A strong answer')),
    TFA.test(o.after)&&o.about==='project'?tfNote():null,h('p',{html:T(o.after)})])); });
  gate(f.len());
  row.append(...[show,f.saved].filter(Boolean));
  box.append(f,goesTo(o),row);
  return box;
}
/* a "do this" step that tells you to write something gets a place to write it */
const doId=(ch,key)=>'do:'+ch+':'+key;
function doBox(ch,key,title){
  const o={id:doId(ch,key),rows:3,f:null,ph:'Write it here. A few words are enough.'}, d=h('details',{class:'askdo',id:'ask-'+o.id});
  if(written(o.id)) d.open=true;
  const f=fields(o,{label:'Your notes for this step',extra:{t:title}});
  d.append(h('summary',{},T('Write it here (optional)')),f,h('div',{class:'cprow'},[f.saved]),goesTo(o));
  return d;
}
/* a route step that asks for writing: the look back, the small tasks */
function stepBox(x,onDone){
  if(!x.f) return null;
  const d=h('details',{class:'askstep',id:'ask-'+x.id.replace(/[^\w-]/g,'_')}); if(written(x.id)||onDone.next||(x.kind==='look'&&!onDone.ok)) d.open=true;
  const f=fields(x), b=h('button',{class:'primary sm',type:'button',onclick:()=>onDone.done()},T('Done: tick this step'));
  d.append(h('summary',{},T('Write it here')),x.about?h('p',{},about(x)):h('span'),f,goesTo(x),h('div',{class:'cprow'},[onDone.ok?null:b,f.saved].filter(Boolean)));
  return d;
}

/* ---- the thread: how this chapter follows from the last one ----
   The words live in src/data/thread.mjs. The same line that opens a chapter
   closes the chapter before it, so the two ends always meet. Until the thread
   is translated, a Hinglish page keeps the older two lines. */
const spoken=o=>!!o&&(S().lang!=='hi'||(window.HING||{})[o.from]);
function bridge(c){
  const B=window.BRIDGE, hi=S().lang==='hi'?1:0; if(!B) return null;
  const t=window.THREAD&&window.THREAD.ch[c.id], bk=window.BOOK&&window.BOOK.chapters[c.id], st=bk&&B.story[bk.n];
  const read=bk&&(S().read||{})[bk.file];
  if(!t&&!B.you[c.id]) return null;
  return h('section',{class:'bridge','aria-label':T('How this chapter follows')},[
    spoken(t)?h('p',{class:'brfrom'},[h('b',{},T('Where you are')+': '),h('span',{},T(t.from))]):null,
    h('p',{class:'bryou'},spoken(t)?[h('b',{},T('What you do now')+': '),h('span',{},T(t.here))]:[h('b',{},T('Now you')+': '),h('span',{},(B.you[c.id]||[])[hi]||'')]),
    st?h('p',{class:'brstory'},[h('b',{},T('In the story')+': '),h('span',{},st[hi]+' '),h('a',{href:(hi?'/book/hi/':'/book/')+bk.file},(read?T('Read it again'):T('Read the story first'))+' \u2192')]):null]);
}
/* the chapter after this one on the route, and the open question that leads there */
function after(c){
  const R=window.ROUTE, W=window.THREAD; if(!R||!W) return null;
  const i=R.STEPS.findIndex(x=>x.ch===c.id); if(i<0) return null;
  const x=R.STEPS.slice(i+1).find(s=>s.kind==='chapter'&&W.ch[s.ch]); if(!x||!spoken(W.ch[x.ch])) return null;
  const n=chapters().find(k=>k.id===x.ch); if(!n) return null;
  return h('section',{class:'bridge brnext','aria-label':T('What comes next, and why')},[
    h('p',{class:'brfrom'},[h('b',{},T('What comes next, and why')+': '),h('span',{},T(W.ch[x.ch].from))]),
    h('p',{class:'bryou'},[h('b',{},T('So the next chapter is')+': '),h('a',{href:'#/ch/'+n.id},n.num+'. '+T(n.title)+' \u2192')])]);
}
/* the one company and the one chat that every example comes from */
function world(){
  const W=window.THREAD&&window.THREAD.world; if(!W) return null;
  return h('section',{class:'worldbox','aria-label':T(W.title)},[
    h('p',{},T(W.intro)),
    h('ol',{class:'worldpath'},W.path.map((t,i)=>h('li',{class:i===1?'mine':''},T(t)))),
    h('dl',{class:'worldparts'},W.parts.flatMap(([n,d])=>[h('dt',{},T(n)),h('dd',{},T(d))])),
    h('p',{},T(W.why))]);
}

/* ---- everything written, by chapter ---- */
const chapters=()=>window.CHAPTERS||[];
function asksOf(c){ const out=[]; const w=b=>{ if(!Array.isArray(b)) return; if(b[0]==='try'&&b[1]) out.push(b[1]); else b.forEach(w); };
  (c.story||[]).forEach(w); (c.handson||[]).forEach(s=>(s.b||[]).forEach(w)); return out; }
const routeSteps=()=>{ const R=window.ROUTE; if(!R) return []; const seen=new Set(); return R.STEPS.concat(R.EXP_STEPS||[]).filter(x=>x.f&&!seen.has(x.id)&&seen.add(x.id)); };
const stepName=x=>x.kind==='look'?T('Look back')+' \u00b7 '+T('Week')+' '+x.week:T(x.title);
function all(){
  const s=S(), N=s.notes||{}, out=[];
  chapters().forEach(c=>{
    const list=[];
    asksOf(c).forEach(o=>{ if(written(o.id)) list.push({o,title:strip(T(o.task)),at:rec(o.id).at,href:'#/ch/'+c.id+'#ask-'+o.id}); });
    Object.keys(s.cp||{}).filter(k=>k.indexOf('do:'+c.id+':')===0&&written(k)).forEach(k=>list.push({o:{id:k,f:null},title:strip(T(rec(k).t||'')),at:rec(k).at,href:'#/ch/'+c.id+'#ask-'+k}));
    [['capstone','Project task: your notes'],['hw','Homework'],['close','Closing notes']].forEach(([k,l])=>{ const v=N[c.id+':'+k]; if(v&&String(v).trim()) list.push({note:c.id+':'+k,title:T(l)+(k==='capstone'&&c.capstone?': '+T(c.capstone.title):''),text:v,href:'#/ch/'+c.id+(k==='capstone'?'#capstone':'')}); });
    if(list.length) out.push({title:c.num+'. '+T(c.title),href:'#/ch/'+c.id,list});
  });
  const st=routeSteps().filter(x=>written(x.id)).map(x=>({o:x,title:stepName(x),at:rec(x.id).at,href:'#/start#step-'+x.id.replace(/[^\w-]/g,'_')}));
  if(st.length) out.unshift({title:T('Your weeks: look backs and small tasks'),href:'#/start',list:st});
  return out;
}
const day=t=>t?new Date(t).toISOString().slice(0,10):'';
function lines(o){ const r=rec(o.id); return o.f&&r.f?o.f.map((x,i)=>[T(x[0]),(r.f[i]||'').trim()]).filter(x=>x[1]):[['',String(r.v||'').trim()]]; }
const md=l=>l.map(([a,b])=>a?'**'+a+':** '+b:b).join('\n\n');
function markdown(){
  const g=all();
  return '# '+T('My answers')+'\n\n'+(g.length?g.map(x=>'## '+x.title+'\n\n'+x.list.map(i=>'### '+i.title+'\n\n'+(i.at?'_'+day(i.at)+'_\n\n':'')+(i.note?i.text:md(lines(i.o)))).join('\n\n')).join('\n\n'):'_'+T('Nothing written yet.')+'_')+'\n';
}
function item(i,re){
  const det=h('details',{class:'wrfold answ'}), first=i.note?i.text:(lines(i.o)[0]||['',''])[1];
  det.appendChild(h('summary',{},[h('span',{class:'answt'},i.title),h('span',{class:'answp dim'},String(first).replace(/\s+/g,' ').slice(0,90))]));
  det.addEventListener('toggle',()=>{ if(!det.open||det.dataset.b) return; det.dataset.b=1;
    const b=h('div',{class:'answb'});
    if(i.note){ const N=S().notes, ta=h('textarea',{rows:6,'aria-label':i.title}); ta.value=N[i.note]; ta.addEventListener('input',()=>{ S().notes[i.note]=ta.value; save(); }); b.appendChild(ta); }
    else { const f=fields(i.o,Object.assign({onSaved:re},rec(i.o.id).t?{extra:{t:rec(i.o.id).t}}:{})); b.append(f,f.saved); }
    b.appendChild(h('p',{},h('a',{href:i.href},T('See the question in its place')+' \u2192')));
    det.appendChild(b); });
  return det;
}
function page(download,extra){
  const w=h('div',{class:'wrap'}), g=all(), n=g.reduce((a,x)=>a+x.list.length,0);
  w.appendChild(h('header',{class:'phead'},[h('div',{class:'eyebrow'},h('span',{},T('Saved as you type'))),h('h1',{},T('My answers')),
    h('p',{},T('Everything you write in the course is here, chapter by chapter. Open one to read or change it. You never have to copy an answer anywhere.'))]));
  w.appendChild(h('div',{class:'cprow answtools'},[h('button',{class:'primary sm',type:'button',onclick:()=>download('my-answers.md',markdown())},T('Download all')),
    h('a',{class:'chip',href:'#/decisions'},T('Decision log')+' \u2192'),extra||null].filter(Boolean)));
  if(!n) w.appendChild(h('p',{class:'empty'},T('Nothing written yet. The first box is in the first chapter.')));
  else w.appendChild(h('p',{class:'dim small'},n===1?T('1 answer saved'):T('{n} answers saved').replace('{n}',n)));
  g.forEach(x=>w.appendChild(h('section',{class:'part'},[h('h2',{class:'sec'},h('a',{href:x.href},x.title))].concat(x.list.map(i=>item(i))))));
  return w;
}

/* ---- the Decision log ---- */
const QUICK=[['What I decided','We will …'],['The proof','A number, a test or something you saw'],['What would change my mind','A number or an event']];
function decisions(){
  const by=new Map(), add=(k,e)=>{ if(!by.has(k)) by.set(k,[]); by.get(k).push(e); };
  chapters().forEach(c=>asksOf(c).forEach(o=>{ if(o.log&&written(o.id)) add(o.log,{o,at:rec(o.id).at,from:c.num+'. '+T(c.title),href:'#/ch/'+c.id+'#ask-'+o.id}); }));
  routeSteps().forEach(x=>{ if(x.log&&written(x.id)) add(x.log,{o:x,at:rec(x.id).at,from:stepName(x),href:'#/start#step-'+x.id.replace(/[^\w-]/g,'_')}); });
  (S().dlog||[]).forEach(d=>add('Other decisions',{own:d,at:d.at}));
  return by;
}
const entryLines=e=>e.own?QUICK.map((q,i)=>[T(q[0]),(e.own.f[i]||'').trim()]).filter(x=>x[1]):lines(e.o);
function decisionsMarkdown(){
  const by=decisions(); let out='';
  by.forEach((l,k)=>{ out+='## '+T(k)+'\n\n'+l.map(e=>'### '+day(e.at)+(e.from?' \u00b7 '+e.from:'')+'\n\n'+md(entryLines(e))).join('\n\n')+'\n\n'; });
  return out;
}
function quickForm(redraw){
  const f=['','',''], box=h('div',{class:'askf'});
  QUICK.forEach((q,i)=>{ const ta=h('textarea',{rows:2,placeholder:T(q[1])}); ta.addEventListener('input',()=>{f[i]=ta.value; go.disabled=f[0].trim().length<4;}); box.appendChild(h('label',{class:'wrl'},[h('span',{class:'wrn'},T(q[0])),ta])); });
  const go=h('button',{class:'primary sm',type:'button',disabled:'true',onclick:()=>{ S().dlog=S().dlog||[]; S().dlog.push({id:'d'+Date.now(),at:Date.now(),f}); save(); redraw(); }},T('Save this decision'));
  return h('details',{class:'wrfold decnew'},[h('summary',{},T('+ Add a decision')),h('div',{class:'answb'},[h('p',{class:'dim small'},T('The date is added for you.')),box,go])]);
}
function decisionEntry(e,redraw){
  const l=entryLines(e), det=h('details',{class:'wrfold logentry decentry'});
  /* the line that says what was decided, whatever that field is called here */
  const main=(l.find(x=>/decid|decision|choice|choose|faisl|chunaav|chuna/i.test(x[0]))||l[0]||['',''])[1];
  det.appendChild(h('summary',{},[h('span',{class:'logwhen'},day(e.at)),h('span',{class:'logtitle'},String(main).replace(/\s+/g,' ').slice(0,110))]));
  det.addEventListener('toggle',()=>{ if(!det.open||det.dataset.b) return; det.dataset.b=1;
    const b=h('div',{class:'answb'});
    if(e.own){ const o={f:QUICK}; const f=fields(o,{get:()=>e.own,set:r=>{ e.own.f=r.f; }}); b.append(f,f.saved,
      h('button',{class:'sm red',type:'button',onclick:()=>{ if(!confirm(T('Delete this decision?'))) return; S().dlog=S().dlog.filter(x=>x!==e.own); save(); redraw(); }},T('Delete'))); }
    else { const f=fields(e.o); b.append(f,f.saved,h('p',{},[T('Written in')+' ',h('a',{href:e.href},e.from+' \u2192')])); }
    det.appendChild(b); });
  return det;
}
function decisionPage(download,big){
  const w=h('div',{class:'wrap'});
  const draw=()=>{
    w.innerHTML='';
    const by=decisions(); let n=0; by.forEach(l=>n+=l.length);
    w.appendChild(h('header',{class:'phead'},[h('div',{class:'eyebrow'},h('span',{},T('Saved as you type'))),h('h1',{},T('Decision log')),
      h('p',{},T('A diary of your choices: what you decided, the proof, and what would change your mind. Boxes marked “Goes to your Decision log” land here by themselves.'))]));
    w.appendChild(h('div',{class:'cprow answtools'},[h('button',{class:'primary sm',type:'button',onclick:()=>download()},T('Download decision-log.md')),h('a',{class:'chip',href:'#/notebook'},T('My answers')+' \u2192')]));
    w.appendChild(quickForm(draw));
    if(!n) w.appendChild(h('p',{class:'empty'},[T('No decisions yet. The first one comes in Chapter A1.')+' ',h('a',{href:'#/ch/a1#ask-a1-owned'},T('Write it now')+' \u2192')]));
    by.forEach((l,k)=>w.appendChild(h('section',{class:'part decgroup'},[h('h2',{class:'sec'},T(k))].concat(l.sort((a,b)=>(b.at||0)-(a.at||0)).map(e=>decisionEntry(e,draw))))));
    const next=[]; chapters().forEach(c=>asksOf(c).forEach(o=>{ if(o.log&&!written(o.id)) next.push([c,o]); }));
    if(next.length) w.appendChild(h('details',{class:'wrfold'},[h('summary',{},T('Decisions still to come')+' \u00b7 '+next.length),h('ul',{class:'plain answb'},next.map(([c,o])=>h('li',{},[h('a',{href:'#/ch/'+c.id+'#ask-'+o.id},T(o.log)),h('span',{class:'dim'},' \u00b7 '+c.num+'. '+T(c.title))])))]));
    if(big) w.appendChild(big());
  };
  draw(); return w;
}
window.ANSWERS={ask,doBox,stepBox,bridge,after,world,threaded:c=>spoken(window.THREAD&&window.THREAD.ch[c.id]),page,markdown,decisionPage,decisionsMarkdown,written,ABOUT};
})();
