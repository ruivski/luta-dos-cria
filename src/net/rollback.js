// Online com rollback: inputs atrasados, previsão, correção e verificação de dessincronização.
import { TEST } from '../app/test-hooks.js';
import { app } from '../app/state.js';
import { H, W } from '../game/constants.js';
import { step } from '../game/step.js';
import { readPad, readSolo } from '../input/controls.js';
import { ctx } from '../render/core.js';
import { handleEvents } from '../render/effects.js';
import { logInput } from '../render/index.js';
import { emote } from '../ui/emotes.js';
import { setStatus, toMenu } from '../ui/menu.js';

// ===================== ONLINE (rollback) =====================
export const NET={me:0,delay:2,frame:0,local:{},remote:{},pred:{},states:{},lastRemote:-1,rb:Infinity,remoteAdv:0,ping:0,evMax:-1,lastMsg:0,hashes:{},desync:false,started:false,stalls:0,ackRemote:-1,rollbacks:0,maxRb:0};
export function netReset(me,delay){ Object.assign(NET,{me,delay,frame:0,local:{},remote:{},pred:{},states:{},lastRemote:-1,rb:Infinity,remoteAdv:0,evMax:-1,lastMsg:performance.now(),hashes:{},desync:false,started:true,stalls:0,ackRemote:-1,rollbacks:0,maxRb:0,nextHash:60});
 for(let f=0;f<delay;f++){ NET.local[f]=0; NET.remote[f]=0; } NET.lastRemote=delay-1; }
export function hashG(G){ let h=2166136261; const s=JSON.stringify([G.fr,G.screen,G.sel,G.p.map(f=>[f.x,f.y,f.hp,f.st,f.t,f.meter]),G.pr.map(p=>[p.x,p.y])]); for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return h>>>0; }
export function netSend(){
 if(!app.conn||!app.conn.open) return;
 const from=Math.max(NET.ackRemote+1,NET.frame+NET.delay-24), to=NET.frame+NET.delay-1; const k=[];
 for(let f=from;f<=to;f++) k.push(NET.local[f]|0);
 try{ app.conn.send({t:'in',s:from,k,ack:NET.lastRemote,adv:NET.frame-NET.lastRemote,ts:performance.now()}); }catch(e){}
}
export let LAG=null;
export function netRecv(d){ if(LAG===null) LAG=+(new URLSearchParams(location.search).get('lag')||0); if(LAG&&!d._l){ d._l=1; setTimeout(()=>netRecv(d),LAG*(0.7+Math.random()*0.6)); return; }
 NET.lastMsg=performance.now();
 if(d.t==='in'){
  for(let j=0;j<d.k.length;j++){ const f=d.s+j; if(NET.remote[f]===undefined){ NET.remote[f]=d.k[j]; if(NET.pred[f]!==undefined){ if(NET.pred[f]!==d.k[j]) NET.rb=Math.min(NET.rb,f); delete NET.pred[f]; } } }
  while(NET.remote[NET.lastRemote+1]!==undefined) NET.lastRemote++;
  if(d.ack>NET.ackRemote) NET.ackRemote=d.ack; NET.remoteAdv=d.adv;
 } else if(d.t==='h'){ if(NET.hashes[d.f]!==undefined&&NET.hashes[d.f]!==d.h) NET.desync=true; NET.hashes['r'+d.f]=d.h; }
 else if(d.t==='nm'){ app.oppName=String(d.n||'').slice(0,24); }
 else if(d.t==='emo'){ emote(1-NET.me,d.n|0,true); }
 else if(d.t==='ping'){ try{ app.conn.send({t:'pong',ts:d.ts}); }catch(e){} }
 else if(d.t==='pong'){ const rtt=performance.now()-d.ts; NET.ping=NET.ping?NET.ping*0.8+rtt*0.2:rtt; }
}
export function simNetFrame(f){
 NET.states[f]=structuredClone(app.G);
 const li=NET.local[f]|0; let ri=NET.remote[f];
 if(ri===undefined){ ri=NET.remote[NET.lastRemote]|0; NET.pred[f]=ri; }
 step(app.G,NET.me===0?[li,ri]:[ri,li]);
 if(f>NET.evMax){ handleEvents(app.G); NET.evMax=f; }
}
export let netStallBudget=0;
export function netTick(){
 if(!NET.started) return;
 if(performance.now()-NET.lastMsg>6000){ toMenu(); setStatus('Ligação perdida.'); return; }
 // sincronização de tempo: quem vai à frente espera de vez em quando
 const localAdv=NET.frame-NET.lastRemote; const diff=(localAdv-NET.remoteAdv)/2;
 netStallBudget++;
 if((diff>=1.5&&netStallBudget>=8)||localAdv>9){ netStallBudget=0; NET.stalls++; netSend(); return; }
 // input local com atraso
 NET.local[NET.frame+NET.delay]=TEST.netIn?TEST.netIn(app.G,NET.me):app.paused?0:(readSolo()|readPad(0));
 if(app.G.screen==='fight'&&app.G.train===0) logInput(NET.local[NET.frame+NET.delay],app.G.p[NET.me]?app.G.p[NET.me].f:1);
 // rollback
 if(NET.rb<NET.frame){ const n=NET.frame-NET.rb; NET.rollbacks++; NET.maxRb=Math.max(NET.maxRb,n); app.G=structuredClone(NET.states[NET.rb]); for(let f=NET.rb;f<NET.frame;f++) simNetFrame(f); }
 NET.rb=Infinity;
 simNetFrame(NET.frame); NET.frame++;
 // verificação de dessincronização
 while(NET.nextHash<NET.lastRemote&&NET.nextHash+1<NET.frame){ const cf=NET.nextHash; NET.nextHash+=60; if(!NET.states[cf+1]) continue; const h=hashG(NET.states[cf+1]); NET.hashes[cf]=h; if(NET.hashes['r'+cf]!==undefined&&NET.hashes['r'+cf]!==h) NET.desync=true; try{ app.conn.send({t:'h',f:cf,h}); }catch(e){} }
 // limpeza
 const old=Math.min(NET.lastRemote,NET.frame)-30; for(const k in NET.states) if(+k<old) delete NET.states[k];
 if(NET.frame%120===0){ for(const k in NET.local) if(+k<NET.frame-200) delete NET.local[k]; for(const k in NET.remote) if(+k<NET.lastRemote-200) delete NET.remote[k]; }
 if(NET.frame%60===0&&app.conn&&app.conn.open){ try{ app.conn.send({t:'ping',ts:performance.now()}); }catch(e){} }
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
