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
  const doors=h('div',{class:'cards doors',style:'margin-bottom:var(--rj-s8)'});
  const artsDone=(A.artifacts||[]).filter(a=>(S.arts&&S.arts[a[0]]||{}).s===2).length;
  const tplCount=Object.keys(S.tpl||{}).length;
  doors.appendChild(h('a',{class:'card door',href:'#/evidence'},[
    h('div',{class:'eyebrow'},[h('span',{text:T('Appendices A and B')})]),
    h('h3',{text:T('The evidence pack')}),
    h('p',{class:'dim',style:'font-size:var(--rj-t-s)',
      html:T('The course in 10 blocks, and the twenty-nine artifacts you finish holding, each linked to the chapter that makes it.')}),
    h('span',{class:'mono dim',style:'font-size:var(--rj-t-s)',
      text:artsDone+' / '+(A.artifacts||[]).length+' '+T('finished')})]));
  doors.appendChild(h('a',{class:'card door',href:'#/templates'},[
    h('div',{class:'eyebrow'},[h('span',{text:T('Appendix C')})]),
    h('h3',{text:T('The workbench')}),
    h('p',{class:'dim',style:'font-size:var(--rj-t-s)',
      html:T('{n} reusable templates — experiment records, failure findings, decision records, the AI PRD, and the Track C delivery forms — as forms you fill and export.').replace('{n}',(A.templates||[]).length)}),
    h('span',{class:'mono dim',style:'font-size:var(--rj-t-s)',
      text:tplCount+' '+T(tplCount===1?'copy started':'copies started')})]));
  w.appendChild(doors);

  S.appx = S.appx || {};
  const total=rows.length*cols.length;
  const count=()=>rows.reduce((n,_,i)=>n+cols.reduce((m,__,j)=>m+(S.appx[i+':'+j]?1:0),0),0);
  const tally=h('span',{class:'v',text:count()+' / '+total});

  const secA=h('section',{class:'part'});
  secA.appendChild(sectionHead('◍',T('Master competency worksheet')));
  secA.appendChild(h('div',{class:'stat',style:'margin-bottom:var(--rj-s4)'},[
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
  secD.appendChild(h('p',{class:'prose',style:'font-size:var(--rj-t-m)',
    html:T('Fifteen for a live review, thirty-one to study against. You do not need all of them every time — but any one that cannot be answered is a finding, and several of these have stopped systems that demonstrated beautifully.')}));
  secD.appendChild(h('h3',{class:'subh',text:T('The short list, for a design review')}));
  secD.appendChild(h('ol',{class:'num'},(A.review||[]).map(q=>h('li',{text:T(q)}))));
  const bank=h('details',{class:'qa'},[
    h('summary',{},[h('span',{text:T('The full bank — thirty-one questions')}),
      h('span',{class:'pill',style:'margin-left:auto',text:String((A.questions||[]).length)})]),
    h('ol',{class:'num',style:'margin-top:var(--rj-s2)'},(A.questions||[]).map(q=>h('li',{text:T(q)})))]);
  secD.appendChild(bank);
  w.appendChild(secD);

  const secE=h('section',{class:'part'});
  secE.appendChild(sectionHead('E',T('Current reference points')));
  secE.appendChild(h('p',{class:'prose',style:'font-size:var(--rj-t-m)',
    html:T('Where the applied chapters came from. Treat this as a living set rather than a bibliography, and use the current official documentation when you run a provider- or protocol-specific lab — model names, pricing, context limits, protocol versions and free-tier terms all move faster than a book does.')}));
  secE.appendChild(h('div',{class:'marks'},(A.sources||[]).map(([who,what,url,ver])=>
    h('div',{class:'mark'},[
      h('span',{class:'mt'},[h('strong',{text:T(who)}),
        h('div',{class:'dim',style:'font-size:var(--rj-t-s);margin-top:var(--rj-s1)',text:T(what)}),
        ver?h('div',{class:'dim verified',style:'font-size:var(--rj-t-s);margin-top:.15rem',text:T('Last verified')+': '+ver}):null]),
      h('a',{class:'chip',href:url,target:'_blank',rel:'noopener noreferrer',text:'open ↗'})]))));
  secE.appendChild(h('div',{class:'callout',style:'margin-top:var(--rj-s5)'},[
    h('span',{class:'lbl',text:T('Before you cite any of this')}),
    h('p',{html:T('A reference is not a substitute for running the experiment. Every one of these was current when this edition was written; verify the detail you are about to rely on at the time you rely on it.')})]));
  w.appendChild(secE);

  const secF=h('section',{class:'part'});
  secF.appendChild(sectionHead('F',T('The parking lot')));
  secF.appendChild(h('p',{class:'prose',style:'font-size:var(--rj-t-m)',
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
  let onlyDG=false, letter='A';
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
          h('div',{html:T(d)}),h('div',{class:'dim',style:'margin-top:var(--rj-s2);font-size:var(--rj-t-s)',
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
      /* one letter at a time; a search looks through all of them */
      const first=g=>{ const c=g[0][0].toUpperCase(); return /[A-Z]/.test(c)?c:'#'; };
      const letters=[...new Set(items.map(first))].sort();
      if(!f&&letters.length>1){
        if(!letters.includes(letter)) letter=letters[letters[0]==='#'?1:0];
        body.appendChild(h('div',{class:'gletters',role:'group','aria-label':T('Terms by first letter')},letters.map(l=>h('button',{type:'button','aria-pressed':String(l===letter),'aria-label':l==='#'?T('Terms that start with a number'):l,onclick:()=>{ letter=l; render(); const b=body.querySelector('[aria-pressed=true]'); if(b) b.focus(); }},l==='#'?'0\u20139':l))));
      }
      const show=!f&&letters.length>1?items.filter(g=>first(g)===letter):items;
      const t=h('table',{class:'gtable'});
      t.appendChild(h('thead',{},h('tr',{},[h('th',{text:'Term'}),h('th',{text:'Plain definition'}),
        h('th',{text:'Built in'})])));
      t.appendChild(h('tbody',{},show.map(([term,d,ch])=>h('tr',{},[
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
      body.appendChild(h('details',{class:'sfold vclaim'},[
        h('summary',{},[h('span',{class:'vhead'},[h('h2',{text:v.claim}),h('span',{class:'dim small',text:v.tag})]),h('span',{class:'sfoldmark','aria-hidden':'true'})]),
        h('div',{class:'sfoldbody'},[
          h('ul',{class:'bul'},v.qs.map(x=>h('li',{text:x}))),
          h('p',{},h('a',{href:chHref(v.ch)||'#/library',text:'Ch '+v.ch}))])]));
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
  w.appendChild(h('div',{style:'display:flex;gap:var(--rj-s2);margin-top:var(--rj-s4);flex-wrap:wrap'},[
    h('button',{class:'primary',onclick:()=>{
      let md='# System Card — '+(S.card.name||'Untitled')+'\n\n_Generated '+new Date().toISOString().slice(0,10)+'_\n\n';
      F.slice(1).forEach(([k,l])=>{md+='## '+l.split(' — ')[0]+'\n\n'+(S.card[k]||'_Not documented._')+'\n\n';});
      const marked=window.REDMARKS.filter(r=>S.marks[r.id]);
      if(marked.length){md+='## Failure modes witnessed first-hand\n\n';
        marked.forEach(r=>md+='- '+r.t+' _(Ch. '+r.ch+')_\n');}
      download('system-card.md',md);}},'Export system card'),
    h('a',{class:'chip',href:'#/ch/ch17',style:'padding:var(--rj-s2) var(--rj-s3)',text:'Back to Chapter 17'})]));
  w.appendChild(h('div',{class:'callout',style:'margin-top:var(--rj-s6)'},[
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
      h('div',{style:'display:flex;align-items:baseline;gap:var(--rj-s2)'},[
        h('h3',{style:'flex:1',text:partName(p.n)+' — '+T(p.title)}),
        h('span',{class:'mono dim',style:'font-size:var(--rj-t-s)',text:d+'/'+chs.length})]),
      h('div',{class:'bar',style:'margin:var(--rj-s2) 0 var(--rj-s3)'},
        [h('i',{style:'width:'+(d/chs.length*100)+'%'})]),
      h('div',{class:'chips'},chs.map(c=>h('a',{class:'chip'+(S.done[c.id]?' done':''),
        href:'#/ch/'+c.id,text:String(c.num)})))]));
  });
  w.appendChild(byPart);

  const miss=Object.entries(S.grades).filter(([k,v])=>v==='n'||v==='m');
  if(miss.length){
    w.appendChild(h('h2',{style:'font-family:var(--serif);font-size:var(--rj-t-xl);font-weight:500;margin:var(--rj-s8) 0 var(--rj-s3)',
      text:'Questions you marked shaky or missed'}));
    w.appendChild(h('div',{class:'marks'},miss.map(([k,v])=>{
      const [cid,i]=k.split(':'); const c=byId[cid]; if(!c||!c.check[+i])return null;
      return h('div',{class:'mark'+(v==='n'?' got':'')},[
        h('span',{class:'mc',text:'Ch '+c.num}),
        h('span',{class:'mt'},[h('a',{href:'#/ch/'+cid,style:'text-decoration:none',text:c.check[+i][0]})]),
        h('span',{class:'pill '+(v==='n'?'red':''),text:v==='n'?'missed':'shaky'})]);
    }).filter(Boolean)));
  }
  w.appendChild(h('div',{style:'display:flex;gap:var(--rj-s2);margin-top:var(--rj-s8);flex-wrap:wrap'},[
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
    h('iframe',{src:url,title:'Transformer Explainer',loading:'lazy',referrerpolicy:'no-referrer',style:'height:640px',
      sandbox:'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms'}),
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
