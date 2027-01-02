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
        sandbox:'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms',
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
    /* the one company every example comes from (src/data/thread.mjs) */
    else if(k==='world'){ const wb=window.ANSWERS&&window.ANSWERS.world?window.ANSWERS.world():null; if(wb) f.appendChild(wb); }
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
        h('div',{class:'dohead'},[h('span',{class:'dotag',text:T('Do this')}),
          h('h4',{html:T(r[0])})])]);
      const dob=h('div',{class:'dobody'},[blocks(r[1])]); d.appendChild(dob);
      /* a step that says "write" gets a place to write, right there */
      const dt=JSON.stringify(r[1]);
      if(CTX&&CTX.ch&&window.ANSWERS&&/\b[Ww]rite\b/.test(dt.replace(/<[^>]+>/g,''))&&!/\["(code|try|sheet)"/.test(dt))
        dob.appendChild(window.ANSWERS.doBox(CTX.ch,hashOf(dt),((r[1].find(b=>b[0]==='p')||[])[1])||r[0]));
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
  return h('div',{class:'cphead'},[h('span',{class:'cpk',text:T(kind)}),
    note?h('span',{class:'cpn',text:T(note)}):null]);
}

/* A real question from the bank, asked here. Same engine as a drill: it moves
   mastery, schedules its own review, and records how sure you were. */
function cpQuestion(ids){
  const box=h('div',{class:'cp'});
  box.appendChild(cpHead('Quick question', 'scored: it moves your skill level'));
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
          h('span',{class:'dim',style:'font-size:var(--rj-t-s)',text:relTime(a.t)})]),
        h('div',{class:'qstem qsm',html:it.stem}),
        h('div',{class:'why'},[h('span',{class:'lbl',text:it.type==='judge'?'Model answer':'Why'}),
          h('p',{html:it.type==='judge'?it.ans:(it.why||'')})]),
        h('button',{class:'sm',onclick:()=>draw(true)},'Ask me again')]));
      return;
    }
    const card=window.VIEWS.questionCard(it,{inline:true,
      onAnswered:()=>stuck.remove(),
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

/* Questions that get smaller: one at a time, each answer after you have tried.
   What you write is kept in rec.lad, so it is there when you come back. */
function ladderBox(steps,rec,label){
  const lad=h('div',{class:'ladder'},[h('span',{class:'lbl',text:label})]);
  const step=i=>{
    if(i>=steps.length) return;
    const q=steps[i], kept=(rec.lad||[])[i];
    const ta=h('textarea',{rows:2,'aria-label':T('Your answer in a sentence'),placeholder:T('Your answer in a sentence')});
    const show=h('button',{class:'sm',type:'button',disabled:'true'},T('Show a strong answer'));
    const open=()=>{ta.disabled=true;show.remove();
      lad.appendChild(h('div',{class:'why'},[h('p',{html:T(q[1])})]));step(i+1);};
    ta.addEventListener('input',()=>{show.disabled=ta.value.trim().length<8;});
    show.addEventListener('click',()=>{rec.lad=rec.lad||[];rec.lad[i]=ta.value.trim();save();open();});
    lad.append(h('p',{class:'prose cpq',html:T(q[0])}),ta,show);
    if(kept){ta.value=kept;open();}
  };
  step(0);
  return lad;
}
/* the series at the end of a chapter (src/data/follow.js) */
function followBlock(c){
  if(!(c.follow||[]).length) return null;
  const k='follow:'+c.id; if(!S.cp[k]) S.cp[k]={lad:[]};
  return ladderBox(c.follow,S.cp[k],T('Think it through: two questions, each smaller than the last'));
}

/* Predict, then look. Writing a number down before you see the answer is what
   turns reading into a measurement of your own intuition — and the gap between
   the two is the thing worth knowing. */
function cpPredict(o){
  const box=h('div',{class:'cp cp-pred'});
  function draw(){
    box.innerHTML='';
    box.appendChild(cpHead('Guess first','not scored: a wrong guess is fine'));
    box.appendChild(h('div',{class:'prose cpq',html:T(o.ask)}));
    const cur=S.cp[o.id];
    if(cur&&cur.v!=null){
      box.appendChild(h('div',{class:'cpans'},[
        h('span',{class:'lbl',text:T('Your guess')}),h('p',{text:cur.v})]));
      box.appendChild(h('div',{class:'why'},[
        h('span',{class:'lbl',text:T('The answer')}),h('p',{html:T(o.reveal)})]));
      if(o.then)box.appendChild(h('p',{class:'prose cpthen',html:T(o.then)}));
      /* A narrower question, from the reveal. A tutor asks the next, smaller
         question rather than a bigger one; the answer comes after you try. */
      if(o.ladder&&o.ladder.length) box.appendChild(ladderBox(o.ladder,cur,T('A narrower question')));
      box.appendChild(h('button',{class:'sm',onclick:()=>{delete S.cp[o.id];save();draw();refreshCpBars();}},
        T('Guess again')));
      return;
    }
    const inp=o.short
      ? h('input',{type:'text',placeholder:T(o.ph)||T('Your guess')})
      : h('textarea',{rows:3,placeholder:T(o.ph)||T('Your guess. One line is enough.')});
    const go=h('button',{class:'primary',disabled:'true',onclick:()=>{
      S.cp[o.id]={v:inp.value.trim(),at:Date.now()};save();draw();updateProgress();refreshCpBars();}},
      T('See the answer'));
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

/* A small piece of work, done here, kept. Not graded: the point is that you
   produced something rather than recognised something. The box itself, and
   where its answer goes, live in src/answers.js. */
function cpTry(o){ return window.ANSWERS.ask(o,()=>{updateProgress();refreshCpBars();}); }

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

