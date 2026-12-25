/* ── PDF ── */
let pdfBusy=false;
function pdfState(on,txt){pdfBusy=on;document.querySelectorAll('.pdfb').forEach(b=>b.disabled=on);document.querySelectorAll('.pl').forEach(s=>s.textContent=txt||s.dataset.t)}
function drawPage(g,p,m,u,img){
  const C=CFG,lw=C.labelW*m,lh=C.labelH*m,vw=a4vw(),kw=a4kw(),ln=C.lines!=='0',ff=a4ff(),ox=(+C.offX||0)*m,oy=(+C.offY||0)*m,al=C.al==='l'?'left':C.al==='r'?'right':'center';
  g.textBaseline='middle';
  for(let pos=0;pos<PER;pos++){
    const gi=p*PER+pos;if(gi<S.start)continue;const it=ITEMS[gi-S.start],ov=it&&it.k==='blank'?S.ov['a'+(gi-S.start)]||null:null;if(!it)continue;
    const x=(C.left+(pos%3)*(C.labelW+C.gapX))*m+ox,y=(C.top+Math.floor(pos/3)*(C.labelH+C.gapY))*m+oy,ins=C.borderOffset*m-u/2;
    const lgw=lw*.3,rx0=x+lgw,rh=lh/3;
    g.lineWidth=u;g.strokeStyle='#000';
    let mu=S.mudur,yev='',yil=S.yil,dv=false;if(it){if(it.k==='date'){yil=it.v;dv=true}else yev=it.v}if(ov){if(ov.t1)yev=ov.t1;if(ov.t2){yil=ov.t2;dv=false}}const nd=!!(it&&it.k==='blank');
    if(C.mc==='u')mu=String(mu||'').toLocaleUpperCase('tr');
    if(ov&&ov.cv&&ov.cv.length&&!ov.q){drawCv(g,ov.cv,x,y,lw,lh,m,u,[mu,yev,yil],img);continue}
    if(ln){g.strokeRect(x+ins,y+ins,lw-2*ins,lh-2*ins);g.beginPath();g.moveTo(rx0,y+ins);g.lineTo(rx0,y+lh-ins);g.stroke();[1,2].forEach(i=>{g.beginPath();g.moveTo(rx0,y+rh*i);g.lineTo(x+lw-ins,y+rh*i);g.stroke()})}
    if(img&&C.logo!=='0'){const pd=4*u,s=Math.min((lgw-2*pd)/img.width,(lh-2*pd)/img.height),w=img.width*s,h=img.height*s;g.drawImage(img,x+(lgw-w)/2,y+(lh-h)/2,w,h)}
    const vl=rx0+(4+kw)*u,vr=x+lw-10*u,vx=al==='left'?vl:al==='right'?vr:(vl+vr)/2;
    [['Müd. :',mu,0],['Yevmiye :',yev,0],['Yıl :',yil,dv]].forEach(([k,v,d],i)=>{
      const dx=ov?(+ov['x'+i]||0)*m:0,dy=ov?(+ov['y'+i]||0)*m:0,cy=y+rh*(i+.5)+dy,tx=v||(nd?'':'—'),L=a4lines(i,tx,ov,vw),fz=L.f,itl=!v||(d&&C.datei!=='0');
      if(kw){g.textAlign='left';g.font=`700 ${C.kfs*u}px Nunito,sans-serif`;g.fillStyle='#000';if('letterSpacing' in g)g.letterSpacing=(.4*u)+'px';
        g.fillText(k.toLocaleUpperCase('tr'),rx0+4*u,y+rh*(i+.5));if('letterSpacing' in g)g.letterSpacing='0px'}
      g.textAlign=al;g.font=`${itl?'italic ':''}${C.fw} ${fz*u}px ${ff}`;g.fillStyle='#000';
      L.l.forEach((s,n)=>g.fillText(s,vx+dx,cy+(n-(L.l.length-1)/2)*fz*u*1.1,Math.max(1,vr-vl)));
    });
  }
}
function drawCv(g,cv,x,y,lw,lh,m,u,vals,img){
  g.save();g.beginPath();g.rect(x,y,lw,lh);g.clip();g.fillStyle=g.strokeStyle='#000';
  for(const o of cv){const X=x+o.x*m,Y=y+o.y*m,W=(o.w||0)*m,H=(o.h||0)*m,t=(o.t||.35)*m;g.setLineDash(o.ds?[3*t,2*t]:[]);g.lineWidth=t;
    const L=(a,b,c,d)=>{g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()};
    if(o.k==='rect')g.strokeRect(X+t/2,Y+t/2,W-t,H-t);
    else if(o.k==='hline')L(X,Y+t/2,X+W,Y+t/2);
    else if(o.k==='vline')L(X+t/2,Y,X+t/2,Y+H);
    else if(o.k==='logo'){if(img){const k=Math.min(W/img.width,H/img.height);g.drawImage(img,X+(W-img.width*k)/2,Y+(H-img.height*k)/2,img.width*k,img.height*k)}}
    else if(o.k==='text'){const px=o.fs*96/72*u,al=o.al||'left',rows=[];
      g.font=`${o.i?'italic ':''}${o.b?700:400} ${px}px ${FFS[o.ff]||FFS.Arial}`;g.textAlign=al;g.textBaseline='middle';if('letterSpacing' in g)g.letterSpacing=(o.ls||0)*m+'px';
      for(const par of subT(o.txt||'',vals).split('\n')){let line='';
        for(const tok of par.split(/(\s+)/)){if(g.measureText((line+tok).trimEnd()).width<=W){line+=tok;continue}
          if(line.trim()){rows.push(line.trimEnd());line=''}
          for(const ch of tok.trimStart()){if(line&&g.measureText(line+ch).width>W){rows.push(line);line=''}line+=ch}}
        rows.push(line.trimEnd())}
      rows.forEach((r,n)=>{const tx=al==='center'?X+W/2:al==='right'?X+W:X,ty=Y+px*1.15*(n+.5);g.fillText(r,tx,ty);
        if(o.u){const w=g.measureText(r).width;g.fillRect(al==='center'?tx-w/2:al==='right'?tx-w:tx,ty+px*.4,w,Math.max(1,px/16))}});
      if('letterSpacing' in g)g.letterSpacing='0px'}
  }
  g.restore();
}
async function makePDF(){
  if(pdfBusy)return;
  render();
  if(!ITEMS.length){SND.err();toast('PDF için etiket yok. Önce numara girin.','err');return}
  const P=pages();pdfState(true,'…');
  try{
    try{await Promise.all([`${CFG.fw} 15px ${a4ff()}`,`italic ${CFG.fw} 15px ${a4ff()}`,'700 8px Nunito'].map(f=>document.fonts.load(f)))}catch(e){}
    const img=await new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=LOGO});
    const cvs=document.createElement('canvas');cvs.width=2480;cvs.height=3508;const g=cvs.getContext('2d'),jp=[];
    for(let p=0;p<P;p++){
      pdfState(true,`${p+1}/${P}`);await new Promise(r=>setTimeout(r,0));
      g.fillStyle='#fff';g.fillRect(0,0,2480,3508);drawPage(g,p,2480/210,300/96,img);
      const bl=await new Promise(r=>cvs.toBlob(r,'image/jpeg',.94));jp.push(new Uint8Array(await bl.arrayBuffer()));
    }
    const enc=new TextEncoder(),parts=[],off=[];let len=0;
    const push=d=>{const a=typeof d==='string'?enc.encode(d):d;parts.push(a);len+=a.length};
    push('%PDF-1.4\n');off[1]=len;push('1 0 obj\n<</Type/Catalog/Pages 2 0 R>>\nendobj\n');
    off[2]=len;push(`2 0 obj\n<</Type/Pages/Count ${P}/Kids[${jp.map((_,i)=>`${3+3*i} 0 R`).join(' ')}]>>\nendobj\n`);
    jp.forEach((b,i)=>{
      const pg=3+3*i,ct=pg+1,im=pg+2,cs='q 595.28 0 0 841.89 0 0 cm /Im Do Q';
      off[pg]=len;push(`${pg} 0 obj\n<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</Im ${im} 0 R>>>>/Contents ${ct} 0 R>>\nendobj\n`);
      off[ct]=len;push(`${ct} 0 obj\n<</Length ${cs.length}>>\nstream\n${cs}\nendstream\nendobj\n`);
      off[im]=len;push(`${im} 0 obj\n<</Type/XObject/Subtype/Image/Width 2480/Height 3508/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${b.length}>>\nstream\n`);push(b);push('\nendstream\nendobj\n');
    });
    const N=3+3*P,xr=len;let x=`xref\n0 ${N}\n0000000000 65535 f \n`;
    for(let i=1;i<N;i++)x+=String(off[i]).padStart(10,'0')+' 00000 n \n';
    push(x+`trailer\n<</Size ${N}/Root 1 0 R>>\nstartxref\n${xr}\n%%EOF`);
    const url=URL.createObjectURL(new Blob(parts,{type:'application/pdf'})),a=document.createElement('a');
    a.href=url;a.download=`Etiketler-${todayS()}.pdf`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
    SND.ok();toast(`PDF indirildi · ${P} sayfa`,'ok');
  }catch(e){console.error(e);SND.err();toast('PDF oluşturulamadı','err')}
  pdfState(false);
}
