/* ---------- The workbench: Appendix C as forms rather than headings ----------

   The book prints nine templates as lists of field names. Printed, they are
   read once and never filled; the whole point of an Experiment Record is that
   there are forty of them by the end. So each one here is a form you can take
   a fresh copy of, every copy persists like everything else, and every copy
   exports as markdown you can paste into a repository.

   State shape: S.tpl['exp:3'] = {v:{'0':'…'}, at:<ms>, done:0}. The copy id
   carries the template key so a template can be removed from the book without
   orphaning somebody's filled-in copies under a numeric index. */
const TPL=()=>((window.APPENDIX||{}).templates||[]);
const tplById=k=>TPL().filter(t=>t.key===k)[0];
function tplCopies(key){
  return Object.keys(S.tpl||{}).filter(id=>id.slice(0,id.indexOf(':'))===key)
    .sort((a,b)=>(S.tpl[a].at||0)-(S.tpl[b].at||0));
}
function tplNew(key){
  let n=1; while(S.tpl[key+':'+n]) n++;
  S.tpl[key+':'+n]={v:{},at:Date.now(),done:0};
  save(); return key+':'+n;
}
function tplFilled(id){
  const c=S.tpl[id]; if(!c)return 0;
  return Object.values(c.v||{}).filter(v=>v&&String(v).trim()).length;
}
/* ---------- Portfolio Pack (audit plan, 4.12) ----------
   One click, one file: every filled template, the Decision Log and the
   Failure Log, the Track C delivery plan, and every sheet as CSV (the cost
   model, the eval scoreboard, the risk register, the sprint plan and the
   rest). A ZIP made here in the page, stored without compression, so no
   library is needed and nothing leaves the browser. */
