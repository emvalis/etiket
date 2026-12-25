/* ── Postek ayarları ── */
const TABS2=[
 ['basili','Baskılı etiket','Logo, çerçeve ve başlıklar etikette hazır basılı. Sadece değişken yazılar (müdürlük, yevmiye, yıl) basılır.',[
  ['1 · Yazı boyutu (pt, en büyük)',[['Müdürlük','fsM',6,40,.5],['Yevmiye','fsE',6,60,.5],['Yıl','fsY',6,60,.5]]],
  ['2 · Yazı yüksekliği · her satır ayrı (mm) · − yukarı, + aşağı',[['Müdürlük','dyM',-10,10,.1],['Yevmiye','dyE',-10,10,.1],['Yıl','dyY',-10,10,.1]]],
  ['3 · Yevmiye ve Yıl yeri',[['Başlangıç (soldan mm)','valX',20,80,.1],['Sağ boşluk (mm)','padR',0,15,.1],['sel','al','Hiza',[['r','Sağa yaslı'],['c','Ortalı']]]]],
  ['4 · Müdürlük yeri',[['“TM” için sağ boşluk (mm)','tmGap',0,30,.1]]]]],
 ['basiz','Baskısız etiket','Boş etiket: logo, çerçeve ve başlıklar da birlikte basılır (A4’teki gibi).',[
  ['1 · Yazı boyutu (pt, en büyük)',[['Müdürlük','fsM2',6,40,.5],['Yevmiye','fsE2',6,60,.5],['Yıl','fsY2',6,60,.5]]],
  ['2 · Hiza ve çizgi',[['sel','al2','Yazı hizası',[['c','Ortalı'],['r','Sağa yaslı']]],['sel','dots','Noktalı çizgi',[['1','Var'],['0','Yok']]]]],
  ['3 · Çerçeve',[['İçeri kayma (mm)','borderOffset',0,5,.1]]]]],
 ['genel','Genel (ortak)','Her iki etiket türü için geçerli olan ölçüler.',[
  ['Etiket boyutu (mm)',[['Genişlik','labelW',40,120,.1],['Yükseklik','labelH',15,80,.1]]],
  ['Baskı kaydırma · tüm yazıları birlikte kaydırır (mm)',[['Yatay (+ sağa)','offX',-15,15,.1],['Dikey (+ aşağı)','offY',-15,15,.1]]],
  ['Logo bölümü',[['Genişlik (mm)','leftW',15,50,.1]]]]]];
const GRP2=[];TABS2.forEach(t=>t[3].forEach(g=>GRP2.push([g[0],g[1].filter(f=>f[0]!=='sel')])));
const SEL2=[];TABS2.forEach(t=>t[3].forEach(g=>g[1].forEach(f=>{if(f[0]==='sel')SEL2.push(f[1])})));
const KD2={labelW:['Etiket genişliği','Etiketin eni. Stoğu Düzenle’deki ölçüyle aynı olmalı (90 mm).'],labelH:['Etiket yüksekliği','Etiketin boyu (40 mm).'],
 offX:['Yatay kaydırma','Yazılar etikette sağa/sola kaymışsa buradan düzeltin. Eksi değer sola kaydırır.'],offY:['Dikey kaydırma','Yazılar yukarı/aşağı kaymışsa buradan düzeltin. Eksi değer yukarı kaydırır.'],
 leftW:['Logo bölümü genişliği','Soldaki logo alanının eni. Yazılar bu çizginin sağından başlar.'],tmGap:['TM için sağ boşluk','Müdürlük yazısı, etikette basılı “TM” yazısına çarpmasın diye sağdan bu kadar boşluk bırakır.'],
 valX:['Yevmiye/Yıl başlangıcı','Yevmiye ve yıl yazısının soldan başladığı yer (“YEVMİYE NO :” yazısının bittiği yer).'],padR:['Sağ boşluk','Yevmiye ve yıl yazısının etiketin sağ kenarından uzaklığı.'],
 fsM:['Müdürlük yazı boyutu','Sığmazsa yazı kendiliğinden küçülür.'],fsE:['Yevmiye yazı boyutu','Sığmazsa yazı kendiliğinden küçülür.'],fsY:['Yıl yazı boyutu','Sığmazsa yazı kendiliğinden küçülür.'],
 borderOffset:['Çerçeve içeri kayma','Baskısız etiketteki çerçeve, etiket kenarından bu kadar içeriden çizilir.'],al:['Yazı hizası','Yevmiye ve yıl sağa yaslı (Excel’deki gibi) ya da ortalı yazılır.']};
