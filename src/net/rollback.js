// Online com rollback: inputs atrasados, previsão, correção e verificação de dessincronização.
import { TEST } from '../app/test-hooks.js';
import { app } from '../app/state.js';
import { H, W } from '../game/constants.js';
import { step } from '../game/step.js';
import { sideInputs } from '../game/state.js';
import { readPad, readSolo } from '../input/controls.js';
import { ctx } from '../render/core.js';
import { handleEvents } from '../render/effects.js';
import { logInput } from '../render/index.js';
import { emote } from '../ui/emotes.js';
import { setStatus, toMenu } from '../ui/menu.js';

// ===================== ONLINE (rollback) =====================
// Vários lugares (2 num combate normal; 3 ou 4 nas duplas online): cada lugar manda as suas teclas,
// o anfitrião passa-as a todos. NET.slot = o meu lugar, NET.me = o meu lado (0 ou 1, para o ecrã).
export const NET={out:null,me:0,slot:0,n:2,delay:2,frame:0,inp:[],last:[],pred:[],adv:[],seen:[],states:{},rb:Infinity,ping:0,evMax:-1,evSeen:{},lastMsg:0,hashes:{},desync:false,started:false,stalls:0,ack:[],rollbacks:0,maxRb:0,
 get local(){ return NET.inp[NET.slot]; }, get lastRemote(){ return minRemote(); }};
function minRemote(){ let m=Infinity; for(let s=0;s<NET.n;s++) if(s!==NET.slot) m=Math.min(m,NET.last[s]); return m===Infinity?NET.frame+NET.delay-1:m; }
// slot: o meu lugar; n: quantos lugares; side: o meu lado
export function netReset(slot,delay,n,side){ n=n||2; const now=performance.now();
 Object.assign(NET,{slot,me:side===undefined?slot:side,n,delay,frame:0,inp:[],last:[],pred:[],adv:[],seen:[],ack:[],states:{},rb:Infinity,evMax:-1,evSeen:{},lastMsg:now,hashes:{},desync:false,started:true,stalls:0,rollbacks:0,maxRb:0,nextHash:60});
 for(let s=0;s<n;s++){ NET.inp[s]={}; NET.pred[s]={}; NET.last[s]=delay-1; NET.adv[s]=0; NET.seen[s]=now; NET.ack[s]=-1; for(let f=0;f<delay;f++) NET.inp[s][f]=0; } }