const CRC32T=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0;}return t;})();
function crc32(b){let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=CRC32T[(c^b[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0;}
function zipBlob(files){
  const enc=new TextEncoder(), parts=[], central=[];
  const u16=n=>[n&255,(n>>>8)&255], u32=n=>[n&255,(n>>>8)&255,(n>>>16)&255,(n>>>24)&255];
  let off=0, csize=0;
  for(const f of files){
    const name=enc.encode(f.name), data=enc.encode(f.text), crc=crc32(data);
    /* version 20, UTF-8 names (bit 11), stored, date 1 Jan 1980 */
    const common=[...u16(0x0800),...u16(0),...u16(0),...u16(0x21),...u32(crc),...u32(data.length),...u32(data.length),...u16(name.length),...u16(0)];
    const local=new Uint8Array([...u32(0x04034b50),...u16(20),...common]);
    parts.push(local,name,data);
    const cen=new Uint8Array([...u32(0x02014b50),...u16(20),...u16(20),...common,...u16(0),...u16(0),...u16(0),...u32(0),...u32(off)]);
    central.push(cen,name); csize+=cen.length+name.length;
    off+=local.length+name.length+data.length;
  }
  const end=new Uint8Array([...u32(0x06054b50),...u16(0),...u16(0),...u16(files.length),...u16(files.length),...u32(csize),...u32(off),...u16(0)]);
  return new Blob([...parts,...central,end],{type:'application/zip'});
}
/* decision-log.md: the entries from the course boxes and the quick ones, then
   the long records for the choices that are costly to undo */
function decisionLogText(){
  S.tpl=S.tpl||{};
  const big=Object.keys(S.tpl).filter(id=>id.indexOf('adr:')===0&&tplFilled(id)>0).sort(), own=window.ANSWERS.decisionsMarkdown();
  return '# Decision Log\n\n'+own+(big.length?'## Big decisions, in full\n\n'+big.map(id=>tplMarkdown(id).replace(/^# /,'### ')).join('\n---\n\n'):own?'':'_No entries yet._\n');
}
function portfolioFiles(){
  S.tpl=S.tpl||{};
  const day=new Date().toISOString().slice(0,10), files=[];
  const filled=Object.keys(S.tpl).filter(id=>tplFilled(id)>0).sort();
  const log=(key,title)=>{
    const ids=filled.filter(id=>id.startsWith(key+':'));
    return '# '+title+'\n\n'+(ids.length?ids.map(id=>tplMarkdown(id).replace(/^# /,'## ')).join('\n---\n\n'):'_No entries yet._\n');
  };
  filled.forEach(id=>{ const [k,n]=id.split(':'); files.push({name:'templates/'+k+'-'+n+'.md',text:tplMarkdown(id)}); });
  files.push({name:'decision-log.md',text:decisionLogText()});
  files.push({name:'my-answers.md',text:window.ANSWERS.markdown()});
  files.push({name:'failure-log.md',text:log('fail','Failure Log')});
  files.push({name:'track-c/delivery-plan.md',text:log('delivery','Track C delivery plan')});
  files.push({name:'interview-practice.md',text:interviewMarkdown()});
  const sheets=(window.SHEETS&&window.SHEETS.files)?window.SHEETS.files():[];
  sheets.forEach(f=>files.push({name:'sheets/'+f.name,text:f.csv}));
  const readme='# AI From Zero: portfolio pack\n\n_Exported '+day+'_\n\n'+
    '- '+filled.length+' filled template copies, in `templates/`\n'+
    '- The Decision Log and the Failure Log\n'+
    '- The Track C delivery plan, in `track-c/`\n'+
    '- Your interview practice drafts\n'+
    '- '+sheets.length+' sheets as CSV, in `sheets/`\n\n'+
    'Check every file for keys and real personal data before you publish any of it.\n';
  files.unshift({name:'README.md',text:readme});
  return files;
}
/* ---------------- interview practice (the audit's hiring proof) ----------------
   Twelve questions an AI project or product manager is asked (src/data/interview.js),
   each with the four points a strong answer covers and the chapter that teaches
   it. One question open at a time; the draft and the ticks are saved in S.iv, a
   two-minute timer helps you say it out loud, and the case study template is the
   material every answer should draw on. Drafts go into the Portfolio Pack. */
function interviewMarkdown(){
  const IV=window.INTERVIEW||{questions:[],groups:[]}; S.iv=S.iv||{};
  let md='# '+T('Interview practice: your drafts')+'\n\n';
  IV.questions.forEach(q=>{ const r=S.iv[q.id]||{};
    md+='## '+T(q.q)+'\n\n'+((r.a||'').trim()||'_'+T('Not drafted yet.')+'_')+'\n\n';
    md+=q.covers.map((c,i)=>'- ['+((r.c||[])[i]?'x':' ')+'] '+T(c)).join('\n')+'\n\n'; });
  return md;
}
function pageInterview(){
  const IV=window.INTERVIEW||{questions:[],groups:[]}; S.iv=S.iv||{};
  const w=h('div',{class:'wrap interview'});
  w.appendChild(h('header',{class:'phead'},[h('h1',{text:T('Interview practice')}),
    h('p',{text:T('Twelve questions an AI project or product manager is asked, with what a strong answer covers. Draft your answer, tick what it covers, then say it out loud in two minutes.')})]));
  const sum=h('div',{class:'ivsum'}); w.appendChild(sum);
  const drawSum=()=>{ const qs=IV.questions, drafted=qs.filter(q=>((S.iv[q.id]||{}).a||'').trim().length>20).length;
    const pts=qs.reduce((a,q)=>a+((S.iv[q.id]||{}).c||[]).filter(Boolean).length,0), all=qs.length*4;
    sum.innerHTML='';
    sum.append(h('div',{class:'ivstat'},[h('b',{text:T('{n} of {of} questions drafted').replace('{n}',drafted).replace('{of}',qs.length)}),h('span',{class:'cpbar big'},h('i',{style:'width:'+Math.round(drafted*100/qs.length)+'%'}))]),
      h('div',{class:'ivstat'},[h('b',{text:T('{n} of {of} points covered').replace('{n}',pts).replace('{of}',all)}),h('span',{class:'cpbar big'},h('i',{style:'width:'+Math.round(pts*100/all)+'%'}))])); };
  drawSum();
  if(window.PLAYUI){
    const fc=window.PLAYUI.flash(IV.questions,id=>'#/ch/'+id);
    const seg=h('div',{class:'l2seg ivmode'},[['write','Write your answers'],['flash','Flash cards']].map(([k,t])=>h('button',{type:'button',class:k==='write'?'on':'',
      onclick:()=>{ w.classList.toggle('flashmode',k==='flash'); [...seg.children].forEach(b=>b.classList.toggle('on',b.textContent===T(t))); }},T(t))));
    w.appendChild(seg); w.appendChild(fc);
  }
  w.appendChild(h('div',{class:'callout ivcase'},[h('span',{class:'lbl',text:T('Build your answers on your own case study first:')}),
    h('p',{},[h('a',{href:'#/templates/casestudy',text:T('Open the case study template')+' →'}),' ',T('Never use real names, ID numbers, case numbers or confidential figures. Round numbers or give ranges.')])]));
  let timer=null;
  IV.groups.forEach(([g,title])=>{
    w.appendChild(h('h2',{class:'sec',text:T(title)}));
    IV.questions.filter(q=>q.g===g).forEach(q=>{
      const r=S.iv[q.id]=S.iv[q.id]||{a:'',c:[]};
      const det=h('details',{class:'ivq',id:'iv-'+q.id});
      const cnt=h('span',{class:'ivcnt'});
      const upd=()=>{ const n=(r.c||[]).filter(Boolean).length; cnt.textContent=n+' / 4'; cnt.classList.toggle('ok',n===4); det.classList.toggle('drafted',(r.a||'').trim().length>20); drawSum(); };
      det.appendChild(h('summary',{},[h('span',{class:'ivqt',text:T(q.q)}),cnt]));
      const ta=h('textarea',{rows:5,class:'ivans',placeholder:T('Your answer, in a few lines')}); ta.value=r.a||'';
      ta.addEventListener('input',()=>{r.a=ta.value;save();upd();});
      const ul=h('ul',{class:'ivcov'},q.covers.map((c,i)=>{
        const cb=h('input',{type:'checkbox',id:'ivc-'+q.id+'-'+i}); cb.checked=!!(r.c||[])[i];
        cb.addEventListener('change',()=>{r.c=r.c||[];r.c[i]=cb.checked;save();upd();});
        return h('li',{},h('label',{for:'ivc-'+q.id+'-'+i},[cb,h('span',{text:T(c)})])); }));
      const tm=h('span',{class:'ivtime'});
      const tb=h('button',{class:'sm ivtimer',onclick:()=>{
        if(timer){clearInterval(timer.id); const was=timer.b; timer.t.textContent=''; was.textContent=T('Start a 2-minute timer'); timer=null; if(was===tb)return;}
        let left=120; tb.textContent=T('Stop'); tm.textContent='2:00';
        timer={b:tb,t:tm,id:setInterval(()=>{ left--; tm.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
          if(left<=0){clearInterval(timer.id); tm.textContent=T('Time is up. Say your last sentence and stop.'); tb.textContent=T('Start a 2-minute timer'); timer=null;} },1000)}; }},T('Start a 2-minute timer'));
      const ch=byId[q.ch];
      det.appendChild(h('div',{class:'ivbody'},[
        h('p',{class:'ivlbl',text:T('A strong answer covers')}), ul, ta,
        h('div',{class:'ivrow'},[tb,tm, ch?h('a',{class:'ivlearn',href:'#/ch/'+ch.id,text:T('Learn it in')+' '+ch.num+'. '+T(ch.title)+' →'}):null])]));
      det.addEventListener('toggle',()=>{ if(det.open) w.querySelectorAll('details.ivq[open]').forEach(o=>{ if(o!==det) o.open=false; }); });
      upd();
      w.appendChild(det);
    });
  });
  const first=IV.questions.find(q=>((S.iv[q.id]||{}).a||'').trim().length<=20);
  if(first){ const d=w.querySelector('#iv-'+first.id); if(d) d.open=true; }
  w.appendChild(packButton());
  return w;
}
function exportPortfolioPack(){
  const a=h('a',{href:URL.createObjectURL(zipBlob(portfolioFiles())),download:'ai-from-zero-portfolio-pack.zip'});
  document.body.appendChild(a); a.click(); a.remove();
}
const packButton=()=>h('div',{class:'packbar'},[
  h('button',{class:'primary sm packbtn',type:'button',onclick:exportPortfolioPack},T('Export Portfolio Pack')),
  h('span',{class:'dim small',text:T('One ZIP: every filled template, the Decision Log, the Failure Log, the Track C delivery plan, and your sheets as CSV.')})]);

function tplMarkdown(id){
  const t=tplById(id.slice(0,id.indexOf(':'))), c=S.tpl[id];
  if(!t||!c)return '';
  let md='# '+t.name+'\n\n_'+new Date(c.at||Date.now()).toISOString().slice(0,10)+'_\n\n';
  t.fields.forEach((f,i)=>{md+='## '+f[0]+'\n\n'+((c.v[i]||'').trim()||'_Not filled in._')+'\n\n';});
  return md;
}
/* A template copy, as a form. Returns the node; the caller decides where it
   sits, because this is rendered both on the workbench and inline on a
   chapter page. */
function tplForm(id,onGone,onEdit){
  const key=id.slice(0,id.indexOf(':')), t=tplById(key), c=S.tpl[id];
  if(!t||!c)return h('div');
  const fields=h('div',{class:'fields'});
  t.fields.forEach((f,i)=>{
    const saved=h('span',{class:'saved',text:T('saved')});
    const long=f[2]==='long';
    const el=long?h('textarea',{rows:3,placeholder:T(f[1]||'')},c.v[i]||'')
                 :h('input',{placeholder:T(f[1]||''),value:c.v[i]||''});
    el.addEventListener('input',()=>{
      if(el.value.trim())c.v[i]=el.value; else delete c.v[i];
      save();flash(saved);
      if(count)count.textContent=tplFilled(id)+' / '+t.fields.length;
      /* The collapsed summary carries the copy's name and how much of it is
         filled. Both are computed at render, so without this they stayed at
         "Copy 1 · 0 / 11" for the whole sitting and only came right on a
         reload — which reads as the form not saving. */
      if(onEdit)onEdit();});
    fields.appendChild(h('div',{},[
      h('label',{},[document.createTextNode(T(f[0])),saved]),el]));
  });
  const count=h('span',{class:'mono dim',style:'font-size:var(--rj-t-s)',
    text:tplFilled(id)+' / '+t.fields.length});
  const tools=h('div',{class:'tplbar'},[
    count,
    h('button',{class:'sm',onclick:()=>download(
      key+'-'+id.split(':')[1]+'.md',tplMarkdown(id))},T('Export')),
    h('button',{class:'sm red',onclick:()=>{
      if(tplFilled(id)&&!confirm(T('Delete this copy? What you typed into it is not kept anywhere else.')))return;
      delete S.tpl[id];save();if(onGone)onGone();}},T('Delete'))]);
  return h('div',{class:'nbentry'},[fields,tools]);
}

function pageTemplates(which){
  const w=h('div',{class:'wrap-wide'});
  S.tpl=S.tpl||{};
  const all=TPL();
  const copies=Object.keys(S.tpl).length;
  const filled=Object.keys(S.tpl).filter(id=>tplFilled(id)).length;
  w.appendChild(h('header',{class:'phead'},[
    h('div',{class:'eyebrow'},[h('span',{text:T('Appendix C')})]),
    h('h1',{text:T('The workbench')}),
    h('p',{html:T('{n} shapes that the work of this course keeps taking. Take a fresh copy whenever you run an experiment, find a failure, or make a decision you would not want to re-argue in six months. Every copy is saved on this device and exports as markdown, so the evidence pack at the end is something you assemble rather than something you write.').replace('{n}',all.length)})]));
  w.appendChild(h('div',{class:'stats'},[
    tile(T('copies started'),String(copies)),
    tile(T('copies with something in them'),String(filled),filled?'ok':''),
    tile(T('templates used'),new Set(Object.keys(S.tpl).map(k=>k.split(':')[0])).size+' / '+all.length)]));

  w.appendChild(packButton());
  const jump=h('div',{class:'chiprow',style:'margin:var(--rj-s4) 0 var(--rj-s6)'});
  all.forEach(t=>jump.appendChild(h('a',{class:'chip',href:'#/templates/'+t.key,
    text:T(t.name)+(tplCopies(t.key).length?' · '+tplCopies(t.key).length:'')})));
  w.appendChild(jump);

  const list=all.filter(t=>!which||t.key===which);
  if(which&&!list.length) return pageTemplates(null);
  if(which) w.appendChild(h('div',{style:'margin-bottom:var(--rj-s4)'},
    h('a',{class:'chip',href:'#/templates',text:T('← All {n} templates').replace('{n}',all.length)})));

  list.forEach(t=>{
    const sec=h('section',{class:'part tplsec',id:'t-'+t.key});
    const body=h('div');
    const redraw=()=>{
      body.innerHTML='';
      const mine=tplCopies(t.key);
      if(!mine.length){
        body.appendChild(h('p',{class:'dim',style:'font-size:var(--rj-t-s);margin:var(--rj-s1) 0 var(--rj-s2)',
          text:T('What it asks for:')}));
        body.appendChild(h('ul',{class:'tplpeek'},
          t.fields.map(f=>h('li',{text:T(f[0])}))));
      } else {
        mine.forEach(id=>{
          const n=tplFilled(id), tot=t.fields.length;
          const first=(S.tpl[id].v[0]||'').trim();
          const name=h('span',{text:first||(T('Copy')+' '+id.split(':')[1])});
          const pill=h('span',{class:'pill '+(n===tot?'ok':n?'':'red'),
            style:'margin-left:auto',text:n+' / '+tot});
          const sum=h('summary',{},[name,pill]);
          const refresh=()=>{
            const f=tplFilled(id), v=(S.tpl[id].v[0]||'').trim();
            name.textContent=v||(T('Copy')+' '+id.split(':')[1]);
            pill.textContent=f+' / '+tot;
            pill.className='pill '+(f===tot?'ok':f?'':'red');};
          const det=h('details',{class:'qa tplcopy'},[sum]);
          let built=false;
          det.addEventListener('toggle',()=>{
            if(det.open&&!built){built=true;det.appendChild(tplForm(id,redraw,refresh));}});
          body.appendChild(det);
        });
      }
      body.appendChild(h('div',{class:'tplbar'},[
        h('button',{class:'primary sm',onclick:()=>{
          const id=tplNew(t.key);redraw();
          const d=body.querySelector('details.tplcopy:last-of-type');
          if(d)d.open=true;}},T(tplCopies(t.key).length?'Another copy':'Start one')),
        tplCopies(t.key).length>1?h('button',{class:'sm',onclick:()=>download(
          t.key+'-all.md',tplCopies(t.key).map(tplMarkdown).join('\n---\n\n'))},
          T('Export all')):null]));
    };
    sec.appendChild(sectionHead(String(all.indexOf(t)+1),t.name));
    sec.appendChild(h('p',{class:'prose',style:'font-size:var(--rj-t-m)',html:T(t.why)}));
    const ch=byId[t.ch];
    if(ch)sec.appendChild(h('div',{class:'chiprow',style:'margin:var(--rj-s1) 0 var(--rj-s3)'},
      h('a',{class:'chip',href:'#/ch/'+ch.id,
        text:T('Built in')+' · '+ch.num+'. '+T(ch.title)})));
    sec.appendChild(body);
    redraw();
    w.appendChild(sec);
  });
  return w;
}

/* ---------- The evidence pack: appendices A and B, plus the exit test ----------

   Appendix A is a calendar and appendix B is a list of twenty-two things you
   are meant to finish holding. Neither is reading material. Both are here as
   trackers, and every artifact row links to the chapter that produces it and
   the template that shapes it — which is the only thing that turns a list of
   nouns into something you can work through. */
/* Which of the four v4.3 artifact classes a row belongs to, and how the vault
   labels it. Kept here rather than only in data so a row with no class (an
   older or hand-edited one) still renders instead of throwing. */
const ARTCLASS={experiment:'Experiment',engineering:'Engineering',decision:'Decision',evidence:'Evidence'};

/* ---------- Decision Log and Failure Log ----------

   Both are the same shape: every copy of one Appendix C template (adr, fail),
   read as a running log instead of one entry among nine templates. No second
   state, no second form — S.tpl and tplForm are the only place either one is
   ever written, so a decision or failure logged from a chapter page, the
   workbench, or here all land in the same list. */
function pageLog(key,opts){
  const t=tplById(key);
  const w=h('div',{class:'wrap-wide'});
  if(!t) return w;
  w.appendChild(h('header',{class:'phead'},[
    h('div',{class:'eyebrow'},[h('span',{text:opts.eyebrow})]),
    h('h1',{text:opts.title}),
    h('p',{html:T(opts.blurb)})]));
  const stats=h('div',{class:'stats'});
  const redrawStats=()=>{
    const mine=tplCopies(key);
    const complete=mine.filter(id=>tplFilled(id)===t.fields.length).length;
    stats.innerHTML='';
    [tile(T('entries'),String(mine.length)),
     tile(T('complete'),complete+' / '+mine.length,mine.length&&complete===mine.length?'ok':'')]
      .forEach(x=>stats.appendChild(x));
  };
  redrawStats();
  w.appendChild(stats);
  const ch=byId[t.ch];
  if(ch) w.appendChild(h('div',{class:'chiprow',style:'margin:var(--rj-s1) 0 var(--rj-s4)'},
    h('a',{class:'chip',href:'#/ch/'+ch.id,text:T('Usually starts in')+' · '+ch.num+'. '+T(ch.title)})));

  const list=h('div',{class:'arts'});
  const redraw=()=>{
    list.innerHTML='';
    const mine=tplCopies(key);
    if(!mine.length){
      list.appendChild(h('p',{class:'dim',style:'font-size:var(--rj-t-s)',text:opts.empty}));
    }
    mine.slice().reverse().forEach(id=>{
      const c=S.tpl[id], n=tplFilled(id), tot=t.fields.length;
      const headline=(c.v[0]||'').trim()||T('Untitled')+' — '+id.split(':')[1];
      const when=new Date(c.at||Date.now()).toISOString().slice(0,10);
      const det=h('details',{class:'qa tplcopy logentry'});
      const pill=h('span',{class:'pill '+(n===tot?'ok':n?'':'red'),text:n+' / '+tot});
      det.appendChild(h('summary',{},[
        h('span',{class:'logwhen',text:when}),
        h('span',{class:'logtitle',text:headline}),
        pill]));
      let built=false;
      det.addEventListener('toggle',()=>{
        if(det.open&&!built){built=true;det.appendChild(tplForm(id,redraw,()=>{}));}
      });
      list.appendChild(det);
    });
  };
  redraw();
  w.appendChild(list);
  w.appendChild(h('div',{class:'tplbar',style:'margin-top:var(--rj-s4)'},[
    h('button',{class:'primary sm',onclick:()=>{
      tplNew(key);redraw();redrawStats();
      const d=list.querySelector('details.tplcopy:first-of-type');
      if(d)d.open=true;}},opts.cta),
    h('a',{class:'sm chip',href:'#/templates/'+key,text:T('Open as a template instead')})]));
  return w;
}
function pageDecisionLog(){
  return window.ANSWERS.decisionPage(()=>download('decision-log.md',decisionLogText()),()=>{
    const p=bigDecisions(), h1=p.querySelector('h1'); p.className='decbig';
    if(h1) h1.replaceWith(h('h2',{class:'sec',text:h1.textContent}));
    return p; });
}
function bigDecisions(){
  return pageLog('adr',{
    eyebrow:T('For choices that are costly to undo'),
    title:T('Big decisions, in full'),
    blurb:T('One entry for each Architecture Decision Record you have written: a note of one big choice, and why you made it. For example: the model, the retrieval strategy, workflow or agent, build or buy, vendor risk, or anything costly to undo. It is the same form the workbench uses. This page shows it as a log, not a template.'),
    empty:T('No decisions logged yet. Write one the first time you hear yourself defending a choice out loud. That is the sign it belongs here.'),
    cta:T('+ Log a decision')
  });
}
function pageFailureLog(){
  return pageLog('fail',{
    eyebrow:T('Failure Log'),
    title:T('What broke, and what you did about it'),
    blurb:T('One entry for each Failure Finding. It is the build, break, measure and fix loop this course keeps coming back to, written down instead of fixed and forgotten. A full failure log is often the most convincing thing you bring to a review.'),
    empty:T('No failures logged yet. A good first one: the thing you break on purpose in the Break stage of Chapter 21.'),
    cta:T('+ Log a failure')
  });
}

function pageEvidence(){
  const A=window.APPENDIX||{};
  const map=A.studymap||[], arts=A.artifacts||[], exit=A.exit||[];
  S.arts=S.arts||{}; S.smap=S.smap||{}; S.exit=S.exit||{};
  const w=h('div',{class:'wrap-wide'});
  w.appendChild(h('header',{class:'phead'},[
    h('div',{class:'eyebrow'},[h('span',{text:T('Appendices A and B')})]),
    h('h1',{text:T('The Artifact Vault')}),
    h('p',{html:T('Every time the course asks you to build, break or decide something, the result lands here. There are twenty-nine artifacts (pieces of work). Each is an experiment, a piece of engineering, a decision, or evidence. This page holds the running list, the course in 10 blocks, and the thirteen things you should be able to do at the end. Your decisions and your failures also get a page each. Those two are worth reading as a log, not a list.')})]));
  w.appendChild(h('div',{class:'chiprow',style:'margin:0 0 var(--rj-s5)'},[
    h('a',{class:'chip',href:'#/decisions',text:T('→ Decision Log')}),
    h('a',{class:'chip',href:'#/failures',text:T('→ Failure Log')})]));
  w.appendChild(packButton());

  const artDone=()=>arts.filter(a=>(S.arts[a[0]]||{}).s===2).length;
  const artWip=()=>arts.filter(a=>(S.arts[a[0]]||{}).s===1).length;
  const stats=h('div',{class:'stats'});
  const redrawStats=()=>{stats.innerHTML='';
    [tile(T('artifacts finished'),artDone()+' / '+arts.length,artDone()===arts.length?'ok':''),
     tile(T('in progress'),String(artWip())),
     tile(T('study blocks cleared'),Object.values(S.smap).filter(Boolean).length+' / '+map.length),
     tile(T('exit list'),Object.values(S.exit).filter(Boolean).length+' / '+exit.length,
       Object.values(S.exit).filter(Boolean).length===exit.length?'ok':'')]
      .forEach(t=>stats.appendChild(t));};
  redrawStats();
  w.appendChild(stats);

  /* ---- B first: it is the one people come back to ---- */
  const secB=h('section',{class:'part'});
  secB.appendChild(sectionHead('B',T('Master artifact index')));
  secB.appendChild(h('p',{class:'prose',style:'font-size:var(--rj-t-m)',
    html:T('Twenty-nine artifacts. Mark one finished only when someone else could pick it up and see what you did — the measurement, not the claim. <em>Where it lives</em> is for the repository path or the link, so that the pack assembles itself.')}));
  const artList=h('div',{class:'arts'});
  arts.forEach(([n,title,detail,chId,tplKey,cls])=>{
    const st=S.arts[n]=S.arts[n]||{s:0,where:''};
    const ch=byId[chId], tpl=tplById(tplKey);
    const row=h('div',{class:'art s'+st.s});
    const cyc=h('button',{class:'artstate',title:T('Change status')});
    const label=()=>[T('Not started'),T('In progress'),T('Finished')][st.s];
    cyc.textContent=label();
    cyc.addEventListener('click',()=>{st.s=(st.s+1)%3;cyc.textContent=label();
      row.className='art s'+st.s;save();redrawStats();});
    const saved=h('span',{class:'saved',text:T('saved')});
    const where=h('input',{class:'artwhere',placeholder:T('where it lives — a path or a link'),
      value:st.where||''});
    where.addEventListener('input',()=>{st.where=where.value;save();flash(saved);});
    row.appendChild(h('div',{class:'artn',text:String(n)}));
    row.appendChild(h('div',{class:'artmain'},h('details',{class:'artmore'},[
      h('summary',{class:'arttitle'},[h('strong',{text:T(title)}),saved]),
      h('div',{class:'dim',text:T(detail)}),
      h('div',{class:'chiprow'},[
        ARTCLASS[cls]?h('span',{class:'dim small artcls',text:T(ARTCLASS[cls])}):null,
        ch?h('a',{class:'chip',href:'#/ch/'+ch.id,text:ch.num+'. '+T(ch.title)}):null,
        tpl?h('a',{class:'chip',href:'#/templates/'+tpl.key,
          text:T('template')+' \u00b7 '+T(tpl.name)}):null]),
      where])));
    row.appendChild(cyc);
    artList.appendChild(row);
  });
  secB.appendChild(artList);
  w.appendChild(secB);

  /* ---- A: the calendar the artifacts hang off ---- */
  const secA=h('section',{class:'part'});
  secA.appendChild(sectionHead('A',T('The course in 10 blocks')));
  secA.appendChild(h('p',{class:'prose',style:'font-size:var(--rj-t-m)',
    html:WK(T('This is the course in 10 blocks: a summary of the technical chapters, not a second schedule. Your weeks and dates are on the route ({weeks} weeks). Tick a block when its evidence exists, not when time has passed.'))}));
  const mapList=h('div',{class:'smap'});
  map.forEach((b,i)=>{
    const box=h('input',{type:'checkbox','aria-label':b.when+' — '+b.focus});
    if(S.smap[i])box.checked=true;
    box.addEventListener('change',()=>{
      if(box.checked)S.smap[i]=1; else delete S.smap[i];
      save();redrawStats();row.classList.toggle('on',!!S.smap[i]);});
    const chips=h('div',{class:'chiprow'},(b.chs||[]).map(id=>byId[id]
      ?h('a',{class:'chip',href:'#/ch/'+id,text:String(byId[id].num)}):null));
    const row=h('div',{class:'smaprow'+(S.smap[i]?' on':'')},[
      h('label',{class:'smapbox'},box),
      h('div',{class:'smapbody'},[
        h('div',{class:'smapwhen'},[h('strong',{text:T(b.when)}),
          h('span',{class:'dim',text:' — '+T(b.focus)})]),
        h('div',{class:'smapev',html:T(b.evidence)}),
        chips])]);
    mapList.appendChild(row);
  });
  secA.appendChild(mapList);
  w.appendChild(secA);

  /* ---- the exit test ---- */
  const secX=h('section',{class:'part',id:'exit-test'});
  secX.appendChild(sectionHead('✓',T('The exit list')));
  secX.appendChild(h('p',{class:'prose',style:'font-size:var(--rj-t-m)',
    html:T('Thirteen things, each of which is something you do rather than something you know. You mark this list yourself; the <a href="#/practice/exam">final test</a> is marked for you. Tick one when you could do it in front of a stranger, with an unfamiliar system, without reaching for jargon.')}));
  const xl=h('ol',{class:'xtest'});
  exit.forEach((e,i)=>{
    const box=h('input',{type:'checkbox','aria-label':e});
    if(S.exit[i])box.checked=true;
    const li=h('li',{class:S.exit[i]?'on':''},[h('label',{},[box,h('span',{text:T(e)})])]);
    box.addEventListener('change',()=>{
      if(box.checked)S.exit[i]=1; else delete S.exit[i];
      li.classList.toggle('on',box.checked);save();redrawStats();});
    xl.appendChild(li);
  });
  secX.appendChild(xl);
  if(A.exitNote)secX.appendChild(h('div',{class:'callout',style:'margin-top:var(--rj-s5)'},[
    h('span',{class:'lbl',text:T('What you end up with')}),
    h('p',{html:T(A.exitNote)})]));
  w.appendChild(secX);
  return w;
}


const V=()=>window.VIEWS;
/* What's new (Dec 2026): every recent addition, grouped by chapter, with one thing to do with each. */
function pageNew(){
  const W=window.WHATSNEW, w=h('div',{class:'wrap newpage'});
  w.appendChild(h('header',{class:'phead'},[
    h('div',{class:'eyebrow'},[h('span',{text:T('Learn')}),h('span',{class:'dot'}),h('span',{text:T(W.date)})]),
    h('h1',{text:T('What’s new')}),
    h('p',{text:T('Everything added to the course lately, with one thing to do with each. Tap a title to open the section.')})]));
  const byCh=[]; W.sections.forEach(s=>{ let g=byCh.find(x=>x.ch===s.ch); if(!g){g={ch:s.ch,items:[]};byCh.push(g);} g.items.push(s); });
  w.appendChild(h('h2',{text:T('New sections in the chapters')+' ('+W.sections.length+')'}));
  byCh.forEach(g=>{ const c=byId[g.ch]; if(!c) return;
    w.appendChild(h('div',{class:'nwchap'},[
      h('h3',{text:c.num+'. '+T(c.title)}),
      h('ul',{class:'nwlist'},g.items.map(s=>h('li',{},[
        h('a',{class:'nwhead',href:'#/ch/'+c.id+'#'+window.WN.id(s),text:T(s.head)}),
        h('p',{class:'dim small',text:T('Try it')+': '+T(s.do)}),
        h('p',{class:'nbact'},[
          h('a',{class:'sm',href:'#/ch/'+c.id+'#'+window.WN.id(s),text:T('Open the section')+' \u2192'}),
          h('a',{class:'sm',href:'#/tutor/'+c.id+'?topic='+encodeURIComponent(s.head),text:T('Ask the tutor about this')+' \u2192'}),
          h('a',{class:'sm',href:'#/practice/skill/'+s.skill,text:T('Practise this')+' \u2192'})])])))]));});
  w.appendChild(h('h2',{text:T('Study tools')}));
  w.appendChild(h('div',{class:'nwtools'},W.tools.map(t=>h('div',{class:'lhcard'},[
    h('h3',{text:T(t.title)}),h('p',{text:T(t.body)}),h('a',{class:'sm',href:t.href,text:T(t.cta)+' \u2192'})]))));
  w.appendChild(h('p',{class:'dim small'},[T('The worksheet shows the same new sections under each topic.')+' ',h('a',{href:(S.lang==='hi'?'/worksheet/hi/':'/worksheet/'),text:T('Open the worksheet')+' \u2192'})]));
  return w;
}
/* the boss levels (src/play.js): #/scenarios, or #/scenarios/<id> to play one */
function pageScenarios(){ const sub=(location.hash.match(/^#\/scenarios\/([\w-]+)/)||[])[1]; return window.PLAYUI?window.PLAYUI.scenarios(sub):h('div'); }
const ROUTES={'look':()=>pageLook(),'':()=>V().dashboard(),'library':pageHome,'start':pageStart,'scenarios':pageScenarios,
  'listen':()=>{const m=location.hash.match(/\?at=([\w.-]+)/); if(m) window.PLAYER.start(m[1]); return window.PLAYER.page();},'skills':()=>V().skills(),'tutor':()=>window.TUTOR.page(location.hash.replace(/^#\/tutor\/?/,'').split('#')[0]),'new':pageNew,'focus':()=>window.FOCUS.page(),'aigp':()=>window.AIGPUI.page(),'rewards':()=>window.REWARDS.page(),'certificate':()=>window.REWARDS.certPage(),
  'verify':()=>window.REWARDS.verifyPage((location.hash.match(/^#\/verify\/([A-Za-z0-9-]+)/)||[])[1]||''),'analytics':()=>V().analytics(),
  'exercises':()=>V().exercises(),'processes':()=>V().processes(),
  'setup':pageSetup,'install':pageInstall,'language':pageLanguage,
  'workbench':()=>window.PY.page(),'playground':()=>window.PLAYGROUND.page(),
  'notebook':pageNotebook,'ledger':pageLedger,
  'project':pageProject,
  'later':pageLater,'interview':pageInterview,'glossary':pageGlossary,'vendor':pageVendor,'map':pageMap,'card':pageCard,
  'appendix':pageAppendix,'evidence':pageEvidence,
  'decisions':pageDecisionLog,'failures':pageFailureLog,
  'progress':pageProgress,'labs':pageLabs,'paths':pagePaths,'placement':pagePlacement,'offline':pageOffline,'data':()=>V().data(),
  'studio':()=>window.STUDIO.studio([])};
const CRUMB={'':'Today','look':'Look','tutor':'AI tutor','new':'What’s new','focus':'Focus','aigp':'AIGP exam prep','rewards':'Achievements','certificate':'Certificate','verify':'Check a credential','scenarios':'Boss levels','interview':'Interview practice','library':'The course · by part','start':'The course · by week','skills':'My skills','analytics':'How I am doing over time',
  'exercises':'Longer exercises','processes':'Repeatable work routines','practice':'Practice','skill':'Skill',
  'data':'My data and backups','studio':'Edit this course','install':'Install on iPad or phone',
  'language':'Language','setup':'Connect a model','workbench':'Workbench','playground':'Playground','sheets':'Sheets','appendix':'Worksheet, question bank, sources','project':'Your project',
  'evidence':'Artifact vault','templates':'Fill-in templates','decisions':'Decision log','failures':'Failure log',
  'paths':'The course · by goal','placement':'Find your starting point','offline':'Use the course offline',
  'labs':'Interactive tools','glossary':'Glossary of every term','map':'Where AI systems break',
  'ledger':'My predictions vs reality','card':'Governance doc builder','vendor':'Questions to ask vendors',
  'notebook':'My notes','later':'Not yet \u2014 what to ignore for now','progress':'Where you are'};

function route(){
  /* Hinglish arrives on demand: fetch it, then draw the page again in it */
  const C=window.CONTENT;
  if(C&&!C.hingReady()&&(S.lang==='hi'||/^#\/(language|studio)/.test(location.hash)))
    C.ensureHing().then(ok=>{ if(ok){ TERMS=null; route(); renderRail(); } });
  applyRoute(); if(document.getElementById("viewbtn")) applyView();
  document.body.classList.toggle('oncode',/^#\/(ch|workbench)\b/.test(location.hash));
  const hash=location.hash.replace(/^#\/?/,'').split('#')[0].split('?')[0];
  const parts=hash.split('/').filter(Boolean);
  const main=$('#main');main.innerHTML='';
  Thit=0; Tmiss=0;
  let node,crumb='Dashboard';
  /* Chapters that moved: an old link still lands somewhere real. B8 was folded
     into Chapter 34 (its one exercise now lives there, under the same id). */
  const MOVED={b8:'ch21cap'};
  if(parts[0]==='ch'&&MOVED[parts[1]]){location.replace('#/ch/'+MOVED[parts[1]]);return;}
  if(parts[0]==='ch'&&byId[parts[1]]){
    const c=byId[parts[1]];node=lessonize(renderChapter(c),c);
    crumb=partName(c.part)+' · Chapter '+c.num;
    document.title=c.num+'. '+c.title+' — AI From Zero';
  } else if(parts[0]==='practice'){
    node = parts[1] ? V().practice(parts[1],parts[2]) : V().practiceMenu();
    crumb='Practice'+(parts[1]?' · '+parts[1]:'');
    document.title='Practice — AI From Zero';
  } else if(parts[0]==='studio'){
    node=window.STUDIO.studio(parts);
    crumb='Content Studio'+(parts[1]?' · '+parts[1]:'');
    document.title='Content Studio — AI From Zero';
  } else if(parts[0]==='templates'){
    node=pageTemplates(parts[1]||null);
    const t=parts[1]?tplById(parts[1]):null;
    crumb='The workbench'+(t?' \u00b7 '+t.name:'');
    document.title='The workbench — AI From Zero';
  } else if(parts[0]==='sheets'){
    node=window.SHEETS.page(parts[1]?decodeURIComponent(parts[1]):null);
    crumb='Sheets';
    document.title='Sheets — AI From Zero';
  } else if(parts[0]==='skill'&&parts[1]){
    node=V().skillPage(parts[1]);
    crumb='Skill · '+parts[1];
    document.title='Skill — AI From Zero';
  } else {
    const f=ROUTES[parts[0]||''];
    node=(f||(()=>V().dashboard()))();
    crumb=CRUMB[parts[0]||'']||(parts[0]?parts[0][0].toUpperCase()+parts[0].slice(1):'Dashboard');
    /* the tab names the page: its own heading, not the course title on every page */
    { const hd=parts[0]&&node.querySelector&&node.querySelector('h1'); document.title=hd&&hd.textContent.trim()?hd.textContent.trim().slice(0,60)+' — AI From Zero':'AI From Zero — 2027 Edition'; }
  }
  main.appendChild(node);
  pageVisual(parts[0]||'',parts[1]||'',node);
  if(['start','project','skills'].includes(parts[0])&&!parts[1]) simplifyPage(parts[0],node);
  if(window.FIGS) window.FIGS.mount(main,{lang:S.lang==='hi'?'hi':'en'});
  /* every section opens with a picture, and lists become steps and cards (Dec 2026) */
  if(window.FIGS&&window.FIGS.enhance) window.FIGS.enhance(main,{heads:'#story h3.sh',term:'.term[data-pic]',lists:'.learn ul.plain, #story ol.num, #story ul.bul, .partend ol, .ubody ol, .ubody ul',lang:S.lang==='hi'?'hi':'en'});
  foldPage(parts[0]||'',parts[1]||'',node); tidyPage(node);
  /* the home screen draws its own parts (src/home.css); every other screen takes the shared ones (src/frame.css) */
  document.body.classList.add('rj-on');
  document.body.classList.toggle('rj-base',!node.matches('.rj-home')&&!node.querySelector('.rj-home'));
  /* Hinglish on and not one line of this page had a translation. That is a
     real fault — most likely this device is reading content the translations
     were not written against — and it used to look exactly like the switch
     doing nothing. Say so, on the page, rather than leaving it to be guessed. */
  if(S.lang==='hi' && Thit===0 && Tmiss>3){
    const warn=h('div',{class:'callout',style:'border-color:var(--red);margin-bottom:var(--rj-s5)'},[
      h('span',{class:'lbl',text:'Hinglish is on, but nothing here is translated'}),
      h('p',{html:'Every line on this page fell back to English. That normally means the '+
        'text on this device is not the text the translations were written against. '+
        '<a href="#/language">The Language page</a> shows how much of the course this '+
        'device can actually translate.'})]);
    main.insertBefore(warn, main.firstChild);
  }
  const cb=$('#crumb');if(cb)cb.textContent=T(crumb);
  renderRail();
  /* before the anchor jump below, which returns early: a sidebar link to a
     place on a page (#/labs#lab-tco) must close the sidebar too */
  setRail(false);
  /* a secondary hash (#/exercises#E01) targets an element on the rendered page */
  const anchor=location.hash.split('#')[2];
  if(anchor){const el=document.getElementById(anchor);
    if(el){if(window.LESSON_REVEAL)window.LESSON_REVEAL(el);openTo(el);el.scrollIntoView({block:'start'});const h0=location.hash;[500,1500].forEach(ms=>setTimeout(()=>{if(location.hash===h0&&el.isConnected)el.scrollIntoView({block:'start'});},ms));return;}}
  window.scrollTo(0,0);
  try{if(window.FOCUS)window.FOCUS.sync();}catch(e){}
  try{if(window.REWARDS)window.REWARDS.check();}catch(e){}
  try{renderNextBar();}catch(e){}
}

