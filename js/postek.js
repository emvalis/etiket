/* ── POSTEK (90×40 mm etiket yazıcı) ── */
const DEF2={labelW:90,labelH:40,offX:0,offY:0,leftW:28,tmGap:9,valX:58,padR:6,dyM:1.7,dyE:-1.3,dyY:-2.4,fsM:14,fsE:20,fsY:20,borderOffset:1,fsM2:14,fsE2:20,fsY2:20,dots:'1',al:'r',al2:'c'};
let CFG2={...DEF2};try{const sv=JSON.parse(store.get('ebs_postek_settings','{}'));Object.assign(CFG2,sv);if(sv.dyM===undefined&&typeof sv.rowDy==='number'){CFG2.dyM=CFG2.dyE=CFG2.dyY=sv.rowDy}delete CFG2.rowDy}catch(e){}
if(CFG2.dyM===-2.5&&CFG2.dyE===-2.5&&CFG2.dyY===-2.5)Object.assign(CFG2,{dyM:1.7,dyE:-1.3,dyY:-2.4});
let swBusy=false;
const cvP=document.createElement('canvas').getContext('2d');
function fitPt(t,max,wmm,wt){const w=Math.max(4,wmm)*MM;let f=max;while(f>6){cvP.font=`${wt||700} ${f*96/72}px Nunito,sans-serif`;if(cvP.measureText(t).width<=w)break;f-=.5}return f}
function setPageCss(){const e=$('#pgst');if(e)e.textContent=S.dev==='postek'?`@page{size:${CFG2.labelW}mm ${CFG2.labelH}mm;margin:0}`:'@page{size:A4;margin:0}'}
function paintDev(){
  const p=S.dev==='postek';document.body.dataset.dev=S.dev;
  document.querySelectorAll('#dsw button').forEach(b=>b.classList.toggle('on',b.dataset.d===S.dev));
  document.querySelectorAll('#sgT button').forEach(b=>b.classList.toggle('on',b.dataset.p===S.pt));
  $('#tt').textContent=p?'Postek Etiket Basma':'Etiket Basma Sistemi';
  $('#ts').textContent=p?'Emvalis · Postek Q8/200 · 90 × 40 mm':'Emvalis · A4 · sayfada 24 etiket';
  document.title='Emvalis - '+(p?'Postek Etiket Basma':'Etiket Basma Sistemi');
  $('#ptH').textContent=S.pt==='basili'?'Etikette logo, müdürlük, yevmiye ve yıl başlıkları zaten basılı. Sadece değişken yazılar basılır.':'Boş etiket: logo, çerçeve ve başlıklar da basılır (A4’teki gibi).';
  setPageCss();
}
let LOGO_BW=null;
(function(){const im=new Image();im.onload=()=>{try{const w=im.naturalWidth,h=im.naturalHeight,cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,w,h);g.drawImage(im,0,0);const d=g.getImageData(0,0,w,h),a=d.data,cl=Math.max(1,Math.round(w/250));
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const p=(y*w+x)*4,r=a[p],gg=a[p+1],b=a[p+2],mx=Math.max(r,gg,b),mn=Math.min(r,gg,b),l=.299*r+.587*gg+.114*b;let k=255;if(mx-mn>45||l<160)k=0;else if(l<238)k=((((x/cl)|0)&1)||(((y/cl)|0)&1))?255:0;a[p]=a[p+1]=a[p+2]=k;a[p+3]=255}
  g.putImageData(d,0,0);LOGO_BW=cv.toDataURL('image/png');render()}catch(e){}};im.src=LOGO})();