Object.assign(KD2,{dyM:['Müdürlük yüksekliği','Sadece müdürlük satırını aşağı (+) ya da yukarı (−) kaydırır. Noktalı çizgiye oturtmak için kullanın.'],dyE:['Yevmiye yüksekliği','Sadece yevmiye satırını aşağı (+) ya da yukarı (−) kaydırır.'],dyY:['Yıl yüksekliği','Sadece yıl satırını aşağı (+) ya da yukarı (−) kaydırır.'],fsM2:['Müdürlük · baskısız','Baskısız etiketteki müdürlük yazı boyutu. Uzun isim kendiliğinden küçülür ya da iki satıra bölünür.'],fsE2:['Yevmiye · baskısız','Baskısız etiketteki yevmiye yazı boyutu.'],fsY2:['Yıl · baskısız','Baskısız etiketteki yıl yazı boyutu.'],al2:['Hiza · baskısız','Baskısız etiketteki yazıların hizası.'],dots:['Noktalı çizgi','Baskısız etikette yazının altına, asıl etiketteki gibi noktalı çizgi çizer.']});
function guideP(k,c){const W=c.labelW,H=c.labelH,r=H/3,bo=c.borderOffset;
  return({labelW:[0,0,W,H],labelH:[0,0,W,H],offX:[c.offX,c.offY,W,H],offY:[c.offX,c.offY,W,H],leftW:[0,0,c.leftW,H],tmGap:[W-c.tmGap,0,c.tmGap,r],valX:[c.valX,r,W-c.valX,2*r],padR:[W-c.padR,r,c.padR,2*r],
   fsM:[c.leftW,0,W-c.leftW,r],fsE:[c.leftW,r,W-c.leftW,r],fsY:[c.leftW,2*r,W-c.leftW,r],borderOffset:[bo,bo,W-2*bo,H-2*bo],al:[c.valX,r,W-c.valX,2*r],dyM:[c.leftW,c.dyM,W-c.leftW,r],dyE:[c.leftW,r+c.dyE,W-c.leftW,r],dyY:[c.leftW,2*r+c.dyY,W-c.leftW,r],fsM2:[c.leftW,0,W-c.leftW,r],fsE2:[c.leftW,r,W-c.leftW,r],fsY2:[c.leftW,2*r,W-c.leftW,r],al2:[c.leftW,0,W-c.leftW,H],dots:[c.leftW,0,W-c.leftW,H]})[k]}
