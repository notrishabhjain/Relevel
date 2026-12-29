/* Engine: routing, rendering, persistence, and the stateful instruments
   (notebook, prediction ledger, red-mark map, glossary drill, system card). */
(function(){
const h=(t,a,c)=>{const e=document.createElement(t);
  if(a)for(const k in a){if(k==='html')e.innerHTML=a[k];else if(k==='text')e.textContent=a[k];
    else if(k.startsWith('on'))e.addEventListener(k.slice(2),a[k]);else if(a[k]!=null)e.setAttribute(k,a[k]);}
  if(c)(Array.isArray(c)?c:[c]).forEach(x=>{if(x)e.appendChild(typeof x==='string'?document.createTextNode(x):x);});
  return e;};
const $=(s,r)=>(r||document).querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));

/* Parts are data, so the numeral has to be computed rather than looked up in a
   list of three. */
const ROMAN=n=>['','I','II','III','IV','V','VI','VII','VIII','IX','X'][n]||String(n);
/* A part is looked up by its number, never by its position: the playbook's two
   lettered tracks sit either side of Parts I–V, so position and number no
   longer agree. A track is named "Track A", a part "Part III". */
const partOf=n=>(window.PARTS||[]).find(p=>p.n===n)||{};
const partName=n=>{const p=partOf(n);return (p.track?'Track ':'Part ')+(p.label||ROMAN(n));};
const partLabel=p=>(p.track?'Track ':'Part ')+(p.label||ROMAN(p.n));
const fmtMin=c=>c.minutes>=120?'~'+Math.round(c.minutes/60)+' h':'~'+c.minutes+' min';
/* "Your first API call: how a model answers" -> "Your first API call". The full
   title is on the chapter page and in the tooltip; the sidebar only needs the
   short name to find a place in a list of sixty-five. */
const shortTitle=t=>{const i=t.indexOf(':');return i>0?t.slice(0,i):t;};

/* Rebuilt from whatever content was loaded, before the first render. */
let CH=[];
const byId={};
let IDX=null;                     // command palette index, rebuilt with content
/* Chapter number to chapter id. Links used to be built as 'ch'+num, which
   only works while every id happens to be its number — it stopped being true
   the moment chapters were split (1.5 lives at ch15b, not ch1.5) and stopped
   again for Part V, where fourteen chapters carry the book's own ids. A link
   to a chapter that does not exist renders as a chip that goes nowhere, and
   nothing reports it. */
const byNum={};
/* Reading order, by position. Chapter numbers stopped being arithmetic when the
   playbook added A1–A8 before Chapter 1 and B1–B8 after Chapter 34, so "does
   this come before that" is answered by where a chapter sits, not by its
   number. */
const ORDER={};
const chHref=n=>byNum[n]?'#/ch/'+byNum[n].id:null;
window.CHHREF=chHref;
function bindContent(){
  CH = window.CHAPTERS ||
       (window.PARTS||[]).reduce((a,p)=>a.concat(window['PART'+p.n]||[]),[]);
  Object.keys(byId).forEach(k=>delete byId[k]);
  Object.keys(byNum).forEach(k=>delete byNum[k]);
  Object.keys(ORDER).forEach(k=>delete ORDER[k]);
  CH.forEach((c,i)=>{byId[c.id]=c; byNum[c.num]=c; ORDER[c.id]=i;});
  if(window.ENG && window.ENG.reinit) window.ENG.reinit();
  IDX=null;                       // command palette index is content-derived
}
bindContent();
window.BIND_CONTENT=bindContent;

