/* The AI tutor: a chapter, taught by questions.

   Optional, and only when a model is connected (src/llm.js); the course never
   needs it. It borrows the shape of a Socratic tutoring session: find out where
   you are first, then one question at a time, narrower when you are wrong, a
   push-back when you are right, levels that are earned rather than given, and
   review of earlier ground without warning. The rules below are written for
   this course, and the chapter's own takeaways are the subskills.

   The model asks and marks; this file keeps the evidence. The model never sets
   a level: it says what it asked and whether the answer was right, and the
   levels, the surprise reviews, the notes on misunderstandings and the final
   check are all worked out here, so a generous model cannot hand them out.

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
  const t=s.tutor[id]||(s.tutor[id]=blank());
  /* sessions from before the app kept its own evidence: a level above 2 was the
     model's word alone, so it is asked for again */
  if(t.v!==2){ t.v=2; t.ev=t.ev||[]; t.notes=t.notes||[]; t.lv=(t.lv||[]).map(x=>Math.min(x||0,2)); t.picked=(t.msgs||[]).length?0:null; }
  return t;
}
const blank=()=>({v:2,mode:null,msgs:[],lv:[],ev:[],notes:[],q:null,picked:null,final:null,turns:0,at:0});
const goals=c=>(c.takeaway||[]).slice(0,5);

/* What the chapter actually teaches, as plain text, so the tutor works from the
   course and not from a one-line summary. Capped, so a long chapter stays cheap. */
const plain=x=>String(x||'').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&#?\w+;/g,' ').replace(/\s+/g,' ').trim();
const flat=v=>Array.isArray(v)?v.map(flat).filter(Boolean).join('; '):typeof v==='string'?plain(v):'';
function lineOf(b){
  if(b[0]==='h') return '## '+plain(b[1]);
  if(b[0]==='p') return plain(b[1]);
  if(b[0]==='c') return plain(b[1])+': '+plain(b[2]);
  if(b[0]==='key') return 'Key idea: '+b.slice(1).map(flat).filter(Boolean).join(': ');
  if(b[0]==='l'||b[0]==='n') return b.slice(1).map(flat).filter(Boolean).join('; ');
  if(b[0]==='tb') return 'Table: '+b.slice(1).flat(1).map(x=>Array.isArray(x)?x.map(flat).join(' | '):flat(x)).filter(Boolean).join(' / ');
  if(b[0]==='pred'&&b[1]) return 'Prediction asked: '+plain(b[1].ask)+' What actually happens: '+plain(b[1].reveal);
  return '';
}
/* A chapter too long to send whole is thinned evenly: every section keeps its
   heading, key ideas and opening, and the longest paragraphs give way first. */
function material(c, cap){
  cap=cap||10000;
  const rows=(c.story||[]).filter(Array.isArray).map(b=>({k:b[0],t:lineOf(b)})).filter(x=>x.t);
  const size=()=>rows.reduce((a,x)=>a+x.t.length+1,0);
  for(let max=900;size()>cap&&max>=120;max-=60)
    rows.forEach(x=>{ if(x.k!=='h'&&x.k!=='key'&&x.t.length>max) x.t=x.t.slice(0,max).replace(/\s+\S*$/,'')+' …'; });
  return rows.map(x=>x.t).join('\n');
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
    const it=(E.bySkill[a.sk]||[]).find(i=>i.id===a.i), w=(st.why||[]).filter(x=>x.i===a.i&&x.x==='w').pop();
    return it?'- missed: '+plain(it.stem).slice(0,160)+(w?' Their reason: '+plain(w.v).slice(0,160):''):null; }).filter(Boolean);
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
    '- The first three questions only find out where the learner is: easy to hard, each on a different goal if you can, and no teaching until they are done.',
    '- When the learner is wrong, do not give the answer. Ask a narrower question that shows the contradiction in their own reasoning. Explain only after two or three failed tries, in a few sentences, and then test the same idea from a different angle.',
    '- A vague or partly right answer is not right: mark it "partly" and ask until you know. Never credit an idea the learner did not write. "I do not know" is "wrong".',
    '- When the learner is right, sometimes push back ("are you sure? what about ...") to see whether they can defend it.',
    '- Prefer questions that make them predict, explain why, find the flaw in a plausible wrong claim, or use the idea on a new case. Use everyday Indian examples and rupees.',
    '- Levels run 0 to 5 for each goal: 0 unaware, 1 heard of it, 2 can follow along, 3 can do it with help, 4 can do it alone, 5 can teach it and handle edge cases. You do not set them: the app works them out from your marks, so mark strictly. For level 5 the learner must handle an edge case (kind "edge") and explain the idea well enough to teach it (kind "teach").',
    '- Do not flatter. "Not quite. Why would X happen if Y were true?" is better than "Great try!".',
    '- Never write the learner\u2019s project deliverables for them; ask questions that help them write their own.',
    '- If the learner asks about something outside the chapter, answer it briefly and correctly from general knowledge, say that it goes beyond the chapter, and return to your question.',
    '- Keep a question under 120 words. When you do explain, use up to 220 words and one worked example from the chapter, then test the idea again.',
    lang,
    'Current levels for the goals above, in order: ['+g.map((_,i)=>st.lv[i]||0).join(', ')+']. Learner turns so far: '+st.turns+'.',
    memory(g,st),
    'End EVERY reply with one last line, exactly in this form and nothing after it:',
    'STATE: {"last":"right","goal":1,"kind":"why","told":false,"note":""}',
    'last: your mark for the answer the learner just gave: "right", "partly", "wrong", or "none" if they answered nothing (for example, they asked you something). goal: the number of the goal your NEW question is about. kind: what your new question asks for: "recall", "why", "apply", "edge" or "teach". told: true if this reply gives away the answer to your new question. note: if the last answer showed a misunderstanding, say what the learner believes, in under 15 words; otherwise empty.'
  ].filter(Boolean).join('\n');
}

