// Render principal de cada frame, mensagens de K.O., caixas e modo treino.
import { DUMMY_NAMES } from '../ai/cpu.js';
import { app } from '../app/state.js';
import { CHARS } from '../game/characters.js';
import { B, H, PUSHW, SW, W } from '../game/constants.js';
import { hitBox, hurts } from '../game/hitboxes.js';
import { dirOf } from '../game/input.js';
import { pbox } from '../game/step.js';
import { NET, drawNetInfo } from '../net/rollback.js';
import { updCamera } from './camera.js';
import { IMG, cam, ctx, fx } from './core.js';
import { drawParts, updParts } from './effects.js';
import { ALT, setAlt } from './fighter.js';
import { bigText, drawAnnounce, drawHud, drawSuperBack, drawSuperFx } from './hud.js';
import { drawTexts } from './popups.js';
import { drawProj } from './projectiles.js';
import { OFF, OS, drawFighterWorld, drawSofia, drawTrails, renderFighterOff } from './props.js';
import { drawSelect, drawVS, keyChip, metalText, roundRect } from './screens.js';
import { KEY_LABELS } from '../input/controls.js';
import { touch } from '../input/touch.js';
import { LAY, buildStage, drawStage, setWorld } from './stage.js';

// ===================== RENDER PRINCIPAL =====================
export function render(G){
 if(!LAY) buildStage();
 ctx.setTransform(1,0,0,1,0,0);
 if(!G){ drawMenuBg(); drawLobbyFigs(); return; }
 setAlt(G);
 if(G.screen==='select'){ drawSelect(G); return; }
 if(G.screen==='vs'){ drawVS(G); return; }
 if(G.fr>fx.lastEvFr){ /* eventos tratados no tick */ }
 updCamera(G); updParts();
 drawStage(G); drawSuperBack();
 setWorld();
 const order=[0,1].sort((x,y)=>{ const fx=G.p[x], fy=G.p[y]; const r=s=>s.st==='ko'||s.st==='kd'?0:s.st==='atk'?2:1; return r(fx)-r(fy); });
 if(ALT[1]) for(let i=0;i<2;i++){ const f=G.p[i]; ctx.save(); ctx.strokeStyle=i?'rgba(255,74,58,0.8)':'rgba(58,157,255,0.8)'; ctx.lineWidth=4; ctx.beginPath(); ctx.ellipse(f.x,4,58,12,0,0,7); ctx.stroke(); ctx.restore(); }
 drawSofia(G);
 for(const i of order) drawTrails(i);
 for(const i of order) drawFighterWorld(i,G.p[i],G);
 for(const p of G.pr) drawProj(p,G);
 ctx.globalCompositeOperation='lighter'; drawParts(); ctx.globalCompositeOperation='source-over';
 if(fx.showBoxes) drawBoxes(G);
 drawTexts(G);
 ctx.setTransform(1,0,0,1,0,0);
 // vinheta
 const vg=ctx.createRadialGradient(W/2,H/2,H*0.35,W/2,H/2,H*0.95); vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(10,0,20,0.55)'); ctx.fillStyle=vg; ctx.fillRect(0,0,W,H);
 if(fx.flashW>0){ ctx.fillStyle=`rgba(255,255,255,${fx.flashW})`; ctx.fillRect(0,0,W,H); fx.flashW*=0.86; if(fx.flashW<0.02) fx.flashW=0; }
 drawSuperFx();
 if(fx.koFlash>0){ ctx.fillStyle=`rgba(255,240,220,${fx.koFlash*0.7})`; ctx.fillRect(0,0,W,H); fx.koFlash*=0.9; if(fx.koFlash<0.02) fx.koFlash=0; }
 if(G.screen!=='over'){ drawHud(G); drawAnnounce(G); drawKoTags(G); }
 if(G.train) drawTraining(G);
 if(app.mode==='host'||app.mode==='guest') drawNetInfo();
 if(G.screen==='over') drawOver(G); else drawQueue(G);
}
// sala com mais gente: quem está na fila (e aviso para quem está só a ver)
function drawQueue(G){
 const R=app.roomInfo; ctx.setTransform(1,0,0,1,0,0); ctx.textAlign='left';
 // duplas: quem está à espera da vez
 if(G.ctl&&NET.started&&G.screen==='fight'){ const L=G.ctl[NET.me], act=L[Math.min(G.di[NET.me],L.length-1)];
  if(act!==NET.slot){ const later=L.indexOf(NET.slot)>Math.min(G.di[NET.me],L.length-1); ctx.textAlign='center'; ctx.font='900 italic 20px system-ui'; const t=later?'ESPERA A TUA VEZ: ENTRAS QUANDO O TEU COLEGA CAIR':'JÁ CAÍSTE: AGORA É O TEU COLEGA';
   const w=ctx.measureText(t).width+36; ctx.fillStyle='rgba(14,6,22,0.8)'; roundRect(W/2-w/2,H-86,w,34,10); ctx.fill(); ctx.fillStyle='#ffcf3a'; ctx.fillText(t,W/2,H-62); ctx.textAlign='left'; } }
 if(app.mode==='spec'){ ctx.font='800 14px system-ui'; ctx.fillStyle='rgba(255,207,58,0.9)'; ctx.textAlign='center'; ctx.fillText(touch.on?'A VER EM DIRETO':'A VER EM DIRETO · Esc para sair da sala',W/2,H-14); ctx.textAlign='left'; }
 // torneio e fila ficam no topo, por baixo do relógio (em baixo tapavam as barras do super)
 const pill=(txt,y,font,col)=>{ ctx.textAlign='center'; ctx.font=font; const w=ctx.measureText(txt).width+28; ctx.fillStyle='rgba(14,6,22,0.78)'; roundRect(W/2-w/2,y-18,w,26,8); ctx.fill(); ctx.fillStyle=col; ctx.fillText(txt,W/2,y); ctx.textAlign='left'; };
 if(G.screen!=='fight') return;
 if(R&&R.tour&&!R.tour.champ){ const t=R.tour;
  pill('TORNEIO · '+t.label,124,'900 italic 15px system-ui','#ffcf3a');
  const parts=[]; if(t.next.length) parts.push('A SEGUIR: '+t.next.join(', ')); if(t.waiting.length) parts.push('APURADOS: '+t.waiting.join(', '));
  if(parts.length) pill(parts.join('   '),154,'800 13px system-ui','#f3e6d6');
  return; }
 if(!R||!R.queue.length) return;
 pill('FILA: '+R.queue.map((n,i)=>(i+1)+'. '+n).join('   '),124,'800 13px system-ui','#f3e6d6');
}

