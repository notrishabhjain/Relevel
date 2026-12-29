/* Focus (Dec 2026): a way past procrastination that does not nag.

   Procrastination is mostly avoiding a bad feeling, so nothing here adds dread.
   It makes starting tiny (five minutes, no promise to go on), ties the start to
   a moment you already have (your cue), leaves a note so you know where to
   begin next time, counts starts rather than hours, uses the fear of losing a
   streak gently ("never miss twice"), and is kind after a gap.

   In the Android app the same words sit in a quiet, permanent card in the
   notification shade (android/.../FocusNotice.java), which opens the next step
   when tapped. Everything else works in a browser too. */
window.FOCUS = (function(){
const h=window.DOM.h;
const S=()=>window.STORE.S;
/* Reading never writes: an empty focus entry would count as unsent work in the
   shared progress record and hold back its sync. It joins the record on save. */
let loose=null;
const save=()=>{ const s=S(); if(!s.focus&&loose) s.focus=loose; loose=null; window.STORE.save(); };
const T=s=>(window.T?window.T(s):s);
const RUN=5*60*1000;
const day=d=>{ const x=d||new Date(); return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0'); };
const dayAdd=(s,n)=>{ const d=new Date(s+'T12:00:00'); d.setDate(d.getDate()+n); return day(d); };
function F(){ const s=S(); if(s.focus){ const f=s.focus; f.starts=f.starts||{}; if(!f.target) f.target=5; return f; } return loose||(loose={starts:{},target:5}); }

/* the record: a day counts if you started, however short */
function started(d){ return !!F().starts[d||day()]; }
function streak(){
  let d=started()?day():dayAdd(day(),-1), n=0;
  while(F().starts[d]){ n++; d=dayAdd(d,-1); }
  return n;
}
function gap(){
  const ds=Object.keys(F().starts).sort(); if(!ds.length) return Infinity;
  const last=new Date(ds[ds.length-1]+'T12:00:00'), now=new Date(day()+'T12:00:00');
  return Math.round((now-last)/864e5);
}
function weekStarts(){
  const now=new Date(), mon=new Date(now); mon.setDate(now.getDate()-((now.getDay()+6)%7));
  let n=0; for(let i=0;i<7;i++){ const d=new Date(mon); d.setDate(mon.getDate()+i); if(F().starts[day(d)]) n++; }
  return n;
}
/* one line on how things stand: kind after a gap, firm about the second miss */
function mood(){
  const g=gap(), n=streak();
  if(g===0) return n>1?T('Done today. Streak: {n} days.').replace('{n}',n):T('Done today. Your streak has started.');
  if(g===1) return n?T('Five minutes today keeps your {n}-day streak.').replace('{n}',n):T('Five minutes today starts a streak.');
  if(g===2) return T('One day off is fine. Do not miss twice: five minutes today.');
  if(g===Infinity) return T('Start with five minutes. That is the whole plan.');
  return T('Welcome back. No catching up: just five minutes, starting where you left off.');
}
function monday(){ return new Date().getDay()===1; }

/* the one next step on the route */
function next(){
  const R=window.ROUTE, s=S(); if(!R||!R.nextStep) return null;
  const nx=R.nextStep(s); if(!nx) return null;
  const hi=s.lang==='hi';
  return { title: window.STEP_TITLE?window.STEP_TITLE(nx):T(nx.title), href: R.stepHref(nx,hi).replace(/^\/app\/(#\/)/,'$1') };
}

/* the card in the notification shade (Android app only) */
const native=()=>window.AIFZAndroid&&window.__AIFZ_TOKEN&&window.AIFZAndroid.focus;
function words(){
  const f=F(), nx=next();
  const title=T('Next 5 minutes')+': '+(nx?nx.title:T('open the course'));
  const bits=[];
  if(f.note) bits.push(T('Start with')+': '+f.note);
  if(f.cue) bits.push(T('Your cue')+': '+f.cue);
  bits.push(monday()&&!started()?T('A fresh week. One small start counts.'):mood());
  return { title, text:bits.join(' \u00b7 '), hash:nx?nx.href:'#/focus' };
}
let last='';
function sync(){
  try{ if(F().run&&!document.getElementById('focusbar')) bar(); }catch(e){}
  try{
    if(!native()) return;
    const f=F();
    if(f.notify===false){ if(last!=='off'){ window.AIFZAndroid.focusOff(window.__AIFZ_TOKEN); last='off'; } return; }
    if(!f.notify) return;                         // not turned on yet
    const w=words(), key=w.title+'|'+w.text+'|'+w.hash;
    /* the same words are posted again only if the card is gone: swiped away, or
       dropped while notifications were still off */
    if(key===last&&shown()!==false) return;
    last=key; window.AIFZAndroid.focus(window.__AIFZ_TOKEN, w.title, w.text, w.hash);
  }catch(e){}
}
function shown(){ try{ return native()&&window.AIFZAndroid.focusShown?!!window.AIFZAndroid.focusShown():null; }catch(e){ return null; } }
function notifyState(){ try{ return native()?window.AIFZAndroid.notifyState():'web'; }catch(e){ return 'web'; } }

/* Turning the card on, from Today or the Focus page: ask Android if needed,
   post the card, then look whether it really is in the shade and say so. */
function turnOn(redraw){
  const f=F(); f.notify=true; save();
  window.__aifzNotify=st=>{ if(st==='on'){ last=''; sync(); } setTimeout(()=>redraw(st),400); };
  try{ window.AIFZAndroid.askNotify(window.__AIFZ_TOKEN); }catch(e){}
  setTimeout(()=>{ const st=notifyState(); if(st==='on'){ last=''; sync(); } setTimeout(()=>redraw(st),400); },600);
}
function notifyBox(compact){
  const box=h('div',{class:'fnotify'+(compact?' compact':'')});
  const draw=st=>{
    st=st||notifyState(); box.innerHTML='';
    const f=F();
    if(st==='web'){ if(!compact) box.append(h('p',{class:'dim small',text:T('This works in the Android app. In a browser, keep this page or Today open.')})); return; }
    if(f.notify&&st==='on'){
      if(compact) return;               // on and working: Today stays quiet
      const ok=shown();
      box.append(ok===false
        ?h('p',{class:'small warn',text:T('Notifications are allowed, but the card is not showing. Tap Show it again. If it still does not appear, check that battery saving is not blocking the app.')})
        :h('p',{class:'small ok',text:'\u2713 '+T('In your notifications. Pull down from the top of the screen to see it.')}),
        h('div',{class:'fnbtns'},[
          ok===false?h('button',{class:'primary',type:'button',onclick:()=>{ last=''; sync(); setTimeout(()=>draw(),500); }},T('Show it again')):null,
          h('button',{class:'sm',type:'button',onclick:()=>{F().notify=false;save();sync();draw();}},T('Turn it off'))]));
      return;
    }
    if(compact) box.append(h('span',{class:'fnx'},[h('b',{text:T('Keep your next step in your notifications')}),
      h('span',{class:'dim small',text:T('One silent card. Tap it and the step opens.')})]));
    if(st==='off') box.append(h('p',{class:'dim small',text:T('Notifications are off for this app in the phone’s settings. The button opens them.')}));
    box.append(h('button',{class:'primary',type:'button',onclick:()=>turnOn(draw)},T(st==='off'?'Open notification settings':'Turn on the focus card')));
  };
  draw();
  return box;
}

/* five minutes: the start is recorded the moment you press, and a small bar keeps time on every page */
function start(go){
  const f=F(), d=day();
  f.starts[d]=(f.starts[d]||0)+1;
  f.run={until:Date.now()+RUN};
  save(); sync(); bar();
  const nx=next();
  if(go!==false) location.hash=nx?nx.href:'#/start';
}
let tick=null;
function bar(){
  const f=F(); let el=document.getElementById('focusbar');
  if(!f.run){ if(el) el.remove(); clearInterval(tick); tick=null; return; }
  if(!el){ el=h('div',{id:'focusbar',class:'focusbar',role:'status'}); document.body.appendChild(el); }
  const draw=()=>{
    const left=f.run.until-Date.now();
    el.innerHTML='';
    if(left>0){
      const m=Math.floor(left/60000), s=Math.floor(left%60000/1000);
      el.append(h('span',{class:'fbt',text:m+':'+String(s).padStart(2,'0')}),h('span',{class:'fbl',text:T('Your five minutes. Just this step.')}),
        h('button',{class:'sm',type:'button',onclick:stop},T('Stop')));
    } else {
      clearInterval(tick); tick=null;
      const inp=h('input',{type:'text',placeholder:T('Next time, start by…'),value:f.note||''});
      el.classList.add('done');
      el.append(h('span',{class:'fbl',text:T('Five minutes done. Keep going, or stop here and leave yourself a note.')}),inp,
        h('button',{class:'primary',type:'button',onclick:()=>{const g=F();g.note=inp.value.trim();delete g.run;save();sync();bar();}},T('Save and stop')),
        h('button',{class:'sm',type:'button',onclick:()=>{delete F().run;save();bar();}},T('Keep going')));
    }
  };
  draw(); clearInterval(tick); if(f.run.until>Date.now()) tick=setInterval(draw,1000);
}
function stop(){ const f=F(); f.run={until:Date.now()-1}; save(); bar(); }

/* The daily reminder (Android app only): a notification at one time each day,
   set by the app itself (android/.../Reminder.java). */
const reminds=()=>window.AIFZAndroid&&window.__AIFZ_TOKEN&&window.AIFZAndroid.reminder;
function reminderAt(){ try{ return reminds()?String(window.AIFZAndroid.reminderState()||''):''; }catch(e){ return ''; } }
function setReminder(time){
  const m=/^(\d\d):(\d\d)$/.exec(time||''); if(!reminds()) return;
  try{ window.AIFZAndroid.reminder(window.__AIFZ_TOKEN, m?+m[1]:-1, m?+m[2]:0); }catch(e){}
}
/* everything on this phone that can stop the reminder, said plainly */
function phoneCheck(){
  if(!window.AIFZAndroid.reminderInfo) return null;
  let i; try{ i=JSON.parse(window.AIFZAndroid.reminderInfo()); }catch(e){ return null; }
  const open=which=>()=>{ try{ window.AIFZAndroid.settings(window.__AIFZ_TOKEN, which); }catch(e){} };
  const when=t=>t?new Date(t).toLocaleString([], {weekday:'short',hour:'2-digit',minute:'2-digit'}):T('never');
  const row=(ok,good,bad,which)=>h('li',{class:ok?'ok':'warn'},[h('span',{text:(ok?'\u2713 ':'\u2717 ')+T(ok?good:bad)}),
    !ok&&which?h('button',{class:'sm',type:'button',onclick:open(which)},T('Open settings')):null]);
  return h('details',{class:'phonecheck',open:i.allowed?null:'open'},[h('summary',{text:T('Phone check')}),
    h('ul',{},[
      row(i.allowed,'Notifications are allowed','Notifications are blocked','notifications'),
      row(i.exact,'Exact alarms are allowed','Exact alarms are off: it may arrive late','app'),
      row(i.unrestricted,'Battery use is unrestricted','The phone may hold it back to save battery: set battery use to Unrestricted','app')]),
    h('p',{class:'small dim',text:T('Next reminder')+': '+when(i.next)+' · '+T('Last one shown')+': '+when(i.shown)+' · Android API '+i.android})]);
}
function reminderBox(){
  const box=h('div',{class:'fremind'});
  const draw=()=>{
    box.innerHTML='';
    const said=h('p',{class:'small dim',role:'status'});
    const at=reminderAt(), st=notifyState();
    const time=h('input',{type:'time',value:at||'12:00','aria-label':T('Reminder time')});
    const go=()=>{ setReminder(time.value||'12:00');
      if(notifyState()!=='on'){ window.__aifzNotify=()=>setTimeout(draw,300); try{ window.AIFZAndroid.askNotify(window.__AIFZ_TOKEN); }catch(e){} }
      setTimeout(draw,300); };
    if(at) time.addEventListener('change',go);
    box.append(...[h('p',{class:at?'small ok':'small dim',text:at?'\u2713 '+T('You will be reminded every day at {t}.').replace('{t}',at):T('No reminder is set.')}),
      at&&st!=='on'?h('p',{class:'small warn',text:T('Notifications are off for this app in the phone’s settings. The button opens them.')}):null,
      h('div',{class:'fnbtns'},[time,
        !at?h('button',{class:'primary',type:'button',onclick:go},T('Remind me daily')):null,
        at&&st!=='on'?h('button',{class:'primary',type:'button',onclick:go},T('Open notification settings')):null,
        window.AIFZAndroid.reminderTest?h('button',{class:'sm',type:'button',onclick:()=>{
          let sent=false; try{ sent=!!window.AIFZAndroid.reminderTest(window.__AIFZ_TOKEN); }catch(e){}
          if(sent){ said.textContent=T('Sent. Look at the top of your screen.'); return; }
          said.textContent=T('The phone is blocking notifications from this app.'); window.__aifzNotify=()=>setTimeout(draw,300);
          try{ window.AIFZAndroid.askNotify(window.__AIFZ_TOKEN); }catch(e){} }},T('Send a test now')):null,
        at?h('button',{class:'sm',type:'button',onclick:()=>{ setReminder(''); setTimeout(draw,300); }},T('Turn it off')):null].filter(Boolean)),
      said, phoneCheck()].filter(Boolean));
  };
  draw();
  return box;
}

/* In a browser the reminder is a web push from the site (api/nudge.js), at about
   12:00 India time. It needs sign-in, so the site knows where to send it. */
const canPush=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
const b64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
async function nudge(body, query){
  const r=await fetch('/api/nudge'+(query||''),{method:body?'POST':'GET',credentials:'same-origin',
    headers:{'x-aifz':'1','content-type':'application/json'},body:body?JSON.stringify(body):undefined});
  if(!r.ok) throw new Error('nudge '+r.status);
  return r.json();
}
/* `ready` never settles when no service worker could be registered, so give up after a while. */
const mySub=async()=>{
  const reg=await Promise.race([navigator.serviceWorker.ready, new Promise((_,no)=>setTimeout(()=>no(new Error('no service worker')),5000))]);
  return {reg, sub:await reg.pushManager.getSubscription()};
};
function webReminderBox(){
  const box=h('div',{class:'fremind'}, h('p',{class:'dim small',text:T('Checking…')}));
  const say=(text,cls)=>h('p',{class:cls||'small dim',text});
  const draw=async note=>{
    let info, sub;
    try{
      info=await nudge();
      if(info.signedIn){ ({sub}=await mySub()); if(sub) info=await nudge(null,'?endpoint='+encodeURIComponent(sub.endpoint)); }
    }
    catch(e){ box.replaceChildren(say(T('Reminders need the hosted site and a connection.'))); return; }
    if(!info.signedIn){ box.replaceChildren(say(T('Sign in first, so the site knows where to send it.')), h('a',{href:'#/data',text:T('Sign in')+' \u2192'})); return; }
    const on=!!sub&&info.known;
    const turnOn=async()=>{
      try{
        if(await Notification.requestPermission()!=='granted'){ draw(T('Notifications are blocked for this site in your browser’s settings.')); return; }
        const {reg}=await mySub();
        const s=await reg.pushManager.subscribe({userVisibleOnly:true, applicationServerKey:b64(info.key)});
        await nudge({subscription:s.toJSON()}); draw();
      }catch(e){ draw(T('This browser could not turn the reminder on.')); }
    };
    const turnOff=async()=>{ try{ await nudge({unsubscribe:sub.endpoint}); await sub.unsubscribe(); }catch(e){} draw(); };
    const test=async()=>{ try{ const r=await nudge({test:true}); draw(r.sent?T('Sent. It should arrive in a moment.'):T('It did not go through. Turn the reminder off and on again.')); }
      catch(e){ draw(T('Could not send a test just now.')); } };
    box.replaceChildren(...[
      say(on?'\u2713 '+T('This browser gets a reminder every day at about 12:00 India time.'):T('No reminder is set.'), on?'small ok':'small dim'),
      note?say(note,'small warn'):null,
      h('div',{class:'fnbtns'},on?[h('button',{class:'sm',type:'button',onclick:test},T('Send a test')),h('button',{class:'sm',type:'button',onclick:turnOff},T('Turn it off'))]
        :[h('button',{class:'primary',type:'button',onclick:turnOn},T('Remind me daily'))])].filter(Boolean));
  };
  draw();
  return box;
}

/* Today: one compact strip, for anyone who has begun */
function strip(){
  const s=S(), f=F(), R=window.ROUTE;
  const begun=Object.keys(f.starts).length||(R&&R.progressOf&&R.progressOf(s,R.STEPS).done>0);
  if(!begun&&!native()) return null;
  const nx=next();
  const sec=h('section',{class:'focusstrip','aria-label':T('Your next five minutes')},[
    h('button',{class:'primary big',type:'button',onclick:()=>start()},'\u25B6 '+T('Just 5 minutes')),
    h('div',{class:'fsx'},[h('b',{text:nx?nx.title:T('Open the course')}),h('span',{class:'dim small',text:(f.note?T('Start with')+': '+f.note+' \u00b7 ':'')+mood()})]),
    h('a',{class:'fslink',href:'#/focus',text:T('Focus')+' \u2192'})]);
  if(native()) sec.appendChild(notifyBox(true));
  if(reminds()&&!reminderAt()) sec.appendChild(h('a',{class:'fslink',href:'#/focus',text:T('Set a daily reminder')+' \u2192'}));
  return sec;
}

/* the Focus page */
function page(){
  const f=F(), w=h('div',{class:'wrap focuspage'}), nx=next();
  w.appendChild(h('header',{class:'phead'},[
    h('div',{class:'eyebrow'},[h('span',{text:T('Learn')})]),
    h('h1',{text:T('Focus')}),
    h('p',{text:T('Five minutes is the whole commitment. Starting is the hard part, and most days you will keep going.')})]));
  /* the start */
  w.appendChild(h('section',{class:'fcard fstart'},[
    h('span',{class:'cplbl',text:T('Your next five minutes')}),
    h('h2',{text:nx?nx.title:T('Open the course')}),
    f.note?h('p',{class:'fnote'},[h('b',{text:T('Start with')+': '}),f.note]):null,
    h('p',{class:'dim',text:mood()}),
    h('button',{class:'primary big',type:'button',onclick:()=>start()},'\u25B6 '+T('Just 5 minutes'))]));
  /* the record */
  const n=streak(), wk=weekStarts();
  w.appendChild(h('section',{class:'fcard'},[
    h('span',{class:'cplbl',text:T('Your record')}),
    h('div',{class:'fstats'},[
      h('div',{},[h('b',{text:String(n)}),h('span',{text:T('days in a row with a start')})]),
      h('div',{},[h('b',{text:wk+' / '+f.target}),h('span',{text:T('starts this week')})])]),
    h('p',{class:'dim small',text:T('A start counts, however short. Miss one day and nothing is lost; the rule is only: never miss twice.')}),
    monday()?h('p',{class:'small',text:T('Monday is a fresh start. Last week does not carry over.')}):null]));
  /* the cue */
  const cue=h('input',{type:'text',value:f.cue||'',placeholder:T('After my morning tea')});
  const saveCue=()=>{ F().cue=cue.value.trim(); save(); sync(); };
  cue.addEventListener('change',saveCue);
  w.appendChild(h('section',{class:'fcard'},[
    h('span',{class:'cplbl',text:T('Your cue')}),
    h('p',{text:T('Tie your five minutes to something you already do every day. “After X, I open the app for five minutes.” A cue beats a clock.')}),
    cue,
    h('div',{class:'fchips'},[T('After my morning tea'),T('On the metro'),T('Before I open WhatsApp'),T('After lunch')].map(x=>
      h('button',{class:'sm',type:'button',onclick:()=>{cue.value=x;saveCue();}},x)))]));
  /* where to start next time */
  const note=h('input',{type:'text',value:f.note||'',placeholder:T('Next time, start by…')});
  note.addEventListener('change',()=>{ F().note=note.value.trim(); save(); sync(); });
  w.appendChild(h('section',{class:'fcard'},[
    h('span',{class:'cplbl',text:T('Where to start next time')}),
    h('p',{text:T('Stop in the middle of a step and write the next small move. An unfinished step pulls you back; a blank page pushes you away.')}),
    note]));
  /* the daily reminder */
  w.appendChild(h('section',{class:'fcard','aria-label':T('Daily reminder')},[
    h('span',{class:'cplbl',text:T('Daily reminder')}),
    h('p',{text:reminds()?T('One notification a day at the time you choose. It works without the internet.'):T('One notification a day.')}),
    reminds()?reminderBox():canPush()?webReminderBox():h('p',{class:'dim small',text:T('This browser cannot show reminders. On an iPhone, add the app to your home screen first.')})]));
  /* the notification */
  w.appendChild(h('section',{class:'fcard'},[
    h('span',{class:'cplbl',text:T('A quiet card in your notifications')}),
    h('p',{text:T('Not a reminder at set times. One silent card that always shows your next five-minute step. Tap it and the step opens.')}),
    notifyBox(false)]));

  /* the stake */
  const stake=h('textarea',{rows:2,placeholder:T('By 31 January I will have finished Part 1. If I do not, I will …')});
  stake.value=f.stake||'';
  const partner=h('input',{type:'text',value:f.partner||'',placeholder:T('A friend who will ask how it is going')});
  const keep=()=>{ const g=F(); g.stake=stake.value.trim(); g.partner=partner.value.trim(); save(); };
  stake.addEventListener('change',keep); partner.addEventListener('change',keep);
  const msg=h('p',{class:'dim small'});
  w.appendChild(h('section',{class:'fcard'},[
    h('span',{class:'cplbl',text:T('Your stake (optional)')}),
    h('p',{text:T('Write a promise with a date and a cost you would rather not pay, and tell one person. Saying it to someone makes it real.')}),
    stake,partner,
    h('button',{class:'sm',type:'button',onclick:async()=>{ keep();
      const txt=[T('My AI From Zero promise')+': '+(F().stake||'-'), T('Streak')+': '+streak()+' \u00b7 '+T('starts this week')+': '+weekStarts()+'/'+F().target, T('Next')+': '+(nx?nx.title:'-')].join('\n');
      try{ await navigator.clipboard.writeText(txt); msg.textContent=T('Copied. Send it to your partner.'); }catch(e){ msg.textContent=txt; } }},T('Copy a message for my partner')),msg]));
  return w;
}

/* the bar survives a reload */
function boot(){ try{ if(F().run) bar(); sync(); }catch(e){} }
/* for a page that draws its own start button: whether to offer it, and what goes under it */
function offer(){ const R=window.ROUTE; return !!(Object.keys(F().starts).length||native()||(R&&R.progressOf&&R.progressOf(S(),R.STEPS).done>0)); }
function line(){ const n=F().note; return (n?T('Start with')+': '+n+' \u00b7 ':'')+mood(); }
function extras(){ const out=[];
  if(native()) out.push(notifyBox(true));
  if(reminds()&&!reminderAt()) out.push(h('a',{class:'rj-link',href:'#/focus',text:T('Set a daily reminder')}));
  return out; }
return { offer, line, extras, page, strip, start, sync, boot, streak, gap, mood, words, F };
})();