/* What the session has shown so far, in a few lines. Only the last messages are
   sent, so without this a long session forgets how it began. */
function memory(g, st){
  const open=(st.notes||[]).filter(n=>!n.done).slice(-6), asked=g.map((_,i)=>((st.ev||[])[i]||{}).asked||0);
  return ['Notes from the whole session, including parts you can no longer see:',
    '- Questions asked on each goal so far: ['+asked.join(', ')+'].',
    open.length?'- Misunderstandings not yet put right. Come back to them: '+open.map(n=>'(goal '+(n.g+1)+') '+n.t).join(' | '):'- No open misunderstandings noted.',
    st.last?'- Last final check: '+st.last.right+' of '+st.last.of+' right.':''].filter(Boolean).join('\n');
}

/* An answer that says nothing is never right, whatever the model marks. */
const BLANK=/^(i\s*(really\s*)?(do\s*not|don.?t|dont)\s*(know|remember)|dunno|no\s*idea|not\s*sure|idk|pass|skip|pata\s*nahi+n?|mujhe\s*(nahi+n?\s*pata|pata\s*nahi+n?)|nahi+n?\s*(pata|maloom)|maloom\s*nahi+n?)\b/i;
const saysNothing=t=>{ const v=String(t||'').trim(); return !/[a-z0-9\u0900-\u097F]/i.test(v)||(BLANK.test(v)&&v.length<60); };

/* Read the STATE line off a reply, and tidy it. */
function readState(reply, n){
  const text=String(reply||'').trim(), m=/\n?\s*STATE:\s*(\{[\s\S]*?\})\s*`*\s*$/.exec(text);
  if(!m) return {text:text.replace(/\n?\s*STATE:[^\n]*$/,'').trim(), st:null};
  let j=null; try{ j=JSON.parse(m[1]); }catch(e){}
  const out={text:text.slice(0,m.index).replace(/\n`+\s*$/,'').trim(), st:null};
  if(j&&typeof j==='object'){
    const g=Math.round(Number(j.goal));
    out.st={last:['right','partly','wrong'].includes(j.last)?j.last:'none', g:g>=1&&g<=n?g-1:null,
      kind:['recall','why','apply','edge','teach'].includes(j.kind)?j.kind:'why', told:j.told===true||j.told==='true', note:typeof j.note==='string'?j.note.trim().slice(0,140):''};
  }
  return out;
}
/* The level the evidence supports. Each step needs more: one right answer, two,
   three with one of them on a return to the goal, then a hard case and a clear
   explanation. */
const worth=e=>!e?0: e.r>=3&&e.back>=1&&e.edge>=1&&e.teach>=1?5: e.r>=3&&e.back>=1?4: e.r>=2?3: e.r>=1?2: e.part>=1?1:0;
/* Mark the answer against the question that was asked (st.q), not against
   whatever the model now says it was about. */
