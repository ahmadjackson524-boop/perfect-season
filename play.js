/* Perfect Season: the hands-on parts, shared by every sport.
   Spinning wheel, card deal and drag-and-drop draft · live games · big moments you play · coaching between games. */
window.PLAY=(()=>{
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const R=Math.random,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),pick=a=>a[Math.floor(R()*a.length)],ri=(a,b)=>a+Math.floor(R()*(b-a+1));
const last=n=>{const w=String(n).split(' ');return /^(Jr\.?|Sr\.?|II|III|IV)$/.test(w[w.length-1])&&w.length>1?w.slice(-2).join(' '):w[w.length-1]};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait=ms=>new Promise(r=>setTimeout(r,calm?Math.min(ms,150):ms));
const clone=o=>JSON.parse(JSON.stringify(o));
const pref=(k,v)=>{try{if(v===undefined)return localStorage.getItem('pss-'+k);localStorage.setItem('pss-'+k,v)}catch(e){return null}};
const LABEL=(C,s)=>C.LBL[s]||s;

const css=`
.wheelBox{display:grid;place-items:center;margin:18px 0 2px}
.wheelBtn{all:unset;position:relative;width:min(250px,68vw);aspect-ratio:1;cursor:pointer;border-radius:50%}
.wheelBtn:focus-visible{outline:3px solid var(--pa);outline-offset:4px}
.wheelBtn svg{width:100%;height:100%;display:block;overflow:visible}
.wheelBtn g.ring{transform-origin:100px 100px;transition:transform 1.7s cubic-bezier(.12,.72,.14,1)}
.wheelBtn[disabled]{cursor:default}
.wheelBtn .hub{fill:#0d120f;stroke:#fff;stroke-width:3}
.wheelBtn text{font-family:var(--pf,Teko,Impact,sans-serif);font-weight:600;fill:#fff}
body.inSeason #modes{display:none}
#plist.deal{grid-template-columns:repeat(2,minmax(0,1fr));perspective:900px}
#plist.deal .pl{display:flex;flex-direction:column;align-items:flex-start;justify-content:space-between;gap:8px;min-height:84px;padding:12px;border-radius:12px;touch-action:manipulation;user-select:none;-webkit-user-select:none;line-height:1.2;cursor:grab;overflow-wrap:anywhere}
#plist.deal .pl.flip{animation:pflip .5s both cubic-bezier(.3,.7,.3,1.1)}
@keyframes pflip{0%{transform:rotateY(180deg) scale(.92);background:var(--tc);color:transparent;border-color:var(--tc)}49%{background:var(--tc);color:transparent;border-color:var(--tc)}60%{color:inherit}100%{transform:none}}
.pdrag{position:fixed;z-index:60;pointer-events:none;background:var(--pa);color:#111;font-weight:800;border-radius:12px;padding:12px 16px;box-shadow:0 12px 30px rgba(0,0,0,.4);transform:translate(-50%,-120%) rotate(-3deg);max-width:220px}
.lsl{user-select:none;-webkit-user-select:none}
.lsl.over,.ptray button.over{outline:4px solid var(--pa);outline-offset:1px}
.ptray{position:fixed;left:0;right:0;bottom:0;z-index:50;background:#0d120f;color:#fff;padding:12px 12px calc(12px + env(safe-area-inset-bottom));display:grid;gap:8px;box-shadow:0 -10px 30px rgba(0,0,0,.4);border-top:4px solid var(--pa)}
.ptray b{font-size:15px}.ptray div{display:flex;gap:6px;flex-wrap:wrap}
.ptray button{min-height:52px;padding:4px 12px;background:#29332c;color:#8c968e;border:2px solid transparent;display:grid;place-items:center;line-height:1.15;font-size:15px;flex:1 1 72px}
.ptray button small{font-size:12px;font-weight:600;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ptray button.ok{background:var(--pa);color:#111}.ptray button.sw{background:#ffd23f;color:#111}
.ptray button.x{flex:0 0 auto;background:transparent;color:#fff;border-color:#4a554d}
.pctl{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}
.pctl button,#speed button{padding:0 11px;font-size:15px}.pctl button{background:#253028;color:#fff;min-height:44px}
.pctl button.on{background:#fff;color:#111}
#speed button{min-height:44px}
#live{margin-top:16px;border-radius:16px;overflow:hidden;background:#0d120f;color:#fff}
#live[hidden]{display:none}
.lsb{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:10px;align-items:center;padding:12px 14px;background:#0d120f;color:#fff}
.lsb .tm{font-weight:800;font-size:15px;line-height:1.2;overflow-wrap:anywhere}.lsb .tm:last-child{text-align:right}
.lsb .sc{font-family:var(--pf,Teko,Impact,sans-serif);font-weight:600;font-size:44px;line-height:.9;text-align:center;font-variant-numeric:tabular-nums;white-space:nowrap}
.lsb .sc small{display:block;font:600 13px/1.3 Inter,system-ui,sans-serif;color:#aab3ab;margin-top:4px}
.scene{display:block;width:100%;height:auto;background:#111}
.scene .mv{transition:transform .7s cubic-bezier(.3,.6,.3,1)}
.lfeed{padding:10px 14px;font-weight:600;font-size:15px;min-height:46px;display:flex;justify-content:space-between;gap:10px;align-items:center}
.lfeed button{background:#253028;color:#fff;min-height:44px;flex:none}
dialog.pm{border:0;padding:0;margin:auto;width:min(560px,100vw);max-width:100vw;max-height:100dvh;background:var(--bg);color:var(--ink);border-radius:18px;overflow:auto}
@media(max-width:600px){dialog.pm{margin:auto 0 0;border-radius:18px 18px 0 0;max-height:96dvh}}
dialog.pm::backdrop{background:rgba(0,0,0,.72)}
.pm .hd{background:var(--pa);color:#111;padding:10px 16px;font-weight:800;display:flex;justify-content:space-between;align-items:center;gap:10px}
.pm .hd .big{font-size:28px}
.pm .bd{padding:14px 16px calc(16px + env(safe-area-inset-bottom));display:grid;gap:12px}
.pm .sit{font-weight:800;font-size:17px;line-height:1.35}
.pm .read{background:var(--panel);border:2px solid var(--line);border-radius:12px;padding:10px 12px;font-weight:600;line-height:1.4}
.pm .out{min-height:1.4em;font-weight:800;line-height:1.4}
.pm .out.good{color:var(--w)}.pm .out.bad{color:var(--l)}
.pm .lab{font-size:14px;font-weight:800;color:var(--mute);margin-bottom:6px}
.chips{display:flex;gap:6px;flex-wrap:wrap}
.chips button{background:var(--panel);color:var(--ink);border:2px solid var(--line);min-height:44px;padding:4px 12px;font-size:15px}
.chips button.on{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.acts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.acts button{background:var(--pa);color:#111;min-height:58px;padding:8px 10px;line-height:1.2}
.acts button small{display:block;font-size:13px;font-weight:600}
.acts button.alt{background:var(--panel);color:var(--ink);border:2px solid var(--line)}
.pm .quit{background:transparent;color:var(--mute);text-decoration:underline;justify-self:center}
.pm .plan{display:grid;gap:8px}
.pm .plan button{background:var(--panel);color:var(--ink);border:2px solid var(--line);text-align:left;padding:10px 14px;line-height:1.3}
.pm .plan button.on{border-color:var(--pa);background:color-mix(in srgb,var(--pa) 16%,var(--panel))}
.pm .plan small{display:block;color:var(--mute);font-weight:600;font-size:14px}
.pm .inj{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;background:var(--panel);border:2px solid var(--line);border-radius:12px;padding:10px 12px;font-weight:600}
.pm .inj button{background:var(--ink);color:var(--bg)}
.zone{cursor:pointer}.zone:focus-visible{outline:3px solid #fff}
.zone rect,.zone ellipse{fill:rgba(255,255,255,.14);stroke:#fff;stroke-width:1.6;stroke-dasharray:5 4}
.zone:hover rect,.zone:hover ellipse{fill:rgba(255,255,255,.34)}
.pocard{background:var(--panel);border:2px solid var(--pa);border-radius:16px;padding:16px;display:grid;gap:8px}
.pocard .lab{font-size:14px;font-weight:800;color:var(--mute)}.pocard .out{font-weight:800}.pocard .out:empty{display:none}.pocard .out.good{color:var(--w)}.pocard .out.bad{color:var(--l)}
.popips{display:flex;gap:5px;flex-wrap:wrap}.popips span{font-size:14px;font-weight:800;padding:4px 9px;border-radius:8px;background:var(--line)}.popips .w{background:var(--w);color:#fff}.popips .l{background:var(--l);color:#fff}
.lock .zone{pointer-events:none;opacity:.3}`;
{const s=document.createElement('style');s.textContent=css;(document.head||document.documentElement).append(s)}

/* ================= spinning wheel ================= */
let C=null;
const P2=(r,a)=>[100+r*Math.sin(a*Math.PI/180),100-r*Math.cos(a*Math.PI/180)];
const wedge=(r0,r1,a0,a1)=>{const p=[P2(r1,a0),P2(r1,a1),P2(r0,a1),P2(r0,a0)].map(q=>q.map(v=>v.toFixed(2)).join(' '));return `M${p[0]}A${r1} ${r1} 0 0 1 ${p[1]}L${p[2]}A${r0} ${r0} 0 0 0 ${p[3]}Z`};
let rotT=0,rotD=0;
function paintWheel(teams,decs,col){
 const a=360/teams.length,b=360/decs.length;
 const seg=(arr,ang,r0,r1,fill,size,rad)=>arr.map((t,i)=>{const m=i*ang;return `<path d="${wedge(r0,r1,m-ang/2,m+ang/2)}" fill="${fill(t,i)}" stroke="#fff" stroke-width="1.2"/><g transform="rotate(${m} 100 100)"><text x="100" y="${100-rad}" text-anchor="middle" dominant-baseline="middle" font-size="${size(t)}" ${rad>60?`transform="rotate(-90 100 ${100-rad})"`:''}>${esc(t)}</text></g>`}).join('');
 $('ringT').innerHTML=seg(teams,a,50,97,t=>col[t]||'#333',()=>12,71);
 $('ringT').querySelectorAll('text').forEach(t=>{const w=t.getComputedTextLength?t.getComputedTextLength():0;if(w>35)t.setAttribute('font-size',(12*35/w).toFixed(1))});
 $('ringD').innerHTML=seg(decs,b,18,50,(t,i)=>i%2?'#29332c':'#3a473e',()=>9,36);
}
function wheel(res,DB,COL){if(!C||!$('ringT'))return;
 const all=[...new Set(DB.map(e=>e.team))].filter(t=>t!==res.team).sort(()=>R()-.5).slice(0,9);const ti=ri(0,all.length);all.splice(ti,0,res.team);
 const decs=[...new Set(DB.map(e=>e.dec))].sort();const di=decs.indexOf(res.dec);
 paintWheel(all,decs,COL);
 const turn=(cur,ang)=>{const want=(360-ang)%360,now=((cur%360)+360)%360;return cur+1440+((want-now+360)%360)};
 rotT=turn(rotT,ti*360/all.length);rotD=-turn(-rotD,(360-di*360/decs.length)%360);
 $('ringT').style.transform=`rotate(${rotT}deg)`;$('ringD').style.transform=`rotate(${rotD}deg)`;
}

/* ================= draft: cards, drag, tray ================= */
let dealt=null,tray=null;
function trayClose(){if(tray){tray.remove();tray=null}}
function trayOpen(p,from){trayClose();const S=C.S;tray=document.createElement('div');tray.className='ptray';tray.setAttribute('role','group');tray.setAttribute('aria-label','Pick a spot');
 tray.innerHTML=`<b>Where does ${esc(p.name)} play?</b><div>${C.SLOTS.filter(s=>s!==from&&C.fits(p,s)&&(!from||!S.lineup[s]||C.fits(S.lineup[s],from))).map(s=>{const o=S.lineup[s];return `<button data-slot="${s}" class="${o?'sw':'ok'}">${LABEL(C,s)}<small>${o?'Swap '+esc(last(o.name)):'Open'}</small></button>`}).join('')}<button class="x">Cancel</button></div>`;
 tray.onclick=e=>{const b=e.target.closest('button');if(!b)return;const s=b.dataset.slot;trayClose();if(!s){C.cancel();return}from?C.move(from,s):C.put(p,s)};
 document.body.append(tray)}
function lineupSeen(){const r=$('lineup').getBoundingClientRect();return r.top<innerHeight*.55&&r.bottom>0}
function afterDraw(){ // called after the player list or lineup is redrawn
 const S=C.S,pl=$('plist');
 if(S.cur){pl.classList.add('deal');pl.style.setProperty('--tc',C.COL[S.cur.team]||'#0d120f');
  if(dealt!==S.cur){dealt=S.cur;[...pl.children].forEach((b,i)=>{b.classList.add('flip');b.style.animationDelay=i*90+'ms'})}}
 else{dealt=null;pl.classList.remove('deal')}
 const who=S.sel||(S.mov&&S.lineup[S.mov]);
 if(who&&!lineupSeen()&&$('draft').style.display!=='none')trayOpen(who,S.sel?null:S.mov);else trayClose();
}
function setupDraft(){
 const reels=document.querySelector('#draft .slot'),box=document.createElement('div');box.className='wheelBox';
 box.innerHTML=`<button class="wheelBtn" id="wheelBtn" aria-label="Spin the wheel"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="99" fill="#fff"/><g class="ring" id="ringT"></g><g class="ring" id="ringD"></g><circle class="hub" cx="100" cy="100" r="18"/><text x="100" y="102" text-anchor="middle" dominant-baseline="middle" font-size="12">SPIN</text><path d="M91 -13h18L100 4z" fill="var(--pa)" stroke="#111" stroke-width="1.5"/></svg></button>`;
 reels.before(box);
 const teams=[...new Set(C.DB.map(e=>e.team))].sort(()=>R()-.5).slice(0,10);paintWheel(teams,[...new Set(C.DB.map(e=>e.dec))].sort(),C.COL);
 $('wheelBtn').onclick=()=>{const b=$('spinBtn');if(!b.disabled)b.click()};
 /* drag and drop */
 let d=null,ghost=null,ate=false;
 const targets=()=>[...document.querySelectorAll('#lineup .lsl,.ptray button[data-slot]')];
 const ok=s=>s&&s!==d.from&&C.fits(d.p,s)&&(!d.from||!C.S.lineup[s]||C.fits(C.S.lineup[s],d.from));
 const end=()=>{if(ghost)ghost.remove();ghost=null;clearTimeout(d&&d.hold);targets().forEach(t=>t.classList.remove('over'));d=null};
 const begin=()=>{d.on=true;ghost=document.createElement('div');ghost.className='pdrag';ghost.textContent=d.p.name;document.body.append(ghost);mv(d.x,d.y);
  if(d.from){C.S.sel=null;C.S.mov=d.from}else{C.S.mov=null;C.S.sel=d.p}C.redraw()};
 const hit=(x,y)=>{const e=document.elementFromPoint(x,y);return e&&e.closest('#lineup .lsl,.ptray button[data-slot]')};
 const mv=(x,y)=>{ghost.style.left=x+'px';ghost.style.top=y+'px';const t=hit(x,y);targets().forEach(b=>b.classList.toggle('over',b===t&&ok(b.dataset.slot)))};
 document.addEventListener('pointerdown',e=>{if(e.button||d)return;const c=e.target.closest('#plist .pl'),l=e.target.closest('#lineup .lsl');let p,from=null;if(c&&!c.disabled&&C.S.cur)p=C.S.cur.players[+c.dataset.i];else if(l&&C.S.lineup[l.dataset.slot]&&!C.S.sel&&!C.S.mov){from=l.dataset.slot;p=C.S.lineup[from]}if(!p)return;
  d={p,from,x:e.clientX,y:e.clientY,touch:e.pointerType!=='mouse',id:e.pointerId};if(d.touch)d.hold=setTimeout(()=>d&&!d.on&&begin(),220)});
 document.addEventListener('pointermove',e=>{if(!d||e.pointerId!==d.id)return;const far=Math.hypot(e.clientX-d.x,e.clientY-d.y)>8;if(!d.on){if(!far)return;if(d.touch){end();return}begin()}mv(e.clientX,e.clientY)});
 document.addEventListener('touchmove',e=>{if(d&&d.on)e.preventDefault()},{passive:false});
 document.addEventListener('contextmenu',e=>{if(d&&d.touch)e.preventDefault()});
 document.addEventListener('pointerup',e=>{if(!d||e.pointerId!==d.id)return;if(!d.on){end();return}const t=hit(e.clientX,e.clientY),s=t&&t.dataset.slot,go=ok(s),{p,from}=d;end();ate=true;setTimeout(()=>ate=false,60);trayClose();if(go)from?C.move(from,s):C.put(p,s);else C.cancel()});
 document.addEventListener('pointercancel',()=>{if(!d)return;const on=d.on;end();if(on){trayClose();C.cancel()}});
 document.addEventListener('click',e=>{if(ate){e.stopPropagation();e.preventDefault();ate=false}},true);
}

/* ================= pictures ================= */
const dot=(x,y,c,t,id='')=>`<g class="mv" ${id?`id="${id}"`:''} style="transform:translate(${x}px,${y}px)"><circle r="9" fill="${c}" stroke="#fff" stroke-width="1.6"/><text text-anchor="middle" dominant-baseline="central" font-size="7.5" font-weight="800" fill="#fff" font-family="Inter,sans-serif">${t||''}</text></g>`;
const ballS={nfl:'<ellipse rx="6.5" ry="4.2" fill="#8a4b22" stroke="#fff" stroke-width="1.4"/>',nba:'<circle r="5.5" fill="#f07a24" stroke="#111" stroke-width="1.2"/>',mlb:'<circle r="4" fill="#fff" stroke="#c22" stroke-width="1.2"/>',nhl:'<ellipse rx="5.5" ry="3.6" fill="#111" stroke="#fff" stroke-width=".8"/>',soc:'<circle r="4.6" fill="#fff" stroke="#111" stroke-width="1.5"/>'};
const ball=(id,x,y)=>`<g class="mv" id="${id}" style="transform:translate(${x}px,${y}px)">${ballS[C.sport]}</g>`;
const move=(id,x,y)=>{const e=$(id);if(e)e.style.transform=`translate(${x}px,${y}px)`};
const svg=(inner,h=170,lab='')=>`<svg class="scene" viewBox="0 0 360 ${h}" role="${lab?'img':'group'}" ${lab?`aria-label="${lab}"`:''}>${inner}</svg>`;
function ground(k){
 if(k==='nfl'){let s='<rect width="360" height="170" fill="#2f7d3f"/>';for(let i=0;i<10;i++)s+=`<rect x="${30+i*30}" width="30" height="170" fill="${i%2?'#2f7d3f':'#286c36'}"/><path d="M${30+i*30} 0v170" stroke="#fff" stroke-opacity=".75"/>`;s+='<path d="M330 0v170" stroke="#fff" stroke-width="2"/><rect width="30" height="170" fill="#1b3e24"/><rect x="330" width="30" height="170" fill="#ff6a13"/>';[10,20,30,40,50,40,30,20,10].forEach((n,i)=>s+=`<text x="${60+i*30}" y="160" text-anchor="middle" font-size="12" fill="#fff" font-family="Teko,Impact,sans-serif">${n}</text>`);return s}
 if(k==='nba')return '<rect width="360" height="170" fill="#d9a35f"/><g fill="none" stroke="#fff" stroke-width="2"><rect x="6" y="6" width="348" height="158"/><path d="M180 6v158"/><circle cx="180" cy="85" r="22"/><rect x="6" y="57" width="66" height="56"/><rect x="288" y="57" width="66" height="56"/><path d="M6 17h30a78 78 0 0 1 0 136H6M354 17h-30a78 78 0 0 0 0 136h30"/></g><g fill="none" stroke="#e2231a" stroke-width="2.5"><circle cx="22" cy="85" r="5"/><circle cx="338" cy="85" r="5"/></g>';
 if(k==='nhl')return '<rect width="360" height="170" rx="40" fill="#eef5fb"/><g fill="none" stroke="#c8102e" stroke-width="2"><path d="M180 0v170" stroke-width="4"/><path d="M28 12v146M332 12v146"/><circle cx="75" cy="45" r="18"/><circle cx="75" cy="125" r="18"/><circle cx="285" cy="45" r="18"/><circle cx="285" cy="125" r="18"/></g><g stroke="#1e5fae" stroke-width="5"><path d="M125 0v170M235 0v170"/></g><circle cx="180" cy="85" r="20" fill="none" stroke="#1e5fae" stroke-width="2"/><path d="M28 74h12a12 12 0 0 1 0 22H28zM332 74h-12a12 12 0 0 0 0 22h12z" fill="#9fd0f5" stroke="#c8102e"/>';
 if(k==='soc'){let s='';for(let i=0;i<12;i++)s+=`<rect x="${i*30}" width="30" height="170" fill="${i%2?'#2e8b3d':'#287c35'}"/>`;return s+'<g fill="none" stroke="#fff" stroke-width="1.8"><rect x="6" y="6" width="348" height="158"/><path d="M180 6v158"/><circle cx="180" cy="85" r="24"/><rect x="6" y="40" width="50" height="90"/><rect x="304" y="40" width="50" height="90"/><rect x="6" y="64" width="18" height="42"/><rect x="336" y="64" width="18" height="42"/></g>'}
 return '<rect width="360" height="170" fill="#2e7d32"/><path d="M180 164L66 62A150 150 0 0 1 294 62z" fill="#388f3d"/><path d="M180 160L118 104L180 52L242 104z" fill="#c68a52"/><path d="M180 146L134 104L180 66L226 104z" fill="#2e7d32"/><path d="M180 160L60 52M180 160L300 52" stroke="#fff" stroke-width="1.6"/><circle cx="180" cy="106" r="8" fill="#c68a52"/>'+[[180,156],[238,104],[180,56],[122,104]].map(([x,y])=>`<rect x="${x-4}" y="${y-4}" width="8" height="8" fill="#fff" transform="rotate(45 ${x} ${y})"/>`).join('');
}
const BASES=[[180,152],[238,100],[180,52],[122,100]];

/* ================= live game view ================= */
let W=null; // the game being watched
function board(a,b,us,them,clk){return `<div class="lsb"><div class="tm">${esc(a)}</div><div class="sc"><span>${us}–${them}</span><small>${esc(clk)}</small></div><div class="tm">${esc(b)}</div></div>`}
function clockAt(f){const s=C.sport;
 if(s==='nfl'||s==='nba'){const q=Math.min(3,Math.floor(f*4)),len=s==='nfl'?15:12,left=Math.max(0,(1-(f*4-q))*len);return f>=1?'Final':`Q${q+1} ${Math.floor(left)}:${String(Math.floor(left%1*60)).padStart(2,'0')}`}
 if(s==='nhl'){const q=Math.min(2,Math.floor(f*3)),left=Math.max(0,(1-(f*3-q))*20);return f>=1?'Final':`Period ${q+1} · ${Math.floor(left)}:${String(Math.floor(left%1*60)).padStart(2,'0')}`}
 if(s==='soc')return f>=1?'Full time':`${Math.max(1,Math.round(f*90))}'`;
 const i=Math.min(17,Math.floor(f*18));return f>=1?'Final':`${i%2?'Bottom':'Top'} ${Math.floor(i/2)+1}`}
function nflParts(n){const out=[];let left=n;const t=[];for(let td=Math.floor(n/7);td>=0;td--){if((n-7*td)%3===0){t.push([td,(n-7*td)/3]);}}if(t.length){const[a,b]=t[0];for(let i=0;i<a;i++)out.push(7);for(let i=0;i<b;i++)out.push(3);return out}
 while(left>=10){out.push(7);left-=7}while(left>=3&&left!==4&&left!==5){out.push(left===8?8:left===6?6:3);left-=out[out.length-1]}while(left>0){const v=left===5?3:2;const u=Math.min(v,left);out.push(u);left-=u}return out}
function scorer(pts){const L=C.L(),s=C.sport;
 if(s==='nfl'){if(pts<=3)return pts===3?'Field goal is good':'Safety';return pick([`${last(L.QB.name)} finds ${last(L[pick(['WR','TE'])].name)} for a touchdown`,`${last(L.RB.name)} runs it in for a touchdown`])}
 if(s==='nba')return `${last(L[pick(C.SLOTS)].name)} ${pick(['hits from deep','scores at the rim','knocks down the jumper','finishes the fast break'])}`;
 if(s==='mlb')return `${last(L[pick(['C','IF','OF','OF2','DH'])].name)} ${pts>1?`drives in ${pts}`:'brings a run home'}`;
 return `${last(L[pick(s==='nhl'?['C','LW','RW','D','D2']:['LW','ST','RW','CM','CM2'])].name)} scores!`}
function events(us,them){const s=C.sport,ev=[];const at=()=>s==='mlb'?0:.03+R()*.93;
 const add=(side,pts)=>ev.push({side,pts,t:at()});
 if(s==='nba'){const n=14;for(const[side,tot]of[['u',us],['t',them]]){let left=tot;for(let i=0;i<n;i++){const v=i===n-1?left:Math.max(0,Math.round(tot/n*(.75+R()*.5)));const w=Math.min(v,left);left-=w;ev.push({side,pts:w,t:(i+.25+(side==='u'?0:.5))/n})}}}
 else if(s==='nfl'){nflParts(us).forEach(p=>add('u',p));nflParts(them).forEach(p=>add('t',p))}
 else if(s==='mlb'){for(const[side,tot,top]of[['u',us,!W.home],['t',them,W.home]]){let left=tot;while(left>0){const v=Math.min(left,pick([1,1,1,2,2,3]));left-=v;const inn=ri(0,8);ev.push({side,pts:v,t:(inn*2+(top?0:1)+.5)/18})}}}
 else{for(let i=0;i<us;i++)add('u',1);for(let i=0;i<them;i++)add('t',1)}
 return ev.sort((a,b)=>a.t-b.t)}
function liveScene(){const a='#1c5fd1',b='#b3202e',k=C.sport;
 if(k==='mlb')return svg(ground(k)+[[180,98],[246,84],[206,66],[150,68],[112,84],[110,44],[180,26],[250,44]].map(([x,y])=>dot(x,y,b,'')).join('')+dot(180,154,a,'','lb0')+ball('lball',180,106),170,'Live baseball game');
 const pos=k==='soc'?[[20,85],[80,40],[75,85],[80,130],[140,55],[140,115],[190,85]]:[[120,50],[120,120],[90,85],[150,70],[150,105]];
 return svg(ground(k)+pos.map(([x,y],i)=>dot(x,y,a,'','la'+i)).join('')+pos.map(([x,y],i)=>dot(360-x,y+6,b,'','lb'+i)).join('')+ball('lball',180,85),170,'Live game')}
function jiggle(f,side){const k=C.sport;
 if(k==='mlb'){const r=R();move('lball',...(r<.4?[180,150]:[ri(90,270),ri(24,110)]));if(r>.6)move('lb0',...pick(BASES));else move('lb0',180,152);return}
 const x=side==='u'?ri(250,318):side==='t'?ri(42,110):ri(70,290),y=ri(30,140);move('lball',x,y);
 const n=k==='soc'?7:5;for(let i=0;i<n;i++){const gk=k==='soc'&&i===0;move('la'+i,gk?20:cl(x-20+ri(-70,60),16,344),gk?85:cl(18+i*(140/n)+ri(-10,10),14,156));move('lb'+i,gk?340:cl(x+20+ri(-60,70),16,344),gk?85:cl(26+i*(140/n)+ri(-10,10),14,156))}}
/* plays a game on the field, up to a score and a share of the clock */
async function watch(g,us,them,upto=1){
 const w=W={skip:false,home:g.home};const ev=events(us,them).map(e=>({...e,t:e.t*upto})),box=$('live');const fresh=box.hidden;box.hidden=false;let u=0,t=0;
 const unit=C.unit==='week'?'Week':C.unit==='match'?'Match':'Game',n=C.SEA.shown+1;
 box.innerHTML=`<div id="lsb"></div>${liveScene()}<div class="lfeed"><span id="lfeed" role="status">${g.tag?esc(g.tag):`${unit} ${n}`} ${g.home?'vs':'at'} ${esc(g.opp)}</span><button id="lnext">Skip this one</button></div>`;
 $('lnext').onclick=()=>{w.skip=true;if(w.wake)w.wake()};
 if(g.tag)box.scrollIntoView({behavior:calm?'auto':'smooth',block:'center'});else if(fresh&&box.getBoundingClientRect().top>innerHeight*.35)$('speed').scrollIntoView({behavior:calm?'auto':'smooth',block:'start'});
 const draw=f=>{$('lsb').innerHTML=board('Your team',g.opp,u,t,f>=1?'Final':clockAt(Math.min(f,.995)))};draw(0);
 const N=16;let i=0;
 for(let k=1;k<=N&&!w.skip;k++){const f=k/N*upto;let side='';while(i<ev.length&&ev[i].t<=f){const e=ev[i++];side=e.side;if(e.side==='u'){u+=e.pts;if(e.pts)$('lfeed').textContent=scorer(e.pts)}else{t+=e.pts;if(e.pts&&C.sport!=='nba')$('lfeed').textContent=`${g.opp} ${C.sport==='nfl'?(e.pts>3?'scores a touchdown':'adds points'):'scores'}`}}
  jiggle(f,side);draw(f*.999);await Promise.race([wait(380),new Promise(r=>w.wake=r)])}
 u=us;t=them;if($('lsb'))draw(upto);if(upto>=1&&$('lfeed')){const r=us>them?'Win':us<them?'Loss':'Draw';$('lfeed').textContent=`${r}, ${us}–${them}`}
 W=null;return w.skip}

/* ================= big moments ================= */
const pw=p=>cl((p.imp-85)/14,-1,1);
/* chance of a play working: base, player quality, team edge, and whether you read the other side right */
const q=(base,p,st,read)=>cl(base+.06*pw(p)+.05*st.edge+(read>0?.15:read<0?-.13:0),.02,.97);
const mmss=s=>`${Math.floor(Math.max(0,s)/60)}:${String(Math.round(Math.max(0,s))%60).padStart(2,'0')}`;
const ord=n=>['','1st','2nd','3rd','4th'][n];
const M={};

/* ---- football: one last drive ---- */
M.nfl={title:'Final drive',
 init(st,g){const d=pick([1,1,2,3,4,5,6]);st.them=Math.max(g.them,13);st.us=st.them-d;st.yl=ri(56,74);st.clock=ri(85,112);st.to=2;st.down=1;st.go=10;st.run=0;st.who='WR';this.look(st)},
 look(st){st.look=pick(['blitz','deep','man','box']);st.cover=pick(['WR','TE','FLEX'])},
 reads:{blitz:'Extra rushers are creeping up. They look ready to blitz.',deep:'Two safeties are standing way back, guarding the end zone.',man:'Every receiver has one defender on him, with nobody helping deep.',box:'Eight defenders are crowded near the line.'},
 sit(st){const d=st.them-st.us;return `Down ${d}. ${st.yl} yards to go. ${ord(st.down)} and ${st.go>=st.yl?'goal':st.go}.`},
 clk:st=>`Q4 ${mmss(st.clock)}`,
 sub:st=>`${st.to} timeout${st.to===1?'':'s'} left${st.run?' · the clock is running':''}`,
 read(st){return `${this.reads[st.look]} ${last(st.L[st.cover].name)} is double covered.`},
 chips:()=>['WR','TE','FLEX'],chipLab:'Throw to',
 acts(st){const fg=st.yl<=43;return[['short','Quick pass','5 to 12 yards'],['side','Sideline pass','Stops the clock'],['deep','Deep shot','Big gain, risky'],['run',`Run with ${last(st.L.RB.name)}`,'Safe, clock keeps going'],...(fg?[['fg','Kick a field goal',`${st.yl+17} yards`]]:[]),...(st.run&&st.to?[['to','Call timeout',`Save ${st.run} seconds`,1]]:[])]},
 scene(st){const x=330-st.yl*3,fx=Math.min(330,x+st.go*3);return svg(ground('nfl')+`<path d="M${fx} 0v170" stroke="#ffd23f" stroke-width="3"/><path d="M${x} 0v170" stroke="#3d8bff" stroke-width="2"/>`+[30,58,112,140].map((y,i)=>dot(Math.min(350,x+(st.look==='deep'&&i%3===0?55:12)),y,'#b3202e')).join('')+dot(Math.max(12,x-16),85,'#1c5fd1','QB')+dot(x-4,26,'#1c5fd1','WR','m-WR')+dot(x-4,146,'#1c5fd1','TE','m-TE')+dot(x-10,112,'#1c5fd1','FX','m-FLEX')+ball('mball',Math.max(12,x-10),85),170,`Ball ${st.yl} yards from the end zone`)},
 act(st,k){const L=st.L,r=L[st.who],lk=st.look,cov=st.who===st.cover;
  if(k==='to'){st.clock+=st.run;st.run=0;st.to--;return{t:'Timeout. You get a breather and the clock stops.',keep:1}}
  const fx=(t,c,x,y)=>({t,c,x,y});let gain=0,stop=false,inc=false,t='';
  if(k==='fg'){const dist=st.yl+17,p=dist<=35?.95:dist<=45?.84:dist<=52?.66:.45;st.clock-=5;if(R()<p){const was=st.them-st.us;st.us+=3;if(was===3){st.ot=1;return this.ot(st,'It’s good! Tied up, and we’re going to overtime.')}return was<3?this.hold(st,`From ${dist} yards… it’s good! You take the lead.`):(st.end=1,{t:'The kick is good, but you needed a touchdown.',c:'bad',x:345,y:85})}st.end=1;return fx(`From ${dist} yards… no good.`,'bad',345,40)}
  if(k==='run'){const rd=lk==='box'?-1:lk==='deep'?1:0;gain=Math.round(3.6+2*pw(L.RB)+rd*2.6+(R()-.35)*7);if(R()<.07)gain+=ri(8,20);gain=Math.max(-3,gain);t=gain>0?`${last(L.RB.name)} runs for ${gain}.`:`${last(L.RB.name)} is stuffed.`}
  else{const rd=(k==='deep'?(lk==='man'?1:lk==='deep'?-1:lk==='box'?1:0):k==='short'?(lk==='blitz'?1:lk==='man'?-1:lk==='deep'?1:0):(lk==='deep'?1:0))-(cov?1:0);
   if(k==='deep'&&lk==='blitz'&&R()<.3){gain=-ri(5,9);t=`${last(L.QB.name)} is sacked for a loss of ${-gain}.`}
   else{const p=q({short:.68,side:.57,deep:.36}[k]+.04*pw(L.QB),r,st,rd);
    if(R()<p){gain=k==='short'?ri(4,12):k==='side'?ri(6,15):ri(18,40);if(k==='short'&&R()<.12)gain+=ri(8,22);stop=k==='side';t=`${last(r.name)} makes the catch for ${Math.min(gain,st.yl)}${stop?' and steps out of bounds':''}.`}
    else if(R()<(k==='deep'?.13:.05)+(cov?.06:0)){st.end=1;return fx(`Picked off! They read the throw to ${last(r.name)}.`,'bad',300,60)}
    else{inc=true;t=`Incomplete to ${last(r.name)}${cov?'. Two defenders were on him':''}.`}}}
  st.clock-=ri(5,7);st.run=0;gain=Math.min(gain,st.yl);st.yl-=gain;
  if(st.yl<=0){st.us+=7;const key=k==='run'?'RB':st.who;st.cred.push([key,k==='run'?'rtd':'ctd']);return this.hold(st,`TOUCHDOWN! ${k==='run'?last(L.RB.name)+' breaks the plane':last(r.name)+' is in the end zone'}!`)}
  if(gain>=st.go){st.down=1;st.go=Math.min(10,st.yl);t+=' First down.'}else{st.down++;st.go-=gain}
  if(st.down>4){st.end=1;return fx(t+' That was fourth down. The drive is over.','bad')}
  if(!inc&&!stop){st.run=Math.min(ri(13,17),Math.max(0,st.clock));st.clock-=st.run}
  if(st.clock<=0){if(st.to&&st.run){st.clock+=st.run;st.run=0;st.to--;t+=' You call timeout just in time.'}else{st.end=1;return fx(t+' Time runs out.','bad')}}
  this.look(st);return fx(t,gain>=4?'good':'')},
 hold(st,t){const p=cl((st.clock-20)*.0028-.1*pw(st.L.DEF),0,.24);st.end=1;if(R()<p){st.them+=3;return{t:`${t} But you left ${mmss(st.clock)} on the clock, and ${st.opp} answers with a field goal.`,c:st.us>st.them?'good':'bad',x:345,y:85}}return{t:`${t}${st.clock>20?' Your defense holds on.':''}`,c:'good',x:345,y:85}},
 ot(st,t){st.end=1;const w=R()<cl(.52+.14*st.edge+.05*pw(st.L.DEF),.3,.75);w?st.us+=3:st.them+=3;return{t:`${t} ${w?'You win it with a field goal.':`${st.opp} wins it in overtime.`}`,c:w?'good':'bad',x:345,y:85}}};

/* ---- basketball: last possessions ---- */
M.nba={title:'Crunch time',
 init(st,g){const d=pick([0,1,1,2,3]);st.them=g.them;st.us=g.them-d;st.clock=ri(28,42);st.off=true;st.who=C.SLOTS.reduce((a,s)=>st.L[s].pts>st.L[a].pts?s:a,C.SLOTS[0]);this.look(st)},
 look(st){st.look=st.off?pick(['double','zone','tight','zone','tight']):pick(['shooter','post']);st.cover=st.off&&st.look==='double'?(R()<.7?st.who:pick(C.SLOTS)):null},
 sit(st){const d=st.them-st.us,b=d>0?`Down ${d}`:d<0?`Up ${-d}`:'Tied';return `${b}. ${st.off?'Your ball.':`${st.opp} has the ball.`}`},
 clk:st=>`Q4 0:${String(Math.max(0,Math.round(st.clock))).padStart(2,'0')}`,sub:()=>'',
 read(st){return !st.off?(st.look==='shooter'?'Their best shooter is calling for the ball out past the arc.':'They’re feeding their big man down low.'):st.look==='double'?`Two defenders are glued to ${last(st.L[st.cover].name)}. Somebody else is open.`:st.look==='zone'?'The defense is packed inside the paint, daring you to shoot from deep.':'They’re pressed up tight on the three-point line. The lane is open.'},
 chips:st=>st.off?C.SLOTS:null,chipLab:'Who takes it',
 acts(st){return st.off?[['drive','Drive to the rim','2 points, maybe a foul'],['three','Shoot a three','3 points'],['mid','Pull-up jumper','2 points'],...(st.clock>9&&!st.held?[['hold','Hold for the last shot','Runs the clock down',1]]:[])]:[['g3','Guard the three',''],['rim','Protect the rim',''],['foul','Foul right away','Two free throws, saves time',1]]},
 scene(st){const o=[[250,85],[225,30],[225,140],[292,42],[300,112]],me=st.off?'#1c5fd1':'#b3202e',th=st.off?'#b3202e':'#1c5fd1';return svg(ground('nba')+C.SLOTS.map((s,i)=>dot(...o[i],me,st.off?s:'','m-'+s)).join('')+o.map(([x,y],i)=>dot(st.look==='zone'&&st.off?cl(x+40,0,322):x+15,st.look==='zone'&&st.off?85+(y-85)*.5:y+6,th)).join('')+(st.cover?dot(o[C.SLOTS.indexOf(st.cover)][0]+2,o[C.SLOTS.indexOf(st.cover)][1]-18,th):'')+ball('mball',o[st.off?C.SLOTS.indexOf(st.who):0][0]-10,o[st.off?C.SLOTS.indexOf(st.who):0][1]+8),170,'Half court, last possession')},
 act(st,k){const L=st.L,p=L[st.who],big={C:2,PF:1}[st.who]||0;
  if(st.off){if(k==='hold'){st.clock=ri(4,6);st.held=1;return{t:'You let it tick down. Everybody knows who’s getting the last shot.',keep:1}}
   const cov=st.cover===st.who,rd=cov?-1:k==='three'?(st.look==='zone'?1:st.look==='tight'?-1:1):k==='drive'?(st.look==='tight'?1:st.look==='zone'?-1:1):0;
   st.clock-=st.held?st.clock:ri(5,9);st.held=0;
   if(k==='drive'&&R()<.14){let m=0;for(let i=0;i<2;i++)if(R()<.78)m++;st.us+=m;if(m)st.cred.push([st.who,'pts',m]);return this.swap(st,`${last(p.name)} gets fouled and makes ${m} of 2.`,m?'good':'bad')}
   const pr=q(k==='three'?.38-.06*big:k==='drive'?.52+.03*big:.45,p,st,rd);
   if(R()<pr){const v=k==='three'?3:2;st.us+=v;st.cred.push([st.who,'pts',v]);return this.swap(st,`${last(p.name)} ${k==='three'?'drills the three':k==='drive'?'scores at the rim':'hits the jumper'}!`,'good')}
   if(st.clock>1&&R()<.2+.05*pw(L.C)){this.look(st);return{t:`${last(p.name)} misses, but ${last(L.C.name)} grabs the rebound!`,c:'good',x:338,y:85}}
   return this.swap(st,`${last(p.name)} misses${cov?'. Two defenders were all over him':''}.`,'bad')}
  if(k==='foul'){st.clock-=ri(2,4);let m=0;for(let i=0;i<2;i++)if(R()<.76)m++;st.them+=m;return this.swap(st,`They make ${m} of 2 free throws.`,m<2?'good':'bad')}
  if(st.us<st.them&&st.clock<=14){st.clock=0;return this.swap(st,`${st.opp} dribbles out the clock.`,'bad')}
  const rd=(k==='g3')===(st.look==='shooter')?1:-1,v=st.look==='shooter'?3:2;st.clock-=Math.min(st.clock,ri(11,17));
  const hit=R()<cl((v===3?.37:.5)-(rd>0?.16:-.1)-.06*st.edge-.03*pw(L.C),.08,.8);if(hit)st.them+=v;
  return this.swap(st,hit?`${st.opp} ${v===3?'hits a three':'scores inside'}.`:`Stop! ${pick([`${last(L.C.name)} blocks it`,`${last(L.PG.name)} gets the steal`,'They miss and you rebound'])}.`,hit?'bad':'good')},
 swap(st,t,c){const off=st.off;st.off=!st.off;const r={t,c,x:off?338:225,y:85};if(st.clock<=0){st.end=1;if(st.us===st.them){st.ot=1;const w=R()<cl(.52+.15*st.edge,.3,.75),m=ri(1,6),b=ri(6,10);st.us+=b+(w?m:0);st.them+=b+(w?0:m);r.t+=` Tied at the buzzer. ${w?'You pull away in overtime.':`${st.opp} takes it in overtime.`}`;r.c=w?'good':'bad'}}else this.look(st);return r}};

/* ---- baseball: ninth inning ---- */
M.mlb={title:'Ninth inning',
 init(st,g){const d=pick([0,1,1,1,2]);st.them=Math.max(g.them,d);st.us=st.them-d;st.home=g.home;st.outs=d===0?1:pick([0,1]);st.b=pick([[1,0,0],[0,1,0],[1,1,0]]);if(d===2)st.b=[1,1,0];st.ord=['IF','OF','DH','OF2','C'].filter(s=>!/^(SP|RP)$/.test(st.L[s].pos[0]));if(!st.ord.length)st.ord=['IF','OF'];st.i=0;this.look(st)},
 look(st){st.look=pick(['fast','curve','wild','fast','curve',st.b[0]&&!st.b[1]&&st.outs<2?'slow':'wild'])},
 bat:st=>st.L[st.ord[st.i%st.ord.length]],
 sit(st){const d=st.them-st.us,m=['first','second','third'].filter((_,i)=>st.b[i]);return `${d>0?`Down ${d}`:d<0?`Up ${-d}`:'Tied'}, ${st.outs} out${st.outs===1?'':'s'}. ${m.length===3?'Bases loaded':m.length?`Runner${m.length>1?'s':''} on ${m.join(' and ')}`:'Nobody on'}.`},
 clk:st=>`${st.home?'Bottom':'Top'} 9`,sub(st){return `At bat: ${this.bat(st).name}`},
 read(st){return{fast:'He’s behind in the count, 3–1. A fastball down the middle is coming.',curve:'He keeps dropping curveballs low and away.',wild:'He’s all over the place and can’t find the strike zone.',slow:'He’s slow to the plate and isn’t watching your runner.'}[st.look]},
 chips:()=>null,
 acts(st){return[['power','Swing for the fences','Home run or bust'],['contact','Put it in play','Best for a single'],['take','Be patient','Try to draw a walk'],...(st.b[0]&&!st.b[1]?[['steal','Steal second','Runner goes']]:[]),...(st.outs<2&&(st.b[0]||st.b[1])&&!st.b[2]?[['bunt','Bunt','Move runners, costs an out',1]]:[])]},
 scene(st){const b='#b3202e';return svg(ground('mlb')+[[180,98],[250,86],[208,64],[150,66],[108,86],[110,40],[180,24],[250,40]].map(([x,y])=>dot(x,y,b)).join('')+st.b.map((on,i)=>on?dot(...BASES[i+1],'#1c5fd1'):'').join('')+dot(166,154,'#1c5fd1','AB')+ball('mball',180,106),170,'Baseball diamond')},
 adv(st,n,batter){let runs=0;const nb=[0,0,0];for(let i=2;i>=0;i--)if(st.b[i]){const to=i+n;to>2?runs++:nb[to]=1}if(batter){n>3?runs++:nb[n-1]=1}st.b=nb;return runs},
 walk(st){let runs=0;if(st.b[0]){if(st.b[1]){if(st.b[2])runs=1;else st.b[2]=1}else st.b[1]=1}else st.b[0]=1;return runs},
 act(st,k){const p=this.bat(st),n=last(p.name),key=st.ord[st.i%st.ord.length];let runs=0,t='',c='good',x=180,y=150,next=true;
  if(k==='steal'){next=false;if(R()<(st.look==='slow'?.9:.66)){st.b=[0,1,st.b[2]];t='Safe! He steals second.';x=180;y=56}else{st.b[0]=0;st.outs++;t='Thrown out at second.';c='bad';x=180;y=56}}
  else if(k==='bunt'){st.outs++;runs=0;if(st.b[1]){st.b[1]=0;st.b[2]=1}if(st.b[0]){st.b[0]=0;st.b[1]=1}t='Good bunt. The runners move up.';c='';x=196;y=136}
  else if(k==='take'){if(R()<(st.look==='wild'?.66:st.look==='fast'?.24:.18)){runs=this.walk(st);t=`Ball four. ${n} walks.`}else{st.outs++;t=`${n} watches strike three.`;c='bad'}}
  else{const good=k==='power'?(st.look==='fast'?1:st.look==='curve'?-1:0):(st.look==='curve'?1:0);const u=R(),s=.05*pw(p)+.03*st.edge;
   if(k==='power'){const hr=Math.max(.03,.13+s+cl((p.b-25)*.0015,-.03,.06)+good*.09),xb=.1+good*.03;if(u<hr){runs=this.adv(st,4,1);st.cred.push([key,'hr',runs]);t=`${n} crushes it. HOME RUN!`;x=230;y=-10}else if(u<hr+xb){runs=this.adv(st,2,1);t=`${n} doubles into the gap!`;x=270;y=34}else if(u<hr+xb+.07){runs=this.adv(st,1,1);t=`${n} singles.`;x=130;y=50}else{st.outs++;t=R()<.5?`${n} swings through strike three.`:`${n} flies out.`;c='bad';x=150;y=30;if(st.b[2]&&st.outs<3&&/flies/.test(t)){st.b[2]=0;runs=1;t+=' The runner tags and scores.';c='good'}}}
   else{const h=.33+s+good*.13;if(u<h){if(R()<.15){runs=this.adv(st,2,1);t=`${n} lines a double down the line!`;x=280;y=60}else{const two=st.b[1]&&R()<.65;if(two)st.b[1]=0;runs=this.adv(st,1,1)+(two?1:0);t=`${n} slaps a single.`;x=150;y=44}}else{st.outs++;c='bad';x=212;y=92;if(st.b[0]&&st.outs<3&&R()<.16){st.b[0]=0;st.outs++;t=`${n} grounds into a double play.`}else{t=`${n} grounds out.`;if(st.outs<3&&R()<.5&&(st.b[0]||st.b[1]||st.b[2])){if(st.b[2]){st.b[2]=0;runs=1}if(st.b[1]){st.b[1]=0;st.b[2]=1}if(st.b[0]){st.b[0]=0;st.b[1]=1}t+=' The runners move up.'}}}}
   if(c==='good'&&/HOME RUN|doubl|singl/.test(t)&&!/HOME RUN/.test(t))st.cred.push([key,'h',runs])}
  if(runs){if(st.home&&!/HOME RUN/.test(t))runs=Math.min(runs,st.them-st.us+1);st.us+=runs;t+=` ${runs} run${runs>1?'s':''} score${runs>1?'':'s'}!`}
  if(next)st.i++;
  const r={t,c,x,y};
  if(st.home&&st.us>st.them){st.end=1;r.t+=' Walk-off win!';return r}
  if(st.outs>=3){st.end=1;if(st.us===st.them){st.ot=1;const w=R()<cl(.52+.14*st.edge+.05*pw(st.L.RP),.3,.75);w?st.us++:st.them++;r.t+=` Three outs, still tied. ${w?'You win it in extras.':`${st.opp} wins it in extras.`}`;r.c=w?'good':'bad'}else if(st.us>st.them){if(R()<cl(.84+.1*pw(st.L.RP),.7,.95))r.t+=` ${last(st.L.RP.name)} closes it out in the bottom half.`;else{st.them=st.us+1;r.t+=` But ${last(st.L.RP.name)} blows the save.`;r.c='bad'}}else{r.t+=' Ball game.';r.c='bad'}return r}
  this.look(st);return r}};

/* ---- hockey and soccer: beat the keeper by aiming ---- */
const ZN={tl:'top left',tr:'top right',bl:'bottom left',br:'bottom right',mid:'down the middle'};
const goalie=(o)=>({title:o.title,chipLab:'Who shoots',
 init(st,g){const d=pick(o.down);st.them=Math.max(g.them,d);st.us=st.them-d;st.clock=ri(...o.clock);st.boost=0;st.who=o.shoot[0];this.look(st)},
 look(st){st.look=pick(['left','right','low','tall'])},
 sit(st){const d=st.them-st.us;return `${d>0?`Down ${d}`:d<0?`Up ${-d}`:C.sport==='soc'?'Level':'Tied'}. Tap the net where you want to shoot.`},
 clk:o.clk,sub:st=>st.all?o.allOn:'',
 read(st){return{left:`The ${o.gk} is leaning to the left side of the net.`,right:`The ${o.gk} is leaning to the right side of the net.`,low:`The ${o.gk} has dropped down low early.`,tall:`The ${o.gk} is standing up tall, legs apart.`}[st.look]+(st.boost?' And your shooter has extra space.':'')},
 chips:()=>o.shoot,
 acts(st){return[['pass',o.pass,'Look for a better chance',1],...(!st.all&&st.us<st.them?[['all',o.all,'More chances, riskier',1]]:[])]},
 scene(st){const gx={left:150,right:210,low:180,tall:180}[st.look],low=st.look==='low';return svg(`<rect width="360" height="190" fill="${o.bg}"/><rect y="150" width="360" height="40" fill="${o.floor}"/><path d="M70 150V34H290V150" fill="rgba(0,0,0,.28)" stroke="${o.post}" stroke-width="6"/>${Array.from({length:10},(_,i)=>`<path d="M${90+i*20} 37V150" stroke="#fff" stroke-opacity=".22"/>`).join('')}${Array.from({length:5},(_,i)=>`<path d="M73 ${54+i*19}H287" stroke="#fff" stroke-opacity=".22"/>`).join('')}
<g class="mv" id="keeper" style="transform:translate(${gx}px,${low?128:104}px)"><g ${low?'transform="scale(1.25,.62)"':''}><path d="M-26 -26L-12 -18H12L26 -26" stroke="${o.kit}" stroke-width="9" fill="none" stroke-linecap="round"/><rect x="-14" y="-22" width="28" height="36" rx="7" fill="${o.kit}"/><path d="M-8 12L-15 44M8 12L15 44" stroke="${o.kit}" stroke-width="10" stroke-linecap="round"/><circle cy="-33" r="10" fill="#e9c6a2" stroke="#111" stroke-width="1.5"/></g></g>
${[['tl',76,40,60,48],['tr',224,40,60,48],['bl',76,98,60,48],['br',224,98,60,48],['mid',156,98,48,48]].map(([k,x,y,w,h])=>`<g class="zone" role="button" tabindex="0" data-a="z-${k}" aria-label="Shoot ${ZN[k]}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/></g>`).join('')}${ball('mball',180,176)}`,190)},
 act(st,k){const L=st.L,p=L[st.who],n=last(p.name);
  if(k==='all'){st.all=1;return{t:o.allT,keep:1}}
  if(k==='pass'){st.clock-=ri(...o.passT);if(R()<.76){st.boost=1;this.look(st);const r={t:'Nice passing. That opens up some room.',c:'good'};return this.time(st,r)}return this.rush(st,'The pass is cut off.')}
  const z=k.slice(2),good={left:['tr','br'],right:['tl','bl'],low:['tl','tr'],tall:['bl','br','mid']}[st.look].includes(z)&&!(st.look==='tall'&&z!=='mid'&&R()<.25),bad={left:['tl','bl'],right:['tr','br'],low:['bl','br','mid'],tall:['tl','tr']}[st.look].includes(z);
  st.clock-=ri(...o.shotT);const pr=cl((good?o.hi:bad?.05:o.mid)+(st.boost?.1:0)+(st.all?.07:0)+.05*pw(p)+.04*st.edge,.03,.8);st.boost=0;
  const xy={tl:[106,62],tr:[254,62],bl:[106,124],br:[254,124],mid:[180,126]}[z];
  if(R()<pr){st.us++;st.cred.push([st.who,'g']);this.look(st);return this.time(st,{t:`GOAL! ${n} buries it ${ZN[z]}!`,c:'good',x:xy[0],y:xy[1],dive:[360-xy[0],xy[1]-10]})}
  const sv={x:xy[0],y:xy[1],dive:[xy[0],xy[1]-8]};
  if(R()<.22){st.boost=1;this.look(st);return this.time(st,{...sv,t:'Saved, but there’s a rebound! Go again!',c:'good'})}
  return this.rush(st,bad?`Saved. He was already covering ${ZN[z]}.`:`${n} goes ${ZN[z]}, and it’s ${pick(['saved','just wide'])}.`,sv)},
 rush(st,t,x={}){const pr=cl((st.all?.2:.07)-.04*pw(L_g(st))-.02*st.edge,.02,.3);this.look(st);if(R()<pr){st.them++;return this.time(st,{...x,t:`${t} ${st.opp} breaks the other way and scores${st.all&&C.sport==='nhl'?' into the empty net':''}.`,c:'bad'})}return this.time(st,{...x,t,c:'bad'})},
 time(st,r){if(st.us-st.them>=1||st.clock<=0||st.them-st.us>=3){
   if(st.us>st.them&&st.clock>0){const pr=cl(.02+st.clock*o.reply-.05*pw(L_g(st)),.01,.2);if(R()<pr){st.them++;r.t+=` But ${st.opp} ties it up before the end.`}else r.t+=` ${last(L_g(st).name)} shuts the door the rest of the way.`;st.clock=0}
   st.end=1;if(st.us===st.them){if(o.draw){r.t+=' It ends level.';r.c=''}else{st.ot=1;const w=R()<cl(.52+.14*st.edge+.05*pw(st.L.G),.3,.75);w?st.us++:st.them++;r.t+=` Overtime. ${w?'You win it!':`${st.opp} wins it.`}`;r.c=w?'good':'bad'}}
   else if(st.us<st.them){r.t+=' Time runs out.';r.c='bad'}}
  return r}});
const L_g=st=>st.L.G||st.L.GK;
M.nhl=goalie({title:'Last minutes',gk:'goalie',down:[0,1,1],clock:[85,115],clk:st=>`3rd ${mmss(st.clock)}`,shoot:['C','LW','RW','D'],pass:'Pass it around',all:'Pull the goalie',allOn:'Your net is empty',allT:'Your goalie races to the bench. Six attackers on the ice.',passT:[10,16],shotT:[16,26],hi:.24,mid:.11,reply:.0011,draw:false,bg:'#9fc4e0',floor:'#eef5fb',post:'#d4202f',kit:'#8c1d2b'});
M.soc=goalie({title:'Final minutes',gk:'keeper',down:[0,0,1],clock:[7,10],clk:st=>{const m=94-Math.max(0,st.clock);return m>90?`90+${m-90}'`:`${m}'`},shoot:['ST','LW','RW','CM'],pass:'Work the ball around',all:'Send everyone forward',allOn:'Everyone is up front',allT:'Your defenders push up. It’s all or nothing.',passT:[1,1],shotT:[2,3],hi:.32,mid:.17,reply:.012,draw:true,bg:'#7fb7dd',floor:'#2e8b3d',post:'#ffffff',kit:'#e08a12'});

/* ---- soccer: penalty shootout, you shoot and you save ---- */
M.pens={title:'Penalty shootout',
 init(st){st.us=0;st.them=0;st.ku=0;st.kt=0;st.who='ST';st.save=false;this.look(st)},
 look(st){if(!st.save){st.look=pick(['left','right','low','tall']);return}st.side=pick(['left','right']);st.tell=R()<.72?st.side:st.side==='left'?'right':'left';st.look='tall'},
 clk:st=>`Kick ${Math.max(st.ku,st.kt)+(st.ku===st.kt?1:0)}`,sub:()=>'',chipLab:'Who shoots',
 sit:st=>st.save?'Your turn to save one. Tap where your keeper should dive.':'Tap the net where you want to shoot.',
 read(st){return st.save?`The shooter keeps glancing at the ${st.tell} side of the net.`:M.soc.read({look:st.look})},
 chips:st=>st.save?null:['ST','LW','RW','CM'],acts:()=>[],scene:st=>M.soc.scene(st),
 act(st,k){const z=k.slice(2),xy={tl:[106,62],tr:[254,62],bl:[106,124],br:[254,124],mid:[180,126]},r={};
  if(!st.save){const p=st.L[st.who],good={left:['tr','br'],right:['tl','bl'],low:['tl','tr'],tall:['bl','br','mid']}[st.look].includes(z);st.ku++;const hit=R()<cl((good?.88:.5)+.05*pw(p),.3,.96);if(hit)st.us++;
   Object.assign(r,{t:hit?`${last(p.name)} scores!`:`${last(p.name)} is denied!`,c:hit?'good':'bad',x:xy[z][0],y:xy[z][1],dive:hit?[360-xy[z][0],xy[z][1]-10]:[xy[z][0],xy[z][1]-8]})}
  else{st.kt++;const side=z==='mid'?'mid':/l/.test(z)?'left':'right',to=st.side==='left'?pick(['tl','bl']):pick(['tr','br']);const sv=side===st.side&&R()<cl(.55+.1*pw(st.L.GK),.4,.7),miss=!sv&&R()<.1;if(!sv&&!miss)st.them++;
   Object.assign(r,{t:sv?`${last(st.L.GK.name)} SAVES it!`:miss?'They put it over the bar!':side===st.side?'Right way, but it squeezes in.':'They score.',c:sv||miss?'good':'bad',x:xy[to][0],y:miss?8:xy[to][1],dive:sv?[xy[to][0],xy[to][1]-8]:[xy[z][0],xy[z][1]-8]})}
  const a=Math.max(0,5-st.ku),b=Math.max(0,5-st.kt);
  if((st.ku<5||st.kt<5)?(st.us>st.them+b||st.them>st.us+a):(st.ku===st.kt&&st.us!==st.them)){st.end=1;r.t+=st.us>st.them?' You win the shootout!':` ${st.opp} wins the shootout.`}
  st.save=!st.save;this.look(st);return r}};

const healthy=()=>{const L={...C.L()},S=C.SEA,h=S&&S.INJ.per[S.shown]||[];h.forEach(s=>{if(L[s])L[s]={...L[s],name:'Backup',imp:Math.min(L[s].imp,C.SMO.rep)}});return L};
const newState=(g,net,sd)=>({L:healthy(),opp:g.opp,home:g.home,cred:[],edge:cl((net-g.o.net)/sd,-1,1)});
function dlg(){let d=$('pmDlg');if(!d){d=document.createElement('dialog');d.className='pm';d.id='pmDlg';document.body.append(d)}return d}
/* returns the final state, or null when the player lets it play out */
function moment(g,kind){return new Promise(done=>{const m=M[kind||C.sport],st=newState(g,C.SEA.net,C.sd);m.init(st,g);if(g.min){const k=Math.max(0,g.min[0]-st.us,g.min[1]-st.them);st.us+=k;st.them+=k}const d=dlg();let out={t:''},lock=false;
 const close=v=>{d.close();d.oncancel=null;done(v)};
 d.oncancel=e=>{e.preventDefault()};
 const draw=()=>{const ch=!st.end&&m.chips(st),ac=st.end?[]:m.acts(st),fin=st.end;
  d.innerHTML=`<div class="hd" tabindex="-1" autofocus style="outline:0"><span class="big">${m.title}</span><span>${esc(g.tag||`${C.unitName} ${g.num}`)}</span></div>${board('Your team',g.opp,st.us,st.them,fin?(C.sport==='soc'?'Full time':'Final'):m.clk(st)+(g.note?` · ${g.note}`:''))}<div id="mscene">${m.scene(st)}</div><div class="bd">
<div class="out ${out.c||''}" role="status">${esc(out.t||'The game is on the line. What’s the call?')}</div>
${fin?`<div class="big" style="font-size:44px">${st.us>st.them?'You won it':st.us<st.them?'Tough loss':g.note?'All level. Penalties!':'A draw'}</div><div class="acts" style="grid-template-columns:1fr"><button data-a="done">${g.tag?'Continue':'Back to the season'}</button></div>`:`<div><div class="sit">${esc(m.sit(st))}</div>${m.sub(st)?`<div class="lab" style="margin:2px 0 0">${esc(m.sub(st))}</div>`:''}</div><div class="read">${esc(m.read(st))}</div>
${ch?`<div><div class="lab">${m.chipLab}</div><div class="chips" role="group" aria-label="${m.chipLab}">${ch.map(s=>`<button data-w="${s}" class="${st.who===s?'on':''}" aria-pressed="${st.who===s}">${LABEL(C,s)} ${esc(last(st.L[s].name))}</button>`).join('')}</div></div>`:''}
<div class="acts">${ac.map(([k,l,s,alt])=>`<button data-a="${k}" class="${alt?'alt':''}">${esc(l)}${s?`<small>${esc(s)}</small>`:''}</button>`).join('')}</div><button class="quit" data-a="quit">Let it play out without me</button>`}</div>`};
 const go=async k=>{if(lock)return;if(k==='done')return close(st);if(k==='quit')return close(null);
  lock=true;d.classList.add('lock');d.querySelectorAll('.bd button').forEach(b=>b.disabled=true);
  const r=m.act(st,k);out=r;
  if(!r.keep){if(r.x!==undefined)move('mball',r.x,r.y);if(r.dive)move('keeper',...r.dive);if(C.sport==='nfl'&&r.x===undefined)move('mball',330-st.yl*3-6,ri(50,120));const o=d.querySelector('.out');o.textContent=r.t;o.className='out '+(r.c||'');await wait(r.end||st.end?1000:850)}
  lock=false;d.classList.remove('lock');draw();const f=d.querySelector(st.end?'[data-a=done]':'.acts button');if(f)f.focus({preventScroll:true})};
 d.onclick=e=>{const w=e.target.closest('[data-w]');if(w&&!lock){st.who=w.dataset.w;draw();const f=d.querySelector(`[data-w="${st.who}"]`);if(f)f.focus({preventScroll:true});return}const a=e.target.closest('[data-a]');if(a&&!a.disabled)go(a.dataset.a)};
 d.onkeydown=e=>{const z=e.target.closest&&e.target.closest('.zone');if(z&&(e.key==='Enter'||e.key===' ')){e.preventDefault();go(z.dataset.a)}};
 draw();d.showModal();d.scrollTop=0})}

/* write a played finish back into the season: score, result and player stats */
function apply(i,st){const S=C.SEA,g=S.games[i],sp=C.sport,was=g.W;const key=s=>sp==='nba'?C.SLOTS.indexOf(s):s;
 const bump=(s,k,v)=>{if(!v||S.INJ.per[i].includes(s))return;const id=key(s);S.tot[id][k]+=v;for(let j=i;j<S.games.length;j++)S.games[j].snap[id][k]+=v;if(g.box[id]&&typeof g.box[id][k]==='number')g.box[id][k]+=v};
 const dT=st.them-g.them;
 if(sp==='soc'){const oldCS=g.them===0,had=st.us-st.cred.length;while(g.sc.length>had){const s=g.sc.pop();bump(s,'g',-1)}
  const fit=['ST','LW','RW','CM','CM2','CM3','CB','CB2','LB','RB'].filter(s=>!S.INJ.per[i].includes(s));while(g.sc.length<had){const s=pick(fit.slice(0,4));bump(s,'g',1);g.sc.push(s)}
  st.cred.forEach(([c])=>{const s=fit.includes(c)?c:fit[0];bump(s,'g',1);g.sc.push(s)});S.tot.GK.ga+=dT;for(let j=i;j<S.games.length;j++)S.games[j].snap.GK.ga+=dT;const n=(st.them===0)-oldCS;S.tot.GK.cs+=n;for(let j=i;j<S.games.length;j++)S.games[j].snap.GK.cs+=n}
 g.us=st.us;g.them=st.them;g.W=st.us>st.them;if('R'in g)g.R=st.us>st.them?'W':st.us<st.them?'L':'D';if('ot'in g)g.ot=!!st.ot;if('xtra'in g)g.xtra=!!st.ot;
 if(sp==='nba'){st.cred.forEach(([s,,v])=>bump(s,'pts',v));g.top=g.box.reduce((b,x,j)=>x.pts>g.box[b].pts?j:b,0)}
 if(sp==='nfl'){bump('DEF','c',dT);st.cred.forEach(([s,t])=>{if(t==='rtd')bump('RB','b',1);else{bump('QB','b',1);bump(s,S.L[s].pos[0]==='RB'?'b':'c',1)}})}
 if(sp==='nhl'){bump('G','ga',dT);if(was!==g.W){bump('G','w',g.W?1:-1);bump('G','l',g.W?-1:1)}st.cred.forEach(([s])=>bump(s,'g',1))}
 if(sp==='mlb')st.cred.forEach(([s,t,r])=>{bump(s,'h',1);bump(s,'ab',1);if(t==='hr')bump(s,'hr',1);bump(s,'rbi',r)})}

/* ================= coaching between games ================= */
const PLANS={bal:['Balanced','Play your normal game.',0,1,0],atk:['Attack','More scoring at both ends and wilder results. Good when you’re the underdog.',0,1.3,1],def:['Lock it down','Fewer points and fewer surprises. Good when you’re the better team.',0,.78,-1]};
const WORK={nor:['Normal minutes','Everyone plays as usual.',0,1],push:['Ride the starters','Play a little better, but injuries go up.',.1,2],rest:['Rest the starters','Play a little worse, but injuries go way down.',-.1,.35]};
let plan={p:'bal',w:'nor'};
const ongoing=(I,s,k)=>k>0&&k<I.per.length&&I.per[k-1].includes(s)&&I.per[k].includes(s)&&!(I.ev[k]||[]).some(e=>e[0]===s);
function left(I,s,k){let n=0;for(let j=k;j<I.per.length&&I.per[j].includes(s)&&(j===k||!(I.ev[j]||[]).some(e=>e[0]===s));j++)n++;return n}
function replan(k,back){ // re-plays everything from game k on with the new lineup and plan
 const old=C.SEA,N=old.games.length,cfg=C.SMO.inj,I=old.INJ,wk=WORK[plan.w];
 const per=I.per.slice(0,k),ev=I.ev.slice(0,k),rush={...(I.rush||{})};for(const j in rush)if(j>=k)delete rush[j];
 const rate=SM.injuries(C.SLOTS,N-k,{...cfg,rate:cfg.rate*wk[3]}),stay={};
 for(const s of C.SLOTS){let n=ongoing(I,s,k)?left(I,s,k):0;if(n&&back[s]){for(let j=k;j<Math.min(N,k+n);j++)(rush[j]=rush[j]||[]).push(s);if(R()<.35){const at=k+ri(1,Math.max(1,Math.min(3,n)));stay[s]=[at,at+ri(cfg.min,cfg.max)]}else stay[s]=[N,N];back[s]=n}else stay[s]=[k,k+n]}
 for(let j=k;j<N;j++){const r=rate.per[j-k].slice(),e=(rate.ev[j-k]||[]).slice();for(const s of C.SLOTS){const[a,b]=stay[s];if(j>=a&&j<b){if(!r.includes(s))r.push(s);if(j===a&&a>k)e.push([s,b-a]);const x=e.findIndex(q=>q[0]===s);if(x>=0&&!(j===a&&a>k))e.splice(x,1)}}per[j]=r;if(e.length)ev[j]=e}
 const missed={};C.SLOTS.forEach(s=>missed[s]=per.filter(p=>p.includes(s)).length);
 const pl=PLANS[plan.p];
 P.keep={league:old.league,games:old.games,INJ:{per,ev,missed,rush},mod:{net:wk[2]*C.sd,sd:pl[3],base:pl[4]*C.baseStep}};
 C.simulate();P.keep=null;const neu=C.SEA;
 const z=k?old.games[k-1].snap:null,y=k?neu.games[k-1].snap:null;
 const fix=t=>{if(!z)return t;const o=clone(t);for(const i in o)for(const f in o[i])o[i][f]+=z[i][f]-y[i][f];return o};
 old.games=old.games.slice(0,k).concat(neu.games.slice(k).map(g=>{g.snap=fix(g.snap);return g}));old.tot=old.games[N-1].snap?clone(old.games[N-1].snap):neu.tot;
 for(const f of['A','net','L','ps','INJ'])if(f in neu)old[f]=neu[f];C.SEA=old;if(C.sport==='nba')old.L=old.L&&old.L;
 choose(k)}
function coach(auto){return new Promise(done=>{const d=dlg(),S=C.SEA,k=S.shown,N=S.games.length,tmp={...plan},back={};let mov=null,chg=false;const swaps=[];
 d.oncancel=e=>{e.preventDefault();fin(false)};
 const fin=ok=>{d.close();d.oncancel=null;if(!ok)for(const[a,b]of swaps.reverse())trade(a,b,false);if(ok&&(chg||Object.values(back).some(Boolean)||tmp.p!==plan.p||tmp.w!==plan.w)){plan=tmp;replan(k,back)}done()};
 const trade=(a,b,log=true)=>{const Y=C.S.lineup;[Y[a],Y[b]]=[Y[b],Y[a]];const sw=(o,x,y)=>{if(o&&o[x]!==undefined&&o[y]!==undefined)[o[x],o[y]]=[o[y],o[x]]};const ix=s=>C.sport==='nba'?C.SLOTS.indexOf(s):s;
  sw(S.tot,ix(a),ix(b));S.games.forEach(g=>{sw(g.snap,ix(a),ix(b))});const nm=s=>s===a?b:s===b?a:s;S.INJ.per=S.INJ.per.map(p=>p.map(nm));S.INJ.ev=S.INJ.ev.map(e=>e&&e.map(([s,n])=>[nm(s),n]));[back[a],back[b]]=[back[b],back[a]];if(log)swaps.push([a,b])};
 const can=(a,b)=>{const Y=C.S.lineup;return a!==b&&C.fits(Y[a],b)&&C.fits(Y[b],a)&&sameStats(Y[a],Y[b])};
 const draw=()=>{const Y=C.S.lineup,hurt=C.SLOTS.filter(s=>ongoing(S.INJ,s,k)),movable=C.SLOTS.filter(s=>C.SLOTS.some(t=>can(s,t)));const top=d.scrollTop;
  const rows=(o,key)=>Object.entries(o).map(([id,x])=>`<button data-${key}="${id}" class="${tmp[key]===id?'on':''}" aria-pressed="${tmp[key]===id}">${x[0]}<small>${x[1]}</small></button>`).join('');
  d.innerHTML=`<div class="hd" tabindex="-1" autofocus style="outline:0"><span class="big">Coach’s office</span><span>${C.record()}</span></div><div class="bd"><div class="sit">${k} of ${N} played. ${auto?'Quick break. Want to change anything?':'Set up the rest of your season.'}</div>
${hurt.length?`<div><div class="lab">Hurt right now</div><div class="plan">${hurt.map(s=>{const n=left(S.INJ,s,k);return `<div class="inj"><span>${esc(Y[s].name)}<br><small>${back[s]?'Playing hurt. He could get hurt again.':`Out ${n} more ${C.unit}${n>1?(C.unit==='match'?'es':'s'):''}`}</small></span><button data-back="${s}">${back[s]?'Rest him':'Play him anyway'}</button></div>`}).join('')}</div></div>`:''}
<div><div class="lab">Game plan</div><div class="plan">${rows(PLANS,'p')}</div></div><div><div class="lab">Starters</div><div class="plan">${rows(WORK,'w')}</div></div>
${movable.length?`<div><div class="lab">${mov?`Trade spots with ${esc(Y[mov].name)}`:'Lineup: tap two players to trade spots'}</div><div class="chips">${movable.map(s=>`<button data-mv="${s}" class="${mov===s?'on':''}" ${mov&&mov!==s&&!can(mov,s)?'disabled':''}>${LABEL(C,s)} ${esc(last(Y[s].name))}</button>`).join('')}</div></div>`:''}
<div class="acts"><button data-ok="1">Save and play on</button><button class="alt" data-ok="0">No changes</button></div></div>`;d.scrollTop=top};
 d.onkeydown=null;d.onclick=e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset;if(a.ok)return fin(a.ok==='1');if(a.p)tmp.p=a.p;if(a.w)tmp.w=a.w;if(a.back)back[a.back]=!back[a.back];if(a.mv){if(!mov)mov=a.mv;else{if(mov!==a.mv&&can(mov,a.mv)){trade(mov,a.mv);chg=true}mov=null}}draw()};
 draw();d.showModal();d.scrollTop=0})}
const sameStats=(a,b)=>C.sport!=='nfl'||((a.pos[0]==='RB')===(b.pos[0]==='RB'));

/* ================= season flow ================= */
let cur=null,busy=false,mom=new Set(),breaks=[],T=0;
const on=k=>pref(k)!=='off';
function choose(from){const G=C.SEA.games,N=G.length,n=C.moments,done=[...mom].filter(i=>i<from);mom=new Set(done);
 for(let s=0;s<n;s++){const a=Math.floor(s*N/n),b=Math.floor((s+1)*N/n);if(done.some(i=>i>=a&&i<b)||b<=from)continue;const c=[];for(let i=Math.max(a,from,1);i<b;i++)if(Math.abs(G[i].us-G[i].them)<=C.close)c.push(i);if(c.length)mom.add(pick(c))}}
function begin(){cur=C.SEA;poTok++;$('grid').before($('live'));document.body.classList.add('inSeason');busy=false;clearTimeout(T);plan={p:'bal',w:'nor'};mom=new Set();choose(0);const N=cur.games.length;breaks=[.25,.5,.75].map(f=>Math.round(N*f));$('live').hidden=true}
async function run(){clearTimeout(T);C.clearTimer();const S=C.SEA;if(!S)return;if(S!==cur)begin();if(busy){if(W){W.skip=true;if(W.wake)W.wake()}return}
 const N=S.games.length,k=S.shown,sp=C.speed;
 if(k>=N){C.finish();return}
 if(sp===0){$('live').hidden=true;while(S.shown<N)C.step();C.finish();return}
 const next=ms=>{T=setTimeout(run,ms);C.setTimer(T)};
 if(on('coach')&&breaks[0]===k){breaks.shift();busy=true;await coach(true);busy=false;if(C.SEA===S)next(200);return}
 while(breaks.length&&breaks[0]<k)breaks.shift();
 const g=S.games[k];g.num=k+1;
 if(on('big')&&mom.has(k)&&!g.played){g.played=true;busy=true;let wake=false;
  if(sp<0)wake=await watch(g,Math.max(0,Math.min(g.us,g.them)-(C.sport==='nba'?2:0)),Math.min(g.us,g.them),.93);
  else{$('t1').textContent=`${C.unitName} ${k+1}: ${g.home?'vs':'at'} ${g.opp}`;$('t2').textContent='It’s close late. Get ready!';await wait(700)}
  if(C.SEA!==S||$('season').style.display==='none'){busy=false;return}
  const st=C.speed===0?null:await moment(g);if(st)apply(k,st);busy=false;if(C.SEA!==S)return;$('live').hidden=true;C.step();next(C.speed===0?0:900);return}
 if(sp<0){busy=true;await watch(g,g.us,g.them);busy=false;if(C.SEA!==S||$('season').style.display==='none')return;C.step();next(C.speed<0?900:0);return}
 $('live').hidden=true;C.step();next(sp)}
function setupSeason(){
 $('againBtn').addEventListener('click',()=>{poTok++;if(W){W.skip=true;if(W.wake)W.wake()}});$('againBtn').addEventListener('click',()=>document.body.classList.remove('inSeason'));addEventListener('message',e=>{if(e.origin===location.origin&&e.data&&e.data.t==='h2h')document.body.classList.remove('inSeason')});
 const sp=$('speed'),w=document.createElement('button');w.dataset.s='-1';w.textContent='Watch live';sp.prepend(w);
 const row=document.createElement('div');row.className='pctl';row.innerHTML='<button id="bigT"></button><button id="brkT"></button><button id="coachBtn">Coach now</button>';sp.after(row);
 const draw=()=>{for(const[id,k,l]of[['bigT','big','Big moments'],['brkT','coach','Breaks']]){const v=on(k);$(id).textContent=`${l}: ${v?'on':'off'}`;$(id).classList.toggle('on',v);$(id).setAttribute('aria-pressed',v)}};draw();
 $('bigT').onclick=()=>{pref('big',on('big')?'off':'on');draw()};$('brkT').onclick=()=>{pref('coach',on('coach')?'off':'on');draw()};
 $('coachBtn').onclick=async()=>{const S=C.SEA;if(!S||S.shown>=S.games.length)return;if(busy){if(W){W.skip=true;if(W.wake)W.wake();setTimeout(()=>$('coachBtn').click(),80)}return}clearTimeout(T);C.clearTimer();busy=true;await coach(false);busy=false;run()};
 const live=document.createElement('div');live.id='live';live.hidden=true;$('grid').before(live);
}
/* ================= playoffs, one game at a time ================= */
let poTok=0;
async function playoffs(){const B=C.bracket(),S=C.SEA,tok=++poTok,sp=C.sport,soc=sp==='soc',box=$('po'),ok=()=>tok===poTok&&C.SEA===S;
 const out=[];let ri_=0,g=null,plan='bal',auto=0,msg='',mc='',champ=true;$('poBtn').disabled=true;box.before($('live'));$('live').hidden=true;
 const late={nba:10,nfl:14,mlb:3,nhl:2,soc:2}[sp];
 const score=(rd,home)=>{const pl=PLANS[plan],MD={net:0,sd:pl[3],base:pl[4]*C.baseStep};if(B.match)return B.match(rd.o,home,MD);
  const m=S.net-(rd.o.net+B.boost)+(home?B.home[0]:B.home[1])+B.noise()*B.sd*pl[3],b={nba:106,nfl:24,mlb:4.4,nhl:2.9}[sp]+MD.base+(R()-.5)*{nba:16,nfl:10,mlb:2.4,nhl:1.4}[sp];
  let u=Math.max(0,Math.round(b+m/2)),t=Math.max(0,Math.round(b-m/2));if(u===t||(u>t)!==(m>0)){const e=sp==='nfl'?3:sp==='nba'?ri(2,5):1,x=Math.max(u,t);m>0?(u=x+e,t=x):(t=x+e,u=x)}return[u,t]};
 const start=()=>{const rd=B.rounds[ri_];g={rd,a:0,b:0,res:[]}};
 const row=x=>`<div class="ser ${x.won?'win':'loss'}"><span>${esc(x.r)}<br><small style="color:var(--mute)">vs ${esc(x.opp)}${x.extra?esc(x.extra):''}</small></span><b>${x.lab}</b></div>`;
 const head=()=>(B.bye?`<div class="ser win"><span>${esc(B.bye[0])}<br><small style="color:var(--mute)">${esc(B.bye[1])}</small></span><b>Bye</b></div>`:'')+out.map(row).join('');
 const name=()=>{const n=g.res.length+1,l=g.rd.len;return soc?(l===1?'the final':`leg ${n}`):l===1?'the game':`game ${n}`};
 const finish=()=>{S.po={out,champ,bye:!!B.bye};$('live').hidden=true;box.innerHTML=head()+`<div class="verdict big" style="margin-top:8px" tabindex="-1" id="poEnd">${esc(champ?B.champ:B.lose)}</div>`;$('poEnd').scrollIntoView({behavior:calm?'auto':'smooth',block:'center'})};
 const draw=()=>{const rd=g.rd,ser=rd.len>1,lead=soc?`${g.a}–${g.b} on aggregate`:g.a===g.b?`Series tied ${g.a}–${g.b}`:g.a>g.b?`You lead ${g.a}–${g.b}`:`You trail ${g.a}–${g.b}`;
  box.innerHTML=head()+`<div class="pocard"><div class="lab">${ri_===B.rounds.length-1?'Play for the title':`Round ${ri_+1} of ${B.rounds.length}`}</div><div class="big" style="font-size:34px">${esc(rd.r)}</div><div style="font-weight:800">vs ${esc(rd.o.n)}${ser?` · ${soc?'two legs':`best of ${rd.len}`}`:''}</div>
${ser&&g.res.length?`<div style="font-weight:600">${lead}</div><div class="popips">${g.res.map(([u,t],i)=>`<span class="${u>t?'w':u<t?'l':''}">${soc?'Leg':'G'}${soc?' ':''}${i+1} ${u}–${t}</span>`).join('')}</div>`:''}
<div class="out ${mc}" role="status">${esc(msg)}</div><div class="lab">Game plan</div><div class="chips" role="group" aria-label="Game plan">${Object.entries(PLANS).map(([k,p])=>`<button data-pl="${k}" class="${plan===k?'on':''}" aria-pressed="${plan===k}">${p[0]}</button>`).join('')}</div>
<div class="acts"><button data-go="play">Play ${name()}</button><button data-go="watch">Watch it live</button>${ser?'<button class="alt" data-go="round">Skip this round</button>':''}<button class="alt" data-go="all">Skip to the end</button></div></div>`};
 const one=async mode=>{const rd=g.rd,n=g.res.length,need=Math.ceil(rd.len/2),home=!!rd.hp[n];let[u,t]=score(rd,home);const fin=ri_===B.rounds.length-1;
  const tag=rd.len===1?rd.r:`${rd.r}, ${soc?'leg':'game'} ${n+1}`,G={opp:rd.o.n,home,us:u,them:t,o:{net:rd.o.net+B.boost},tag};
  const clinch=rd.len===1||(soc?n===1:g.a===need-1||g.b===need-1),lim=fin&&clinch?late:C.close;
  const A=g.a+u,Bb=g.b+t,hot=mode&&on('big')&&(soc?clinch&&Math.abs(rd.len===2?A-Bb:u-t)<=lim:Math.abs(u-t)<=lim);
  if(mode==='watch')await watch(G,hot?Math.max(0,Math.min(u,t)):u,hot?Math.min(u,t):t,hot?.93:1);if(!ok())return;
  if(hot){if(soc&&rd.len===2){G.us=A;G.them=Bb;G.min=[g.a,g.b];G.note='aggregate'}else if(soc)G.note='final';
   const st=await moment(G);if(!ok())return;if(st){u=st.us-(G.min?g.a:0);t=st.them-(G.min?g.b:0)}}
  g.res.push([u,t]);if(soc){g.a+=u;g.b+=t}else u>t?g.a++:g.b++;
  const w=u>t;msg=rd.len===1?'':`${w?'Win':u<t?'Loss':'Draw'}, ${u}–${t}.`;mc=w?'good':u<t?'bad':'';
  let won=null,txt='';if(soc){if(g.res.length===rd.len){if(g.a===g.b){let p=null;if(mode&&on('big'))p=await moment({opp:rd.o.n,home,us:0,them:0,o:G.o,tag:rd.r,num:''},'pens');if(!ok())return;
     if(!p){const x=3+Math.floor(R()*3),y=R()<cl(.5+(S.net-rd.o.net)*.1,.2,.8)?x-1:x+1;p={us:x,them:y}}won=p.us>p.them;txt=` · ${won?'won':'lost'} ${Math.max(p.us,p.them)}–${Math.min(p.us,p.them)} on penalties`}else won=g.a>g.b}}
  else if(g.a===need||g.b===need)won=g.a>g.b;
  if(won!==null){const sc=rd.len===1?g.res[0].join('–'):`${g.a}–${g.b}`;out.push({r:rd.r,round:rd.r,opp:rd.o.n,a:rd.len===1&&!soc?u:g.a,b:rd.len===1&&!soc?t:g.b,won,extra:soc&&rd.len===2?` (${g.res.map(x=>x.join('–')).join(', ')})${txt}`:txt,lab:`${won?'Won':'Lost'} ${sc}${soc&&rd.len===2?' agg.':''}`});
   msg=won?`You beat ${rd.o.n}! On to the next round.`:'';mc='good';ri_++;if(!won){champ=false;g=null}else if(ri_>=B.rounds.length)g=null;else start();return true}
  return false};
 box.onclick=async e=>{const b=e.target.closest('button');if(!b||b.disabled||!ok()||!g)return;if(b.dataset.pl){plan=b.dataset.pl;draw();const f=box.querySelector(`[data-pl="${plan}"]`);if(f)f.focus({preventScroll:true});return}
  const go=b.dataset.go;if(!go)return;box.querySelectorAll('button').forEach(x=>x.disabled=true);
  if(go==='all'){while(g)await one(null)}else if(go==='round'){while(g&&!(await one(null)));}else await one(go);
  if(!ok())return;if(go!=='watch')$('live').hidden=true;if(!g)finish();else{draw();const f=box.querySelector('[data-go=play]');f.focus({preventScroll:true});f.closest('.pocard').scrollIntoView({behavior:calm?'auto':'smooth',block:'nearest'})}};
 start();draw();box.scrollIntoView({behavior:calm?'auto':'smooth',block:'nearest'})}
const BASE={nba:{sd:11,baseStep:4,close:4,moments:5},nfl:{sd:13,baseStep:3,close:8,moments:4},mlb:{sd:3.2,baseStep:.5,close:1,moments:5},nhl:{sd:2.2,baseStep:.4,close:1,moments:5},soc:{sd:.55,baseStep:.2,close:1,moments:5}};
const P={keep:null,mod:()=>P.keep?P.keep.mod:{net:0,sd:1,base:0},snap:clone,wheel,
 attach(ctx){C=ctx;Object.assign(C,BASE[C.sport]);C.unit=C.sport==='soc'?'match':C.sport==='nfl'?'week':'game';C.unitName={match:'Match',week:'Week',game:'Game'}[C.unit];
  const s=getComputedStyle(document.documentElement);document.documentElement.style.setProperty('--pf',getComputedStyle($('rT')).fontFamily);document.documentElement.style.setProperty('--pa',(s.getPropertyValue('--py')||s.getPropertyValue('--or')).trim());
  setupDraft();setupSeason();return{run,afterDraw,playoffs}},
 /* for testing the balance without a screen */
 _sim(policy,net=null){const g={opp:'X',home:R()<.5,us:3,them:C.sport==='nba'?104:C.sport==='nfl'?20:3,o:{net:0}},m=M[C.sport],st=newState(g,net===null?C.sd*.5:net,C.sd);m.init(st,g);let n=0;while(!st.end&&n++<80)m.act(st,policy(st,m.acts(st).map(a=>a[0]),m.chips(st)));return{d:st.us-st.them,n,us:st.us,them:st.them}}};
return P})();
