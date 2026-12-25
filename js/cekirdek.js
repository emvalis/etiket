const $=s=>document.querySelector(s),MM=96/25.4,PER=24,MAX=5000;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem(k,v);return true}catch(e){return false}}};
const LOGO=(()=>{try{const b=atob(LOGO_B64),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return URL.createObjectURL(new Blob([a],{type:'image/jpeg'}))}catch(e){return 'data:image/jpeg;base64,'+LOGO_B64}})();
const IP={home:'<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h4.2v-5.5h4.6v5.5h4.2V10"/>',vol:'<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',mute:'<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',moon:'<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',sliders:'<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',printer:'<polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',trash:'<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',pdf:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M12 12v6M9 15l3 3 3-3"/>',info:'<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>',l:'<polyline points="15 18 9 12 15 6"/>',r:'<polyline points="9 18 15 12 9 6"/>'};
const ic=(n,s=18)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IP[n]}</svg>`;
/* ── ses ── */
let AC=null,muted=store.get('ebs_mute','0')==='1';
function tone(f,t,d,ty,v){if(muted)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();const o=AC.createOscillator(),g=AC.createGain(),s=AC.currentTime+t;o.type=ty||'sine';o.frequency.setValueAtTime(f,s);g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(v||.1,s+.01);g.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(g);g.connect(AC.destination);o.start(s);o.stop(s+d+.03)}catch(e){}}
const SND={click:()=>tone(700,0,.05,'triangle',.07),sel:()=>tone(920,0,.07,'sine',.08),ok:()=>{tone(523,0,.1,'sine',.1);tone(784,.09,.17,'sine',.1)},err:()=>{tone(200,0,.16,'sawtooth',.06);tone(150,.12,.24,'sawtooth',.06)},pop:()=>{tone(420,0,.07,'sine',.07);tone(630,.06,.1,'sine',.07)},print:()=>[0,.09,.18].forEach((t,i)=>tone(480+i*110,t,.09,'square',.035))};
document.addEventListener('click',e=>{if(e.target.closest('button')&&!e.target.closest('[data-nosnd]'))SND.click()});
function paintSnd(){$('#bSnd').innerHTML=ic(muted?'mute':'vol');$('#bSnd').title=muted?'Ses kapalı':'Ses açık'}
$('#bSnd').onclick=()=>{muted=!muted;store.set('ebs_mute',muted?'1':'0');paintSnd();SND.click()};
/* ── tema ── */
function setTheme(t,sv){const r=document.documentElement;r.dataset.theme=t;$('#bTh').innerHTML=ic(t==='dark'?'sun':'moon');$('#bTh').title=t==='dark'?'Açık temaya geç':'Koyu temaya geç';const m=$('#tc');if(m)m.content=t==='dark'?'#111520':'#fff';if(sv)store.set('emv',t)}
function toggleTheme(){
  const r=document.documentElement,next=r.dataset.theme==='dark'?'light':'dark',b=$('#bTh').getBoundingClientRect();
  const x=b.left+b.width/2,y=b.top+b.height/2,rad=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
  if(!document.startViewTransition||matchMedia('(prefers-reduced-motion:reduce)').matches){setTheme(next,1);return}
  r.classList.add('theme-vt');
  const vt=document.startViewTransition(()=>setTheme(next,1));
  vt.ready.then(()=>r.animate({clipPath:['circle(0px at '+x+'px '+y+'px)','circle('+rad+'px at '+x+'px '+y+'px)']},{duration:700,easing:'cubic-bezier(.65,0,.25,1)',pseudoElement:'::view-transition-new(root)'})).catch(()=>{});
  vt.finished.finally(()=>r.classList.remove('theme-vt'));
}
$('#bTh').onclick=toggleTheme;
addEventListener('storage',e=>{if(e.key==='emv'&&(e.newValue==='dark'||e.newValue==='light'))setTheme(e.newValue)});