// lobby: cada cartão mostra o lutador inteiro, a respirar (não só a cara)
let lobbyT=0;
function drawLobbyFigs(){
 const el=document.getElementById('lobby'); if(!el||el.classList.contains('hidden')) return;
 if((++lobbyT)%2) return; // 30 por segundo chega
 for(const cv of el.querySelectorAll('canvas.lfig')){
  const ci=+cv.dataset.c, dir=+cv.dataset.f||1, t=lobbyT+(+cv.dataset.j)*17+ci*29;
  const f={c:ci,C:CHARS[ci],x:0,y:0,f:dir,st:'idle',t,vx:0,vy:0,hitT:-99,chT:-99,blkT:-99,stun:1,cr:0};
  renderFighterOff(0,f,{fr:t},true);
  const g=cv.getContext('2d'); g.clearRect(0,0,220,330);
  g.fillStyle='rgba(0,0,0,0.35)'; g.beginPath(); g.ellipse(110,312,62,10,0,0,7); g.fill();
  g.drawImage(OFF[0],170*OS,130*OS,220*OS,330*OS,0,0,220,330);
 }
}
export function drawKoTags(G){ if(!fx.koTags||!fx.koTags.list.length) return; const age=(performance.now()-fx.koTags.t0)/1000; if(age>4.5||G.phase!=='ko'){ if(G.phase!=='ko') fx.koTags=null; return; }
 ctx.setTransform(1,0,0,1,0,0);
 fx.koTags.list.forEach((s,k)=>{ const a=age-0.7-k*0.45; if(a<0) return; const sc=a<0.15?2-a/0.15:1; const al=age>3.8?Math.max(0,1-(age-3.8)/0.7):1;
  ctx.save(); ctx.globalAlpha=al; ctx.translate(W/2,H*0.74+k*56); ctx.rotate(-0.04); ctx.scale(sc,sc);
  const col={'PERFEITO!':'#ffffff','ESMAGADOR!':'#7cf6ff','À JUSTA!':'#ff6a5a','REVIRAVOLTA!':'#ffcf3a','K.O. COM SUPER!':'#ff9a2a','NO ÚLTIMO SEGUNDO!':'#b388ff'}[s]||'#fff';
  metalText(s,0,0,42,'center',col); ctx.restore(); }); }
