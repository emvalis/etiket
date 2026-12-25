/* ── pencere (popup) ── */
function ask(html,onAct){return new Promise(res=>{
  const mo=$('#mo'),d=$('#dlg'),prev=document.activeElement;d.innerHTML=html;d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.insertAdjacentHTML('afterbegin','<button type="button" class="dx" data-r="0" aria-label="Kapat" title="Kapat (Esc)" data-nosnd>×</button>');mo.classList.add('on');SND.pop();
  const fin=v=>{mo.classList.remove('on');mo.onclick=mo.onmousedown=d.onclick=d.oninput=null;document.removeEventListener('keydown',kd);try{prev&&prev.focus&&prev.focus({preventScroll:true})}catch(x){}res(v)};
  const kd=e=>{if(e.key==='Escape')fin(null);else if(e.key==='Tab'){const f=[...d.querySelectorAll('button,input,select,textarea,[tabindex="0"]')].filter(x=>!x.disabled&&!x.hidden&&x.offsetParent!==null);if(!f.length)return;const a=f[0],z=f[f.length-1];if(!d.contains(document.activeElement)||document.activeElement===d){e.preventDefault();(e.shiftKey?z:a).focus()}else if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}};document.addEventListener('keydown',kd);
  let dn=false;mo.onmousedown=e=>{dn=e.target===mo};mo.onclick=e=>{if(dn&&e.target===mo)fin(null);dn=false};
  d.onclick=async e=>{const b=e.target.closest('[data-r]');if(!b)return;const r=b.dataset.r;if(onAct&&await onAct(r,d)===false)return;fin(r)};
  d.tabIndex=-1;(d.querySelector('[data-f]')||d).focus({preventScroll:true});
})}
const cf=(i,t,m,ok,dan)=>`<div class="dic ${dan?'dan':''}">${ic(i,26)}</div><h3>${t}</h3><p class="dm">${m}</p><div class="da"><button class="btn sec" data-r="0" data-f>Vazgeç</button><button class="btn ${dan?'dng':'pri'}" data-r="1">${ok}</button></div>`;
async function clearAll(){
  if(!(ITEMS.length||S.start||S.rf||S.rt||S.rx)){toast('Temizlenecek bir şey yok');return}
  if(await ask(cf('trash','Her şey temizlensin mi?',`${ITEMS.length} etiket, elle düzenlemeler ve başlangıç konumu sıfırlanır. Müdürlük ve yıl korunur.`,'Evet, temizle',1))!=='1')return;
  S.list=S.rf=S.rt=S.rx='';S.start=0;S.page=0;S.ov={};S.extra=0;syncInputs();render();SND.ok();toast('Temizlendi','ok');
}
const P3T=[2.5,4.3,10.1,12.6],P3PL='<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>',P3PA='<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/></svg>';
const p3an=()=>document.getAnimations().filter(a=>String(a.animationName||'').startsWith('p3'));
const P3LP='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>';
function p3set(paused,loop){const b=document.querySelector('#dlg .p3pb');if(!b)return;b.dataset.p=paused?'1':'0';b.setAttribute('aria-label',paused?'Başlat':loop?'Döngüde, durdurmak için basın':'Durdur');b.innerHTML=paused?P3PL:loop?P3LP:P3PA}
let P3SEG=null;const P3B=[0,3.08,7.28,12.04,14];
function p3seek(t){p3an().forEach(a=>a.currentTime=t*1000)}
function p3step(li){const k=[...li.parentNode.children].indexOf(li),all=[...li.parentNode.children];
 if(P3SEG&&P3SEG.k===k){P3SEG=null;all.forEach(x=>x.classList.remove('p3sel'));p3set(false,false);p3an().forEach(a=>a.play());return}
 P3SEG={k,a:P3B[k],b:P3B[k+1]};all.forEach(x=>x.classList.toggle('p3sel',x===li));p3seek(P3SEG.a);p3an().forEach(a=>a.play());p3set(false,true)}
