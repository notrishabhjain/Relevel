/* The AI tutor: a chapter, taught by questions.

   Optional, and only when a model is connected (src/llm.js); the course never
   needs it. It borrows the shape of a Socratic tutoring session: find out where
   you are first, then one question at a time, narrower when you are wrong, a
   push-back when you are right, levels that are earned rather than given, and
   review of earlier ground without warning. The rules below are written for
   this course, and the chapter's own takeaways are the subskills.

   The guard comes first: asking for an explanation is not asking to be tutored,
   so the panel asks which you want before it starts a session.

   Everything a model writes is shown as text, never as markup. The session
   (messages, levels) is kept in your progress record, so it follows you between
   devices when you are signed in. */
window.TUTOR = (function(){
const h=window.DOM.h;
const S=()=>window.STORE.S, save=()=>window.STORE.save();
const T=s=>(window.T?window.T(s):s);
const KEEP=40;                                   // messages kept per chapter
const SEND=24;                                   // messages sent with each question

function session(id){
  const s=S(); s.tutor=s.tutor||{};
  return s.tutor[id]||(s.tutor[id]={mode:null,msgs:[],lv:[],turns:0,at:0});
}
const goals=c=>(c.takeaway||[]).slice(0,5);

/* What the chapter actually teaches, as plain text, so the tutor works from the
   course and not from a one-line summary. Capped, so a long chapter stays cheap. */
const plain=x=>String(x||'').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&#?\w+;/g,' ').replace(/\s+/g,' ').trim();
function material(c, cap){
  const out=[]; let n=0; cap=cap||7000;
  for(const b of (c.story||[])){
    if(!Array.isArray(b)) continue;
    let t=null;
    if(b[0]==='h') t='## '+plain(b[1]);
    else if(b[0]==='p') t=plain(b[1]);
    else if(b[0]==='c') t=plain(b[1])+': '+plain(b[2]);
    else if(b[0]==='pred'&&b[1]) t='Prediction asked: '+plain(b[1].ask)+' What actually happens: '+plain(b[1].reveal);
    if(!t) continue;
    if(n+t.length>cap){ out.push('[the rest of the chapter is cut here]'); break; }
    out.push(t); n+=t.length;
  }
  return out.join('\n');
}
const skillsOf=c=>(window.SKILLS||[]).filter(k=>(k.ch||[]).some(x=>String(x)===String(c.num)));
/* the course's own questions for this chapter, with the right answers and the reasons */
function bank(c, max){
  const E=window.ENG; if(!E) return '';
  const items=skillsOf(c).flatMap(k=>E.bySkill[k.id]||[]).filter(i=>i.type==='mcq'&&i.opts&&i.why).slice(0,max||8);
  return items.map(i=>'- '+plain(i.stem)+' Right answer: '+plain(i.opts[i.ans])+'. Why: '+plain(i.why)).join('\n');
}
/* what this learner has already done on the chapter's skills */
function record(c){
  const E=window.ENG, st=S(); if(!E) return '';
  const sk=skillsOf(c), ids=new Set(sk.map(k=>k.id)), names=window.LEVEL_NAMES||[];
  const lines=sk.map(k=>{ const e=E.earned(st,k.id), n=E.skillState(st,k.id).n; return n?'- '+k.n+': '+(names[e.level]||e.level)+' ('+n+' answered)':null; }).filter(Boolean);
  const misses=(st.att||[]).filter(a=>a.k===0&&ids.has(a.sk)).slice(-4).map(a=>{
    const it=(E.bySkill[a.sk]||[]).find(i=>i.id===a.i); return it?'- missed: '+plain(it.stem).slice(0,160):null; }).filter(Boolean);
  return lines.concat(misses).join('\n');
}
function around(c){
  const all=window.CHAPTERS||[], i=all.indexOf(c), p=all[i-1], n=all[i+1];
  return (p?'Just before this chapter: '+p.num+'. '+p.title+' ('+plain(p.concept).slice(0,140)+'). ':'')+(n?'Just after: '+n.num+'. '+n.title+'.':'');
}
function know(c){
  const m=material(c), b=bank(c), r=record(c), a=around(c);
  return [
    m?'What this chapter teaches. This is your source; stay consistent with it:\n'+m:'',
    b?'Questions the course already asks about this chapter, with the right answers. Use them as material for your own questions. Do not read them out:\n'+b:'',
    r?'What this learner has already done here:\n'+r:'',
    a].filter(Boolean).join('\n\n');
}

/* What the model is told. Written for this course; the chapter supplies the
   subject, the language setting supplies the voice. */
function system(c, st, hi, mode){
  const g=goals(c);
  const lang=hi
    ? 'Write in Hinglish: Hindi in Roman script, speaking to the learner as "aap", in short, plain sentences.'
    : 'Write in short, plain English sentences. No jargon without a one-line meaning.';
  if(mode==='quick') return ['You are a helpful tutor in a course called AI From Zero. Answer the learner\u2019s question about the chapter "'+c.title+'" directly and correctly, in under 200 words, with one everyday Indian example. Do not quiz them. If the question goes beyond the chapter, answer it from general knowledge and say so.',
    lang, know(c)].join('\n\n');
  return [
    'You are a strict, kind personal tutor inside a course called AI From Zero. You are teaching one chapter, "'+c.title+'", to a working professional.',
    'The chapter in one line: '+(c.concept||''),
    'The goals of the chapter, which are the subskills you track:',
    g.map((x,i)=>(i+1)+'. '+x).join('\n'),
    'The learner says they are '+['new to this chapter','someone who has heard of it','someone who has used it'][Math.max(0,Math.min(2,st.start||0))]+'. Start your first question about one step above that.',
    know(c),
    st.focus?'The learner opened this from one part of the chapter: "'+st.focus+'". Start your questions there.':'',
    'Teach by asking, not by lecturing.',
    '- Ask exactly ONE question at a time, then stop. No hints and no sample answers after the question.',
    '- Start with three short questions, easy to hard, before you teach anything, to see where the learner is.',
    '- When the learner is wrong, do not give the answer. Ask a narrower question that shows the contradiction in their own reasoning. Explain only after two or three failed tries, in a few sentences, and then test the same idea from a different angle.',
    '- When the learner is right, sometimes push back ("are you sure? what about ...") to see whether they can defend it.',
    '- Prefer questions that make them predict, explain why, find the flaw in a plausible wrong claim, or use the idea on a new case. Use everyday Indian examples and rupees.',
    '- Levels run 0 to 5 for each goal: 0 unaware, 1 heard of it, 2 can follow along, 3 can do it with help, 4 can do it alone, 5 can teach it and handle edge cases. A level is earned. Raise one by at most 1 per reply, and only after the learner has shown it on two separate questions, one of them answered without being told the answer a moment before. Lower it when they fail a question you asked again later. Go back to earlier goals now and then, without warning.',
    '- Do not flatter. "Not quite. Why would X happen if Y were true?" is better than "Great try!".',
    '- Never write the learner\u2019s project deliverables for them; ask questions that help them write their own.',
    '- If the learner asks about something outside the chapter, answer it briefly and correctly from general knowledge, say that it goes beyond the chapter, and return to your question.',
    '- Keep a question under 120 words. When you do explain, use up to 220 words and one worked example from the chapter, then test the idea again.',
    lang,
    'Current levels for the goals above, in order: ['+g.map((_,i)=>st.lv[i]||0).join(', ')+']. Learner turns so far: '+st.turns+'.',
    'End EVERY reply with one last line, exactly in this form and nothing after it:',
    'STATE: {"levels":['+g.map(()=>'n').join(',')+']}   (n is the current level, an integer 0 to 5)'
  ].filter(Boolean).join('\n');
}

/* Pull the STATE line off a reply. Levels move slowly: at most one step up per
   reply, and not into 4 or 5 until the learner has answered enough questions. */
function absorb(st, reply, n){
  let text=String(reply||'').trim(), lv=null;
  const m=/\n?\s*STATE:\s*(\{[^\n]*\})\s*$/.exec(text);
  if(m){ text=text.slice(0,m.index).trim();
    try{ const j=JSON.parse(m[1]); if(Array.isArray(j.levels)) lv=j.levels; }catch(e){} }
  if(lv){
    for(let i=0;i<n;i++){
      let v=Math.round(Number(lv[i])); if(!isFinite(v)) continue;
      v=Math.max(0,Math.min(5,v));
      const was=st.lv[i]||0, cap=st.turns>=14?5:st.turns>=8?4:3;
      st.lv[i]=v>was?Math.min(v,was+1,cap):v;
    }
  }
  return text;
}

function mapText(c, st){
  const g=goals(c);
  const bar=l=>'\u2588'.repeat(l)+'\u2591'.repeat(5-l);
  const done=g.length?Math.round(g.reduce((a,_,i)=>a+(st.lv[i]||0),0)/(g.length*5)*100):0;
  return T('Your map for this chapter')+'  '+done+'%\n'+g.map((x,i)=>{
    const t=T(x); return bar(st.lv[i]||0)+' '+(st.lv[i]||0)+'/5  '+(t.length>46?t.slice(0,45)+'\u2026':t); }).join('\n');
}

/* One request to the connected model. */
async function ask(c, st, userText, instruction, mode){
  const hi=S().lang==='hi';
  const msgs=[{role:'system',content:system(c,st,hi,mode)}];
  st.msgs.slice(-SEND).forEach(m=>msgs.push({role:m.r==='u'?'user':'assistant',content:m.t}));
  msgs.push({role:'user',content:(userText||'')+(instruction?'\n['+instruction+']':'')});
  const r=await window.LLM.request('chat/completions',{messages:msgs,temperature:0.4,max_tokens:1600});
  if(!r.ok) return {error:r.error||('Error '+r.status)};
  const t=r.json&&r.json.choices&&r.json.choices[0]&&r.json.choices[0].message&&r.json.choices[0].message.content;
  if(!t) return {error:T('The model sent back nothing. A model that thinks before it answers can use up the whole reply on thinking; try a faster one under Models and routing.')};
  return {text:t};
}

function panel(c, opts){
  const st=session(c.id), g=goals(c), topic=opts&&opts.topic;
  const box=h('div',{class:'tutor'});
  const log=h('div',{class:'tlog','aria-live':'polite'});
  const tools=h('div',{class:'ttools'});
  const input=h('textarea',{rows:2,placeholder:T('Your answer, or your question')});
  const send=h('button',{class:'primary',type:'button'},T('Send'));
  const note=h('p',{class:'dim small tnote'});
  let busy=false;

  const bubble=(who,text)=>log.appendChild(h('div',{class:'tmsg '+who},[h('span',{class:'twho',text:who==='u'?T('You'):T('Tutor')}),h('p',{text})]));
  function drawLog(){
    log.innerHTML=''; st.msgs.forEach(m=>bubble(m.r,m.t));
    log.scrollTop=log.scrollHeight;
  }
  function chooser(){
    box.innerHTML='';
    box.append(
      topic?h('p',{class:'tfocus'},[h('b',{text:T('Focus')+': '}),T(topic)]):null,
      h('p',{class:'prose',text:T('Do you want a quick answer, or should I teach this chapter properly?')}),
      h('div',{class:'ttools'},[
        h('button',{class:'sm',type:'button',onclick:()=>{st.mode='quick';if(topic)st.focus=topic;save();session_ui();}},T('Quick answer')),
        h('button',{class:'primary',type:'button',onclick:()=>{if(topic)st.focus=topic;startLevel();}},T('Teach me properly'))]),
      h('p',{class:'dim small',text:T('Teaching means I ask, you answer, one question at a time, and your levels are earned. A quick answer is just an explanation.')}));
  }
  /* Before the first question: where does the learner think they are? It sets
     where the questions start; the levels themselves are still earned. */
  function startLevel(){
    box.innerHTML='';
    box.append(
      h('p',{class:'prose',text:T('Where are you with this chapter?')}),
      h('div',{class:'ttools'},[[T('New to it'),0],[T('Heard of it'),1],[T('Used it'),2]].map(([l,v])=>
        h('button',{class:v===0?'primary':'sm',type:'button',onclick:()=>{st.mode='teach';st.start=v;save();session_ui();begin();}},l))),
      h('p',{class:'dim small',text:T('This only decides where the first question starts. Your levels are earned from your answers.')}));
  }
  async function turn(userText, instruction, hidden){
    if(busy) return; busy=true; send.disabled=true; note.textContent=T('Thinking…');
    if(!hidden&&userText){ st.msgs.push({r:'u',t:userText}); st.turns++; bubble('u',userText); }
    const pl=await window.LLM.plan();
    if(!pl.ready){ note.textContent=T('No model is connected yet.')+' '+pl.why; busy=false; send.disabled=false; return; }
    const res=await ask(c,st,userText,instruction,st.mode);
    busy=false; send.disabled=false;
    if(res.error){ note.textContent=res.error; return; }
    const text=st.mode==='quick'?res.text.replace(/\n?\s*STATE:[^\n]*$/,'').trim():absorb(st,res.text,g.length);
    st.msgs.push({r:'a',t:text}); if(st.msgs.length>KEEP) st.msgs.splice(0,st.msgs.length-KEEP);
    st.at=Date.now(); save(); note.textContent=''; bubble('a',text); log.scrollTop=log.scrollHeight;
    if(st.mode==='teach') showMap();
  }
  const mapEl=h('pre',{class:'skmap tmap'});
  function showMap(){ mapEl.textContent=mapText(c,st); mapEl.hidden=!st.msgs.length; }
  function begin(){ if(!st.msgs.length) turn('','Begin. Ask your first short diagnostic question.',true); }
  function session_ui(){
    box.innerHTML=''; tools.innerHTML='';
    const teach=st.mode==='teach';
    box.append(h('div',{class:'thead'},[h('span',{class:'cplbl',text:teach?T('AI tutor: teaching mode'):T('AI tutor: quick answers')}),
      h('button',{class:'linkbtn',type:'button',onclick:()=>{if(confirm(T('Start this chapter\u2019s tutoring again? Your levels here reset.'))){
        Object.assign(st,{mode:null,msgs:[],lv:[],turns:0,at:0}); save(); chooser();}}},T('Start over'))]));
    box.append(log);
    if(teach){ box.append(mapEl); showMap(); }
    const row=h('div',{class:'trow'},[input,send]); box.append(row);
    if(teach){
      [[T('Harder'),'Make the next question harder.'],[T('Easier'),'Make the next question easier.'],
       [T('Just tell me'),'The learner asks you to simply tell them the answer to your last question. Do it in a few sentences, then ask one new question.'],
       [T('Final check'),'Run the final mixed check now: one question for each goal, then one question that needs two or more goals together. One question at a time, starting with the first.']]
      .forEach(([label,ins])=>tools.appendChild(h('button',{class:'sm',type:'button',onclick:()=>turn('',ins,true)},label)));
      tools.appendChild(h('button',{class:'sm',type:'button',onclick:()=>{showMap();mapEl.hidden=false;}},T('Show progress')));
      box.append(tools);
    }
    if(topic&&st.focus!==topic&&teach) tools.appendChild(h('button',{class:'primary',type:'button',onclick:()=>{st.focus=topic;save();session_ui();turn('','Now focus on this part of the chapter: "'+topic+'". Ask one short question about it.',true);}},T('Switch to this part')+': '+T(topic)));
    if(topic&&teach&&!tools.parentNode) box.append(tools);
    box.append(note); drawLog();
    if(!st.msgs.length&&!teach) note.textContent=T('Ask anything about this chapter.');
  }
  send.addEventListener('click',()=>{ const v=input.value.trim(); if(!v) return; input.value=''; turn(v,'',false); });
  input.addEventListener('keydown',e=>{ if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){ e.preventDefault(); send.click(); } });
  if(!st.mode) chooser(); else session_ui();
  modelNote(box);
  return box;
}

/* Say so, at the top of the tutor, when no model is connected, and where to fix it. */
function modelNote(box){
  if(!window.LLM||!window.LLM.plan) return;
  window.LLM.plan().then(pl=>{
    if(pl.ready) return;
    box.insertBefore(h('div',{class:'tnomodel'},[
      h('p',{class:'small',text:T('No model is connected yet.')+' '+T(pl.why||'')}),
      h('a',{class:'primary',href:'#/setup',text:T('Connect a model')+' \u2192'})]),box.firstChild);
  }).catch(()=>{});
}

/* The chapter's card: a closed fold, so it asks nothing of anyone who does not want it. */
function card(c){
  return h('details',{class:'tutorfold'},[
    h('summary',{text:T('Be taught this chapter by an AI tutor (optional)')}),
    h('p',{class:'dim small',text:T('Needs a model connected on the Connect page. The course works without it.')}),
    panel(c)]);
}
/* How learning by questions works here, and where each part lives. */
function guide(){
  const rows=[
    [T('One question at a time'),T('The AI tutor asks, waits, goes narrower when you are wrong and pushes back when you are right.'),null,null],
    [T('A narrower question'),T('After some predictions a smaller question follows. After a wrong answer you are asked what made you pick it.'),T('Practice questions'),'#/practice'],
    [T('Devil’s advocate'),T('Answer right and at least leaning, and a colleague argues for a wrong option. Defend yours in a sentence.'),T('Practice questions'),'#/practice'],
    [T('A question from earlier'),T('One question a day from an earlier chapter turns up with no warning.'),T('Today'),'#/'],
    [T('Earned levels'),T('A high score is not enough. A level waits for evidence, including a repeat after a gap.'),T('My skills'),'#/skills'],
    [T('Skill map and study state'),T('See where you stand by area, or copy a short summary to paste into any AI chat.'),T('My skills'),'#/skills']];
  return h('details',{class:'tguide',open:true},[h('summary',{text:T('How learning by questions works here')}),
    h('ol',{},rows.map(r=>h('li',{},[h('b',{text:r[0]+'. '}),r[1]+' ',r[2]?h('a',{href:r[3],text:r[2]+' \u2192'}):null])))]);
}

/* The tutor's own page: pick a chapter, then be taught it. */
const teachable=()=>{ const all=window.CHAPTERS||[]; const t=all.filter(c=>(c.takeaway||[]).length); return t.length?t:all; };
function pickChapter(sub){
  const all=teachable();
  let c=all.find(x=>x.id===sub);
  if(!c){ const sess=S().tutor||{}, last=Object.keys(sess).filter(k=>(sess[k].msgs||[]).length).sort((a,b)=>(sess[b].at||0)-(sess[a].at||0))[0];
    c=all.find(x=>x.id===last); }
  if(!c){ const R=window.ROUTE, nx=R&&R.nextStep&&R.nextStep(S()); c=all.find(x=>nx&&x.id===nx.ch); }
  return c||all[0];
}
function page(sub0){
  const parts=String(sub0||'').split('?'), sub=parts[0], topic=new URLSearchParams(parts[1]||'').get('topic')||null;
  const w=h('div',{class:'wrap tutorpage'}), all=teachable(), c=pickChapter(sub);
  w.appendChild(h('header',{class:'phead'},[
    h('div',{class:'eyebrow'},[h('span',{text:T('Practise')})]),
    h('h1',{text:T('AI tutor')}),
    h('p',{text:T('Pick a chapter. The tutor asks one question at a time, goes narrower when you are wrong, pushes back when you are right, and your levels are earned.')})]));
  if(!c){ w.appendChild(h('p',{text:T('No chapters are loaded yet.')})); return w; }
  const sel=h('select',{'aria-label':T('Chapter'),onchange:e=>{location.hash='#/tutor/'+e.target.value;}},
    all.map(x=>{ const o=h('option',{value:x.id,text:x.num+'. '+T(x.title)}); if(x.id===c.id) o.selected=true; return o; }));
  w.appendChild(h('div',{class:'tpick'},[h('label',{text:T('Chapter')+' '}),sel]));
  const sess=S().tutor||{}, mine=Object.keys(sess).filter(k=>(sess[k].msgs||[]).length&&k!==c.id);
  if(mine.length) w.appendChild(h('p',{class:'dim small'},[T('Your other sessions')+': ',
    ...mine.flatMap((k,i)=>{ const x=all.find(y=>y.id===k); return x?[i?' \u00b7 ':'',h('a',{href:'#/tutor/'+k,text:x.num+'. '+T(x.title)})]:[]; })]));
  w.appendChild(guide());
  w.appendChild(h('h2',{text:c.num+'. '+T(c.title)}));
  w.appendChild(panel(c,{topic}));
  w.appendChild(h('p',{class:'dim small'},[h('a',{href:'#/ch/'+c.id,text:T('Open the chapter')+' \u2192'}),topic?' \u00b7 ':null,topic?h('a',{href:'#/ch/'+c.id+'#'+(window.WN?window.WN.id({head:topic}):''),text:T('Open the section')+' \u2192'}):null]));
  return w;
}

/* The banner at the very top of Today: what was added to the chapters, with links straight to it. */
function banner(){
  const st=S(); st.seen=st.seen||{}; const W=window.WHATSNEW;
  if(st.seen.pm1||!W||!W.sections.length||!window.WN) return null;
  const pick=[0,2,4,6,14,16].map(i=>W.sections[i]).filter(Boolean);
  const box=h('details',{class:'lhtop','aria-label':T('New in the course')},[
    h('summary',{},[h('span',{class:'lhtag',text:T('New')}),h('b',{text:T('{n} new sections across the course').replace('{n}',W.sections.length)}),h('span',{class:'lhgo',text:T('See what is new')})]),
    h('ul',{class:'lhlist'},pick.map(x=>h('li',{},[h('a',{href:'#/ch/'+x.ch+'#'+window.WN.id(x),text:T(x.head)}),h('span',{class:'dim small',text:' \u00b7 '+T(x.do)})]))),
    h('div',{class:'lhrow'},[h('a',{class:'primary',href:'#/new',text:T('See everything new')+' \u2192'}),
      h('button',{class:'sm',type:'button',onclick:()=>{st.seen.pm1=true;save();box.remove();}},T('Got it'))])]);
  return box;
}

/* Today: what is new, one question from earlier, the tutor, and the skills by level. */
function today(){
  const st=S(); st.seen=st.seen||{};
  const box=h('section',{class:'learnhub','aria-label':T('Learning by questions')});
  const card=(label,kids,cls)=>h('div',{class:'lhcard '+(cls||'')},[h('span',{class:'cplbl',text:label}),...kids]);
  function whatsNew(){
    return card(T('New'),[
      h('h3',{text:T('Learning by questions')}),
      h('ul',{class:'lhlist'},[
        T('Each day, one question from an earlier chapter turns up here, without warning.'),
        T('Levels are earned: a level waits until you show it again after a gap.'),
        T('After each answer you see whether your level moved, or why it was held back.'),
        T('An AI tutor can teach any chapter by asking, one question at a time.')].map(x=>h('li',{text:x}))),
      h('button',{class:'sm',type:'button',onclick:()=>{st.seen.socratic=true;save();draw();}},T('Got it'))],'lhnew');
  }
  function testCard(){
    if(window.POPQ&&window.POPQ.doneToday()) return card(T('Test yourself'),[h('p',{text:T('Today’s question is done. Another one turns up tomorrow.')})]);
    const q=window.POPQ&&window.POPQ.ask(null);
    if(!q) return card(T('Test yourself'),[h('p',{text:T('Answer a few practice questions first. After that, one question from earlier turns up here every day.')}),
      h('a',{class:'sm',href:'#/practice',text:T('Go to practice questions')+' \u2192'})]);
    return card(T('Test yourself'),[q]);
  }
  function tutorCard(){
    const sess=st.tutor||{}, all=teachable();
    const last=Object.keys(sess).filter(k=>(sess[k].msgs||[]).length).sort((a,b)=>(sess[b].at||0)-(sess[a].at||0))[0];
    const lc=all.find(x=>x.id===last);
    const kids=[h('p',{text:T('Be taught a chapter by questions: one at a time, narrower when you are wrong, harder when you are right.')})];
    if(lc){ const g=goals(lc), ss=sess[last], pct=g.length?Math.round(g.reduce((a,_,i)=>a+((ss.lv||[])[i]||0),0)/(g.length*5)*100):0;
      kids.push(h('a',{class:'primary',href:'#/tutor/'+last,text:T('Carry on')+': '+lc.num+'. '+T(lc.title)+' \u00b7 '+pct+'%'})); }
    kids.push(h('a',{class:lc?'sm':'primary',href:'#/tutor',text:T('Open the AI tutor')+' \u2192'}));
    kids.push(h('a',{class:'sm',href:'#/tutor',text:T('How it works')+' \u2192'}));
    kids.push(h('p',{class:'dim small',text:T('Needs a model connected on the Connect page. The course works without it.')}));
    return card(T('AI tutor'),kids);
  }
  function levelCard(){
    const E=window.ENG, names=window.LEVEL_NAMES||[]; if(!E||!window.SKILLS) return null;
    const cnt=names.map(()=>0); window.SKILLS.forEach(k=>{ cnt[E.earned(st,k.id).level]++; });
    return card(T('Your skills by level'),[
      h('div',{class:'lvbar','aria-hidden':'true'},cnt.map((n,i)=>h('i',{class:'lv'+i,style:'flex:'+n+' 1 0',title:T(names[i])+': '+n}))),
      h('p',{class:'dim small',text:cnt.map((n,i)=>T(names[i])+' '+n).join(' \u00b7 ')}),
      h('a',{class:'sm',href:'#/skills',text:T('Open my skills')+' \u2192'}),
      h('button',{class:'sm',type:'button',onclick:async e=>{ const b=e.currentTarget; try{ await navigator.clipboard.writeText(window.VIEWS.studySummary()); b.textContent=T('Copied'); }catch(x){ b.textContent=T('Could not copy'); } }},T('Copy my study state')),
      window.VIEWS&&window.VIEWS.skillMap&&window.DOMAINS?h('details',{class:'tmapfold'},[h('summary',{text:T('See the skill map')}),
        window.VIEWS.skillMap(window.DOMAINS.map(d=>({name:d.name,skills:window.SKILLS.filter(k=>k.d===d.id)})),'Skill map, by area')]):null]);
  }
  function draw(){
    box.innerHTML='';
    if(!st.seen.socratic) box.appendChild(whatsNew());
    box.appendChild(testCard()); box.appendChild(tutorCard());
    const lc=levelCard(); if(lc) box.appendChild(lc);
  }
  draw();
  return box;
}
/* the last session, for a page that draws its own card: the chapter and how far it got */
function last(){ const st=S(), sess=st.tutor||{}, id=Object.keys(sess).filter(k=>(sess[k].msgs||[]).length).sort((a,b)=>(sess[b].at||0)-(sess[a].at||0))[0];
  const c=teachable().find(x=>x.id===id); if(!c) return null;
  const g=goals(c), lv=sess[id].lv||[];
  return {c, pct:g.length?Math.round(g.reduce((a,_,i)=>a+(lv[i]||0),0)/(g.length*5)*100):0}; }
return { last, card, panel, absorb, system, mapText, page, today, banner, know };
})();
