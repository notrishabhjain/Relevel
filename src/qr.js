/* A small QR code maker (Dec 2026), so the certificate carries its own check.
   Byte mode, error correction level M, versions 1 to 10 (up to 213 bytes),
   drawn as one SVG path. No network and no library, so it works offline and in
   a printed PDF. Checked against an independent reader in tools/qr-test.mjs. */
window.QR = (function(){
/* per version: [total data codewords, ec codewords per block, blocks] at level M */
const M=[null,[16,10,1],[28,16,1],[44,26,1],[64,18,2],[86,24,2],[108,16,4],[124,18,4],[154,22,4],[182,22,5],[216,26,5]];
const ALIGN=[null,[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50]];
const EXP=[],LOG=[]; let x=1; for(let i=0;i<255;i++){ EXP[i]=x; LOG[x]=i; x<<=1; if(x&256) x^=0x11d; }
const mul=(a,b)=>a&&b?EXP[(LOG[a]+LOG[b])%255]:0;
function ecc(data,n){
  let g=[1]; for(let i=0;i<n;i++){ const h=new Array(g.length+1).fill(0); g.forEach((c,j)=>{ h[j]^=c; h[j+1]^=mul(c,EXP[i]); }); g=h; }
  const r=data.concat(new Array(n).fill(0));
  for(let i=0;i<data.length;i++){ const f=r[i]; if(f) for(let j=0;j<g.length;j++) r[i+j]^=mul(g[j],f); }
  return r.slice(data.length);
}
function matrix(text){
  const bytes=Array.from(new TextEncoder().encode(text));
  let v=1; while(v<=10 && bytes.length+(v<10?2:3)>M[v][0]) v++;
  if(v>10) throw new Error('too long for a QR code');
  const [total,ecn,blocks]=M[v], bits=[];
  const put=(val,n)=>{ for(let i=n-1;i>=0;i--) bits.push(val>>i&1); };
  put(4,4); put(bytes.length,v<10?8:16); bytes.forEach(b=>put(b,8));
  put(0,Math.min(4,total*8-bits.length)); while(bits.length%8) bits.push(0);
  const cw=[]; for(let i=0;i<bits.length;i+=8) cw.push(parseInt(bits.slice(i,i+8).join(''),2));
  for(let p=0xec;cw.length<total;p^=0xfd) cw.push(p);
  /* split into blocks: the later blocks carry one more codeword when it does not divide */
  const short=Math.floor(total/blocks), longN=total%blocks, D=[],E=[]; let at=0;
  for(let b=0;b<blocks;b++){ const n=short+(b>=blocks-longN?1:0), d=cw.slice(at,at+n); at+=n; D.push(d); E.push(ecc(d,ecn)); }
  const out=[]; for(let i=0;i<=short;i++) D.forEach(d=>{ if(i<d.length) out.push(d[i]); });
  for(let i=0;i<ecn;i++) E.forEach(e=>out.push(e[i]));
  /* the fixed patterns */
  const n=17+4*v, m=Array.from({length:n},()=>new Array(n).fill(0)), f=Array.from({length:n},()=>new Array(n).fill(false));
  const set=(r,c,d)=>{ if(r>=0&&c>=0&&r<n&&c<n){ m[r][c]=d?1:0; f[r][c]=true; } };
  for(let i=0;i<n;i++){ set(6,i,i%2===0); set(i,6,i%2===0); }
  [[3,3],[3,n-4],[n-4,3]].forEach(([r,c])=>{ for(let a=-4;a<=4;a++) for(let b=-4;b<=4;b++){ const d=Math.max(Math.abs(a),Math.abs(b)); set(r+a,c+b,d!==2&&d!==4); } });
  const A=ALIGN[v], last=A.length-1;
  A.forEach((r,i)=>A.forEach((c,j)=>{ if((i===0&&j===0)||(i===0&&j===last)||(i===last&&j===0)) return;
    for(let a=-2;a<=2;a++) for(let b=-2;b<=2;b++) set(r+a,c+b,Math.max(Math.abs(a),Math.abs(b))!==1); }));
  const format=mask=>{ let d=mask, r=d; for(let i=0;i<10;i++) r=r<<1^(r>>9)*0x537; const b=(d<<10|r)^0x5412, bit=i=>b>>i&1;   // level M is 00
    for(let i=0;i<=5;i++) set(i,8,bit(i)); set(7,8,bit(6)); set(8,8,bit(7)); set(8,7,bit(8)); for(let i=9;i<15;i++) set(8,14-i,bit(i));
    for(let i=0;i<8;i++) set(8,n-1-i,bit(i)); for(let i=8;i<15;i++) set(n-15+i,8,bit(i)); set(n-8,8,1); };
  format(0);
  if(v>=7){ let r=v; for(let i=0;i<12;i++) r=r<<1^(r>>11)*0x1f25; const b=v<<12|r;
    for(let i=0;i<18;i++){ const a=n-11+i%3, c=Math.floor(i/3); set(a,c,b>>i&1); set(c,a,b>>i&1); } }
  /* the data, in its zigzag */
  let k=0; for(let right=n-1;right>=1;right-=2){ if(right===6) right=5;
    for(let q=0;q<n;q++) for(let j=0;j<2;j++){ const c=right-j, up=((right+1)&2)===0, r=up?n-1-q:q;
      if(!f[r][c]&&k<out.length*8){ m[r][c]=out[k>>3]>>(7-(k&7))&1; k++; } } }
  const MASK=[(r,c)=>(r+c)%2===0,r=>r%2===0,(r,c)=>c%3===0,(r,c)=>(r+c)%3===0,(r,c)=>(Math.floor(r/2)+Math.floor(c/3))%2===0,
    (r,c)=>r*c%2+r*c%3===0,(r,c)=>(r*c%2+r*c%3)%2===0,(r,c)=>((r+c)%2+r*c%3)%2===0];
  const flip=k=>{ for(let r=0;r<n;r++) for(let c=0;c<n;c++) if(!f[r][c]&&MASK[k](r,c)) m[r][c]^=1; };
  const score=()=>{ let s=0,dark=0; const line=a=>{ let run=1; for(let i=1;i<=n;i++){ if(i<n&&a[i]===a[i-1]) run++; else { if(run>=5) s+=run-2; run=1; } }
      const t=a.join(''); for(const p of ['10111010000','00001011101']) for(let i=t.indexOf(p);i>=0;i=t.indexOf(p,i+1)) s+=40; };
    for(let i=0;i<n;i++){ line(m[i]); line(m.map(r=>r[i])); }
    for(let r=0;r<n;r++) for(let c=0;c<n;c++){ dark+=m[r][c]; if(r&&c&&m[r][c]===m[r-1][c]&&m[r][c]===m[r][c-1]&&m[r][c]===m[r-1][c-1]) s+=3; }
    return s+Math.floor(Math.abs(dark*20-n*n*10)/(n*n))*10; };
  let best=0,low=Infinity; for(let i=0;i<8;i++){ flip(i); format(i); const s=score(); if(s<low){ low=s; best=i; } flip(i); }
  flip(best); format(best);
  return m;
}
/* the SVG has the quiet zone of four modules a reader needs, and its own white */
function svg(text,label){
  const m=matrix(text), n=m.length, s=n+8; let d='';
  m.forEach((row,r)=>row.forEach((v,c)=>{ if(v) d+='M'+(c+4)+' '+(r+4)+'h1v1h-1z'; }));
  return '<svg class="qr" viewBox="0 0 '+s+' '+s+'" role="img" aria-label="'+String(label||'QR code').replace(/[<>"&]/g,'')+'" shape-rendering="crispEdges"><rect width="'+s+'" height="'+s+'" fill="#fff"/><path d="'+d+'" fill="#0B1B2E"/></svg>';
}
return { matrix, svg };
})();