document.addEventListener('click',e=>{const b=e.target.closest('#dlg .p3pb');if(b){const was=b.dataset.p==='1';if(was){P3SEG=null;document.querySelectorAll('#dlg .steps li').forEach(x=>x.classList.remove('p3sel'))}p3an().forEach(a=>was?a.play():a.pause());p3set(!was);return}const li=e.target.closest('#dlg .steps li');if(li)p3step(li)});
document.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const li=e.target.closest&&e.target.closest('#dlg .steps li');if(li){e.preventDefault();p3step(li)}});
setInterval(()=>{if(!P3SEG)return;const b=document.querySelector('#dlg .p3pb');if(!b||b.dataset.p==='1')return;const c=p3an().find(x=>x.animationName==='p3pp');if(!c)return;const t=c.currentTime/1000;if(t>=P3SEG.b||t<P3SEG.a-.2)p3seek(P3SEG.a)},40);
function a4GuideHTML(mode){const P=pages(),n=ITEMS.length;
  let cf='',cb='';
  for(let r=0;r<8;r++)for(let c=0;c<3;c++){
    cf+=`<rect x="${2+c*15.5}" y="${8+r*8.25}" width="14" height="7.6" rx=".8" fill="#fffdf4" stroke="#b5b5b5" stroke-width=".35"/>`;
    cb+=`<rect x="${2+c*15.5}" y="${(60.4-r*8.25).toFixed(2)}" width="14" height="7.6" rx=".8" fill="none" stroke="#b9b09a" stroke-width=".3" stroke-dasharray="1.2 .9" opacity=".7"/>`;
  }
  const front=`<rect width="54" height="76" fill="#fff" stroke="#8d8d8d" stroke-width=".7"/>${cf}<rect x="47" width="7" height="76" fill="#4f8cff" opacity=".28"/><rect width="54" height="8" fill="#4f8cff" opacity=".28"/><g class="lbar"><rect width="2" height="76" fill="#f07a0a"/><rect y="74" width="54" height="2" fill="#f07a0a"/></g>`;
  const back=`<rect width="54" height="76" fill="#efeadb" stroke="#8d8d8d" stroke-width=".7"/>${cb}<rect x="47" width="7" height="76" fill="#4f8cff" opacity=".28"/><rect y="68" width="54" height="8" fill="#4f8cff" opacity=".28"/><g class="lbar"><rect width="2" height="76" fill="#f07a0a"/><rect width="54" height="2" fill="#f07a0a"/></g><text x="29" y="40" text-anchor="middle" font-size="7" font-weight="700" fill="#a39b85" font-family="Nunito">ARKA</text>`;
  const html=`<h3>${mode==='help'?'Nasıl yazdırılır? · A4':'Yazdırmaya hazırlanıyor'}</h3>
 <div class="gdgrid"><div class="gdl">
  <div class="p3" role="img" aria-label="Etiket kâğıdını dikeyde takla attırıp, etiketli yüz aşağı gelecek şekilde yazıcı kasasına koyma animasyonu">
   <button type="button" class="p3pb" data-p="0" aria-label="Durdur"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/></svg></button>
   <div class="p3w">
    <div class="p3p p3sh" style="--w:330px;--h:250px;transform:translate3d(0,102px,-40px) rotateX(90deg)"></div>
    <div class="p3p p3pf" style="--w:210px;--h:70px;transform:translate3d(0,65px,-10px)"><span class="p3slot"></span><span class="p3tx">YAZICI</span><i class="p3led"></i></div>
    <div class="p3p p3pt" style="--w:210px;--h:150px;transform:translate3d(0,30px,-85px) rotateX(90deg)"></div>
    <div class="p3p p3ps" style="--w:150px;--h:70px;transform:translate3d(-105px,65px,-85px) rotateY(90deg)"></div>
    <div class="p3p p3ps" style="--w:150px;--h:70px;transform:translate3d(105px,65px,-85px) rotateY(90deg)"></div>
    <div class="p3t">
     <div class="p3p p3tb" style="--w:96px;--h:130px;transform:rotateX(90deg)"></div>
     <div class="p3p p3tl" style="--w:96px;--h:9px;transform:translate3d(0,-4.5px,65px)"></div>
     <div class="p3p p3tl" style="--w:130px;--h:9px;transform:translate3d(-48px,-4.5px,0) rotateY(90deg)"></div>
     <div class="p3p p3tl" style="--w:130px;--h:9px;transform:translate3d(48px,-4.5px,0) rotateY(90deg)"></div>
    </div>
    <div class="p3p p3ax" style="--w:190px;--h:0px;transform:translate3d(0,0,70px)"></div>
    <div class="p3p p3ar" style="--w:170px;--h:170px;transform:translate3d(-82px,0,70px) rotateY(90deg)"><svg viewBox="0 0 170 170"><path d="M85 23A62 62 0 0 0 23 85" fill="none" stroke="var(--ac)" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 9"/><path d="M85 23A62 62 0 0 0 23 85" fill="none" stroke="var(--ac)" stroke-width="4" stroke-linecap="round"/><path d="M11 78L35 78L23 101z" fill="var(--ac)"/></svg></div>
    <div class="p3p p3pp" style="--w:84px;--h:119px">
     <div class="p3f"><svg viewBox="0 0 54 76">${front}</svg></div>
     <div class="p3f" style="transform:rotateX(180deg)"><svg viewBox="0 0 54 76">${back}</svg></div>
    </div>
   </div>
  </div>
  <div class="p3c"><span class="k1">1 · Turuncu kenarlar (sol ve alt) kısa boşluktur</span><span class="k2">2 · Takla atın: alt kenar yukarı, üst kenar aşağı gelsin</span><span class="k3">3 · Etiketli yüz aşağı bakacak şekilde kasaya yatırıp sonuna kadar itin</span><span class="k4">4 · Hazır: tek taraflı yazdırın</span></div>
  <p class="p3h">Bir adıma dokunun: o adım tekrar tekrar oynar. Oynat düğmesi hepsini sırayla akıtır.</p></div><div class="gdr">
  ${mode==='help'?'':`<p class="pc"><b>${P}</b> sayfa · <b>${n}</b> etiket</p>`}
  <ol class="steps">
   <li style="--i:0" role="button" tabindex="0"><span class="n">1</span><span><b>Kâğıdın yönüne bakın.</b> Etiket kâğıdında <b style="color:#f07a0a">sol ve alt</b> boşluk kısa, <b style="color:#4f8cff">üst ve sağ</b> boşluk uzundur (L şekli). Dört köşe eşit olmadığı için yön önemlidir.</span></li>
   <li style="--i:1" role="button" tabindex="0"><span class="n">2</span><span><b>Kâğıdı dikeyde takla attırın.</b> Kâğıdı alt kenarından yukarı doğru çevirip ters yüz edin: üst kenar alta, alt kenar üste gelir; etiketli yüz arkaya (aşağıya) bakar. Soldaki kısa boşluk solda kalır, kısa boşluklu L köşesi sol-üste geçer.</span></li>
   <li style="--i:2" role="button" tabindex="0"><span class="n">3</span><span><b>Yazıcı kasasına koyun.</b> Kasayı dışarı çekin, ${mode==='help'?'sayfaları':P+' sayfayı'} bu yönde (etiketli yüz aşağı) yatırın ve kasayı sonuna kadar itin.</span></li>
   <li style="--i:3" role="button" tabindex="0"><span class="n">4</span><span><b>Tek taraflı yazdırın.</b> “İki taraflı (Duplex)” kapalı, ölçek %100, kenar boşlukları “Yok”, üstbilgi ve altbilgi kapalı olmalı.</span></li>
  </ol>${mode==='print'&&BAD.length?`<div class="wn">⚠ ${BAD.length} geçersiz değer var. Yine de yazdırılır.</div>`:''}${mode==='print'?emptyWarn():''}</div></div>
  ${guideFoot(mode,'a4')}`;
  return html;
}

