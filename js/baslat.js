$('#dsw').onclick=e=>{const b=e.target.closest('button');if(b)switchDev(b.dataset.d)};
$('#sgT').onclick=e=>{const b=e.target.closest('button');if(!b||b.dataset.p===S.pt)return;S.pt=b.dataset.p;paintDev();render();SND.sel()};

/* ── girişler ── */
function syncInputs(){$('#iM').value=S.mudur;$('#iY').value=S.yil;$('#iL').value=S.list;$('#rf').value=S.rf;$('#rt').value=S.rt;$('#rx').value=S.rx;$('#iX').value=S.extra;paintMode()}
$('#iM').oninput=e=>{S.mudur=e.target.value;rd()};
$('#iY').oninput=e=>{S.yil=e.target.value;rd()};
$('#iL').oninput=e=>{S.list=e.target.value;rd()};
$('#iX').oninput=e=>{S.extra=Math.max(0,Math.min(500,parseInt(e.target.value,10)||0));rd()};
$('#iX').onchange=e=>{e.target.value=S.extra};
$('#iY').placeholder=String(new Date().getFullYear());
$('#bEdit').onclick=()=>{if(!(ITEMS[S.page]&&ITEMS[S.page].k==='blank')){SND.err();toast('Sadece elle doldurulacak etiketler düzeltilir','err');return}editLabel('postek',S.page)};
$('#bClr3').onclick=async()=>{if(Object.keys(S.ov).length&&await ask(cf('trash','Numaralar temizlensin mi?','Elle yazdıklarınız ve tuval çizimleri de silinir.','Evet, temizle',1))!=='1')return;if(!(S.list||S.rf||S.rt||S.rx||S.extra)){toast('Temizlenecek bir şey yok');return}S.list=S.rf=S.rt=S.rx='';S.extra=0;S.ov={};S.page=0;syncInputs();render();SND.ok();toast('Yevmiye numaraları temizlendi','ok')};
$('#fabHelp').onclick=()=>helpGuide();
['rf','rt','rx'].forEach(k=>$('#'+k).oninput=e=>{S[k]=e.target.value;rd()});
document.querySelectorAll('.seg button').forEach(b=>b.onclick=()=>{S.mode=b.dataset.m;paintMode();render()});
$('#bTo').onclick=()=>{render();if(!ITEMS.some(i=>i.k!=='blank')){SND.err();toast('Önce geçerli bir aralık girin','err');return}S.list=ITEMS.filter(i=>i.k!=='blank').map(i=>i.v).join(', ');S.mode='list';syncInputs();render();SND.ok();toast('Liste düzenlenebilir hale geldi','ok')};
$('#pPrev').onclick=()=>{S.page--;render()};$('#pNext').onclick=()=>{S.page++;render()};
$('#bClr').onclick=clearAll;$('#bP').onclick=$('#bPH').onclick=startPrint;$('#bSet').onclick=openSettings;document.querySelectorAll('.pdfb').forEach(b=>b.onclick=makePDF);
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{document.body.dataset.tab=b.dataset.t;document.querySelectorAll('.tabs button').forEach(x=>x.classList.toggle('on',x===b));requestAnimationFrame(fitScale)});
document.querySelectorAll('[data-ic]').forEach(e=>e.insertAdjacentHTML('afterbegin',ic(e.dataset.ic)));
addEventListener('resize',deb(fitScale,60));
addEventListener('pagehide',()=>{if(rdPend)save()});
addEventListener('keydown',e=>{if($('#mo').classList.contains('on')||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName||'')||e.target.isContentEditable||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key==='ArrowLeft'&&S.page>0){S.page--;render()}else if(e.key==='ArrowRight'&&S.page<pages()-1){S.page++;render()}});
/* ── başlat ── */
/* bozuk ya da eski kayıtlı ayarları güvenli aralığa çek */
const fixNum=(o,d,k,mn,mx)=>{const v=parseFloat(o[k]);o[k]=isFinite(v)?Math.min(mx,Math.max(mn,v)):d[k]};
[...GRP,...GRPX].forEach(g=>g[1].forEach(([,k,mn,mx])=>fixNum(CFG,DEF,k,mn,mx)));
SELX.forEach(([k,,op])=>{if(!op.some(x=>x[0]===String(CFG[k])))CFG[k]=DEF[k]});
GRP2.forEach(g=>g[1].forEach(([,k,mn,mx])=>fixNum(CFG2,DEF2,k,mn,mx)));
['mudur','yil','list','rf','rt','rx'].forEach(k=>{S[k]=String(S[k]==null?'':S[k])});
if(S.dev!=='postek')S.dev='a4';if(S.pt!=='basiz')S.pt='basili';if(S.mode!=='range')S.mode='list';S.page=Math.max(0,S.page|0);
setTheme(document.documentElement.dataset.theme);
paintSnd();applyCfg();paintDev();syncInputs();render();
if(document.fonts){const refit=deb(()=>{FC.clear();renderPreview()},60);document.fonts.ready.then(refit);document.fonts.addEventListener&&document.fonts.addEventListener('loadingdone',refit)}
