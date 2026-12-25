/* ── etiket sayfası ── */
const FC=new Map(),cv=document.createElement('canvas').getContext('2d');
const A4F={mono:"'JetBrains Mono',ui-monospace,monospace",nunito:"Nunito,sans-serif",arial:"Arial,Helvetica,sans-serif",times:"'Times New Roman',Times,serif"},A4AL={c:'center',l:'left',r:'right'};
const a4ff=()=>A4F[CFG.ff]||A4F.mono,a4kc=()=>Math.round(50*Math.max(1,(+CFG.kfs||8)/8)),a4kw=()=>CFG.keys==='0'?0:a4kc()+5,a4vw=()=>Math.max(24,(CFG.labelW*MM-2*(CFG.borderOffset*MM+1))*.7-14-a4kw()-1);
function fit(t,w,mx){mx=mx||15;const key=t+'|'+w+'|'+mx+'|'+CFG.ff+'|'+CFG.fw;if(FC.has(key))return FC.get(key);let f=mx;while(f>6){cv.font=`${CFG.fw} ${f}px ${a4ff()}`;if(cv.measureText(t).width<=w)break;f-=.5}FC.set(key,f);return f}
/* px cinsinden yazı boyutu: elle değer kesin, ayar değeri en büyük sınır (sığmazsa küçülür), 0 = otomatik */
function a4fs(i,t,ov,vw){const o=ov&&+ov['f'+i]>0?+ov['f'+i]*96/72:0,st=+CFG['fs'+'MEY'[i]]>0?CFG['fs'+'MEY'[i]]*96/72:0;return o||fit(t||'—',vw,st||15)}
/* uzun müdürlük adı çok küçülecekse iki satıra bölünür */
function a4lines(i,t,ov,vw){
  const f=a4fs(i,t,ov,vw),w=String(t).trim().split(/\s+/);
  if(i!==0||(ov&&+ov['f'+i]>0)||w.length<2)return{f,l:[t]};
  cv.font=`${CFG.fw} ${f}px ${a4ff()}`;
  if(f>=10&&cv.measureText(t).width<=vw)return{f,l:[t]};
  const mx=Math.min(CFG.fsM>0?CFG.fsM*96/72:15,CFG.labelH*MM/3/2.3);
  let best=null;
  for(let k=1;k<w.length;k++){const a=w.slice(0,k).join(' '),b=w.slice(k).join(' '),g=Math.min(fit(a,vw,mx),fit(b,vw,mx));if(!best||g>best.f)best={f:g,l:[a,b]}}
  return best.f>f||cv.measureText(t).width>vw?best:{f,l:[t]};
}
function cellInner(it,ov,nd){
  const vw=a4vw(),kw=a4kw();
  let mu=S.mudur,yev='',yil=S.yil,dv=false;
  if(it){if(it.k==='date'){yil=it.v;dv=true}else yev=it.v}
  if(ov){if(ov.t1)yev=ov.t1;if(ov.t2){yil=ov.t2;dv=false}}
  if(CFG.mc==='u')mu=String(mu||'').toLocaleUpperCase('tr');
  if(ov&&ov.cv&&ov.cv.length&&!ov.q)return `<div class="a4cv">${cvHTML(ov.cv,[mu,yev,yil],1)}</div>`;
  const row=(k,v,d,i)=>{const t=v||(nd?'':'—'),x=ov&&+ov['x'+i]||0,y=ov&&+ov['y'+i]||0;
    const L=a4lines(i,t,ov,vw);let st=`font-size:${L.f}px;${L.l.length>1?'line-height:1.1;':''}font-family:${a4ff()};font-weight:${CFG.fw};text-align:${A4AL[CFG.al]||'center'};`;if(x||y)st+=`transform:translate(${x}mm,${y}mm);`;
    return `<div class="rw">${kw?`<span class="k" style="font-size:${CFG.kfs}px;width:${a4kc()}px">${k}</span>`:''}<span class="v${v?(d&&CFG.datei!=='0'?' dv':''):' ev'}" style="${st}">${L.l.map(esc).join('<br>')}</span></div>`};
  return `<div class="lg">${CFG.logo==='0'?'':`<img src="${LOGO}" alt="">`}</div><div class="rt">${row('Müd. :',mu,0,0)}${row('Yevmiye :',yev,0,1)}${row('Yıl :',yil,dv,2)}</div>`;
}
function buildSheet(p,int){
  const sh=document.createElement('div');sh.className='sheet'+(int&&p===0?' sel':'')+(CFG.lines==='0'?' nob':'');
  for(let pos=0;pos<PER;pos++){
    const g=p*PER+pos,sk=g<S.start,it=sk?null:ITEMS[g-S.start]||null,man=!!(it&&it.k==='blank'),ov=man?S.ov['a'+(g-S.start)]||null:null;
    const c=document.createElement('div');c.className='lc '+(sk?'skipped':it?'filled'+(man?' man':''):'empty')+(int&&g===S.start?' st':'');
    if(ov&&ov.cv&&ov.cv.length&&!ov.q)c.classList.add('cvc');c.innerHTML=cellInner(it,ov,man);if(int)c.style.setProperty('--n',pos);
    if(int){c.insertAdjacentHTML('beforeend',`<i class="cn">${pos+1}</i>`+(g===S.start?'<i class="sm">▶ BAŞLANGIÇ</i>':'')+'<i class="tip">Buradan başla</i>'+(man?`<button type="button" class="eb${ov?' has':''}" title="Yevmiye ve yılı elle yaz" aria-label="Yevmiye ve yılı elle yaz" data-nosnd>✎ Düzelt</button>`:''));
      if(p===0){let t;c.onclick=man?e=>{clearTimeout(t);if(e.detail<2)t=setTimeout(()=>selectStart(pos),280)}:()=>selectStart(pos);c.addEventListener('dblclick',()=>clearTimeout(t))}
      if(man){const eb=c.querySelector('.eb');eb.onclick=e=>{e.stopPropagation();editLabel('a4',g-S.start)};c.ondblclick=e=>{e.stopPropagation();editLabel('a4',g-S.start)}}}
    sh.appendChild(c);
  }
  return sh;
}
let _lp=-1;
function renderPreview(){const w=$('#sw');if(S.dev==='postek'){renderRoll(w);return}w.classList.remove('rm');w.innerHTML='';const sh=buildSheet(S.page,true);if(_lp!==S.page+S.dev){sh.classList.add('enter');_lp=S.page+S.dev}w.appendChild(sh);fitScale()}
function fitScale(){if(S.dev==='postek'){renderRoll($('#sw'));return}const el=$('#sw .sheet,#sw .plb');if(!el)return;const av=$('#pv').clientWidth-(innerWidth<700?24:64);if(av<=0)return;const pk=el.classList.contains('plb'),nw=pk?CFG2.labelW*MM:793.7,nh=pk?CFG2.labelH*MM:1122,sc=pk?Math.max(.25,Math.min(2.4,av/nw)):Math.max(.25,Math.min(1,av/793.7));el.style.transform=`scale(${sc})`;$('#sw').style.width=nw*sc+'px';$('#sw').style.height=nh*sc+'px'}
function selectStart(i){S.start=i;S.page=0;SND.sel();render()}
/* ── ekranı güncelle ── */
function paintMode(){document.querySelectorAll('.seg button').forEach(b=>b.classList.toggle('on',b.dataset.m===S.mode));$('#pL').style.display=S.mode==='list'?'':'none';$('#pR').style.display=S.mode==='range'?'':'none'}
function paintStatus(){const _o=$('#hb').textContent;paintStatus0();if($('#hb').textContent!==_o)['#hb','#pb2'].forEach(q=>{const b=$(q);b.classList.remove('bump');void b.offsetWidth;b.classList.add('bump')})}
function paintStatus0(){
  const n=ITEMS.length,P=pages(),vm=$('#vm');let t='',c='';
  if(RERR){c='err';t='⚠ '+RERR}
  else if(BAD.length){c='err';t=`⚠ Geçersiz ${S.mode==='list'?'değer':'hariç tutma'}: ${BAD.slice(0,4).join(', ')}${BAD.length>4?' …':''}`}
  else if(n){c='ok';t=S.dev==='postek'?`✓ ${n} etiket`:`✓ ${n} etiket · ${P} sayfa`;if(DUPS){c='warn';t+=` · ${DUPS} tekrar eden değer`}if(CAP){c='warn';t+=` · en fazla ${MAX} etiket işlenir`}}
  vm.className='vm '+(t?c:'hid');vm.textContent=t;
  $('#cnt').textContent=`${ITEMS.filter(i=>i.k!=='blank').length} değer`;$('#rinfo').textContent=n?`${n} etiket üretilecek`:'';
  $('#hb').textContent=$('#pb2').textContent=S.dev==='postek'?`${n} etiket`:`${n} etiket · ${P} sayfa`;
}
function paintPager(){const P=pages();$('#pTxt').textContent=(S.dev==='postek'?'Etiket ':'Sayfa ')+`${S.page+1} / ${P}`;{const be=$('#bEdit');if(be){const man=!!(ITEMS[S.page]&&ITEMS[S.page].k==='blank'),has=!!S.ov['p'+S.page];be.style.display=man?'':'none';be.textContent=(has?'✎ Düzenlendi · değiştir':'✎ Düzelt')+(S.pt==='basiz'?' (yevmiye · yıl · tuval)':' (yevmiye · yıl)');be.classList.toggle('has',has)}}$('#pPrev').disabled=S.page<=0;$('#pNext').disabled=S.page>=P-1;$('#ph').textContent=S.dev==='postek'?'Her etiket ayrı sayfa olarak basılır':S.page===0?'Etikete tıkla: başlangıç seç':'Başlangıç yalnızca 1. sayfada seçilir'}
function render(){gen();S.page=Math.max(0,Math.min(S.page,pages()-1));save();paintStatus();paintPager();renderPreview()}
const deb=(f,ms)=>{let t;return()=>{clearTimeout(t);t=setTimeout(f,ms)}},_rd=deb(()=>{rdPend=false;render()},130),rd=()=>{rdPend=true;_rd()};
let rdPend=false;
function toast(m,t){const d=document.createElement('div');d.className='toast '+(t||'');d.textContent=m;$('#toasts').appendChild(d);setTimeout(()=>{d.classList.add('out');setTimeout(()=>d.remove(),320)},2400)}