const todayS=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const hiddenToday=dev=>store.get('ebs_hide_'+dev,'')===todayS(),setHide=dev=>store.set('ebs_hide_'+dev,todayS()),clearHide=dev=>store.set('ebs_hide_'+dev,'');
const emptyWarn=()=>{const m=[!S.mudur.trim()&&'Müdürlük',!S.yil.trim()&&ITEMS.some(i=>i.k!=='date')&&'Yıl'].filter(Boolean);return m.length?`<div class="wn">⚠ ${m.join(' ve ')} alanı boş. Etiketlerde bu bilgi eksik çıkar.</div>`:''};
function guideFoot(mode,dev){
  if(mode==='print')return `<label class="hidchk"><input type="checkbox" id="hideToday"><span>Bugün bir daha gösterme</span></label><div class="da" style="margin-top:12px"><button class="btn sec" data-r="0">Vazgeç</button><button class="btn pri" data-r="1" data-f>Anladım, yazdır</button></div>`;
  const h=hiddenToday(dev);
  return `<div class="hidst${h?' on':''}">${h?'Bugün için “gösterme” seçili: yazdırırken bu rehber çıkmıyor.':'Rehber her yazdırmada gösteriliyor.'}</div><div class="da" style="margin-top:12px"><button class="btn sec" data-r="rst" data-nosnd${h?'':' disabled'}>Sıfırla</button><button class="btn pri" data-r="0" data-f>Kapat</button></div>`;
}
async function askG(html,cls,dev){const dlg=$('#dlg');if(cls)dlg.classList.add(cls);
  try{return await ask(html,r=>{if(r==='1'){const c=$('#hideToday');if(c&&c.checked){setHide(dev);toast('Bugün boyunca bu rehber gösterilmeyecek','ok')}}})}
  finally{if(cls)dlg.classList.remove(cls)}}
