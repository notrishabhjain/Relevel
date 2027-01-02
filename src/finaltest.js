/* The final test (#/practice/exam): one question on every skill and six that
   need several skills at once, mixed, with nothing marked until the end.

   It can be left and picked up again. The result lists the weakest areas, a
   pass is 80%, and the certificate needs one (src/data/cert.mjs). A new test
   waits a day, because the answers are shown at the end of this one. */
window.FINALTEST = (function(){
'use strict';
const h=window.DOM.h;
const T=s=>(window.T?window.T(s):s);
const S=()=>window.STORE.S, save=()=>window.STORE.save();
const E=()=>window.ENG, C=()=>window.CERT;
const WAIT=20*3600000;
const ft=()=>{ const s=S(); return s.ft=s.ft||{}; };
const need=of=>Math.ceil(of*C().testPass-1e-9);
const head=text=>h('header',{class:'phead'},[h('div',{class:'eyebrow'},[h('span',{text:T('Practise')})]),h('h1',{text:T('Final test')}),h('p',{text})]);
const redraw=()=>window.dispatchEvent(new HashChangeEvent('hashchange'));

function start(){
  const ids=E().buildSession(S(),'exam',{}).map(i=>i.id);
  ft().run={at:Date.now(),ids,ans:{}}; save(); redraw();
}
function finish(){
  const f=ft(), run=f.run, st=S(), rows=run.ids.map(id=>E().byItem[id]).filter(Boolean), at=Date.now();
  const res=rows.map(it=>{ const a=run.ans[it.id], given=a!==undefined;
    return {i:it.id, sk:it.sk, also:it.also||undefined, k:E().submit(st,it,given?a:null,null,0,null,at)?1:0}; });
  const right=res.filter(r=>r.k).length, of=res.length, out={at,right,of,pass:right>=need(of),res};
  f.last=out; delete f.run;
  if(!f.best||right/of>f.best.right/f.best.of) f.best={at,right,of};
  st.sess.push({t:at,mode:'exam',n:of,ok:right,ms:at-run.at});
  save(); if(window.updateProgress) window.updateProgress(); if(window.REWARDS) window.REWARDS.check();
  redraw();
}

function question(w){
  const run=ft().run, ids=run.ids.filter(id=>E().byItem[id]), i=ids.findIndex(id=>run.ans[id]===undefined);
  const left=i<0?0:ids.filter(id=>run.ans[id]===undefined).length;
  w.appendChild(h('div',{class:'qhead'},[h('span',{class:'qcount',text:(ids.length-left)+' / '+ids.length}),h('span',{class:'qtitle',text:T('Final test')}),
    h('a',{class:'sm',href:'#/practice',text:T('Pause')})]));
  w.appendChild(h('div',{class:'qbar'},[h('i',{style:'width:'+((ids.length-left)*100/ids.length)+'%'})]));
  const stage=h('div',{class:'stage'}); w.appendChild(stage);
  if(i<0){
    stage.append(h('h2',{text:T('That was the last question')}),h('p',{text:T('See your result now. Every answer is then shown with its reason.')}),
      h('button',{class:'primary big',type:'button',onclick:finish},T('See my result')));
    return;
  }
  const it=E().byItem[ids[i]];
  stage.appendChild(window.VIEWS.questionCard(it,{exam:true,onExam:r=>{ run.ans[it.id]=r; save(); redraw(); window.scrollTo(0,0); }}));
  stage.appendChild(h('button',{class:'sm',type:'button',onclick:()=>{ run.ans[it.id]=null; save(); redraw(); }},T('I do not know this one')));
  stage.appendChild(h('p',{class:'dim small',text:T('Your answers are saved as you go. You can stop and come back.')}));
}

function result(w){
  const r=ft().last, eng=E(), doms=window.DOMAINS.map(d=>{ const x=r.res.filter(a=>(eng.SK[a.sk]||{}).d===d.id); return {d,n:x.length,ok:x.filter(a=>a.k).length}; }).filter(x=>x.n);
  const weak=doms.slice().sort((a,b)=>a.ok/a.n-b.ok/b.n).filter(x=>x.ok<x.n).slice(0,3);
  w.appendChild(h('section',{class:'card ftres'},[
    h('span',{class:'pill '+(r.pass?'ok':'red'),text:r.pass?T('Passed'):T('Not yet')}),
    h('h2',{text:r.right+' / '+r.of}),
    h('p',{text:r.pass?T('You passed the final test. It counts towards your certificate.'):T('The pass mark is {n} right. Work on the areas below, then take a new test.').replace('{n}',need(r.of))})]));
  if(weak.length) w.append(h('h2',{class:'sec',text:T('Your weakest areas')}),h('div',{class:'chips'},weak.map(x=>h('a',{class:'chip',href:'#/practice/domain/'+x.d.id,text:T(x.d.name)+' '+x.ok+'/'+x.n}))));
  const miss=r.res.filter(a=>!a.k).map(a=>eng.byItem[a.i]).filter(Boolean);
  if(miss.length) w.appendChild(h('details',{class:'card'},[h('summary',{text:T('What you missed, with the reasons')+' ('+miss.length+')'}),
    ...miss.map(it=>h('div',{class:'ftmiss'},[h('div',{class:'qstem qsm',html:T(it.stem)}),
      h('p',{},[h('b',{text:T('Answer')+': '}),h('span',{html:answerOf(it)})]),h('p',{class:'dim',html:T(it.why||'')})]))]));
}
const answerOf=it=>it.type==='mcq'?T(it.opts[it.ans]):it.type==='multi'?it.ans.map(i=>T(it.opts[i])).join('; '):it.type==='order'?it.ans.map(i=>T(it.opts[i])).join(' → '):
  it.type==='num'?it.ans[0]+' '+((it.opts||[])[0]||''):String(it.ans[0]);

function page(){
  const w=h('div',{class:'wrap finaltest'}), f=ft();
  if(f.run){ question(w); return w; }
  const n=E().buildSession(S(),'exam',{}).length, wait=f.last?f.last.at+WAIT-Date.now():0;
  w.appendChild(head(T('{n} mixed questions: one on every skill, then some that need several skills at once. Nothing is marked until the end.').replace('{n}',n)));
  if(f.last) result(w);
  const box=h('section',{class:'card'},[h('ul',{},[
    T('You need 80% to pass: {n} right.').replace('{n}',need(n)),
    T('No hints and no second tries. “I do not know” is an honest answer.'),
    T('You can pause and carry on later, on any device.'),
    T('Questions you miss lower those skills and come back for review.')].map(x=>h('li',{text:x})))]);
  if(wait>0) box.appendChild(h('p',{role:'status',text:T('You have just seen these answers, so a new test opens in {n} hours.').replace('{n}',Math.ceil(wait/3600000))}));
  else box.appendChild(h('button',{class:'primary big',type:'button',onclick:start},f.last?T('Take a new test'):T('Start the final test')));
  w.appendChild(box);
  return w;
}
return {page};
})();