async function openSettingsP(){
  const dlg=$('#dlg');dlg.classList.add('wide');
  let tab=S.pt==='basili'?'basili':'basiz',key=null;
  const num=([l,k,mn,mx,st])=>`<label class="fl">${l}<input type="number" id="p-${k}" data-k="${k}" min="${mn}" max="${mx}" step="${st}" value="${CFG2[k]}"></label>`;
  const sel=([,id,l,o])=>`<label class="fl">${l}<select id="p-${id}" data-k="${id}">${o.map(([a,b])=>`<option value="${a}"${String(CFG2[id])===a?' selected':''}>${b}</option>`).join('')}</select></label>`;
  const panels=TABS2.map(([id,,info,gs])=>`<div class="tp" data-tp="${id}"${id===tab?'':' hidden'}><p class="k2" style="margin:2px 0 0">${info}</p>${gs.map(([t,fs])=>`<div class="sg">${t}</div><div class="${fs.length===3?'g3':'g2'}">${fs.map(f=>f[0]==='sel'?sel(f):num(f)).join('')}</div>`).join('')}</div>`).join('');
  const tabs=`<div class="seg2" id="stb" style="grid-template-columns:repeat(3,1fr);margin:6px 0 4px">${TABS2.map(t=>`<button data-tb="${t[0]}"${t[0]===tab?' class="on"':''}>${t[1]}</button>`).join('')}</div>`;
  const html=`<h3>Postek ayarları</h3><p class="dm" style="margin-bottom:4px">Önce etiket türünü seçin, sonra bir alana tıklayın: sağdaki etikette neyi değiştirdiği sarı renkle görünür.</p>${tabs}
  <div class="sgrid"><div class="sform">${panels}<p class="k2">İpucu: ↑↓ = 0,1 · Shift+↑↓ = 1 · Alt+↑↓ = 0,01 · Enter = Kaydet</p></div>
  <div class="sviz"><div class="vchip"><b id="vk"></b><span id="vv"></span></div><p class="vdesc" id="vd"></p><div class="vbox"><span class="vcap" id="vcap"></span><div id="pzh" style="margin:28px 12px 14px;position:relative;background:#fff"></div></div></div></div>
  <div class="da"><button class="btn sec" data-r="def" data-nosnd>Varsayılana dön</button><button class="btn pri" data-r="save">Kaydet</button></div>`;
  const readP=()=>{const o={};GRP2.forEach(g=>g[1].forEach(([,k,mn,mx])=>{const v=parseFloat($('#p-'+k).value);o[k]=isNaN(v)?DEF2[k]:Math.round(Math.min(mx,Math.max(mn,v))*100)/100}));o.al=$('#p-al').value==='c'?'c':'r';o.al2=$('#p-al2').value==='r'?'r':'c';o.dots=$('#p-dots').value==='0'?'0':'1';return o};
  const pvOf=()=>tab==='basili'?'basili':tab==='basiz'?'basiz':S.pt;
  function refresh(){
    const c=readP(),pv=pvOf();
    $('#vk').textContent=key?KD2[key][0]:'Bir alana tıklayın';
    $('#vv').textContent=key?(key==='al'||key==='al2'?(c[key]==='c'?'Ortalı':'Sağa yaslı'):key==='dots'?(c.dots==='1'?'Var':'Yok'):fmt(c[key])+(key.startsWith('fs')?' pt':' mm')):'';
    $('#vd').textContent=key?KD2[key][1]:'Etikette ayarın nerede etki ettiği burada gösterilir.';
    $('#vcap').textContent='ETİKET · '+(pv==='basili'?'BASKILI':'BASKISIZ');
    const host=$('#pzh');host.innerHTML='';const el=buildLabel(ITEMS.find(x=>x.k!=='blank')||{v:'228',k:'num'},c,pv,true,true);
    const sc=host.clientWidth/(c.labelW*MM);el.style.transformOrigin='0 0';el.style.transform=`scale(${sc})`;host.style.height=c.labelH*MM*sc+'px';
    if(key){const g=guideP(key,c);el.insertAdjacentHTML('beforeend',`<i class="gd" style="left:${g[0]}mm;top:${g[1]}mm;width:${g[2]}mm;height:${g[3]}mm"></i>`)}
    host.appendChild(el);
  }
  const p=ask(html,r=>{
    if(r==='def'){GRP2.forEach(g=>g[1].forEach(([,k])=>$('#p-'+k).value=DEF2[k]));SEL2.forEach(k=>$('#p-'+k).value=DEF2[k]);refresh();SND.click();return false}
    if(r==='save'){CFG2=readP();store.set('ebs_postek_settings',JSON.stringify(CFG2));setPageCss();render();toast('Postek ayarları kaydedildi','ok');SND.ok()}
  });
  dlg.oninput=refresh;
  $('#stb').onclick=e=>{const b=e.target.closest('button[data-tb]');if(!b)return;tab=b.dataset.tb;key=null;
    document.querySelectorAll('#stb button').forEach(x=>x.classList.toggle('on',x===b));
    document.querySelectorAll('.tp').forEach(x=>x.hidden=x.dataset.tp!==tab);SND.sel&&SND.sel();refresh()};
  const sf=$('.sform');
  sf.addEventListener('focusin',e=>{const i=e.target.closest&&e.target.closest('[data-k]');if(!i)return;key=i.dataset.k;refresh()});
  sf.addEventListener('keydown',e=>{
    if(e.key==='Enter'){e.preventDefault();$('#dlg [data-r=save]').click();return}
    const i=e.target.closest&&e.target.closest('input[data-k]');if(!i||(e.key!=='ArrowUp'&&e.key!=='ArrowDown'))return;
    e.preventDefault();const st=e.shiftKey?1:e.altKey?.01:.1;let v=parseFloat(i.value);if(isNaN(v))v=DEF2[i.dataset.k];
    v=Math.round((v+(e.key==='ArrowUp'?st:-st))*100)/100;i.value=Math.min(+i.max,Math.max(+i.min,v));i.dispatchEvent(new Event('input',{bubbles:true}));
  });
  refresh();
  await p;dlg.classList.remove('wide');
}
