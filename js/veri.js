/* ── durum ── */
let S={mudur:'',yil:'',mode:'list',list:'',rf:'',rt:'',rx:'',start:0,page:0,dev:'a4',pt:'basili',ov:{},extra:0};
try{const o=JSON.parse(store.get('ebs2','null'));if(o)Object.assign(S,o);else{S.mudur=store.get('ebs_mudur','');S.yil=store.get('ebs_yil','');S.list=store.get('ebs_yev','');S.start=parseInt(store.get('ebs_start','0'))||0}}catch(e){}
S.start=Math.min(PER-1,Math.max(0,S.start|0));if(!S.ov||typeof S.ov!=='object'||Array.isArray(S.ov))S.ov={};S.extra=Math.max(0,Math.min(500,parseInt(S.extra,10)||0));
if(S.ovv!==2){const o={};for(const k in S.ov){if(k[0]==='a'){const i=+k.slice(1)-S.start;if(i>=0)o['a'+i]=S.ov[k]}else o[k]=S.ov[k]}S.ov=o;S.ovv=2}
let saveWarned=false;
const save=()=>{if(!store.set('ebs2',JSON.stringify(S))&&!saveWarned){saveWarned=true;setTimeout(()=>toast('Tarayıcı kayda izin vermiyor: sayfa kapanınca bilgiler kaybolur','err'),0)}};
const DEF={left:4.5,right:0,top:15.2,bottom:0,gapX:4.6,gapY:.6,labelW:63,labelH:33.1,borderOffset:1,fsM:0,fsE:0,fsY:0,kfs:8,offX:0,offY:0,ff:'mono',fw:'600',al:'c',mc:'n',datei:'1',logo:'1',keys:'1',lines:'1'};
let CFG={...DEF};try{Object.assign(CFG,JSON.parse(store.get('ebs_print_settings','{}')))}catch(e){}
function applyCfg(){const r=document.documentElement.style;[['ml','left'],['mr','right'],['mt','top'],['mb','bottom'],['gx','gapX'],['gy','gapY'],['lw','labelW'],['lh','labelH'],['bo','borderOffset']].forEach(([k,n])=>{if(!isFinite(CFG[n]))CFG[n]=DEF[n];let v=+CFG[n];r.setProperty('--'+k,v+'mm')});r.setProperty('--ox',(+CFG.offX||0)+'mm');r.setProperty('--oy',(+CFG.offY||0)+'mm')}
/* ── veri üretimi ── */
let ITEMS=[],BAD=[],DUPS=0,CAP=false,RERR='';
const kind=v=>{const m=v.match(/^(\d{1,2})([\/.\-])(\d{1,2})\2(\d{2}|\d{4})$/);if(m){const d=+m[1],mo=+m[3],y=m[4].length===2?2000+ +m[4]:+m[4];return d>=1&&mo>=1&&mo<=12&&d<=new Date(y,mo,0).getDate()?'date':'bad'}return /^\d+$/.test(v)?'num':'bad'};
function gen(){
  ITEMS=[];BAD=[];DUPS=0;CAP=false;RERR='';let vals=[];
  for(let i=0;i<S.extra;i++)ITEMS.push({v:'',k:'blank'});
  if(S.mode==='list'){vals=S.list.split(/[,;\n\t]+/).map(s=>s.trim()).filter(Boolean).flatMap(s=>{const p=s.split(/\s+/);return p.length>1&&p.every(x=>kind(x)!=='bad')?p:[s]});if(vals.length>MAX){vals=vals.slice(0,MAX);CAP=true}}
  else{
    const a=parseInt(S.rf,10),b=parseInt(S.rt,10),pad=/^0\d/.test(S.rf.trim())?S.rf.trim().length:0;
    if([S.rf,S.rt].some(v=>v.trim()&&!/^\d{1,15}$/.test(v.trim())))RERR='Başlangıç ve bitiş yalnızca rakam olmalı (en fazla 15 hane).';
    else if(!isNaN(a)&&!isNaN(b)){
      if(b<a)RERR='Bitiş sayısı başlangıçtan küçük olamaz.';
      else if(b-a>=100000)RERR='Aralık çok geniş (en fazla 100.000 sayı).';
      else{
        const ex=new Set();
        S.rx.replace(/[–—]/g,'-').replace(/\s*-\s*/g,'-').split(/[,;\s]+/).filter(Boolean).forEach(t=>{const m=t.match(/^(\d+)-(\d+)$/);if(m){let x=+m[1],y=+m[2];if(x>y)[x,y]=[y,x];for(let i=Math.max(x,a);i<=Math.min(y,b);i++)ex.add(i)}else if(/^\d+$/.test(t))ex.add(+t);else BAD.push(t)});
        for(let i=a;i<=b;i++){if(ex.has(i))continue;if(vals.length>=MAX){CAP=true;break}vals.push(String(i).padStart(pad,'0'))}
      }
    }
  }
  const seen=new Set();
  vals.forEach(v=>{if(seen.has(v))DUPS++;seen.add(v);const k=kind(v);if(k==='bad'&&S.mode==='list')BAD.push(v);ITEMS.push({v,k})});
}
const pages=()=>S.dev==='postek'?Math.max(1,ITEMS.length):Math.max(1,Math.ceil((S.start+ITEMS.length)/PER));
