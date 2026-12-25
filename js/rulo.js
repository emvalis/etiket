/* ── Rulo önizleme (Postek) · dikey ── */
function gearPath(r0,r1,n){let d='';const st=2*Math.PI/n,P=(r,a)=>`${(r*Math.cos(a)).toFixed(2)} ${(r*Math.sin(a)).toFixed(2)}`;for(let k=0;k<n;k++){const a=k*st;d+=(k?'L':'M')+P(r0,a-st*.3)+'L'+P(r1,a-st*.16)+'L'+P(r1,a+st*.16)+'L'+P(r0,a+st*.3)}return d+'Z'}
const GEAR_SVG=`<svg viewBox="-20 -20 40 40" width="40" height="40"><path d="${gearPath(14.5,18.5,12)}" fill="#8d97b3" stroke="#5d6785" stroke-width="1"/><circle r="10" fill="#a9b2cb" stroke="#5d6785"/><path d="M0 -9V-4M7.8 4.5 3.5 2M-7.8 4.5-3.5 2" stroke="#3a4160" stroke-width="1.6" stroke-linecap="round"/><circle r="2.6" fill="#3a4160"/><circle cy="-6.6" r="1.5" fill="#f0b429"/></svg>`;
const DISC_SVG=`<svg viewBox="-50 -50 100 100" width="100" height="100"><circle r="49" fill="#f3f5fa" stroke="#b3bdd2"/>${[46,42,38,34,30,26].map(r=>`<circle r="${r}" fill="none" stroke="rgba(110,122,155,.35)"/>`).join('')}<path d="M0 -46V-22M39.8 23 19 11.5M-39.8 23-19 11.5" stroke="#fff" stroke-width="2.4" opacity=".9"/><circle r="19" fill="#c9a46a" stroke="#9a7b45"/><circle r="10" style="fill:var(--pv)" stroke="#9a7b45"/><path d="M0 -19V-14M16.5 9.5 12 7M-16.5 9.5-12 7" stroke="#7a5d2e" stroke-width="2"/><circle cy="-40" r="3" fill="#f0b429"/></svg>`;
function renderRoll(w){
  const av=$('#pv').clientWidth-(innerWidth<700?24:64);if(av<=0)return;
  const wide=av>=760,c=CFG2,N=Math.max(1,ITEMS.length),i=Math.max(0,Math.min(S.page,N-1));
  const lwp=Math.min(av*(wide?.62:.86),520),sc=lwp/(c.labelW*MM),lhp=c.labelH*MM*sc,gap=3*MM*sc,pitch=lhp+gap,pad=3*MM*sc,bandW=lwp+2*pad,H=Math.round(lhp*2.25),bx=(av-bandW)/2,y0=(H-lhp)/2;
  const sig=JSON.stringify([ITEMS.map(x=>x.k+x.v),S.ov,c,S.pt,S.mudur,S.yil,Math.round(av),!!LOGO_BW,document.fonts.check('700 12px Nunito')]);
  w.classList.add('rm');let st=w.querySelector('.rollst');
  if(!st||st.dataset.sig!==sig){
    w.innerHTML='';w.style.width=av+'px';w.style.height=H+'px';
    st=document.createElement('div');st.className='rollst';st.dataset.sig=sig;st._els=new Map();
    const gy=[H/2-lhp/2+14,H/2+lhp/2-14].map(y=>y-20),gl=bx-34,gr=bx+bandW-6;
    st.innerHTML=(wide?`<div class="rs-disc" data-s="l" style="left:${bx-98}px;top:${H-120}px;transform-origin:100% 50%">${DISC_SVG}</div><div class="rs-disc" data-s="r" style="left:${bx+bandW-2}px;top:20px;transform-origin:0 50%">${DISC_SVG}</div>`:'')+
    `<div class="rs-view" style="left:${bx}px;width:${bandW}px;height:${H}px"><div class="rs-band"></div><div class="rs-track"><div class="rs-ticks" style="top:-4000px;height:${N*pitch+8000}px"></div></div></div>`+
    gy.map(y=>`<div class="rs-gear" data-d="l" style="left:${gl}px;top:${y}px">${GEAR_SVG}</div><div class="rs-gear" data-d="r" style="left:${gr}px;top:${y}px">${GEAR_SVG}</div>`).join('');
    w.appendChild(st);st._noAnim=true;
    st._vis=(ty,trav)=>{st.querySelector('.rs-track').style.transform=`translateY(${ty}px)`;
      const dl=st.querySelector('.rs-disc[data-s=l]'),dr=st.querySelector('.rs-disc[data-s=r]');
      if(dl)dl.firstChild.style.transform=`rotate(${-trav/40*57.3}deg)`;if(dr)dr.firstChild.style.transform=`rotate(${trav/40*57.3}deg)`;
      st.querySelectorAll('.rs-gear').forEach(g=>g.style.transform=`rotate(${(g.dataset.d==='l'?-1:1)*trav/18*57.3}deg)`)};
    let ys=0,drag=false,i0=0,mv=0,wt=0;
    st.addEventListener('pointerdown',e=>{if(e.button>0)return;drag=true;mv=0;ys=e.clientY;i0=Math.max(0,Math.min(S.page,N-1));st.classList.add('drag');try{st.setPointerCapture(e.pointerId)}catch(x){}});
    st.addEventListener('pointermove',e=>{if(!drag)return;const dy=e.clientY-ys;mv=Math.max(mv,Math.abs(dy));st._vis(y0-i0*pitch+dy,i0*pitch-dy)});
    const end=e=>{if(!drag)return;drag=false;st.classList.remove('drag');const dy=e.clientY-ys;let t=Math.round((i0*pitch-dy)/pitch);
      if(mv<=6){const l=document.elementFromPoint(e.clientX,e.clientY),b=l&&l.closest&&l.closest('.rs-lb');if(b)t=+b.dataset.k}
      else if(t===i0&&mv>28)t=i0+(dy<0?1:-1);
      t=Math.max(0,Math.min(N-1,t));S.page=t;render()};
    st.addEventListener('pointerup',end);st.addEventListener('pointercancel',end);
    st.addEventListener('wheel',e=>{if(N<2)return;e.preventDefault();const n=Date.now();if(n-wt<420)return;wt=n;const t=Math.max(0,Math.min(N-1,S.page+(e.deltaY>0?1:-1)));if(t!==S.page){S.page=t;render()}},{passive:false});
  }
  const track=st.querySelector('.rs-track'),els=st._els;
  for(let k=Math.max(0,i-4);k<=Math.min(N-1,i+4);k++)if(!els.has(k)){
    const wr=document.createElement('div');wr.className='rs-lb';wr.dataset.k=k;wr.style.cssText=`left:${pad}px;top:${k*pitch}px;width:${lwp}px;height:${lhp}px;border-radius:${2*MM*sc}px`;
    const lb=buildLabel(ITEMS[k]||null,c,S.pt,true,false,S.ov['p'+k]);lb.style.transform=`scale(${sc})`;wr.appendChild(lb);track.appendChild(wr);els.set(k,wr)}
  for(const [k,e] of els){if(Math.abs(k-i)>6){e.remove();els.delete(k)}else e.classList.toggle('cur',k===i)}
  const frac=N>1?i/(N-1):.5,dl=st.querySelector('.rs-disc[data-s=l]'),dr=st.querySelector('.rs-disc[data-s=r]');
  if(dl)dl.style.transform=`scale(${(22+28*frac)/50})`;if(dr)dr.style.transform=`scale(${(22+28*(1-frac))/50})`;
  if(st._noAnim){st.classList.add('noanim');st._vis(y0-i*pitch,i*pitch);void st.offsetWidth;st.classList.remove('noanim');st._noAnim=false}else st._vis(y0-i*pitch,i*pitch);
}
