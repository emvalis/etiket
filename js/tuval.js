/* ── serbest tuval (Postek baskısız) ── */
const FFS={'Arial':'Arial,Helvetica,sans-serif','Times New Roman':"'Times New Roman',Times,serif",'Courier New':"'Courier New',monospace",'Verdana':'Verdana,Geneva,sans-serif','Georgia':'Georgia,serif','Impact':"Impact,'Arial Black',sans-serif",'Nunito':'Nunito,sans-serif'};
const LASP=1741/1852;
const subT=(t,v)=>v?String(t).replace(/\{([^{}]+)\}/g,(m,k)=>{const i={'müdürlük':0,'yevmiye':1,'yıl':2}[k.trim().toLocaleLowerCase('tr')];return i===undefined?m:(v[i]||'')}):String(t);
function cvStyle(o){
  const b=`position:absolute;left:${o.x}mm;top:${o.y}mm;`,t=o.t||.35,bd=`${t}mm ${o.ds?'dashed':'solid'} #000`;
  if(o.k==='text')return b+`width:${o.w}mm;font-family:${FFS[o.ff]||FFS.Arial};font-size:${o.fs}pt;line-height:1.15;letter-spacing:${o.ls||0}mm;font-weight:${o.b?700:400};font-style:${o.i?'italic':'normal'};text-decoration:${o.u?'underline':'none'};text-align:${o.al||'left'};white-space:pre-wrap;overflow-wrap:anywhere;color:#000;`;
  if(o.k==='rect')return b+`width:${o.w}mm;height:${o.h}mm;border:${bd};box-sizing:border-box;`;
  if(o.k==='hline')return b+(o.ds?`width:${o.w}mm;height:0;border-top:${bd};`:`width:${o.w}mm;height:${t}mm;background:#000;`);
  if(o.k==='vline')return b+(o.ds?`width:0;height:${o.h}mm;border-left:${bd};`:`width:${t}mm;height:${o.h}mm;background:#000;`);
  return b+`width:${o.w}mm;height:${o.h}mm;`;
}
const cvImg=col=>`<img src="${col?LOGO:LOGO_BW||LOGO}" alt="" style="width:100%;height:100%;object-fit:contain;display:block">`;
function cvHTML(cv,v,col){return cv.map(o=>`<div style="${cvStyle(o)}">${o.k==='text'?esc(subT(o.txt||'',v)):o.k==='logo'?cvImg(col):''}</div>`).join('')}
function stdToCv(c,v){
  const W=c.labelW,H=c.labelH,bo=c.borderOffset,rh=(H-2*bo)/3,lw=c.leftW,o=[];
  const T=(txt,x,y,w,fs,al)=>({k:'text',x:+x.toFixed(2),y:+y.toFixed(2),w:+w.toFixed(2),txt,fs,ff:'Arial',b:1,i:0,u:0,al});
  o.push({k:'rect',x:bo,y:bo,w:W-2*bo,h:H-2*bo},{k:'vline',x:lw,y:bo,h:H-2*bo},{k:'hline',x:lw,y:+(bo+rh).toFixed(2),w:W-bo-lw},{k:'hline',x:lw,y:+(bo+2*rh).toFixed(2),w:W-bo-lw});
  const lh=Math.min(lw-bo-2,(H-2*bo-2)/LASP);o.push({k:'logo',x:bo+1,y:+((H-lh*LASP)/2).toFixed(2),w:+lh.toFixed(2),h:+(lh*LASP).toFixed(2)});
  [['MÜD. :',v[0],c.fsM2],['YEVMİYE :',v[1],c.fsE2],['YIL :',v[2],c.fsY2]].forEach(([k,t,fs],i)=>{const cy=bo+rh*(i+.5);
    o.push(T(k,lw+1.2,cy-1.6,22,7,'left'));o.push(T(['{müdürlük}','{yevmiye}','{yıl}'][i],lw+23,cy-fs*.3528*1.15/2,W-bo-lw-24,fs,'center'))});
  return o;
}
function stdA4(){
  const W=CFG.labelW,H=CFG.labelH,bo=CFG.borderOffset,rh=(H-2*bo)/3,lw=+(W*.3).toFixed(2),r=v=>+v.toFixed(2),o=[];
  if(CFG.lines!=='0'){o.push({k:'rect',x:bo,y:bo,w:r(W-2*bo),h:r(H-2*bo),t:.26},{k:'vline',x:lw,y:bo,h:r(H-2*bo),t:.26});[1,2].forEach(i=>o.push({k:'hline',x:lw,y:r(bo+i*rh),w:r(W-bo-lw),t:.26}))}
  const s=Math.min(lw-bo-2,(H-2*bo-2)/LASP);if(CFG.logo!=='0')o.push({k:'logo',x:r((lw+bo-s)/2),y:r((H-s*LASP)/2),w:r(s),h:r(s*LASP)});
  const kw=CFG.keys==='0'?0:15;
  [['MÜD. :','{müdürlük}',9],['YEVMİYE :','{yevmiye}',11],['YIL :','{yıl}',11]].forEach(([k,t,fs],i)=>{const cy=bo+rh*(i+.5),T=(txt,x,w,f,al)=>({k:'text',x:r(x),y:r(cy-f*.203),w:r(w),txt,fs:f,ff:'Arial',b:1,i:0,u:0,al});
    if(kw)o.push(T(k,lw+1,kw,6,'left'));o.push(T(t,lw+1+kw,W-bo-lw-kw-2,fs,'center'))});
  return o;
}
function cvEditor(host,tb,init,W,H,stdFn,onCh,opt){
  const PAD=28,posEl=document.querySelector('#cvpos');
  let objs=JSON.parse(JSON.stringify(init)),sel=[],editing=null,sc=1,zoom=1,uid=1,snap=true,grid=true,tmr=0,clip=null,space=false,lastClk={id:0,t:0},editSp=null;
  objs.forEach(o=>o.id=uid++);
  let hist=[JSON.stringify(objs)],hi=0;
  const HP={nw:[0,0],n:[50,0],ne:[100,0],w:[0,50],e:[100,50],sw:[0,100],s:[50,100],se:[100,100]};
  const rnd=v=>Math.round(v*10)/10,get=()=>objs.map(({id,...r})=>r),selO=()=>objs.filter(o=>sel.includes(o.id)),cur1=()=>sel.length===1?objs.find(o=>o.id===sel[0]):null;
  const IC=(p,s)=>`<svg viewBox="0 0 24 24" width="${s||16}" height="${s||16}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const P={text:'<path d="M5 6V4h14v2M12 4v16M9 20h6"/>',rect:'<rect x="4" y="5" width="16" height="14" rx="1.5"/>',hl:'<path d="M3 12h18"/>',vl:'<path d="M12 3v18"/>',img:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m21 16-5-5-8 9"/>',
    undo:'<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',redo:'<path d="m15 14 5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>',
    tl:'<path d="M4 6h16M4 12h10M4 18h14"/>',tc:'<path d="M4 6h16M7 12h10M5 18h14"/>',tr:'<path d="M4 6h16M10 12h10M6 18h14"/>',
    al:'<path d="M4 3v18"/><rect x="8" y="6" width="12" height="4" rx="1"/><rect x="8" y="14" width="7" height="4" rx="1"/>',ac:'<path d="M12 3v18"/><rect x="5" y="6" width="14" height="4" rx="1"/><rect x="8" y="14" width="8" height="4" rx="1"/>',ar:'<path d="M20 3v18"/><rect x="4" y="6" width="12" height="4" rx="1"/><rect x="9" y="14" width="7" height="4" rx="1"/>',
    at:'<path d="M3 4h18"/><rect x="6" y="8" width="4" height="12" rx="1"/><rect x="14" y="8" width="4" height="7" rx="1"/>',am:'<path d="M3 12h18"/><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="8" width="4" height="8" rx="1"/>',ab:'<path d="M3 20h18"/><rect x="6" y="4" width="4" height="12" rx="1"/><rect x="14" y="9" width="4" height="7" rx="1"/>',
    dup:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',del:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>',
    fr:'<rect x="3" y="3" width="11" height="11" rx="1.5"/><rect x="10" y="10" width="11" height="11" rx="1.5" fill="currentColor"/>',bk:'<rect x="10" y="10" width="11" height="11" rx="1.5"/><rect x="3" y="3" width="11" height="11" rx="1.5" fill="currentColor"/>'};
  const B=(a,t,ti,c)=>`<button type="button" class="cb${c?' '+c:''}" data-a="${a}" title="${ti||''}">${t}</button>`;
  const IB=(at,svg,ti,c)=>`<button type="button" class="cb ic${c?' '+c:''}" ${at} title="${ti}" aria-label="${ti}">${svg}</button>`;
  const N=(l,at,mn,mx,st,w)=>`<label class="cvl">${l}<input type="number" ${at} min="${mn}" max="${mx}" step="${st}" style="width:${w||58}px"></label>`;
  tb.innerHTML=`<div class="cvbar">
  <div class="cvrow">
    ${B('t',IC(P.text)+'Metin','Metin kutusu ekle')}
    <select class="cb" data-a="fld" title="Her etikette kendiliğinden dolan alan"><option value="">Alan ekle</option><option value="{müdürlük}">Müdürlük</option><option value="{yevmiye}">Yevmiye</option><option value="{yıl}">Yıl / tarih</option></select>
    ${B('r',IC(P.rect)+'Kutu','Çerçeve ekle')}${B('h',IC(P.hl)+'Yatay','Yatay çizgi ekle')}${B('v',IC(P.vl)+'Dikey','Dikey çizgi ekle')}${B('l',IC(P.img)+'Logo','Logo ekle')}
    <i class="cvsep"></i>
    ${IB('data-a="undo"',IC(P.undo),'Geri al (Ctrl+Z)')}${IB('data-a="redo"',IC(P.redo),'İleri al (Ctrl+Y)')}
    <i class="cvsep"></i>
    ${B('std','Hazır etiket','Varsayılan etiket yerleşimini yükle')}${B('clr','Temizle','Tuvaldeki her şeyi sil')}
    <span class="cvfill"></span>
    ${B('grid','Izgara','Izgarayı göster/gizle')}${B('snap','Mıknatıs','Kenar ve merkezlere yapışma (Alt basılıyken geçici kapanır)')}
    <i class="cvsep"></i>
    ${IB('data-a="zo"','−','Uzaklaştır (−)')}<button type="button" class="cb cvz" data-a="zf" data-z title="Ekrana sığdır (0)">100%</button>${IB('data-a="zi"','+','Yakınlaştır (+)')}
  </div>
  <div class="cvrow cvprop">
    <span class="cvhint" data-g="none">Bir öğe seçin ya da yukarıdan ekleyin. Metin yazmak için öğeye çift tıklayın.</span>
    <div class="cvgrp" data-g="text"><select class="cb" data-f="ff" title="Yazı tipi">${Object.keys(FFS).map(n=>`<option>${n}</option>`).join('')}</select>${N('pt','data-f="fs"',4,200,.5,54)}
      <button type="button" class="cb ic" data-bt="b" title="Kalın"><b>B</b></button><button type="button" class="cb ic" data-bt="i" title="İtalik"><i>I</i></button><button type="button" class="cb ic" data-bt="u" title="Altı çizili"><u>U</u></button>
      ${IB('data-ta="left"',IC(P.tl),'Sola yasla')}${IB('data-ta="center"',IC(P.tc),'Ortala')}${IB('data-ta="right"',IC(P.tr),'Sağa yasla')}
      ${N('aralık','data-f="ls"',0,5,.05,50)}</div>
    <div class="cvgrp" data-g="line">${N('kalınlık','data-lt="t"',.05,5,.05,54)}${B('ds','Kesikli','Düz / kesikli çizgi')}</div>
    <div class="cvgrp" data-g="pos">${N('X','data-p="x"',-500,500,.1,56)}${N('Y','data-p="y"',-500,500,.1,56)}${N('G','data-p="w"',.1,500,.1,56)}${N('Yük.','data-p="h"',.1,500,.1,56)}</div>
    <div class="cvgrp" data-g="arr">${IB('data-al2="l"',IC(P.al),'Sola hizala')}${IB('data-al2="c"',IC(P.ac),'Yatay ortala')}${IB('data-al2="r"',IC(P.ar),'Sağa hizala')}${IB('data-al2="t"',IC(P.at),'Üste hizala')}${IB('data-al2="m"',IC(P.am),'Dikey ortala')}${IB('data-al2="b"',IC(P.ab),'Alta hizala')}</div>
    <div class="cvgrp" data-g="act">${IB('data-a="fr"',IC(P.fr),'Öne getir')}${IB('data-a="bk"',IC(P.bk),'Arkaya gönder')}${IB('data-a="dup"',IC(P.dup),'Çoğalt (Ctrl+D)')}${IB('data-a="del"',IC(P.del),'Sil (Delete)','dng')}</div>
  </div></div>`;
  const stage=document.createElement('div'),wrap=document.createElement('div');stage.className='cvst';wrap.className='cvw';wrap.appendChild(stage);host.innerHTML='';host.tabIndex=0;host.appendChild(wrap);
  const $t=q=>tb.querySelector(q);
  const bx=o=>{let w=o.w,h=o.h;if(o.k==='text'){const el=stage.querySelector(`[data-id="${o.id}"]`);h=el?el.offsetHeight/MM:4}else if(o.k==='hline')h=o.t||.35;else if(o.k==='vline')w=o.t||.35;return{x:o.x,y:o.y,w,h}};
  const upd=o=>{const el=stage.querySelector(`[data-id="${o.id}"]`);if(el)el.style.cssText=cvStyle(o)};
  const commit=now=>{clearTimeout(tmr);const f=()=>{const t=JSON.stringify(objs);if(t===hist[hi])return;hist=hist.slice(0,hi+1);hist.push(t);if(hist.length>200)hist.shift();hi=hist.length-1;onCh&&onCh(get());sync()};now?f():tmr=setTimeout(f,450)};
  const finishEdit=()=>{if(editing&&editSp)editSp.blur()};
  const restore=i=>{clearTimeout(tmr);hi=i;objs=JSON.parse(hist[hi]);sel=sel.filter(id=>objs.some(o=>o.id===id));draw();onCh&&onCh(get())};
  const undo=()=>{commit(1);if(hi>0)restore(hi-1)},redo=()=>{commit(1);if(hi<hist.length-1)restore(hi+1)};
  function sync(){
    const S_=selO(),o=S_[0],one=S_.length===1,txs=S_.filter(x=>x.k==='text'),t0=txs[0],lns=S_.filter(x=>x.k==='rect'||x.k==='hline'||x.k==='vline'),sv=(e,v)=>{if(e&&document.activeElement!==e)e.value=v};
    const show=(g,v)=>{const e=tb.querySelector(`[data-g=${g}]`);if(e)e.hidden=!v};
    show('none',!S_.length);show('text',txs.length>0);show('line',lns.length>0);show('pos',one);show('arr',S_.length>0);show('act',S_.length>0);
    tb.querySelectorAll('[data-p]').forEach(e=>{const k=e.dataset.p;e.disabled=!one||(k==='h'&&(o.k==='text'||o.k==='hline'))||(k==='w'&&o.k==='vline');if(one){const b=bx(o);sv(e,rnd({x:b.x,y:b.y,w:b.w,h:b.h}[k]))}});
    $t('[data-a=undo]').disabled=hi<=0;$t('[data-a=redo]').disabled=hi>=hist.length-1;
    $t('[data-a=grid]').classList.toggle('on',grid);$t('[data-a=snap]').classList.toggle('on',snap);
    const dd=lns[0];$t('[data-a=ds]').classList.toggle('on',!!(dd&&dd.ds));if(dd)sv($t('[data-lt]'),dd.t||.35);
    if(t0){sv($t('[data-f=ff]'),t0.ff);sv($t('[data-f=fs]'),t0.fs);sv($t('[data-f=ls]'),t0.ls||0);['b','i','u'].forEach(k=>$t(`[data-bt=${k}]`).classList.toggle('on',!!t0[k]));tb.querySelectorAll('[data-ta]').forEach(e=>e.classList.toggle('on',e.dataset.ta===(t0.al||'left')))}
    stage.classList.toggle('nogrid',!grid);
  }
  function draw(){
    if(editing){objs.forEach(upd);sync();return}
    stage.innerHTML='';const vals=stdFn(),one=cur1(),hs=10/(MM*sc);
    objs.forEach(o=>{const el=document.createElement('div');el.className='cvo'+(sel.includes(o.id)?' sel':'')+(o.k==='hline'||o.k==='vline'?' ln':'');el.dataset.id=o.id;el.style.cssText=cvStyle(o);
      if(o.k==='text'){const sp=document.createElement('span'),raw=o.txt||'',sh=subT(raw,vals);sp.className='cvt';sp.textContent=sh||raw;el.appendChild(sp);if(!raw)el.classList.add('emp');else if(raw!==sh&&/\{[^{}]+\}/.test(raw))el.classList.add('tok')}
      else if(o.k==='logo')el.innerHTML=cvImg(opt.a4);
      if(one&&one.id===o.id){(o.k==='text'||o.k==='hline'?['w','e']:o.k==='vline'?['n','s']:o.k==='logo'?['nw','ne','sw','se']:['nw','n','ne','e','se','s','sw','w']).forEach(h=>{const q=HP[h],i=document.createElement('i');i.className='cvh';i.dataset.h=h;i.style.cssText=`left:${q[0]}%;top:${q[1]}%;width:${hs}mm;height:${hs}mm;margin:${-hs/2}mm 0 0 ${-hs/2}mm;cursor:${h}-resize`;el.appendChild(i)})}
      stage.appendChild(el)});
    if(!objs.length){const m=document.createElement('div');m.className='cvempty';m.textContent='Boş tuval · yukarıdan “Metin” ekleyin ya da “Hazır etiket” yükleyin';stage.appendChild(m)}
    sync();
  }
  function layout(){
    if(!host.clientWidth||!host.clientHeight)return;
    const base=Math.max(.2,Math.min(10,(host.clientWidth-2*PAD-1)/(W*MM),(host.clientHeight-2*PAD-1)/(H*MM)));sc=base*zoom;
    wrap.style.width=Math.ceil(W*MM*sc+2*PAD)+'px';wrap.style.height=Math.ceil(H*MM*sc+2*PAD)+'px';
    stage.style.cssText=`left:${PAD}px;top:${PAD}px;width:${W}mm;height:${H}mm;transform:scale(${sc});--gl:${(1/sc).toFixed(4)}px;--ol:${(1.6/(MM*sc)).toFixed(4)}mm;--hit:${(7/(MM*sc)).toFixed(4)}mm`;
    $t('[data-z]').textContent=Math.round(zoom*100)+'%';draw();
  }
  function setZoom(z,cx,cy){
    z=Math.max(.5,Math.min(10,z));if(z===zoom)return;
    const r=stage.getBoundingClientRect(),hr=host.getBoundingClientRect();if(cx==null){cx=hr.left+hr.width/2;cy=hr.top+hr.height/2}
    const k=MM*sc,mx=(cx-r.left)/k,my=(cy-r.top)/k;zoom=z;layout();
    const r2=stage.getBoundingClientRect();host.scrollLeft+=r2.left+mx*MM*sc-cx;host.scrollTop+=r2.top+my*MM*sc-cy;
  }
  function showG(gs){stage.querySelectorAll('.cvg').forEach(n=>n.remove());const t=1.2/(MM*sc);gs.forEach(g=>{const d=document.createElement('div');d.className='cvg';d.style.cssText=g.x!==undefined?`left:${g.x}mm;top:-20mm;width:${t}mm;height:${H+40}mm`:`top:${g.y}mm;left:-20mm;height:${t}mm;width:${W+40}mm`;stage.appendChild(d)})}
  const add=o=>{o.id=uid++;objs.push(o);sel=[o.id];draw();commit(1);return o};
  const dup=()=>{const n=selO().map(o=>({...o,x:rnd(o.x+2),y:rnd(o.y+2),id:uid++}));if(!n.length)return;objs.push(...n);sel=n.map(o=>o.id);draw();commit(1)};
  const del=()=>{if(!sel.length)return;objs=objs.filter(o=>!sel.includes(o.id));sel=[];draw();commit(1)};
  function caretAt(sp,pt){let rg=null;try{if(document.caretRangeFromPoint)rg=document.caretRangeFromPoint(pt.x,pt.y);else if(document.caretPositionFromPoint){const p=document.caretPositionFromPoint(pt.x,pt.y);if(p){rg=document.createRange();rg.setStart(p.offsetNode,p.offset);rg.collapse(true)}}}catch(x){}return rg&&sp.contains(rg.startContainer)?rg:null}
  function startEdit(o,pt,all){
    if(!o||o.k!=='text'||editing===o.id)return;
    editing=null;sel=[o.id];draw();
    const el=stage.querySelector(`[data-id="${o.id}"]`),sp=el&&el.querySelector('.cvt');if(!sp)return;
    editing=o.id;editSp=sp;sp.textContent=o.txt||'';
    try{sp.contentEditable='plaintext-only'}catch(x){}if(sp.contentEditable!=='plaintext-only')sp.contentEditable='true';
    el.classList.remove('emp','tok');el.classList.add('editing');
    sp.focus({preventScroll:true});
    const g=getSelection(),rg=(!all&&pt)?caretAt(sp,pt):null;
    if(rg){g.removeAllRanges();g.addRange(rg)}else{const r=document.createRange();r.selectNodeContents(sp);if(!all)r.collapse(false);g.removeAllRanges();g.addRange(r)}
    sp.oninput=()=>{o.txt=sp.innerText.replace(/\n$/,'');commit()};
    sp.onkeydown=e=>{const k=e.key;
      if(k==='Escape'||k==='Tab'||(k==='Enter'&&(e.ctrlKey||e.metaKey))){e.stopPropagation();e.preventDefault();sp.blur()}
      else e.stopPropagation()};
    sp.onpaste=e=>{e.preventDefault();const t=(e.clipboardData||window.clipboardData).getData('text/plain');document.execCommand('insertText',false,t)};
    sp.onblur=()=>{if(editing!==o.id)return;editing=null;editSp=null;o.txt=sp.innerText.replace(/\n$/,'');
      if(!o.txt.trim()){objs=objs.filter(x=>x!==o);sel=sel.filter(i=>i!==o.id)}
      draw();commit(1);try{host.focus({preventScroll:true})}catch(x){}};
  }
  function startMove(e,id,wasSel){
    const k=MM*sc,sx=e.clientX,sy=e.clientY,S0=selO().map(o=>({o,x:o.x,y:o.y})),ids=new Set(sel),bs=S0.map(a=>bx(a.o));
    const X1=Math.min(...bs.map(b=>b.x)),Y1=Math.min(...bs.map(b=>b.y)),X2=Math.max(...bs.map(b=>b.x+b.w)),Y2=Math.max(...bs.map(b=>b.y+b.h)),oth=objs.filter(o=>!ids.has(o.id)).map(bx),thr=7/k;let moved=false;
    const pick=(c,t)=>{let b=null;c.forEach(v=>t.forEach(x=>{const d=x-v;if(Math.abs(d)<thr&&(!b||Math.abs(d)<Math.abs(b.d)))b={d,x}}));return b};
    const mv=ev=>{let dx=(ev.clientX-sx)/k,dy=(ev.clientY-sy)/k;if(!moved&&Math.hypot(ev.clientX-sx,ev.clientY-sy)<4)return;moved=true;const gs=[];
      if(e.shiftKey&&!ev.altKey){if(Math.abs(dx)>Math.abs(dy))dy=0;else dx=0}
      if(snap&&!ev.altKey){const a=pick([X1+dx,(X1+X2)/2+dx,X2+dx],[0,W/2,W,...oth.flatMap(b=>[b.x,b.x+b.w/2,b.x+b.w])]),c=pick([Y1+dy,(Y1+Y2)/2+dy,Y2+dy],[0,H/2,H,...oth.flatMap(b=>[b.y,b.y+b.h/2,b.y+b.h])]);if(a){dx+=a.d;gs.push({x:a.x})}if(c){dy+=c.d;gs.push({y:c.x})}}
      S0.forEach(a=>{a.o.x=rnd(a.x+dx);a.o.y=rnd(a.y+dy);upd(a.o)});showG(gs);sync()};
    const up=ev=>{document.removeEventListener('pointermove',mv);document.removeEventListener('pointerup',up);document.removeEventListener('pointercancel',up);showG([]);
      if(moved){commit(1);draw();return}
      const o=objs.find(x=>x.id===id),now=Date.now(),dbl=lastClk.id===id&&now-lastClk.t<450;lastClk={id,t:now};
      if(o&&o.k==='text'&&!e.shiftKey&&sel.length===1&&(wasSel||dbl)){lastClk={id:0,t:0};startEdit(o,{x:ev.clientX,y:ev.clientY})}};
    document.addEventListener('pointermove',mv);document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up);
  }
  function startResize(e,hd){
    const o=cur1();if(!o)return;const k=MM*sc,sx=e.clientX,sy=e.clientY,o0={...o},h=hd.dataset.h;
    const mv=ev=>{const dx=(ev.clientX-sx)/k,dy=(ev.clientY-sy)/k;
      if(o.k==='logo'){const w=Math.max(3,rnd(h.includes('e')?o0.w+dx:o0.w-dx)),hh=rnd(w*LASP);o.w=w;o.h=hh;if(h.includes('w'))o.x=rnd(o0.x+o0.w-w);if(h.includes('n'))o.y=rnd(o0.y+o0.h-hh)}
      else{if(h.includes('e'))o.w=Math.max(1,rnd(o0.w+dx));if(h.includes('w')){const w=Math.max(1,rnd(o0.w-dx));o.x=rnd(o0.x+o0.w-w);o.w=w}
        if(o.k!=='text'){if(h.includes('s'))o.h=Math.max(1,rnd(o0.h+dy));if(h.includes('n')){const hh=Math.max(1,rnd(o0.h-dy));o.y=rnd(o0.y+o0.h-hh);o.h=hh}}}
      if(o.k==='text')o.w=Math.max(3,o.w);upd(o);sync()};
    const up=()=>{document.removeEventListener('pointermove',mv);document.removeEventListener('pointerup',up);document.removeEventListener('pointercancel',up);commit(1);draw()};
    document.addEventListener('pointermove',mv);document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up);
  }
  function startMarquee(e){
    const k=MM*sc,r0=stage.getBoundingClientRect(),Pt=ev=>[(ev.clientX-r0.left)/k,(ev.clientY-r0.top)/k],p0=Pt(e),base=e.shiftKey?sel.slice():[];
    if(!e.shiftKey&&sel.length){sel=[];draw()}
    const mq=document.createElement('div');mq.className='cvmq';stage.appendChild(mq);let moved=false;
    const mv=ev=>{const p=Pt(ev),x1=Math.min(p0[0],p[0]),x2=Math.max(p0[0],p[0]),y1=Math.min(p0[1],p[1]),y2=Math.max(p0[1],p[1]);if(!moved&&Math.hypot(ev.clientX-e.clientX,ev.clientY-e.clientY)<3)return;moved=true;
      mq.style.cssText=`left:${x1}mm;top:${y1}mm;width:${x2-x1}mm;height:${y2-y1}mm`;
      const hit=objs.filter(o=>{const b=bx(o);return b.x<x2&&b.x+b.w>x1&&b.y<y2&&b.y+b.h>y1}).map(o=>o.id);sel=[...new Set([...base,...hit])];
      stage.querySelectorAll('.cvo').forEach(el=>el.classList.toggle('sel',sel.includes(+el.dataset.id)))};
    const up=()=>{document.removeEventListener('pointermove',mv);document.removeEventListener('pointerup',up);document.removeEventListener('pointercancel',up);mq.remove();if(moved)draw()};
    document.addEventListener('pointermove',mv);document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up);
  }
  function startPan(e){
    const sx=e.clientX,sy=e.clientY,l=host.scrollLeft,t=host.scrollTop;host.classList.add('pan');
    const mv=ev=>{host.scrollLeft=l-(ev.clientX-sx);host.scrollTop=t-(ev.clientY-sy)};
    const up=()=>{host.classList.remove('pan');document.removeEventListener('pointermove',mv);document.removeEventListener('pointerup',up);document.removeEventListener('pointercancel',up)};
    document.addEventListener('pointermove',mv);document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up);
  }
  host.addEventListener('pointerdown',e=>{
    if(e.button===1||(e.button===0&&space)){e.preventDefault();return startPan(e)}
    if(e.button)return;
    const oe=e.target.closest('.cvo'),id=oe?+oe.dataset.id:null;let hd=e.target.closest('.cvh');
    if(editing){if(oe&&id===editing&&e.target.closest('.cvt'))return;finishEdit();hd=null}
    host.focus({preventScroll:true});e.preventDefault();
    if(hd)return startResize(e,hd);
    if(id!==null&&objs.some(o=>o.id===id)){
      const wasSel=sel.length===1&&sel[0]===id;
      if(e.shiftKey){sel=sel.includes(id)?sel.filter(x=>x!==id):[...sel,id];draw();if(!sel.includes(id))return}
      else if(!sel.includes(id)){sel=[id];draw()}
      startMove(e,id,wasSel)}
    else startMarquee(e);
  });
  host.addEventListener('dblclick',e=>{const oe=e.target.closest('.cvo');if(!oe||editing)return;const o=objs.find(x=>x.id==oe.dataset.id);if(o&&o.k==='text')startEdit(o,{x:e.clientX,y:e.clientY})});
  host.addEventListener('pointermove',e=>{if(!posEl)return;const r=stage.getBoundingClientRect(),k=MM*sc,x=(e.clientX-r.left)/k,y=(e.clientY-r.top)/k;posEl.textContent=x>=-5&&y>=-5&&x<=W+5&&y<=H+5?`${rnd(x)} , ${rnd(y)} mm`:''});
  host.addEventListener('pointerleave',()=>{if(posEl)posEl.textContent=''});
  host.addEventListener('wheel',e=>{if(!(e.ctrlKey||e.metaKey))return;e.preventDefault();setZoom(zoom*(e.deltaY<0?1.12:1/1.12),e.clientX,e.clientY)},{passive:false});
  host.addEventListener('blur',()=>{space=false;host.classList.remove('spc')});
  host.addEventListener('keyup',e=>{if(e.key===' '){space=false;host.classList.remove('spc')}});
  host.addEventListener('keydown',e=>{if(editing||e.target!==host)return;const c=e.ctrlKey||e.metaKey,k=e.key.toLowerCase(),eat=()=>{e.preventDefault();e.stopPropagation()};
    if(e.key===' '){eat();space=true;host.classList.add('spc')}
    else if(c&&k==='z'){eat();e.shiftKey?redo():undo()}else if(c&&k==='y'){eat();redo()}
    else if(c&&k==='a'){eat();sel=objs.map(o=>o.id);draw()}else if(c&&k==='d'){eat();dup()}
    else if(c&&k==='c'){eat();clip=JSON.stringify(selO())}
    else if(c&&k==='v'&&clip){eat();const n=JSON.parse(clip).map(o=>({...o,x:rnd(o.x+2),y:rnd(o.y+2),id:uid++}));objs.push(...n);sel=n.map(o=>o.id);draw();commit(1)}
    else if(k==='delete'||k==='backspace'){eat();del()}
    else if((k==='enter'||k==='f2')&&cur1()&&cur1().k==='text'){eat();startEdit(cur1())}
    else if(k==='escape'&&sel.length){eat();sel=[];draw()}
    else if(!c&&(k==='+'||k==='=')){eat();setZoom(zoom*1.25)}else if(!c&&(k==='-'||k==='_')){eat();setZoom(zoom/1.25)}else if(!c&&k==='0'){eat();zoom=1;layout();host.scrollLeft=host.scrollTop=0}
    else{const st=e.shiftKey?2:e.altKey?.1:.5,m={ArrowLeft:[-st,0],ArrowRight:[st,0],ArrowUp:[0,-st],ArrowDown:[0,st]}[e.key];if(m&&sel.length){eat();selO().forEach(o=>{o.x=rnd(o.x+m[0]);o.y=rnd(o.y+m[1])});draw();commit()}}});
  tb.addEventListener('mousedown',e=>{if(e.target.closest('button'))e.preventDefault()});
  const newText=txt=>add({k:'text',x:2,y:+(H/2-3).toFixed(1),w:+(W-4).toFixed(1),txt,fs:opt.a4?11:16,ff:'Arial',b:1,i:0,u:0,al:'center',ls:0});
  tb.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const a=b.dataset.a;
    if(editing&&!(b.dataset.bt||b.dataset.ta))finishEdit();
    if(a==='t'){const n=newText('Metin');startEdit(n,null,true)}
    else if(a==='r')add({k:'rect',x:2,y:2,w:+(W-4).toFixed(1),h:+(H-4).toFixed(1),t:.35,ds:0});
    else if(a==='h')add({k:'hline',x:2,y:+(H/2).toFixed(1),w:+(W-4).toFixed(1),t:.35,ds:0});
    else if(a==='v')add({k:'vline',x:+(W/2).toFixed(1),y:2,h:+(H-4).toFixed(1),t:.35,ds:0});
    else if(a==='l')add({k:'logo',x:3,y:3,w:opt.a4?16:22,h:+((opt.a4?16:22)*LASP).toFixed(1)});
    else if(a==='std'){objs=opt.std().map(x=>({...x,id:uid++}));sel=[];draw();commit(1)}
    else if(a==='clr'){if(!objs.length)return;objs=[];sel=[];draw();commit(1)}
    else if(a==='undo')undo();else if(a==='redo')redo();
    else if(a==='zi')setZoom(zoom*1.25);else if(a==='zo')setZoom(zoom/1.25);else if(a==='zf'){zoom=1;layout();host.scrollLeft=host.scrollTop=0}
    else if(a==='grid'){grid=!grid;sync()}else if(a==='snap'){snap=!snap;sync()}
    else if(a==='dup')dup();else if(a==='del')del();
    else if(a==='fr'){const s_=selO();objs=[...objs.filter(x=>!sel.includes(x.id)),...s_];draw();commit(1)}
    else if(a==='bk'){const s_=selO();objs=[...s_,...objs.filter(x=>!sel.includes(x.id))];draw();commit(1)}
    else if(a==='ds'){const t=selO().filter(x=>x.k==='rect'||x.k==='hline'||x.k==='vline'),v=!(t[0]&&t[0].ds);t.forEach(x=>x.ds=v?1:0);draw();commit(1)}
    else if(b.dataset.bt){selO().filter(x=>x.k==='text').forEach(x=>x[b.dataset.bt]=x[b.dataset.bt]?0:1);draw();commit(1)}
    else if(b.dataset.ta){selO().filter(x=>x.k==='text').forEach(x=>x.al=b.dataset.ta);draw();commit(1)}
    else if(b.dataset.al2){const S_=selO();if(!S_.length)return;const bs=S_.map(bx),R=S_.length>1?{x:Math.min(...bs.map(q=>q.x)),y:Math.min(...bs.map(q=>q.y)),w:0,h:0}:{x:0,y:0,w:W,h:H};
      if(S_.length>1){R.w=Math.max(...bs.map(q=>q.x+q.w))-R.x;R.h=Math.max(...bs.map(q=>q.y+q.h))-R.y}
      S_.forEach((q,i)=>{const z=bs[i],d=b.dataset.al2;if(d==='l')q.x=rnd(q.x+R.x-z.x);else if(d==='c')q.x=rnd(q.x+R.x+R.w/2-(z.x+z.w/2));else if(d==='r')q.x=rnd(q.x+R.x+R.w-(z.x+z.w));else if(d==='t')q.y=rnd(q.y+R.y-z.y);else if(d==='m')q.y=rnd(q.y+R.y+R.h/2-(z.y+z.h/2));else q.y=rnd(q.y+R.y+R.h-(z.y+z.h))});draw();commit(1)}
    if(!editing)host.focus({preventScroll:true})});
  tb.addEventListener('change',e=>{const t=e.target;if(t.dataset.a==='fld'&&t.value){const n=newText(t.value);t.value='';host.focus({preventScroll:true})}});
  tb.addEventListener('input',e=>{const t=e.target,f=t.dataset.f,p=t.dataset.p,lt=t.dataset.lt;
    if(f){const v=f==='ff'?t.value:parseFloat(t.value);if(f!=='ff'&&!(v>=(f==='fs'?4:0)&&v<=(f==='fs'?200:5)))return;selO().filter(o=>o.k==='text').forEach(o=>o[f]=v)}
    else if(lt){const v=parseFloat(t.value);if(!(v>=.05&&v<=5))return;selO().filter(o=>o.k==='rect'||o.k==='hline'||o.k==='vline').forEach(o=>o.t=v)}
    else if(p){const o=cur1(),v=parseFloat(t.value);if(!o||isNaN(v))return;if((p==='w'||p==='h')&&v<=0)return;if(p==='w'&&o.k==='vline'||p==='h'&&(o.k==='text'||o.k==='hline'))return;o[p]=v}
    else return;draw();commit()});
  let ro=null;try{ro=new ResizeObserver(()=>layout());ro.observe(host)}catch(x){}
  layout();
  return{layout,get,flush:()=>{try{finishEdit()}catch(x){}commit(1);ro&&ro.disconnect()}};
}
