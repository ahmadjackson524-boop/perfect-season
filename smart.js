/* Perfect Season: smarter sim. Chemistry, position fit and injuries, shared by every sport. */
window.SM=(()=>{
const base=s=>s.replace(/\d$/,'');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const last=n=>String(n).split(' ').slice(-1)[0];
/* chemistry links among the players placed so far */
function links(lineup,slots){const ps=slots.map(s=>lineup[s]).filter(Boolean);let sq=0,club=0;const groups={};
 for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++){const a=ps[i],b=ps[j];if(a.name===b.name)continue;if(a.team===b.team){if(a.dec===b.dec){sq++;const k=a.team+' '+a.dec;groups[k]=groups[k]||new Set();groups[k].add(a.name);groups[k].add(b.name)}else club++}}
 return{sq,club,groups,n:ps.length}}
function bonusOf(l,slots,o){return Math.min(o.cap||2,(l.sq*.5+l.club*.15)*Math.min(1,5/slots.length*1.6))}
function offPos(p,s,o){return !(o.free||[]).includes(s)&&p.pos[0]!==base(s)}
/* lineup copies with chemistry and position fit applied to impact */
function adjust(lineup,slots,o){const l=links(lineup,slots),bonus=bonusOf(l,slots,o),off=[],L={};
 for(const s of slots){const p=lineup[s];let d=bonus;if(offPos(p,s,o)){d-=(o.off||3)*.4;off.push(s)}L[s]=Object.assign({},p,{imp:p.imp+d})}
 return{L,bonus,off,sq:l.sq,club:l.club,groups:l.groups}}
/* who is hurt in each game */
function injuries(slots,N,c){const out={},missed={},per=[],ev=[];slots.forEach(s=>{out[s]=0;missed[s]=0});
 for(let g=0;g<N;g++){const cur=[];for(const s of slots){if((c.skip||[]).includes(s))continue;if(out[s]>0){out[s]--;cur.push(s);missed[s]++;continue}
  if(Math.random()<c.rate){const n=c.min+Math.floor(Math.random()*(c.max-c.min+1));out[s]=n-1;cur.push(s);missed[s]++;(ev[g]=ev[g]||[]).push([s,n])}}per.push(cur)}
 return{per,ev,missed}}
function hurt(p,rep){const q=Object.assign({},p,{imp:Math.min(p.imp,rep)});for(const k of['pts','reb','ast','stl','blk'])if(typeof q[k]==='number')q[k]*=.5;return q}
/* team strength for game g, with injured players replaced by a backup */
function netFn(L,inj,f,rep){const memo={};return g=>{const pl=(inj.rush&&inj.rush[g])||[];const k=inj.per[g].join()+'|'+pl.join();if(!(k in memo)){const X={...L};inj.per[g].forEach(s=>X[s]=hurt(L[s],rep));pl.forEach(s=>{if(!inj.per[g].includes(s))X[s]=Object.assign({},L[s],{imp:L[s].imp-6})});memo[k]=f(X)}return memo[k]}}
/* live chemistry line under the lineup while drafting */
function chem(lineup,slots,o,LBL){const el=document.getElementById('chem');if(!el)return;const l=links(lineup,slots);if(!l.n){el.textContent='Chemistry: draft teammates from the same squad for a boost. Players away from their main position play a bit worse.';return}
 const b=bonusOf(l,slots,o),pct=Math.round(b/(o.cap||2)*100);const off=slots.filter(s=>lineup[s]&&offPos(lineup[s],s,o)).map(s=>`${last(lineup[s].name)} at ${(LBL||{})[s]||s}`);
 el.innerHTML=`<b>Chemistry ${pct}%</b>${l.sq?` · ${l.sq} same-squad link${l.sq>1?'s':''}`:''}${l.club?` · ${l.club} same-club link${l.club>1?'s':''}`:''}${!l.sq&&!l.club?' · no links yet':''}${off.length?`<br>Not their main position: ${esc(off.join(', '))}`:''}`}
/* injury news in the game ticker */
function tick(SEA,g,slots,pick,unit='game'){const e=SEA.INJ&&SEA.INJ.ev[g];const t=document.getElementById('t2');if(!e||!t)return;t.textContent+=e.map(([s,n])=>` · Injury: ${last(pick(s).name)} out ${n} ${unit}${n>1?(unit==='match'?'es':'s'):''}`).join('')}
/* season explainer under the results */
function report(SEA,slots,pick,LBL,unit){const A=SEA.A,I=SEA.INJ;if(!A||!I)return;let box=document.getElementById('smart');const k=document.getElementById('kpis');if(!box){box=document.createElement('div');box.id='smart';k.after(box)}
 const g=Object.entries(A.groups).map(([t,ns])=>`${esc(t)} (${ns.size})`);
 const hurtL=slots.filter(s=>I.missed[s]).sort((a,b)=>I.missed[b]-I.missed[a]).map(s=>`${esc(pick(s).name)} missed ${I.missed[s]} ${unit}${I.missed[s]>1?(unit==='match'?'es':'s'):''}`);
 const rows=[['Chemistry',A.sq||A.club?`+${A.bonus.toFixed(1)} boost to every player.${g.length?' Squads that played together: '+g.join(', ')+'.':''}${A.club?` ${A.club} same-club link${A.club>1?'s':''} across decades.`:''}`:'No teammates from the same club, so no chemistry boost.'],
  ['Position fit',A.off.length?`${A.off.map(s=>`${esc(pick(s).name)} played away from his main position at ${(LBL||{})[s]||s}`).join('; ')}, so he played a little worse there.`:'Everyone played his main position.'],
  ['Injuries',hurtL.length?hurtL.join('; ')+'.':'Nobody got hurt all season.']];
 box.innerHTML=`<style>#smart{display:grid;gap:8px;margin:6px 0 14px}#smart div{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:10px 12px;font-size:15px}#smart b{display:block}</style>${rows.map(([h,t])=>`<div><b>${h}</b>${t}</div>`).join('')}`}
return{adjust,injuries,netFn,chem,tick,report}})();
