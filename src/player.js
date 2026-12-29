/* Listen, hands-free: the whole route as one playlist of recorded audio.
   Story, then its chapter, then the next, with one button to start.

   The recordings are made by tools/narrate.mjs; index.json in each audio
   folder lists what exists. In a browser an <audio> element plays them (and
   keeps going with the screen off, with lock-screen controls). In the Android
   app the phone's own player service does it (AudioService.java), because a
   web page inside an app cannot be relied on once the screen is off.

   Nothing here reads with the phone's robot voice: a part that is not
   recorded yet says so and is passed over. */
(function(){
const SITE=window.AIFZ_SITE||'';
const T=s=>(window.T?window.T(s):s);
const inApp=()=>!!(window.AIFZAndroid&&window.AIFZAndroid.play&&window.__AIFZ_TOKEN);
const base=()=>inApp()?SITE:'';
const KEY='aifz-queue';
const RATES=[0.85,1,1.15,1.3,1.5];
const get=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')||{};}catch(e){return {};}};
const put=o=>{try{localStorage.setItem(KEY,JSON.stringify(Object.assign(get(),o)));}catch(e){}};
function h(t,a,k){const e=document.createElement(t);if(a)for(const x in a){const v=a[x];if(v==null)continue;
  if(x==='class')e.className=v;else if(x==='text')e.textContent=v;else if(x.slice(0,2)==='on')e.addEventListener(x.slice(2),v);else e.setAttribute(x,v);}
  (Array.isArray(k)?k:k!=null?[k]:[]).forEach(c=>{if(c!=null)e.appendChild(typeof c==='string'?document.createTextNode(c):c);});return e;}

let index={en:null,app:null}, loaded=null;
function load(){
  if(loaded) return loaded;
  loaded=Promise.all(['en','app'].map(l=>fetch(base()+'/audio/'+l+'/index.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).catch(()=>null)
    .then(x=>{index[l]=x;}))).then(()=>{ if(!index.en&&!index.app) loaded=null; });
  return loaded;
}
/* the route, as a playlist: every story and chapter once, in order */
function queue(){
  const R=window.ROUTE, S=window.STORE.S, seen=new Set(), out=[];
  if(!R) return out;
  const chs=new Map((window.CHAPTERS||[]).map(c=>[c.id,c]));
  R.routeOf(S).STEPS.forEach(s=>{
    const story=s.kind==='read', ch=s.kind==='chapter';
    if(!story&&!ch) return;
    const id=story?s.book:s.ch; if(seen.has(id)) return; seen.add(id);
    const set=story?'en':'app', file=story?s.book:s.ch+'.html', rec=index[set]&&index[set].chapters[file];
    const c=ch&&chs.get(id);
    out.push({id,story,week:s.week,title:story?T('Story')+': '+s.title:(c?c.num+'. ':'')+s.title,
      name:set+'-'+file.replace(/\.html$/,'')+'.webm', url:(base()||location.origin)+'/audio/'+set+'/'+file.replace(/\.html$/,'.webm'),
      file, ok:!!rec, dur:rec?rec.dur:0});
  });
  return out;
}
const playable=()=>queue().filter(x=>x.ok);

/* ---------- playing ---------- */
let audio=null, list=[], at=-1, poll=0, bar=null, ui=null, onChange=null;
let rate=+get().rate||1;
function heard(item){ const S=window.STORE.S; if(item.story){ S.read=S.read||{}; if(!S.read[item.file]){ S.read[item.file]=Date.now(); window.STORE.save(); } } }
function start(id){
  list=playable(); if(!list.length) return false;
  let i=list.findIndex(x=>x.id===id); if(i<0) i=0;
  const saved=get(), pos=saved.id===list[i].id?saved.t||0:0;
  ensureBar();
  if(inApp()){
    window.AIFZAndroid.play(window.__AIFZ_TOKEN,JSON.stringify(list.map(x=>({url:x.url,title:x.title,name:x.name,id:x.id}))),i,Math.round(pos*1000),rate);
    at=i; tick(); if(!poll) poll=setInterval(tick,1000);
  } else { web(i,pos); }
  paint(); return true;
}
function web(i,pos){
  at=i; const x=list[i];
  if(!audio){
    audio=new Audio(); audio.preload='auto';
    audio.addEventListener('timeupdate',()=>{ if(at>=0) put({id:list[at].id,t:audio.currentTime}); paint(); });
    audio.addEventListener('play',paint); audio.addEventListener('pause',paint);
    audio.addEventListener('ended',()=>{ heard(list[at]); if(at+1<list.length) web(at+1,0); else { put({t:0}); paint(); } });
  }
  audio.src=x.url; audio.playbackRate=rate;
  if(pos) audio.addEventListener('loadedmetadata',function once(){ audio.removeEventListener('loadedmetadata',once); audio.currentTime=pos; });
  const p=audio.play(); if(p&&p.catch) p.catch(()=>paint());
  put({id:x.id,t:pos});
  if('mediaSession' in navigator){ try{
    navigator.mediaSession.metadata=new MediaMetadata({title:x.title,artist:'AI From Zero',album:T('Your route'),artwork:[{src:'/icon-192.png',sizes:'192x192',type:'image/png'}]});
    const m=navigator.mediaSession.setActionHandler.bind(navigator.mediaSession);
    m('play',()=>audio.play()); m('pause',()=>audio.pause()); m('previoustrack',()=>step(-1)); m('nexttrack',()=>step(1));
    m('seekbackward',()=>{audio.currentTime=Math.max(0,audio.currentTime-15);}); m('seekforward',()=>{audio.currentTime+=15;});
  }catch(e){} }
  if(onChange) onChange();
}
let state={playing:false,pos:0,dur:0};
function tick(){
  if(!inApp()) return;
  let s; try{ s=JSON.parse(window.AIFZAndroid.audioState()||'{}'); }catch(e){ return; }
  if(s.done) s.done.forEach(id=>{ const x=queue().find(q=>q.id===id); if(x) heard(x); });
  if(!list.length&&s.index>=0){ list=playable(); }
  if(s.index>=0){ const changed=at!==s.index; at=s.index; state=s; if(list[at]) put({id:list[at].id,t:(s.pos||0)/1000}); if(changed&&onChange) onChange(); }
  paint();
}
const playing=()=>inApp()?!!state.playing:!!(audio&&!audio.paused);
function toggle(){
  if(at<0) return void start(get().id);
  if(inApp()){ window.AIFZAndroid.audio(window.__AIFZ_TOKEN,playing()?'pause':'resume',0); state.playing=!state.playing; }
  else if(audio.paused) audio.play(); else audio.pause();
  paint();
}
function step(d){
  const i=at+d; if(at<0||i<0||i>=list.length) return;
  if(inApp()){ window.AIFZAndroid.audio(window.__AIFZ_TOKEN,d>0?'next':'prev',0); at=i; if(onChange) onChange(); }
  else web(i,0);
  paint();
}
function seek(sec){
  if(inApp()) window.AIFZAndroid.audio(window.__AIFZ_TOKEN,'seek',sec);
  else if(audio) audio.currentTime=Math.max(0,audio.currentTime+sec);
}
function faster(){
  rate=RATES[(RATES.indexOf(rate)+1)%RATES.length]||1; put({rate});
  if(inApp()) window.AIFZAndroid.audio(window.__AIFZ_TOKEN,'rate',rate); else if(audio) audio.playbackRate=rate;
  paint();
}
function stop(){
  if(inApp()){ window.AIFZAndroid.audio(window.__AIFZ_TOKEN,'stop',0); clearInterval(poll); poll=0; }
  else if(audio) audio.pause();
  at=-1; if(bar){ bar.remove(); bar=null; ui=null; } document.body.classList.remove('qplaying'); if(onChange) onChange();
}

/* ---------- the bar that stays while you move about ---------- */
const clock=s=>{s=Math.max(0,Math.round(s||0));return Math.floor(s/60)+':'+('0'+(s%60)).slice(-2);};
function ensureBar(){
  if(bar) return;
  const b=(cls,label,text,fn)=>h('button',{type:'button',class:'qb '+cls,'aria-label':T(label),title:T(label),onclick:fn},text);
  ui={title:h('a',{class:'qtitle2',href:'#/listen'}),time:h('span',{class:'qtime'}),play:b('play','Play','▶',toggle),rate:b('rate','Reading speed','1×',faster)};
  bar=h('div',{class:'lbar',role:'region','aria-label':T('Listen')},[h('div',{class:'qinfo'},[ui.title,ui.time]),
    h('div',{class:'qbtns'},[b('','Back 15 seconds','↺',()=>seek(-15)),b('','Previous','⏮',()=>step(-1)),ui.play,b('','Next','⏭',()=>step(1)),ui.rate,b('','Stop and close','✕',stop)])]);
  document.body.appendChild(bar); document.body.classList.add('qplaying');
}
function paint(){
  if(!ui) return;
  const x=list[at];
  ui.title.textContent=x?x.title:'';
  const pos=inApp()?(state.pos||0)/1000:(audio?audio.currentTime:0), dur=inApp()?(state.dur||0)/1000:(audio&&isFinite(audio.duration)?audio.duration:(x?x.dur:0));
  ui.time.textContent=(inApp()&&state.loading)?T('Loading…'):clock(pos)+' / '+clock(dur||(x&&x.dur));
  ui.play.textContent=playing()?'⏸':'▶'; ui.play.setAttribute('aria-label',T(playing()?'Pause':'Play'));
  ui.rate.textContent=rate+'×';
}

/* ---------- the page: #/listen ---------- */
function page(){
  const w=h('div',{class:'wrap'});
  w.appendChild(h('header',{class:'phead'},[h('div',{class:'eyebrow'},h('span',{},T('Hands-free'))),h('h1',{},T('Listen')),
    h('p',{},T('Your route read aloud: each story, then its chapter. Press play once and it carries on by itself. Questions pause for a moment so you can think, then give the answer.'))]));
  const body=h('div'); w.appendChild(body);
  body.appendChild(h('p',{class:'dim'},T('Looking for recordings…')));
  load().then(()=>{
    body.innerHTML='';
    const q=queue(), ready=q.filter(x=>x.ok);
    if(!ready.length){ body.appendChild(h('div',{class:'callout'},[h('p',{},T('Nothing is recorded yet. The recordings are made overnight, a few chapters at a time.'))])); return; }
    const last=get().id, resume=ready.find(x=>x.id===last)||ready[0];
    const hours=ready.reduce((a,x)=>a+x.dur,0)/3600;
    body.appendChild(h('button',{class:'primary big qbig',type:'button',onclick:()=>{ start(resume.id); draw(); }},[last?T('Carry on:')+' ':T('Start:')+' ',resume.title]));
    body.appendChild(h('p',{class:'dim small'},T('{n} of {t} parts recorded').replace('{n}',ready.length).replace('{t}',q.length)+' · '+hours.toFixed(1)+' h'));
    if(inApp()){
      const week=(q.find(x=>x.id===resume.id)||{}).week, these=ready.filter(x=>x.week===week);
      const msg=h('span',{class:'dim small',role:'status'});
      body.appendChild(h('p',{},[h('button',{class:'sm',type:'button',onclick:()=>{ window.AIFZAndroid.download(window.__AIFZ_TOKEN,JSON.stringify(these.map(x=>({url:x.url,name:x.name}))));
        msg.textContent=' '+T('Downloading in the background. Stay on Wi-Fi for a few minutes.'); }},T('Download week {w} for offline').replace('{w}',week)),msg]));
    }
    /* one fold a week: the week you are in is open */
    const ulAll=h('div',{class:'qlist'}), seen={}; let ul=null, wk=null;
    const draw=()=>{ ulAll.innerHTML=''; wk=null; const now=(q.find(x=>x.id===(at>=0&&list[at]?list[at].id:resume.id))||{}).week;
      q.forEach(x=>{ if(x.week!==wk){ wk=x.week; const w0=wk, inWeek=q.filter(y=>y.week===w0), rec=inWeek.filter(y=>y.ok).length;
          ul=h('ol'); const d=h('details',{class:'qweek'},[h('summary',{},[h('span',{class:'qwk'},T('Week')+' '+wk),h('span',{class:'dim small'},T('{n} of {t} parts recorded').replace('{n}',rec).replace('{t}',inWeek.length))]),ul]);
          d.open=w0 in seen?seen[w0]:w0===now; d.firstElementChild.addEventListener('click',()=>{ seen[w0]=!d.open; }); d.addEventListener('toggle',()=>{ if(d.isConnected) seen[w0]=d.open; }); ulAll.appendChild(d); }
        const on=at>=0&&list[at]&&list[at].id===x.id;
        ul.appendChild(h('li',{class:'qrow'+(on?' on':'')+(x.ok?'':' off')},x.ok
          ?h('button',{type:'button',onclick:()=>{ start(x.id); draw(); }},[h('span',{class:'qic','aria-hidden':'true'},on&&playing()?'⏸':'▶'),h('span',{},x.title),h('span',{class:'dim small'},Math.max(1,Math.round(x.dur/60))+' min')])
          :h('div',{},[h('span',{class:'qic'},'·'),h('span',{},x.title),h('span',{class:'dim small'},T('not recorded yet'))]))); });
    };
    onChange=()=>{ if(w.isConnected) draw(); };
    draw(); body.appendChild(ulAll);
  });
  return w;
}
/* a Listen button for one chapter: it opens the player at that part */
function button(id){
  const b=h('button',{type:'button',class:'sm qhear',hidden:'hidden'},T('Listen to this chapter'));
  load().then(()=>{ const x=queue().find(q=>q.id===id); if(x&&x.ok){ b.hidden=false; b.addEventListener('click',()=>start(id)); } });
  return b;
}
window.PLAYER={page,button,start:id=>load().then(()=>start(id)),queue,load};
if(inApp()){ try{ const s=JSON.parse(window.AIFZAndroid.audioState()||'{}'); if(s.index>=0&&s.playing) load().then(()=>{ list=playable(); ensureBar(); tick(); poll=setInterval(tick,1000); }); }catch(e){} }
})();
