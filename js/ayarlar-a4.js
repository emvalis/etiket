/* ── ayarlar ── */
const GRP=[['Sayfa kenar boşlukları',[['Soldan','left',0,50,.1],['Sağdan','right',0,50,.1],['Yukarıdan','top',0,50,.1],['Aşağıdan','bottom',0,50,.1]]],['Etiketler arası boşluk',[['Yatay','gapX',0,20,.1],['Dikey','gapY',0,20,.1]]],['Etiket boyutu',[['Genişlik','labelW',20,100,.1],['Yükseklik','labelH',10,60,.1]]],['Kenar çizgisi',[['İçeri kayma','borderOffset',0,5,.1]]]];
const GRPX=[['Yazı boyutları · pt (0 = otomatik · sığmazsa küçülür)',[['Müdürlük','fsM',0,40,.5],['Yevmiye','fsE',0,60,.5],['Yıl / tarih','fsY',0,60,.5]]],['Başlık yazısı ve baskı kaydırma',[['Başlık boyutu (px)','kfs',5,14,.5],['Yatay kaydır (mm)','offX',-10,10,.1],['Dikey kaydır (mm)','offY',-10,10,.1]]]];
const SELX=[['ff','Yazı tipi',[['mono','JetBrains Mono'],['nunito','Nunito'],['arial','Arial'],['times','Times New Roman']]],['fw','Kalınlık',[['400','Normal'],['600','Yarı kalın'],['700','Kalın'],['800','Çok kalın']]],['al','Yazı hizası',[['c','Ortalı'],['l','Sola'],['r','Sağa']]],['mc','Müdürlük harfi',[['n','Olduğu gibi'],['u','BÜYÜK HARF']]],['datei','Tarih / yıl yazısı',[['1','İtalik'],['0','Düz']]],['logo','Logo',[['1','Bas'],['0','Basma']]],['keys','Başlıklar (Müd., Yevmiye, Yıl)',[['1','Bas'],['0','Basma']]],['lines','Çerçeve ve çizgiler',[['1','Bas'],['0','Basma']]]];
const readCfg=()=>{const o={};[...GRP,...GRPX].forEach(g=>g[1].forEach(([,k,mn,mx])=>{let v=parseFloat($('#c-'+k).value);o[k]=isNaN(v)?DEF[k]:Math.round(Math.min(mx,Math.max(mn,v))*100)/100}));SELX.forEach(([k,,op])=>{const e=$('#c-'+k),v=e?e.value:DEF[k];o[k]=op.some(x=>x[0]===v)?v:DEF[k]});return o};
function sample(c){const h=$('#a4s');if(!h)return;const bak=CFG;CFG=c;try{h.innerHTML='';const g=document.createElement('div');g.className=c.lines==='0'?'nob':'';g.style.cssText=`display:grid;grid-template-columns:${c.labelW}mm;grid-template-rows:${c.labelH}mm;transform-origin:0 0;--bo:${c.borderOffset}mm`;const d=document.createElement('div');d.className='lc filled';d.innerHTML=cellInner({v:'1024',k:'num'},null,false);g.appendChild(d);const sc=h.clientWidth/(c.labelW*MM);g.style.transform=`scale(${sc})`;h.style.height=c.labelH*MM*sc+'px';h.appendChild(g)}finally{CFG=bak}}
let _tb=null;
async function testPrint(){const bI=ITEMS,bS=S.start,bC=_tb||CFG;CFG=readCfg();applyCfg();ITEMS=Array.from({length:PER},(_,i)=>({v:String(1001+i),k:'num'}));S.start=0;const pa=$('#pa');pa.innerHTML='';$('#pgst').textContent='@page{size:A4;margin:0}';pa.appendChild(buildSheet(0,false));ITEMS=bI;S.start=bS;_tb=bC;SND.print();await loadFonts();await printNow()}
const fmt=v=>String(Math.round(v*100)/100).replace('.',',');
function updUse(){const c=readCfg(),W=c.offX+c.left+c.right+3*c.labelW+2*c.gapX,H=c.offY+c.top+c.bottom+8*c.labelH+7*c.gapY,ok=W<=210.01&&H<=297.01&&c.left+c.offX>=0&&c.top+c.offY>=0,u=$('#use');u.className='use vm '+(ok?'ok':'warn');u.textContent=`${ok?'✓':'⚠'} Kullanılan alan: ${W.toFixed(1)} / 210 mm × ${H.toFixed(1)} / 297 mm${ok?'':'. Etiketler sayfaya sığmayabilir.'}`}

