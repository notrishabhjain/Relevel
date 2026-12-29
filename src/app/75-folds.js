/* ---------------- long pages, one part at a time ----------------
   A page that is a list of large parts shows the list first: each part is a fold
   with its own heading, and opens where it stands. The parts keep their ids and
   their content, so links, search and saved work find them as before. A fold you
   opened stays open when the page draws itself again. */
const FOLDS={
  exercises:['.excard','.exhead'],processes:['.proccard','.prochead'],labs:['.lab','.labhead'],
  templates:['.tplsec','.parthead'],new:['.nwchap'],
  evidence:['section.part','.parthead',1],setup:['section.part','.parthead',1],appendix:['section.part','.parthead',1],
  data:['section.part','.parthead',1],install:['section.part','.parthead',1],later:['section.part','.parthead',1],
  rewards:['h2'],aigp:['.aigpdom']};
const foldOpen={};
function foldPage(key,sub,node){
  const f=FOLDS[key]; if(!f||sub||!node.querySelectorAll) return;
  [...node.querySelectorAll(f[0])].forEach((el,i)=>{
    if(el.parentElement.closest(f[0])||el.closest('details')) return;
    const byHeading=el.tagName==='H2', head=byHeading?el:f[1]?el.querySelector(':scope>'+f[1]):el.firstElementChild;
    if(!head) return;
    const rest=[];
    for(let n=head.nextSibling;n&&!(byHeading&&n.tagName==='H2');n=n.nextSibling) rest.push(n);
    if(!rest.length) return;
    /* what can be pressed in the heading moves into the part: a heading that opens cannot hold another control */
    const links=[...head.querySelectorAll('a,button')]; if(links.length) rest.unshift(h('div',{class:'foldlinks'},links));
    const id=key+'|'+(el.id||i), d=h('details',{class:'sfold'});
    head.before(d);
    d.append(h('summary',{},[head,h('span',{class:'sfoldmark','aria-hidden':'true'})]),h('div',{class:'sfoldbody'},rest));
    d.open=id in foldOpen?foldOpen[id]:!!f[2]&&i===0;
    /* noted on the tap itself: 'toggle' comes a moment later, and the page may have been drawn again by then */
    d.firstElementChild.addEventListener('click',e=>{ if(!e.defaultPrevented) foldOpen[id]=!d.open; });
    d.addEventListener('toggle',()=>{ if(!d.isConnected) return; foldOpen[id]=d.open; if(d.open) window.dispatchEvent(new Event('resize')); });
  });
}
/* What every page gets once it is drawn: labels in sentence case whatever the data has, a
   spoken name for a field whose label only stands beside it, table heads that say what they
   head, and heading levels without a gap for people who move by headings. */
function tidyPage(node){
  node.querySelectorAll('.stat .l,.ctl label,.fields label,.sfold .small,.pill').forEach(e=>{
    const t=e.firstChild; if(t&&t.nodeType===3&&/^[a-z]/.test(t.data)) t.data=t.data[0].toUpperCase()+t.data.slice(1); });
  node.querySelectorAll('input:not([type=hidden]),select,textarea').forEach(e=>{
    if((e.labels&&[...e.labels].some(l=>l.textContent.trim()))||e.getAttribute('aria-label')||e.getAttribute('aria-labelledby')) return;
    const box=e.parentElement, l=box&&box.querySelector(':scope>label:not([for])'), p=e.previousElementSibling;
    const name=(l&&l.textContent.trim())||(p&&/^(LABEL|H\d|SPAN|B|STRONG|P)$/.test(p.tagName)&&p.textContent.trim().slice(0,80))||e.placeholder;
    if(name) e.setAttribute('aria-label',name); });
  node.querySelectorAll('thead th:not([scope])').forEach(t=>{ t.scope='col'; });
  let last=0;
  node.querySelectorAll('h1,h2,h3,h4,h5,h6').forEach(t=>{ const n=+t.tagName[1], at=Math.min(n,last+1); if(at<n) t.setAttribute('aria-level',at); last=at; });
}
/* a link into a part opens it, and whatever it stands in */
function openTo(el){
  const own=el.querySelector(':scope>details.sfold'); if(own) own.open=true;
  for(let a=el;a;a=a.parentElement) if(a.tagName==='DETAILS') a.open=true;
}
/* a printed page has no folds to open */
let foldPrint=[];
window.addEventListener('beforeprint',()=>{ foldPrint=[...document.querySelectorAll('#main details.sfold:not([open])')]; foldPrint.forEach(d=>{d.open=true;}); });
window.addEventListener('afterprint',()=>{ foldPrint.forEach(d=>{d.open=false;}); foldPrint=[]; });