function fitLines(t,max,wmm,hmm){
  const f1=fitPt(t,max,wmm);if(f1>=max*.72||!t.includes(' '))return{f:f1,l:[t]};
  const w=t.split(' ');let best=null;
  for(let k=1;k<w.length;k++){const a=w.slice(0,k).join(' '),b=w.slice(k).join(' '),f=Math.min(fitPt(a,max,wmm),fitPt(b,max,wmm),hmm*2.835/2.15);if(!best||f>best.f)best={f,l:[a,b]}}
  return best.f>f1*1.15?best:{f:f1,l:[t]};
}
function frameHTML(c,m,yev,yil,blank,ovr,nd){
  const W=c.labelW,bo=c.borderOffset,rh=(c.labelH-2*bo)/3,aw=W-bo-c.leftW-27,dt=c.dots==='1'&&!blank,al=c.al2==='r'?'right':'center';
  const row=(k,v,fs,mu,i)=>{const t=blank?'':(v||(nd?'':'—'));const fo=ovr&&+ovr['f'+i]>0?+ovr['f'+i]:fs,dx=ovr&&+ovr['x'+i]||0,dy=ovr&&+ovr['y'+i]||0,tr=(dx||dy)?`transform:translate(${dx}mm,${dy}mm);`:'';let h;
    if(t){const L=mu?fitLines(t,fo,aw,rh-1):{f:fitPt(t,fo,aw),l:[t]};h=`<span class="pvv${dt?' dt':''}" style="font-size:${L.f}pt;text-align:${al};${tr}">${L.l.map(esc).join('<br>')}</span>`}else h=`<span class="pvv${dt?' dt':''}" style="${tr}"></span>`;
    return `<div class="prw"><span class="pk">${k}</span>${h}</div>`};
  return `<div class="pfr" style="inset:${bo}mm"><div class="plg" style="width:${c.leftW-bo}mm"><img src="${LOGO_BW||LOGO}" alt=""></div><div class="prt">${row('Müd. :',m,c.fsM2,true,0)}${row('Yevmiye :',yev,c.fsE2,false,1)}${row('Yıl :',yil,c.fsY2,false,2)}</div></div>`;
}
function buildLabel(it,c,pt,int,fb,ovr){
  const el=document.createElement('div');el.className='plb';el.style.cssText=`--pw:${c.labelW}mm;--ph:${c.labelH}mm`;
  let yev='',yil=S.yil||(fb?String(new Date().getFullYear()):'');
  if(it){if(it.k==='date')yil=it.v;else yev=it.v}
  let m=(S.mudur||(fb?'TÜRKOĞLU TM':'')).trim();if(pt==='basili')m=m.replace(/\s+TM$/i,'');
  m=m.toLocaleUpperCase('tr');
  if(!(it&&it.k==='blank'))ovr=null;else el.classList.add('man');
  if(ovr){if(ovr.t1)yev=ovr.t1;if(ovr.t2)yil=ovr.t2}
  const nd=!!(it&&it.k==='blank'),W=c.labelW,rh=c.labelH/3;let h='';
  if(int&&pt==='basili')h+=`<div class="gh">${frameHTML(c,'','','',true)}</div>`;
  h+=`<div class="pin" style="transform:translate(${c.offX}mm,${c.offY}mm)">`;
  if(pt==='basili'){
    const vr=(i,t,l,r,fs,al,mu)=>{if(!t)return'';const fo=ovr&&+ovr['f'+i]>0?+ovr['f'+i]:fs,dx=ovr&&+ovr['x'+i]||0,oy=ovr&&+ovr['y'+i]||0;const L=mu?fitLines(t,fo,r-l-1,rh-1):{f:fitPt(t,fo,r-l-1,700),l:[t]};return `<div class="pv" style="left:${l+dx}mm;width:${r-l}mm;top:${i*rh+(+c['dy'+'MEY'[i]]||0)+oy}mm;height:${rh}mm;justify-content:${al==='c'?'center':'flex-end'};text-align:${al==='c'?'center':'right'};font-size:${L.f}pt"><span>${L.l.map(esc).join('<br>')}</span></div>`};
    h+=vr(0,m,c.leftW+1.5,W-c.tmGap,c.fsM,'c',true)+vr(1,yev,c.valX,W-c.padR,c.fsE,c.al)+vr(2,yil,c.valX,W-c.padR,c.fsY,c.al);
  }else if(ovr&&ovr.cv&&ovr.cv.length&&!ovr.q)h+=cvHTML(ovr.cv,[m,yev,yil]);else h+=frameHTML(c,m,yev,yil,false,ovr,nd);
  el.innerHTML=h+'</div>';return el;
}
async function switchDev(to){
  if(swBusy||to===S.dev)return;swBusy=true;SND.pop();
  const sw=$('#sw'),r0=($('#sw .rs-lb.cur')||sw).getBoundingClientRect(),reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const cap=d=>d==='postek'?['POSTEK','90 × 40 mm']:['A4','210 × 297 mm'];let box=null;
  if(r0.width>0&&!reduce){box=document.createElement('div');box.className='morph';box.style.cssText=`left:${r0.left}px;top:${r0.top}px;width:${r0.width}px;height:${r0.height}px`;const a=cap(S.dev),b=cap(to);box.innerHTML=`<span class="ma"><b>${a[0]}</b><small>${a[1]}</small></span><span class="mb"><b>${b[0]}</b><small>${b[1]}</small></span>`;document.body.appendChild(box);sw.style.visibility='hidden'}
  S.dev=to;S.page=0;paintDev();render();
  const tl=$('.ttl');tl.classList.remove('flip');void tl.offsetWidth;tl.classList.add('flip');
  if(box){
    const r1=(S.dev==='postek'&&$('#sw .rs-lb.cur')||sw).getBoundingClientRect(),D=800;
    box.querySelector('.ma').animate([{opacity:1},{opacity:1,offset:.3},{opacity:0,offset:.5},{opacity:0}],{duration:D,fill:'forwards'});
    box.querySelector('.mb').animate([{opacity:0},{opacity:0,offset:.5},{opacity:1,offset:.7},{opacity:1}],{duration:D,fill:'forwards'});
    try{await box.animate([{left:r0.left+'px',top:r0.top+'px',width:r0.width+'px',height:r0.height+'px',borderRadius:'2px'},{left:r1.left+'px',top:r1.top+'px',width:r1.width+'px',height:r1.height+'px',borderRadius:'6px'}],{duration:D,easing:'cubic-bezier(.65,0,.25,1)',fill:'forwards'}).finished}catch(e){}
    box.remove();sw.style.visibility='';sw.animate([{opacity:0,transform:'scale(.97)'},{opacity:1,transform:'none'}],{duration:260});
  }
  swBusy=false;
}
function pGuideHTML(mode){
  const n=ITEMS.length,bs=S.pt==='basili';
  return `<div class="dic">${ic('printer',26)}</div><h3>${mode==='help'?'Nasıl yazdırılır? · Postek':'Postek ile yazdırma'}</h3><p class="dm" style="margin-bottom:14px">${mode==='print'?`<b>${n}</b> etiket · `:''}${bs?'baskılı':'baskısız'} etiket</p>
  <ol class="psteps"><li style="--i:0"><span class="n">1</span><span><b>Yazıcı seçiminden Postek’i seçin.</b> Açılan pencerede “Yazıcı” kısmında <b>Postek Q8/200</b> görünmeli.</span></li>
  <li style="--i:1"><span class="n">2</span><span>Kâğıt boyutu <b>${CFG2.labelW} × ${CFG2.labelH} mm</b>, ölçek <b>%100</b>, kenar boşlukları <b>Yok</b>, üstbilgi ve altbilgi <b>kapalı</b> olsun.</span></li>
  <li style="--i:2"><span class="n">3</span><span>${bs?'<b>Baskılı</b> etiket rulosu takılı olmalı. Sadece yazılar basılır.':'<b>Boş (baskısız)</b> etiket rulosu takılı olmalı. Logo ve çerçeve de basılır.'}</span></li></ol>
  <div class="wn">⚠ A4 yazıcı seçili kalırsa etiketler yanlış basılır.</div>
  ${mode==='print'?emptyWarn():''}${guideFoot(mode,'postek')}`;
}
async function startPrintP(){
  if(!ITEMS.length){SND.err();toast('Yazdırılacak etiket yok. Önce numara girin.','err');return}
  if(!hiddenToday('postek')&&await askG(pGuideHTML('print'),'','postek')!=='1')return;
  await doPrint();
}
/* ── etiketi elle düzenle (A4 + Postek) ── */
function ovAuto(dev,it){
  let m=(S.mudur||'').trim(),yev='',yil=S.yil||'';
  if(dev==='postek'){if(S.pt==='basili')m=m.replace(/\s+TM$/i,'');m=m.toLocaleUpperCase('tr')}else if(CFG.mc==='u')m=m.toLocaleUpperCase('tr');
  if(it){if(it.k==='date')yil=it.v;else yev=it.v}
  return[m,yev,yil];
}