/* ── canlı çizim (sayfa + yakınlaştırma) ── */
const NS='http://www.w3.org/2000/svg',ASP=1.5;
const mk=(p,t,a)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);p.appendChild(e);return e};
const setA=(e,a)=>{for(const k in a)e.setAttribute(k,a[k])};
const KD={
  left:['Soldan','Kâğıdın sol kenarı ile ilk etiket sütunu arasındaki boşluk. Tüm etiketleri yatayda kaydırır.'],
  right:['Sağdan','Etiketlerin yerini değiştirmez; yalnızca kâğıda sığıp sığmadığını (kullanılan alan) kontrol eder.'],
  top:['Yukarıdan','Kâğıdın üst kenarı ile ilk etiket satırı arasındaki boşluk. Tüm etiketleri dikeyde kaydırır.'],
  bottom:['Aşağıdan','Etiketlerin yerini değiştirmez; yalnızca kâğıda sığıp sığmadığını (kullanılan alan) kontrol eder.'],
  gapX:['Yatay boşluk','Yan yana iki etiket arasındaki mesafe. 2. ve 3. sütunun konumunu değiştirir.'],
  gapY:['Dikey boşluk','Alt alta iki etiket arasındaki mesafe. 2. satırdan itibaren konumu değiştirir.'],
  labelW:['Etiket genişliği','Tek bir etiketin eni. Sütunların başlangıç noktaları buna göre kayar.'],
  labelH:['Etiket yüksekliği','Tek bir etiketin boyu. Satırların başlangıç noktaları buna göre kayar.'],
  borderOffset:['Kenar çizgisi içeri kayma','Basılan çerçeve çizgisi, etiketin kenarından bu kadar içeriden çizilir (kesikli çizgi = etiketin kendisi).']
};
Object.assign(KD,{fsM:['Müdürlük yazı boyutu','En büyük yazı boyutu (pt). Sığmazsa küçülür. 0 = otomatik.'],fsE:['Yevmiye yazı boyutu','En büyük yazı boyutu (pt). Sığmazsa küçülür. 0 = otomatik.'],fsY:['Yıl / tarih yazı boyutu','En büyük yazı boyutu (pt). Sığmazsa küçülür. 0 = otomatik.'],kfs:['Başlık yazı boyutu','“MÜD. / YEVMİYE / YIL” başlıklarının boyutu (px).'],offX:['Tüm baskı yatay kaydırma','Yazıcı sapmasını düzeltmek için bütün etiketleri sağa (+) ya da sola (−) kaydırır.'],offY:['Tüm baskı dikey kaydırma','Bütün etiketleri aşağı (+) ya da yukarı (−) kaydırır.'],ff:['Yazı tipi','Müdürlük, yevmiye ve yıl yazısının yazı tipi.'],fw:['Kalınlık','Yazının kalınlığı.'],al:['Yazı hizası','Değerlerin etiket içindeki hizası.'],mc:['Müdürlük harfi','Müdürlük adını BÜYÜK HARF yapar.'],datei:['Tarih / yıl yazısı','Tarih ve yıl değerinin italik ya da düz basılması.'],logo:['Logo','Etiketin solundaki logoyu basar ya da basmaz (hazır baskılı etiketlerde kapatın).'],keys:['Başlıklar','“MÜD., YEVMİYE, YIL” başlıklarını basar ya da basmaz.'],lines:['Çerçeve ve çizgiler','Etiket çerçevesini ve ayırıcı çizgileri basar ya da basmaz.']});
function buildViz(svg,vb){
  svg.setAttribute('viewBox',vb);svg.dataset.k='';
  mk(svg,'rect',{x:-300,y:-300,width:810,height:900,fill:'#c9ccd6'});
  mk(svg,'rect',{x:0,y:0,width:210,height:297,fill:'#fff',class:'z-pg'});
  const L=[];
  for(let i=0;i<24;i++)L.push({o:mk(svg,'rect',{class:'z-lo'}),h:mk(svg,'path',{class:'z-lh','fill-rule':'evenodd'}),b:mk(svg,'rect',{class:'z-lb'}),d:mk(svg,'path',{class:'z-ll'}),g:mk(svg,'rect',{class:'z-lg',rx:1}),t:[0,1,2].map(()=>mk(svg,'rect',{class:'z-lt',rx:.4}))});
  const B={left:mk(svg,'rect',{class:'z-h h-left'}),right:mk(svg,'rect',{class:'z-h h-right'}),top:mk(svg,'rect',{class:'z-h h-top'}),bottom:mk(svg,'rect',{class:'z-h h-bottom'}),
    gx:[0,1].map(()=>mk(svg,'rect',{class:'z-h h-gapX'})),gy:[0,1,2,3,4,5,6].map(()=>mk(svg,'rect',{class:'z-h h-gapY'}))};
  const g=mk(svg,'g',{class:'z-dm'});
  return {svg,L,B,dim:{p:mk(g,'path',{class:'z-dl'}),t:mk(g,'text',{class:'z-tx'})}};
}
function paintViz(V,c){
  const lw=c.labelW,lh=c.labelH,bo=Math.min(c.borderOffset,lw/2,lh/2),colX=i=>c.left+i*(lw+c.gapX),rowY=j=>c.top+j*(lh+c.gapY);
  const gw=3*lw+2*c.gapX,gh=8*lh+7*c.gapY,iw=Math.max(0,lw-2*bo),ih=Math.max(0,lh-2*bo);
  for(let j=0;j<8;j++)for(let i=0;i<3;i++){
    const e=V.L[j*3+i],x=colX(i),y=rowY(j),lx=x+lw*.3;
    setA(e.o,{x,y,width:lw,height:lh});
    setA(e.h,{d:`M${x} ${y}h${lw}v${lh}h${-lw}zM${x+bo} ${y+bo}h${iw}v${ih}h${-iw}z`});
    setA(e.b,{x:x+bo,y:y+bo,width:iw,height:ih});
    setA(e.d,{d:`M${lx} ${y}v${lh}M${lx} ${y+lh/3}H${x+lw}M${lx} ${y+lh*2/3}H${x+lw}`});
    setA(e.g,{x:x+lw*.06,y:y+lh*.3,width:lw*.18,height:lh*.4});
    e.t.forEach((t,r)=>setA(t,{x:lx+lw*.7*.25,y:y+lh*(r+.5)/3-.7,width:lw*.7*.5,height:1.4}));
  }
  setA(V.B.left,{x:0,y:0,width:c.left,height:297});
  setA(V.B.right,{x:210-c.right,y:0,width:c.right,height:297});
  setA(V.B.top,{x:0,y:0,width:210,height:c.top});
  setA(V.B.bottom,{x:0,y:297-c.bottom,width:210,height:c.bottom});
  V.B.gx.forEach((r,i)=>setA(r,{x:colX(i)+lw,y:c.top,width:c.gapX,height:gh}));
  V.B.gy.forEach((r,j)=>setA(r,{x:c.left,y:rowY(j)+lh,width:gw,height:c.gapY}));
  V.svg.dataset.over=(c.left+c.right+gw>210.01||c.top+c.bottom+gh>297.01)?'1':'0';
}
function dimGeo(k,c){
  const lw=c.labelW,lh=c.labelH,colX=i=>c.left+i*(lw+c.gapX),rowY=j=>c.top+j*(lh+c.gapY),ym=rowY(0)+lh/2,xm=colX(0)+lw/2;
  switch(k){
    case'left':return{x1:0,y1:ym,x2:c.left,y2:ym,h:1,v:c.left};
    case'right':return{x1:210-c.right,y1:ym,x2:210,y2:ym,h:1,v:c.right};
    case'top':return{x1:xm,y1:0,x2:xm,y2:c.top,h:0,v:c.top};
    case'bottom':return{x1:xm,y1:297-c.bottom,x2:xm,y2:297,h:0,v:c.bottom};
    case'gapX':return{x1:colX(0)+lw,y1:ym,x2:colX(1),y2:ym,h:1,v:c.gapX};
    case'gapY':return{x1:xm,y1:rowY(0)+lh,x2:xm,y2:rowY(1),h:0,v:c.gapY};
    case'labelW':return{x1:colX(0),y1:ym,x2:colX(0)+lw,y2:ym,h:1,v:lw};
    case'labelH':return{x1:xm,y1:rowY(0),x2:xm,y2:rowY(0)+lh,h:0,v:lh};
    case'borderOffset':return{x1:colX(0),y1:ym,x2:colX(0)+c.borderOffset,y2:ym,h:1,v:c.borderOffset};
  }
}
function paintDim(V,c,k,pxmm){
  const g=k&&dimGeo(k,c);if(!g){setA(V.dim.p,{d:''});V.dim.t.textContent='';return}
  const fs=11*pxmm,cap=4*pxmm,{x1,y1,x2,y2,h}=g;
  setA(V.dim.p,{'stroke-width':1.6*pxmm,d:h?`M${x1} ${y1}H${x2}M${x1} ${y1-cap}V${y1+cap}M${x2} ${y1-cap}V${y1+cap}`:`M${x1} ${y1}V${y2}M${x1-cap} ${y1}H${x1+cap}M${x1-cap} ${y2}H${x1+cap}`});
  setA(V.dim.t,{x:h?(x1+x2)/2:x1+cap+fs*.3,y:h?y1-cap-fs*.3:(y1+y2)/2+fs*.35,'font-size':fs,'stroke-width':fs*.3,'text-anchor':h?'middle':'start'});
  V.dim.t.textContent=fmt(g.v)+' mm';
}
function lensTarget(k,c){
  const lw=c.labelW,lh=c.labelH,colX=i=>c.left+i*(lw+c.gapX),rowY=j=>c.top+j*(lh+c.gapY),ym=rowY(0)+lh/2,xm=colX(0)+lw/2;
  let w,x0,y0;
  switch(k){
    case'left':w=Math.max(20,c.left*2.4+8);x0=-3;y0=ym-w/ASP/2;break;
    case'right':w=Math.max(20,c.right*2.4+8);x0=213-w;y0=ym-w/ASP/2;break;
    case'top':w=Math.max(26,(c.top+9)*ASP);x0=c.left-w*.18;y0=-3;break;
    case'bottom':w=Math.max(26,(c.bottom+9)*ASP);x0=c.left-w*.18;y0=300-w/ASP;break;
    case'gapX':w=Math.max(16,c.gapX*3+10);x0=colX(0)+lw+c.gapX/2-w/2;y0=ym-w/ASP/2;break;
    case'gapY':w=Math.max(16,c.gapY*6+10);x0=xm-w/2;y0=rowY(0)+lh+c.gapY/2-w/ASP/2;break;
    case'borderOffset':w=Math.max(16,c.borderOffset*3+10);x0=colX(0)-3;y0=ym-w/ASP/2;break;
    default:w=Math.max(lw*1.14,lh*1.2*ASP);x0=xm-w/2;y0=ym-w/ASP/2;
  }
  return[x0,y0,w];
}
function tween(Z,t,dur,fr){
  cancelAnimationFrame(Z.raf);
  const reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(dur<=0||reduce){Z.x=t[0];Z.y=t[1];Z.w=t[2];fr();return}
  const s={x:Z.x,y:Z.y,w:Z.w},T0=performance.now();
  const step=now=>{let p=Math.min(1,(now-T0)/dur);p=p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;
    Z.x=s.x+(t[0]-s.x)*p;Z.y=s.y+(t[1]-s.y)*p;Z.w=s.w+(t[2]-s.w)*p;fr();if(p<1)Z.raf=requestAnimationFrame(step)};
  Z.raf=requestAnimationFrame(step);
}
async function openSettings(){if(S.dev==='postek')return openSettingsP();
  const dlg=$('#dlg');dlg.classList.add('wide');
  const form=GRP.map(([t,fs])=>`<div class="sg">${t}</div><div class="${fs.length===4?'g4':'g2'}">${fs.map(([l,k,mn,mx,s])=>`<label class="fl">${l} (mm)<input type="number" id="c-${k}" data-k="${k}" min="${mn}" max="${mx}" step="${s}" value="${CFG[k]}"></label>`).join('')}</div>`).join('');
  const formX=GRPX.map(([t,fs])=>`<div class="sg">${t}</div><div class="g3">${fs.map(([l,k,mn,mx,st])=>`<label class="fl">${l}<input type="number" id="c-${k}" data-k="${k}" min="${mn}" max="${mx}" step="${st}" value="${CFG[k]}"></label>`).join('')}</div>`).join('')+`<div class="sg">Yazı tipi ve içerik</div><div class="g2">${SELX.map(([k,l,o])=>`<label class="fl">${l}<select id="c-${k}" data-k="${k}">${o.map(([a,b])=>`<option value="${a}"${String(CFG[k])===a?' selected':''}>${b}</option>`).join('')}</select></label>`).join('')}</div>`;
  const nI=([l,k,mn,mx,st],mm)=>`<label class="fl">${l}${mm?' (mm)':''}<input type="number" id="c-${k}" data-k="${k}" min="${mn}" max="${mx}" step="${st}" value="${CFG[k]}"></label>`;
  const sI=k=>{const [,l,o]=SELX.find(x=>x[0]===k);return `<label class="fl">${l}<select id="c-${k}" data-k="${k}">${o.map(([a,b])=>`<option value="${a}"${String(CFG[k])===a?' selected':''}>${b}</option>`).join('')}</select></label>`};
  const gr=(t,items,c)=>`<div class="sg">${t}</div><div class="${c}">${items.join('')}</div>`;
  const TA=[['pg','Sayfa','Kâğıdın kenar boşlukları, etiketler arası aralık ve baskı kaydırma.',
      gr(GRP[0][0],GRP[0][1].map(f=>nI(f,1)),'g4')+gr(GRP[1][0],GRP[1][1].map(f=>nI(f,1)),'g2')+gr('Baskı kaydırma · tüm etiketleri birlikte kaydırır',GRPX[1][1].slice(1).map(f=>nI(f)),'g2')],
    ['lb','Etiket','Etiketin ölçüsü, çerçevesi ve basılacak parçalar.',
      gr(GRP[2][0],GRP[2][1].map(f=>nI(f,1)),'g2')+gr(GRP[3][0],GRP[3][1].map(f=>nI(f,1)),'g2')+gr('Basılacak parçalar',['logo','keys','lines'].map(sI),'g3')+gr('Başlık yazısı',[nI(GRPX[1][1][0])],'g2')],
    ['tx','Yazı','Müdürlük, yevmiye ve yıl/tarih yazılarının boyutu ve görünümü.',
      gr(GRPX[0][0],GRPX[0][1].map(f=>nI(f)),'g3')+gr('Yazı tipi ve biçim',['ff','fw','al','mc','datei'].map(sI),'g2')]];
  const tabsA=`<div class="seg2" id="stbA" style="grid-template-columns:repeat(3,1fr);margin:8px 0 4px">${TA.map((t,i)=>`<button type="button" data-tb="${t[0]}"${i?'':' class="on"'}>${t[1]}</button>`).join('')}</div>`;
  const panelsA=TA.map((t,i)=>`<div class="tp tpa" data-tp="${t[0]}"${i?' hidden':''}><p class="k2" style="margin:2px 0 0">${t[2]}</p>${t[3]}</div>`).join('');
  const html=`<h3>Yazdırma ayarları</h3><p class="dm" style="margin-bottom:6px">Ölçüler milimetre cinsindendir. Bir alana tıklayın; sağda neyi değiştirdiği canlı görünür.</p>
  ${tabsA}
  <div class="sgrid"><div class="sform">${panelsA}<div id="use" class="use vm"></div><p class="k2">İpucu: ↑↓ = 0,1 mm · Shift+↑↓ = 1 mm · Alt+↑↓ = 0,01 mm · Enter = Kaydet</p></div>
  <div class="sviz"><div class="vchip"><b id="vk"></b><span id="vv"></span></div><p class="vdesc" id="vd"></p>
  <div class="vbox"><span class="vcap">ETİKET ÖRNEĞİ</span><div id="a4s" style="margin:28px 12px 14px;position:relative;background:#fff"></div></div>
  <div class="vbox"><span class="vcap">SAYFA · A4</span><svg id="vz1"></svg></div>
  <div class="vbox"><span class="vcap">YAKINLAŞTIRMA</span><svg id="vz2"></svg></div></div></div>
  <div class="da"><button class="btn sec" data-r="def" data-nosnd>Varsayılana dön</button><button class="btn sec" data-r="test" data-nosnd>Test baskısı</button><button class="btn pri" data-r="save">Kaydet</button></div>`;
  let key=null,V1,V2;const Z={x:0,y:0,w:70,raf:0};
  const wpx=V=>V.svg.getBoundingClientRect().width||270;
  function chip(c){$('#vk').textContent=key?KD[key][0]:'Bir alana tıklayın';$('#vv').textContent=key?(typeof c[key]==='number'?fmt(c[key])+(key==='kfs'?' px':/^fs/.test(key)?' pt':' mm'):(($('#c-'+key).selectedOptions[0]||{}).text||'')):'';$('#vd').textContent=key?KD[key][1]:'Kâğıt üzerinde ayarın nerede etki ettiği burada animasyonla gösterilir.'}
  function refresh(anim){
    const c=readCfg();updUse();chip(c);sample(c);
    const v={...c,left:c.left+c.offX,top:c.top+c.offY};
    paintViz(V1,v);paintViz(V2,v);paintDim(V1,v,key,226/wpx(V1));
    const fr=()=>{setA(V2.svg,{viewBox:`${Z.x} ${Z.y} ${Z.w} ${Z.w/ASP}`});paintDim(V2,v,key,Z.w/wpx(V2))};
    tween(Z,lensTarget(key,v),anim,fr);
  }
  const p=ask(html,(r)=>{
    if(r==='def'){[...GRP,...GRPX].forEach(g=>g[1].forEach(([,k])=>$('#c-'+k).value=DEF[k]));SELX.forEach(([k])=>$('#c-'+k).value=DEF[k]);refresh(300);SND.click();return false}
    if(r==='test'){testPrint();return false}
    if(r==='save'){_tb=null;CFG=readCfg();store.set('ebs_print_settings',JSON.stringify(CFG));applyCfg();FC.clear();render();toast('Ayarlar kaydedildi','ok');SND.ok()}
  });
  V1=buildViz($('#vz1'),'-8 -8 226 313');V2=buildViz($('#vz2'),'0 0 70 46.7');
  const t0=lensTarget(null,readCfg());Z.x=t0[0];Z.y=t0[1];Z.w=t0[2];
  $('#stbA').onclick=e=>{const b=e.target.closest('button[data-tb]');if(!b)return;document.querySelectorAll('#stbA button').forEach(x=>x.classList.toggle('on',x===b));document.querySelectorAll('.tpa').forEach(x=>x.hidden=x.dataset.tp!==b.dataset.tb);key=null;V1.svg.dataset.k=V2.svg.dataset.k='';SND.sel();refresh(300)};
  dlg.oninput=()=>refresh(140);
  const sf=$('.sform');
  sf.addEventListener('focusin',e=>{
    const i=e.target.closest&&e.target.closest('[data-k]');if(!i)return;
    key=i.dataset.k;V1.svg.dataset.k=V2.svg.dataset.k=key;
    const ch=$('.vchip');ch.classList.remove('pop');void ch.offsetWidth;ch.classList.add('pop');
    refresh(420);
  });
  sf.addEventListener('keydown',e=>{
    if(e.key==='Enter'){e.preventDefault();$('#dlg [data-r=save]').click();return}
    const i=e.target.closest&&e.target.closest('input[data-k]');
    if(!i||(e.key!=='ArrowUp'&&e.key!=='ArrowDown'))return;
    e.preventDefault();
    const st=e.shiftKey?1:e.altKey?.01:.1;let v=parseFloat(i.value);if(isNaN(v))v=DEF[i.dataset.k];
    v=Math.round((v+(e.key==='ArrowUp'?st:-st))*100)/100;
    i.value=Math.min(+i.max,Math.max(+i.min,v));
    i.dispatchEvent(new Event('input',{bubbles:true}));
  });
  refresh(0);
  await p;dlg.classList.remove('wide');if(_tb){CFG=_tb;_tb=null;applyCfg()}
}
