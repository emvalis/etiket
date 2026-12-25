/* ── etiketi elle doldur (sadece elle doldurulacak etiketler) ── */
async function editLabel(dev,idx){
  const post=dev==='postek',key=(post?'p':'a')+idx,it=ITEMS[idx]||null;
  if(!it||it.k!=='blank')return;
  const cur=S.ov[key]||{},au=ovAuto(dev,it),dlg=$('#dlg'),canv=!post||S.pt==='basiz',gp=S.start+idx;
  let tab=canv&&cur.cv&&cur.cv.length&&!cur.q?'cv':'q',ed=null;
  const ttl=post?`Etiket ${idx+1}`:`Sayfa ${Math.floor(gp/PER)+1} · etiket ${gp%PER+1}`;
  const html=`<h3>${ttl} · elle doldur</h3>
  ${canv?`<div class="seg2" id="etb" style="margin:8px 0 4px"><button data-tb="q"${tab==='q'?' class="on"':''}>Yevmiye · Yıl</button><button data-tb="cv"${tab==='cv'?' class="on"':''}>Serbest tuval</button></div>`:''}
  <div class="ep" data-ep="q"${tab==='q'?'':' hidden'}>
    <p class="dm" style="margin-bottom:6px">Sadece yevmiye ve yılı yazın. Müdürlük otomatik gelir; boş bıraktığınız alan otomatik değeri kullanır.</p>
    <div class="vbox" style="margin:8px 0 12px"><span class="vcap">${post?(S.pt==='basili'?'ETİKET · BASKILI':'ETİKET · BASKISIZ'):'A4 ETİKET'}</span><div id="evh" style="margin:28px 12px 14px;position:relative;background:#fff"></div></div>
    <div class="g2"><label class="fl">Yevmiye<input id="e-t1" type="text" maxlength="40" placeholder="${esc(au[1]||'yazın…')}" value="${esc(cur.t1||'')}" autocomplete="off"></label><label class="fl">Yıl / tarih<input id="e-t2" type="text" maxlength="40" placeholder="${esc(au[2]||'yazın…')}" value="${esc(cur.t2||'')}" autocomplete="off"></label></div>
  </div>
  ${canv?`<div class="ep" data-ep="cv"${tab==='cv'?'':' hidden'}><div id="cvtb"></div><div id="cvh" class="cvhost"></div><div class="cvfoot"><span class="asv">✓ Değişiklikler otomatik kaydedilir</span><span class="cvkeys">Tıkla = seç · seçiliyken tekrar tıkla / çift tıkla = yaz · Ctrl+Enter = yazmayı bitir · Boşluk+sürükle = kaydır · Ctrl+tekerlek = yakınlaştır · mavi yazı = otomatik alan</span><span class="cvinfo" id="cvpos"></span><button type="button" class="cb" id="cvAll" data-nosnd>Bu tuvali tüm elle etiketlere uygula</button></div></div>`:''}
  <p class="k2 asv" style="margin-top:12px">✓ Değişiklikler otomatik kaydedilir</p>`;
  const readOv=()=>{const o={};for(const k in cur)if(/^[xyf][0-2]$/.test(k)||(!ed&&(k==='cv'||k==='q')))o[k]=cur[k];['t1','t2'].forEach(k=>{const e=$('#e-'+k);if(!e)return;const t=e.value.trim();if(t)o[k]=t});if(ed){const g=ed.get();if(g.length){o.cv=g;if(tab==='q')o.q=1}}return o};
  const sv=()=>{const o=readOv();if(Object.keys(o).length)S.ov[key]=o;else delete S.ov[key];rd();document.querySelectorAll('#dlg .asv').forEach(a=>{a.textContent='✓ Kaydedildi';a.classList.remove('bump');void a.offsetWidth;a.classList.add('bump')})};
  function refresh(){
    if(tab!=='q')return;
    const o=readOv(),host=$('#evh');if(!host)return;host.innerHTML='';let el,w,h;
    if(post){el=buildLabel(it,CFG2,S.pt,true,false,{t1:o.t1,t2:o.t2});w=CFG2.labelW*MM;h=CFG2.labelH*MM}
    else{el=document.createElement('div');el.style.cssText='display:grid;grid-template-columns:var(--lw);grid-template-rows:var(--lh)';const c=document.createElement('div');c.className='lc filled';c.innerHTML=cellInner(it,o,true);el.appendChild(c);w=CFG.labelW*MM;h=CFG.labelH*MM}
    const sc=host.clientWidth/w;el.style.transformOrigin='0 0';el.style.transform=`scale(${sc})`;host.style.height=h*sc+'px';host.appendChild(el);
  }
  dlg.classList.add(canv?'wide2':'wide3');dlg.oninput=()=>{refresh();sv()};dlg.onkeydown=e=>{if(e.key==='Enter'&&e.target.id&&/^e-t[12]$/.test(e.target.id)){e.preventDefault();$('#dlg .dx').click()}};
  const pr=ask(html);
  const setFull=on=>{dlg.classList.toggle('full',on);$('#mo').classList.toggle('full',on)};
  if(canv){
    if(tab==='cv')setFull(true);
    ed=cvEditor($('#cvh'),$('#cvtb'),cur.cv||[],post?CFG2.labelW:CFG.labelW,post?CFG2.labelH:CFG.labelH,()=>[au[0],($('#e-t1')&&$('#e-t1').value.trim()||au[1]),($('#e-t2')&&$('#e-t2').value.trim()||au[2])],sv,{a4:!post,std:post?()=>stdToCv(CFG2,[]):stdA4});
    $('#etb').onclick=e=>{const b=e.target.closest('button[data-tb]');if(!b)return;tab=b.dataset.tb;document.querySelectorAll('#etb button').forEach(x=>x.classList.toggle('on',x===b));document.querySelectorAll('#dlg .ep').forEach(x=>x.hidden=x.dataset.ep!==tab);setFull(tab==='cv');if(tab==='cv')ed.layout();else refresh();sv()};
    $('#cvAll').onclick=()=>{const g=ed.get();if(!g.length){toast('Tuval boş','err');return}let n=0;ITEMS.forEach((x,k)=>{if(x.k==='blank'){const q=Object.assign({},S.ov[key[0]+k]||{},{cv:JSON.parse(JSON.stringify(g))});delete q.q;S.ov[key[0]+k]=q;n++}});render();toast(`${n} etikete uygulandı`,'ok');SND.ok()};
  }
  refresh();const f=$('#e-t1');if(f&&tab==='q')f.focus();
  await pr;ed&&ed.flush();dlg.classList.remove('wide3','wide2','full');$('#mo').classList.remove('full');dlg.onkeydown=null;
}