export function drawMenuBg(){
 if(!LAY) return; cam.x=SW/2+Math.sin(performance.now()/4000)*200; cam.z=1.25; cam.y=0; cam.shx=cam.shy=0;
 drawStage({}); ctx.setTransform(1,0,0,1,0,0); ctx.fillStyle='rgba(10,0,20,0.45)'; ctx.fillRect(0,0,W,H);
}
export function drawBoxes(G){
 for(const f of G.p){ for(const h of hurts(f)){ ctx.strokeStyle='rgba(60,255,90,0.9)'; ctx.lineWidth=2; ctx.strokeRect(h[0],h[1],h[2]-h[0],h[3]-h[1]); }
  const hb=hitBox(f); if(hb){ ctx.fillStyle='rgba(255,40,40,0.35)'; ctx.fillRect(hb[0],hb[1],hb[2]-hb[0],hb[3]-hb[1]); ctx.strokeStyle='#f33'; ctx.strokeRect(hb[0],hb[1],hb[2]-hb[0],hb[3]-hb[1]); }
  ctx.strokeStyle='rgba(80,160,255,0.8)'; ctx.strokeRect(f.x-PUSHW,f.y-150,PUSHW*2,150); }
 for(const p of G.pr){ const b=pbox(p); ctx.fillStyle='rgba(255,40,40,0.35)'; ctx.fillRect(b[0],b[1],b[2]-b[0],b[3]-b[1]); }
}
export const INPUTLOG=[];
export function drawTraining(G){
 ctx.setTransform(1,0,0,1,0,0);
 ctx.fillStyle='rgba(0,0,0,0.55)'; ctx.fillRect(W/2-250,110,500,58);
 ctx.font='bold 15px system-ui'; ctx.textAlign='center'; ctx.fillStyle='#ffcf3a';
 ctx.fillText(touch.on?'TREINO · boneco: '+DUMMY_NAMES[app.dummyMode]:'TREINO · F2 caixas · F3 boneco: '+DUMMY_NAMES[app.dummyMode]+' · F4 repor',W/2,132);
 if(G.adv){ const v=G.adv.v; const who=G.adv.a===0?'Tu':'Boneco'; ctx.font='900 20px system-ui'; ctx.fillStyle=v>0?'#4f4':v<0?'#f66':'#fff'; ctx.fillText(`Vantagem (${who} atacou): ${v>0?'+':''}${v} frames`,W/2,158); }
 // histórico de inputs (por baixo do contador de golpes)
 ctx.textAlign='left'; ctx.font='bold 15px system-ui';
 for(let i=0;i<INPUTLOG.length;i++){ const e=INPUTLOG[INPUTLOG.length-1-i]; ctx.fillStyle=i===0?'#fff':'rgba(255,255,255,0.6)'; ctx.fillText(e.s,20,346+i*20); }
}
export const ARROWS={1:'↙',2:'↓',3:'↘',4:'←',5:'•',6:'→',7:'↖',8:'↑',9:'↗'};
export function logInput(k,f){
 const d=dirOf(k,f), btn=(k&B.P?'S':'')+(k&B.K?'P':'')+(k&B.S?'E':'')+(k&B.X?'X':'');
 const s=ARROWS[d]+' '+btn.replace('S','Soco ').replace('P','Pont ').replace('E','Esp ').replace('X','Super');
 const last=INPUTLOG[INPUTLOG.length-1];
 if(last&&last.raw===k){ return; }
 INPUTLOG.push({s,raw:k}); if(INPUTLOG.length>14) INPUTLOG.shift();
}

