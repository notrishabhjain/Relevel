/* ---------------- the look ----------------
   Colour, text size, spacing, light or dark, and calmer reading, chosen by the person
   (the design system's part "Look and reading settings"). Kept on this device, used by
   the course, the book, the plan and the worksheet, and set before a page is drawn
   (window.rjLook, src/shell.mjs). */
function pageLook(){
  const now=()=>({...(window.rjLook?window.rjLook():{}),theme:document.documentElement.getAttribute('data-theme')==='dark'?'dark':''});
  const said=h('p',{class:'dim small',role:'status'});
  const set=(k,v)=>{ if(k==='theme') window.rjTheme(v||'light'); else window.rjLook({[k]:v}); applyTheme(); };
  const one=(k,legend,opts)=>h('fieldset',{class:'rj-field'},[h('legend',{text:T(legend)}),
    h('div',{class:'rj-options'},opts.map(([v,l,dot])=>{
      const i=h('input',{type:'radio',name:'look-'+k,value:v,'data-pref':k,onchange:()=>{ set(k,v); said.textContent=T('Saved on this device.'); }}); i.checked=(now()[k]||'')===v;
      return h('label',{},[i,dot?h('i',{class:'rj-dot-'+dot}):null,T(l)]); }))]);
  const sw=(k,v,l)=>{ const i=h('input',{type:'checkbox',role:'switch',value:v,'data-pref':k,onchange:()=>{ set(k,i.checked?v:''); said.textContent=T('Saved on this device.'); }}); i.checked=now()[k]===v;
    return h('label',{class:'rj-switch'},[h('span',{text:T(l)}),i]); };
  const form=h('form',{class:'rj-stack rj-prefs',onsubmit:e=>e.preventDefault()},[
    one('colour','Colour',[['','Plum','plum'],['indigo','Indigo','indigo'],['blue','Blue','blue'],['teal','Teal','teal'],['green','Green','green'],['graphite','Graphite','graphite']]),
    one('theme','Light or dark',[['','Light'],['dark','Dark']]),
    one('text','Text size',[['small','Small'],['','Medium'],['large','Large'],['xlarge','Extra large']]),
    one('space','Spacing',[['','Compact'],['roomy','Roomy']]),
    h('fieldset',{class:'rj-field'},[h('legend',{text:T('Calmer reading')}),
      sw('spacing','wide','More space between letters and lines'),sw('contrast','more','Stronger contrast'),
      sw('links','line','Underline every link'),sw('motion','off','No movement')]),
    h('button',{type:'button',class:'lookreset',onclick:()=>{ window.rjTheme('light');
      window.rjLook({colour:'',text:'',space:'',spacing:'',contrast:'',links:'',motion:''}); applyTheme();
      form.querySelectorAll('[data-pref]').forEach(i=>{ i.checked=i.type==='radio'&&i.value===''; }); said.textContent=T('Back to the usual look.'); },text:T('Back to the usual look')}),
    said]);
  return h('div',{class:'wrap'},[h('header',{class:'phead'},[h('h1',{text:T('Look')}),
    h('p',{text:T('Choose what is easiest for you to read. It changes at once, everywhere in the course, the book, the plan and the worksheet, and stays on this device.')})]),
    h('section',{class:'part'},form)]);
}