function mark(st, verdict, note, n){
  const q=st.q; if(!q||q.g==null||verdict==='none') return;
  const e=st.ev[q.g]=st.ev[q.g]||{asked:0,r:0,part:0,back:0,edge:0,teach:0}, was=st.lv[q.g]||0;
  if(verdict==='right'){
    if(!q.told){ e.r++; if(q.back) e.back++; if(q.kind==='edge') e.edge++; if(q.kind==='teach') e.teach++;
      st.lv[q.g]=Math.min(5,Math.max(was,Math.min(was+1,worth(e))));
      if(st.turns-(e.miss||-9)>=2) (st.notes||[]).forEach(x=>{ if(x.g===q.g) x.done=true; }); }
  } else if(verdict==='partly'){ e.part++; if(!was) st.lv[q.g]=1; }
  else { e.r=Math.max(0,e.r-1); e.back=Math.max(0,e.back-1); if(q.kind==='edge') e.edge=0; if(q.kind==='teach') e.teach=0;
    e.miss=st.turns; st.lv[q.g]=Math.max(0,was-1); }
  if(note&&verdict!=='right'&&q.g<n){ st.notes=(st.notes||[]).filter(x=>x.t!==note); st.notes.push({g:q.g,t:note,at:Date.now()}); st.notes=st.notes.slice(-12); }
}
/* Take one reply in: mark the last answer, remember the new question. */
function absorb(st, reply, n, answer){
  st.ev=st.ev||[]; st.notes=st.notes||[]; for(let i=0;i<n;i++) st.lv[i]=st.lv[i]||0;
  const r=readState(reply,n); if(!r.st) return r.text;
  const answered=answer!=null&&String(answer).trim()!=='';
  if(answered) mark(st, saysNothing(answer)?'wrong':r.st.last, saysNothing(answer)?'':r.st.note, n);
  if(r.st.g!=null){ const e=st.ev[r.st.g]=st.ev[r.st.g]||{asked:0,r:0,part:0,back:0,edge:0,teach:0};
    /* a return: the goal was asked before, and something else came in between */
    const back=e.asked>0&&!!st.q&&st.q.g!==r.st.g; e.asked++; e.at=st.turns;
    st.q={g:r.st.g,kind:r.st.kind,told:r.st.told,back}; }
  return r.text;
}
/* Every fifth answer goes back, without warning, to the goal left alone longest. */
function review(st, n){
  if(st.turns<5||st.turns%5) return '';
  const old=Array.from({length:n},(_,i)=>i).filter(i=>(st.lv[i]||0)>=2&&(!st.q||st.q.g!==i)&&st.turns-((st.ev[i]||{}).at||0)>=3).sort((a,b)=>((st.ev[a]||{}).at||0)-((st.ev[b]||{}).at||0))[0];
  return old==null?'':'After marking, go back without warning to goal '+(old+1)+': your next question must be about it, and must not repeat an earlier question.';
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
      topic?h('p',{class:'tfocus'},[h('b',{text:T('Focus')+': '}),T(topic)]):'',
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
    const answer=!hidden&&userText?userText:null;
    if(answer){ st.msgs.push({r:'u',t:answer}); st.turns++; bubble('u',answer); }
    const stop=why=>{ busy=false; send.disabled=false; note.textContent=why; };
    const pl=await window.LLM.plan();
    if(!pl.ready) return stop(T('No model is connected yet.')+' '+pl.why);
    const teach=st.mode==='teach', placing=teach&&st.picked==null&&!st.final&&answer&&st.turns>=3;
    const say=!teach?instruction:st.final?finalStep(answer):placing?'This was the last of the three starting questions. Mark it in STATE. Say in one or two sentences what the learner already has and what is missing. Ask no question: the app now shows the map and lets the learner choose where to start.':instruction||(answer?review(st,g.length):'');
    let res=await ask(c,st,answer||userText,say,st.mode);
    /* the final check cannot go on without a mark, so ask for it once more */
    if(!res.error&&st.final&&answer&&!readState(res.text,g.length).st) res=await ask(c,st,answer,say+' Your last reply had no STATE line. Reply again and end with it.',st.mode);
    if(res.error) return stop(res.error);
    let text=!teach?res.text.replace(/\n?\s*STATE:[^\n]*$/,'').trim():null;
    if(teach&&st.final){ text=finalTake(res.text,answer); if(text==null) return stop(T('The model did not mark that answer, so the final check has stopped. Try again, or choose a stronger model under Models and routing.')); }
    else if(teach) text=absorb(st,res.text,g.length,answer);
    busy=false; send.disabled=false;
    if(placing){ st.q=null; st.picked=-1; }
    if(text){ st.msgs.push({r:'a',t:text}); if(st.msgs.length>KEEP) st.msgs.splice(0,st.msgs.length-KEEP); bubble('a',text); }
    st.at=Date.now(); save(); note.textContent=''; log.scrollTop=log.scrollHeight;
    if(teach){ showMap(); showChoice(); showFinal(); }
  }
  /* After the three starting questions: the map, and where to begin. */
  const choice=h('div',{class:'tchoice'});
  function showChoice(){
    choice.innerHTML=''; if(st.picked!==-1||st.final) return;
    const low=g.map((_,i)=>i).sort((a,b)=>(st.lv[a]||0)-(st.lv[b]||0)||a-b)[0];
    choice.append(h('p',{},[h('b',{text:T('Where do you want to start?')})]),
      h('div',{class:'ttools'},[low].concat(g.map((_,i)=>i).filter(i=>i!==low)).map(i=>h('button',{type:'button',class:i===low?'primary':'sm',onclick:()=>{
        st.picked=i; save(); choice.innerHTML='';
        turn('','The learner chose to start with goal '+(i+1)+'. Ask one question about it now.',true);}},T(g[i])+(i===low?' \u00b7 '+T('suggested'):'')))));
  }
  /* The final check: one question a goal and one that joins them. The app keeps
     count, so it always ends, with a result. */
  const finalBox=h('div',{class:'tfinal',role:'status'});
  const MIX=-1;
  function startFinal(){ if(busy) return; choice.innerHTML=''; if(st.picked===-1) st.picked=0;
    st.final={i:0,order:g.map((_,i)=>i).concat(MIX),res:[]}; save(); turn('','',true); }
  const askFor=k=>{ const x=st.final.order[k], n=st.final.order.length;
    return 'Final check, question '+(k+1)+' of '+n+'. '+(x===MIX?'Ask one question on a new everyday case that can only be answered by using two or more of the goals together.':'Ask one new question about goal '+(x+1)+', one that needs reasoning and not a definition.')+' Give no hint and teach nothing.'; };
  function finalStep(answer){
    const f=st.final; if(answer==null) return askFor(f.i);
    const mark='Mark the answer just given in STATE as "last", strictly. Do not say in your reply whether it was right. ';
    return mark+(f.i+1<f.order.length?askFor(f.i+1):'That was the last question. Ask nothing more: thank the learner in one short sentence.');
  }
  function finalTake(reply, answer){
    const f=st.final, r=readState(reply,g.length);
    if(answer==null) return r.text;
    if(!r.st){ st.final=null; save(); return null; }
    const x=f.order[f.i], v=saysNothing(answer)?'wrong':r.st.last;
    if(x!==MIX){ st.q={g:x,kind:'apply',told:false,back:true}; mark(st,v==='none'?'wrong':v,r.st.note,g.length); }
    f.res.push({g:x,ok:v==='right'}); f.i++; st.q=null;
    if(f.i>=f.order.length){
      const right=f.res.filter(y=>y.ok).length, of=f.res.length, mix=f.res.some(y=>y.g===MIX&&y.ok);
      st.last={at:Date.now(),right,of,pass:mix&&right>=Math.ceil(of*0.8-1e-9),weak:f.res.filter(y=>!y.ok).map(y=>y.g)}; st.final=null; st.fresh=1;
    }
    return r.text;
  }
  function showFinal(){
    finalBox.innerHTML='';
    if(st.final){ finalBox.appendChild(h('p',{class:'small',text:T('Final check: question {i} of {n}. Nothing is marked until the end.').replace('{i}',Math.min(st.final.i+1,st.final.order.length)).replace('{n}',st.final.order.length)})); return; }
    const l=st.last; if(!l) return;
    finalBox.append(h('p',{},[h('span',{class:'pill '+(l.pass?'ok':'red'),text:l.pass?T('Passed'):T('Not yet')}),' ',h('b',{text:T('Final check')+': '+l.right+' / '+l.of})]));
    if(l.weak.length) finalBox.append(h('p',{class:'small',text:T('Go back to these:')}),h('ul',{},l.weak.map(i=>h('li',{text:i===MIX?T('Using the goals together'):T(g[i]||'')}))));
    if(!l.pass) finalBox.append(h('p',{class:'dim small',text:T('To pass, get 80% right, including the question that joins the goals.')}));
    if(st.fresh&&l.weak.some(i=>i!==MIX)) finalBox.append(h('button',{type:'button',class:'primary',onclick:()=>{ const i=l.weak.find(x=>x!==MIX); st.fresh=0; save(); showFinal();
      turn('','The final check is over. The learner missed goal '+(i+1)+'. Ask one narrower question about it.',true); }},T('Work on the first one')));
  }
  const mapEl=h('pre',{class:'skmap tmap'});
  const notesEl=h('div',{class:'tnotes'});
  function showMap(){ mapEl.textContent=mapText(c,st); mapEl.hidden=!st.msgs.length;
    const open=(st.notes||[]).filter(x=>!x.done); notesEl.innerHTML='';
    if(open.length) notesEl.append(h('details',{},[h('summary',{text:T('What to put right')+' ('+open.length+')'}),h('ul',{},open.map(x=>h('li',{class:'small',text:x.t})))])); }
  function begin(){ if(!st.msgs.length) turn('','Begin. Ask your first short diagnostic question.',true); }
  function session_ui(){
    box.innerHTML=''; tools.innerHTML='';
    const teach=st.mode==='teach';
    box.append(h('div',{class:'thead'},[h('span',{class:'cplbl',text:teach?T('AI tutor: teaching mode'):T('AI tutor: quick answers')}),
      h('button',{class:'linkbtn',type:'button',onclick:()=>{if(confirm(T('Start this chapter\u2019s tutoring again? Your levels here reset.'))){
        Object.assign(st,blank(),{last:null,focus:null,fresh:0}); save(); chooser();}}},T('Start over'))]));
    box.append(log);
    if(teach){ box.append(finalBox,mapEl,notesEl,choice); showMap(); showChoice(); showFinal(); }
    const row=h('div',{class:'trow'},[input,send]); box.append(row);
    if(teach){
      [[T('Harder'),'Make the next question harder.'],[T('Easier'),'Make the next question easier.'],
       [T('Just tell me'),'The learner asks you to simply tell them the answer to your last question. Do it in a few sentences, then ask one new question from a different angle.']]
      .forEach(([label,ins])=>tools.appendChild(h('button',{class:'sm',type:'button',onclick:()=>{ if(st.final){ note.textContent=T('Finish the final check first. “I do not know” is an honest answer.'); return; } if(st.picked===-1){ note.textContent=T('Choose where to start first.'); return; } turn('',ins,true); }},label)));
      tools.appendChild(h('button',{class:'sm',type:'button',onclick:()=>{ if(!st.final) startFinal(); }},T('Final check')));
      tools.appendChild(h('button',{class:'sm',type:'button',onclick:()=>{showMap();mapEl.hidden=false;}},T('Show progress')));
      box.append(tools);
    }
    if(topic&&st.focus!==topic&&teach) tools.appendChild(h('button',{class:'primary',type:'button',onclick:()=>{st.focus=topic;save();session_ui();turn('','Now focus on this part of the chapter: "'+topic+'". Ask one short question about it.',true);}},T('Switch to this part')+': '+T(topic)));
    if(topic&&teach&&!tools.parentNode) box.append(tools);
    box.append(note); drawLog();
    if(!st.msgs.length&&!teach) note.textContent=T('Ask anything about this chapter.');
  }
  send.addEventListener('click',()=>{ const v=input.value.trim(); if(!v||busy) return; input.value='';
    if(st.picked===-1){ st.picked=g.map((_,i)=>i).sort((a,b)=>(st.lv[a]||0)-(st.lv[b]||0))[0]; choice.innerHTML=''; } turn(v,'',false); });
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
    [T('A narrower question'),T('Get a question wrong and you get a clue and a second try before the answer. Each chapter ends with smaller and smaller questions.'),T('Practice questions'),'#/practice'],
    [T('Devil’s advocate'),T('Now and then, when you are right, a colleague argues for a wrong option. Defend yours before you see the reason.'),T('Practice questions'),'#/practice'],
    [T('A question from earlier'),T('One question a day from an earlier chapter turns up with no warning.'),T('Today'),'#/'],
    [T('Earned levels'),T('An answer you have just seen never counts. A level needs proof after a gap, and missing an old question lowers it.'),T('My skills'),'#/skills'],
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
return { last, readState, worth, material, card, panel, absorb, system, mapText, page, today, banner, know };
})();