export function hashG(G){ let h=2166136261; const s=JSON.stringify([G.fr,G.screen,G.sel,G.p.map(f=>[f.x,f.y,f.hp,f.st,f.t,f.meter]),G.pr.map(p=>[p.x,p.y])]); for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return h>>>0; }
export function netSend(){
 if(!NET.out) return;
 let ackMin=Infinity; for(let s=0;s<NET.n;s++) if(s!==NET.slot) ackMin=Math.min(ackMin,NET.ack[s]);
 const from=Math.max(ackMin+1,NET.frame+NET.delay-24), to=NET.frame+NET.delay-1; const k=[], L=NET.inp[NET.slot];
 for(let f=from;f<=to;f++) k.push(L[f]|0);
 NET.out({t:'in',slot:NET.slot,s:from,k,ack:NET.last.slice(),adv:NET.frame-minRemote(),ts:performance.now()});
}
export let LAG=null;
export function netRecv(d){ if(LAG===null) LAG=+(new URLSearchParams(location.search).get('lag')||0); if(LAG&&!d._l){ d._l=1; setTimeout(()=>netRecv(d),LAG*(0.7+Math.random()*0.6)); return; }
 const now=performance.now(); NET.lastMsg=now; const sl=d.slot===undefined?1-NET.slot:d.slot;
 if(sl>=0&&sl<NET.n&&sl!==NET.slot) NET.seen[sl]=now;
 if(d.t==='in'){ if(sl===NET.slot||!NET.inp[sl]) return; const Q=NET.inp[sl], P=NET.pred[sl];
  for(let j=0;j<d.k.length;j++){ const f=d.s+j; if(Q[f]===undefined){ Q[f]=d.k[j]; if(P[f]!==undefined){ if(P[f]!==d.k[j]) NET.rb=Math.min(NET.rb,f); delete P[f]; } } }
  while(Q[NET.last[sl]+1]!==undefined) NET.last[sl]++;
  if(d.ack&&d.ack[NET.slot]>NET.ack[sl]) NET.ack[sl]=d.ack[NET.slot]; NET.adv[sl]=d.adv;
 } else if(d.t==='h'){ if(NET.hashes[d.f]!==undefined&&NET.hashes[d.f]!==d.h) NET.desync=true; NET.hashes['r'+d.f]=d.h; }
 else if(d.t==='emo'){ emote(d.side!==undefined?d.side:1-NET.me,d.n|0,true); }
 else if(d.t==='ping'){ NET.out&&NET.out({t:'pong',ts:d.ts,to:sl}); }
 else if(d.t==='pong'){ if(d.to!==undefined&&d.to!==NET.slot) return; const rtt=performance.now()-d.ts; NET.ping=NET.ping?NET.ping*0.8+rtt*0.2:rtt; }
}
export function simNetFrame(f){
 NET.states[f]=structuredClone(app.G);
 const arr=[]; for(let s=0;s<NET.n;s++){ const Q=NET.inp[s]; let v=Q[f]; if(v===undefined){ v=Q[NET.last[s]]|0; NET.pred[s][f]=v; } arr.push(v); }
 step(app.G,sideInputs(app.G,arr));
 if(f>NET.evMax){ handleEvents(app.G); NET.evSeen[f]=app.G.ev.map(evKey); NET.evMax=f; }
 else if(app.G.ev.length){
  // frame refeito depois de chegarem as teclas do outro: mostra o que antes não tinha acontecido
  // (sem isto o super do adversário congelava o jogo sem a animação e parecia lag)
  const seen=NET.evSeen[f]||[], late=NET.frame-f, nw=app.G.ev.filter(e=>{ const k=evKey(e), i=seen.indexOf(k); if(i>=0){ seen.splice(i,1); return false; } return true; });
  if(nw.length){ handleEvents(Object.assign({},app.G,{ev:nw}),late); NET.evSeen[f]=app.G.ev.map(evKey); }
 }
}
const evKey=e=>e.k+':'+(e.i===undefined?'':e.i)+':'+(e.c===undefined?'':e.c)+':'+(e.mv||'')+':'+(e.pk||'');
export let netStallBudget=0;
export function netTick(){
 if(!NET.started) return;
 const now=performance.now(), lim=NET.lostMs||6000;
 for(let s=0;s<NET.n;s++) if(s!==NET.slot&&now-NET.seen[s]>lim){ if(NET.onLost){ const f=NET.onLost; NET.onLost=null; f(s); return; } toMenu(); setStatus('Ligação perdida.'); return; }
 // sincronização de tempo: quem vai à frente espera de vez em quando
 const lr=minRemote(), localAdv=NET.frame-lr; let ra=Infinity; for(let s=0;s<NET.n;s++) if(s!==NET.slot) ra=Math.min(ra,NET.adv[s]); const diff=(localAdv-ra)/2;
 netStallBudget++;
 if((diff>=1.5&&netStallBudget>=8)||localAdv>9){ netStallBudget=0; NET.stalls++; netSend(); return; }
 // input local com atraso
 const L=NET.inp[NET.slot]; L[NET.frame+NET.delay]=TEST.netIn?TEST.netIn(app.G,NET.me):app.paused?0:(readSolo()|readPad(0));
 if(app.G.screen==='fight'&&app.G.train===0) logInput(L[NET.frame+NET.delay],app.G.p[NET.me]?app.G.p[NET.me].f:1);
 // rollback
 if(NET.rb<NET.frame){ const n=NET.frame-NET.rb; NET.rollbacks++; NET.maxRb=Math.max(NET.maxRb,n); app.G=structuredClone(NET.states[NET.rb]); for(let f=NET.rb;f<NET.frame;f++) simNetFrame(f); }
 NET.rb=Infinity;
 simNetFrame(NET.frame); NET.frame++;
 // verificação de dessincronização
 const lr2=minRemote();
 while(NET.nextHash<lr2&&NET.nextHash+1<NET.frame){ const cf=NET.nextHash; NET.nextHash+=60; if(!NET.states[cf+1]) continue; const h=hashG(NET.states[cf+1]); NET.hashes[cf]=h; if(NET.hashes['r'+cf]!==undefined&&NET.hashes['r'+cf]!==h) NET.desync=true; NET.out&&NET.out({t:'h',f:cf,h,slot:NET.slot}); }
 // limpeza
 const old=Math.min(lr2,NET.frame)-30; for(const k in NET.states) if(+k<old) delete NET.states[k]; for(const k in NET.evSeen) if(+k<old) delete NET.evSeen[k];
 if(NET.frame%120===0){ for(let s=0;s<NET.n;s++){ const Q=NET.inp[s], lim2=(s===NET.slot?NET.frame:NET.last[s])-200; for(const k in Q) if(+k<lim2) delete Q[k]; } }
 if(NET.frame%60===0&&NET.out) NET.out({t:'ping',ts:performance.now(),slot:NET.slot});
 netSend();
}
export function drawNetInfo(){
 ctx.setTransform(1,0,0,1,0,0); ctx.font='bold 13px system-ui'; ctx.textAlign='center';
 const p=Math.round(NET.ping); ctx.fillStyle=p<80?'#4f4':p<150?'#fc3':'#f55';
 const bars=p<60?4:p<100?3:p<160?2:1; for(let i=0;i<4;i++){ ctx.fillStyle=i<bars?(bars>=3?'#4f4':bars===2?'#fc3':'#f55'):'rgba(255,255,255,0.2)'; ctx.fillRect(W/2-92+i*7,H-14-(i+1)*4,5,(i+1)*4); }
 ctx.fillStyle='rgba(255,255,255,0.8)'; ctx.textAlign='left'; ctx.fillText(`online · ${p} ms`,W/2-60,H-14); ctx.textAlign='center';
 if(performance.now()-NET.lastMsg>1200){ ctx.fillStyle='#fc3'; ctx.font='bold 18px system-ui'; ctx.fillText('A ligação está a falhar... à espera do amigo',W/2,H-40); }
 if(NET.desync){ ctx.fillStyle='#f55'; ctx.fillText('AVISO: jogos dessincronizados',W/2,H-30); }
}