async function helpGuide(){
  const dev=S.dev==='postek'?'postek':'a4',dlg=$('#dlg');P3SEG=null;if(dev==='a4')dlg.classList.add('wide2');
  try{await ask(dev==='a4'?a4GuideHTML('help'):pGuideHTML('help'),r=>{
    if(r==='rst'){clearHide(dev);toast('Bugün için “gösterme” ayarı sıfırlandı','ok');SND.ok();
      const st=$('#dlg .hidst');if(st){st.classList.remove('on');st.textContent='Rehber her yazdırmada gösteriliyor.'}const b=$('#dlg [data-r=rst]');if(b)b.disabled=true;return false}})}
  finally{dlg.classList.remove('wide2')}
}
async function startPrint(){render();if(S.dev==='postek')return startPrintP();P3SEG=null;
  if(!ITEMS.length){SND.err();toast('Yazdırılacak etiket yok. Önce numara girin.','err');return}
  if(!hiddenToday('a4')&&await askG(a4GuideHTML('print'),'wide2','a4')!=='1')return;
  await doPrint();
}
let printing=false;
const loadFonts=()=>Promise.race([Promise.all([`${CFG.fw} 15px ${a4ff()}`,`italic ${CFG.fw} 15px ${a4ff()}`,'700 8px Nunito','700 12px Nunito'].map(f=>document.fonts.load(f))),new Promise(r=>setTimeout(r,2500))]).catch(()=>{});
async function printNow(){
  await Promise.all([...document.querySelectorAll('#pa img')].map(i=>i.decode?i.decode().catch(()=>{}):0));
  await new Promise(r=>setTimeout(r,120));window.print();
}
async function doPrint(){
  if(printing)return;printing=true;
  try{SND.print();await loadFonts();FC.clear();buildPrint();await printNow()}
  finally{printing=false}
}
function buildPrint(){const pa=$('#pa');pa.innerHTML='';setPageCss();if(S.dev==='postek')ITEMS.forEach((it,k)=>pa.appendChild(buildLabel(it,CFG2,S.pt,false,false,S.ov['p'+k])));else for(let p=0;p<pages();p++)pa.appendChild(buildSheet(p,false))}
addEventListener('beforeprint',()=>{if(!$('#pa').children.length)buildPrint()});
addEventListener('afterprint',()=>{$('#pa').innerHTML='';if(_tb){CFG=_tb;_tb=null;applyCfg()}});
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&(e.key||'').toLowerCase()==='p'){e.preventDefault();if(!$('#mo').classList.contains('on'))startPrint()}});