// Fim da partida: só o vencedor, o placar e as duas opções (desforra / escolher outros), bem legíveis.
function drawOver(G){
 ctx.setTransform(1,0,0,1,0,0); const t=performance.now()/1000, a=Math.min(1,G.pt/25);
 ctx.fillStyle=`rgba(6,2,10,${0.82*a})`; ctx.fillRect(0,0,W,H);
 const c=CHARS[G.p[G.champ].c], col=G.champ?'#ff4a3a':'#3a9dff';
 ctx.save(); ctx.globalAlpha=a;
 const gl=ctx.createRadialGradient(W/2,230,20,W/2,230,260); gl.addColorStop(0,G.champ?'rgba(255,80,50,0.45)':'rgba(60,140,255,0.45)'); gl.addColorStop(1,'rgba(0,0,0,0)'); ctx.fillStyle=gl; ctx.fillRect(0,0,W,H);
 const im=IMG[c.id]; if(im.naturalWidth){ const h=290+Math.sin(t*2)*4,w=h*im.naturalWidth/im.naturalHeight; ctx.shadowColor=col; ctx.shadowBlur=40; ctx.drawImage(im,W/2-w/2,70,w,h); ctx.shadowBlur=0; }
 ctx.restore();
 bigText(c.name+' É O MAIOR CRIA',440,58);
 if(app.names&&app.names[G.champ]) metalText(app.names[G.champ],W/2,392,34,'center',col==='#ff4a3a'?'#ffb0a0':'#a8d0ff');
 ctx.font='italic 600 22px system-ui'; ctx.fillStyle='#f3e6d6'; ctx.textAlign='center'; ctx.fillText('"'+c.win+'"',W/2,484);
 metalText('PLACAR  '+G.score[0]+' - '+G.score[1],W/2,532,28);
 if(G.pt<=100) return;
 const scheme=app.mode==='local'?null:KEY_LABELS.solo, k1=scheme?scheme.p:KEY_LABELS.p1.p+' ou '+KEY_LABELS.p2.p, k2=scheme?scheme.k:KEY_LABELS.p1.k+' ou '+KEY_LABELS.p2.k;
 const CW=280, X0=W/2-(3*CW+40)/2, cx=i=>X0+i*(CW+20);
 const card=(x,keys,title,sub,hl)=>{ if(touch.on) return; /* no telemóvel são botões a sério (ui/touch.js) */ ctx.save(); ctx.fillStyle=hl?'rgba(255,207,58,0.14)':'rgba(255,255,255,0.07)'; ctx.strokeStyle=hl?'#ffcf3a':'rgba(255,255,255,0.35)'; ctx.lineWidth=3; roundRect(x,566,CW,96,12); ctx.fill(); ctx.stroke();
  let kx=x+22; for(const k of keys.split(' ou ')) kx+=keyChip(k,kx,622,24)+6;
  ctx.font='900 italic 24px system-ui'; ctx.fillStyle='#fff'; ctx.textAlign='left'; ctx.fillText(title,kx+10,610); ctx.font='600 16px system-ui'; ctx.fillStyle='#d8c8b8'; ctx.fillText(sub,kx+10,636); ctx.restore(); };
 const online=app.mode==='host'||app.mode==='guest', rm=G.rm||[0,0];
 if(G.queue||app.mode==='spec'){ // sala com fila: o anfitrião passa ao combate seguinte sozinho
  const R=app.roomInfo, left=Math.max(0,Math.ceil((300-G.pt)/60));
  ctx.save(); ctx.fillStyle='rgba(14,6,22,0.88)'; roundRect(W/2-360,560,720,110,14); ctx.fill(); ctx.strokeStyle='rgba(255,207,58,0.4)'; ctx.lineWidth=1.2; roundRect(W/2-360,560,720,110,14); ctx.stroke();
  ctx.textAlign='center'; const T=R&&R.tour;
  if(T&&T.champ){ ctx.font='900 italic 30px system-ui'; ctx.fillStyle='#ffcf3a'; ctx.fillText('CAMPEÃO DO TORNEIO: '+T.champ.toUpperCase(),W/2,602);
   ctx.font='700 16px system-ui'; ctx.fillStyle='#f3e6d6'; ctx.fillText('Daqui a pouco voltam todos ao lobby.',W/2,634); ctx.restore(); return; }
  if(G.ctl&&R&&R.fmt==='duplas'){ ctx.font='900 italic 26px system-ui'; ctx.fillStyle='#ffcf3a'; ctx.fillText('A VOLTAR AO LOBBY EM '+left+' s',W/2,598);
   ctx.font='700 16px system-ui'; ctx.fillStyle='#f3e6d6'; ctx.fillText('Lá podem trocar de equipa, de lutador ou de regras.',W/2,628); ctx.restore(); return; }
  ctx.font='900 italic 26px system-ui'; ctx.fillStyle='#ffcf3a'; ctx.fillText(T&&T.label==='FINAL'?'A FINAL ACABOU!':G.queue?'PRÓXIMO COMBATE EM '+left+' s':'À ESPERA DO PRÓXIMO COMBATE',W/2,598);
  ctx.font='700 16px system-ui'; ctx.fillStyle='#f3e6d6'; ctx.fillText(T?'Torneio ('+T.label.toLowerCase()+'): quem perde sai, quem ganha passa.':'Quem ganha fica. Quem perde vai para o fim da fila.',W/2,624);
  if(T){ const parts=[]; if(T.next.length) parts.push('A seguir: '+T.next.join(', ')); if(T.waiting.length) parts.push('Apurados: '+T.waiting.join(', '));
   if(parts.length){ ctx.fillStyle='#a8d0ff'; ctx.fillText(parts.join('   '),W/2,650); } }
  else if(R&&R.queue.length){ ctx.fillStyle='#a8d0ff'; ctx.fillText('Na fila: '+R.queue.map((n,i)=>(i+1)+'. '+n).join('   '),W/2,650); }
  ctx.restore(); return; }
 if(online){ const me=NET.me, mine=rm[me], his=rm[1-me];
  card(cx(0),k1,'DESFORRA','mesmos lutadores',mine!==2); card(cx(1),k2,'OUTROS','voltar à escolha',mine===2); card(cx(2),'Esc',app.roomInfo?'PAUSA':'MENU',app.roomInfo?(app.roomInfo.host?'voltar ao lobby':'sair da sala'):'sair do online',false);
  ctx.font='700 18px system-ui'; ctx.textAlign='center';
  ctx.fillStyle=mine?'#4f4':'#ffcf3a'; ctx.fillText(mine?('Escolheste '+(mine===1?'desforra':'outros')+' · '+(his?'o amigo também já escolheu':'à espera do amigo...')):(his?'O amigo quer '+(his===1?'desforra':'escolher outros')+'!':'Os dois têm de escolher'),W/2,700); return; }
 card(cx(0),k1,'DESFORRA','mesmos lutadores',true);
 card(cx(1),k2,'OUTROS','voltar à escolha',false);
 card(cx(2),'Esc','MENU','menu principal',false);
}
