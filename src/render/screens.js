// Ecrãs de escolha de lutador e VS.
import { charOf } from '../game/state.js';
import { KEY_LABELS, keyScheme } from '../input/controls.js';
import { touch } from '../input/touch.js';
import { app } from '../app/state.js';
import { CHARS } from '../game/characters.js';
import { H, SEL_COLS, W } from '../game/constants.js';
import { NET } from '../net/rollback.js';
import { IMG, cam, ctx, ease } from './core.js';
import { SW } from '../game/constants.js';
import { LAY, buildStage, drawStage } from './stage.js';
import { OFF, OX, OY, renderFighterOff } from './props.js';

// ===================== ECRÃ DE ESCOLHA / VS =====================
export const EMBERS=[]; for(let i=0;i<70;i++) EMBERS.push({x:Math.random()*W,y:Math.random()*H,s:1+Math.random()*2.5,v:0.4+Math.random()*1.2,ph:Math.random()*6});
export function selBg(t,tint){
 const g=ctx.createRadialGradient(W/2,H*0.55,40,W/2,H*0.55,W*0.75); g.addColorStop(0,tint||'#5a1208'); g.addColorStop(0.55,'#1d0606'); g.addColorStop(1,'#050203'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
 // fumo
 for(let i=0;i<7;i++){ const x=(i*233+t*18)%(W+400)-200, y=H*0.62+Math.sin(t*0.4+i)*40; const r=ctx.createRadialGradient(x,y,10,x,y,260); r.addColorStop(0,'rgba(120,40,20,0.22)'); r.addColorStop(1,'rgba(120,40,20,0)'); ctx.fillStyle=r; ctx.fillRect(x-260,y-260,520,520); }
 // brasas
 for(const e of EMBERS){ e.y-=e.v; e.x+=Math.sin(t*2+e.ph)*0.4; if(e.y<-10){ e.y=H+10; e.x=Math.random()*W; } ctx.fillStyle=`rgba(255,${120+e.s*40|0},40,${0.5+0.5*Math.sin(t*4+e.ph)})`; ctx.beginPath(); ctx.arc(e.x,e.y,e.s,0,7); ctx.fill(); }
 // chão de pedra
 const fg=ctx.createLinearGradient(0,H*0.78,0,H); fg.addColorStop(0,'rgba(40,14,10,0)'); fg.addColorStop(1,'rgba(10,3,3,0.9)'); ctx.fillStyle=fg; ctx.fillRect(0,H*0.7,W,H*0.3);
}
export function metalText(s,x,y,size,align,col){
 ctx.save(); ctx.font=`900 italic ${size}px system-ui,Arial`; ctx.textAlign=align||'center'; ctx.lineJoin='round';
 ctx.lineWidth=size/5; ctx.strokeStyle='#1a0500'; ctx.strokeText(s,x,y+size*0.06);
 const g=ctx.createLinearGradient(0,y-size*0.85,0,y); g.addColorStop(0,'#fff7d1'); g.addColorStop(0.45,col||'#ffcf3a'); g.addColorStop(0.5,'#c96a00'); g.addColorStop(1,'#ffe08a');
 ctx.fillStyle=g; ctx.fillText(s,x,y); ctx.lineWidth=1.5; ctx.strokeStyle='rgba(255,255,255,0.5)'; ctx.strokeText(s,x,y); ctx.restore();
}
export function bigFighter(p,ci,x,y,sc,st,t,alpha){
 const fake={c:ci,x:0,y:0,f:p?-1:1,st,t:Math.floor(t*60),vx:0,vy:0,hitT:-99,chT:-99,blkT:-99,stun:1,cr:0};
 renderFighterOff(p,fake,{fr:Math.floor(t*60)},true);
 ctx.save(); ctx.translate(x,y); ctx.scale(sc,sc); if(alpha!==undefined) ctx.globalAlpha=alpha;
 const gl=ctx.createRadialGradient(0,-120,10,0,-120,190); gl.addColorStop(0,p?'rgba(255,70,50,0.35)':'rgba(60,140,255,0.35)'); gl.addColorStop(1,'rgba(0,0,0,0)'); ctx.fillStyle=gl; ctx.fillRect(-200,-320,400,330);
 ctx.fillStyle='rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.ellipse(0,2,70,13,0,0,7); ctx.fill();
 ctx.drawImage(OFF[p],-OX,-OY,560,520); ctx.restore();
}
// Pequena tecla desenhada (estilo <kbd>). Devolve a largura.
export function keyChip(label,x,y,size){
 size=size||15; ctx.save(); ctx.font=`900 ${size}px system-ui,Arial`; const w=Math.max(size*1.5,ctx.measureText(label).width+size*0.9), h=size*1.55;
 ctx.fillStyle='#8a5a00'; roundRect(x,y-h*0.78+3,w,h,5); ctx.fill();
 ctx.fillStyle='#ffcf3a'; roundRect(x,y-h*0.78,w,h,5); ctx.fill();
 ctx.fillStyle='#2a1200'; ctx.textAlign='center'; ctx.fillText(label,x+w/2,y); ctx.restore(); return w; }
// palavra de direção (frente/baixo) com moldura amarela, sem enchimento
export function dirChip(label,x,y,size){
 ctx.save(); ctx.font=`700 ${size}px system-ui,Arial`; const w=ctx.measureText(label).width+size*0.9, h=size*1.55;
 ctx.strokeStyle='#ffcf3a'; ctx.lineWidth=1.5; roundRect(x+0.75,y-h*0.78+0.75,w-1.5,h-1.5,5); ctx.stroke();
 ctx.fillStyle='#ffcf3a'; ctx.textAlign='center'; ctx.fillText(label,x+w/2,y); ctx.restore(); return w; }
export function roundRect(x,y,w,h,r){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }
// linha "tecla(s) + texto" (para ajudas); devolve o x final
export function keyLine(parts,x,y,size,col){
 ctx.save(); ctx.font=`600 ${size}px system-ui,Arial`; ctx.textAlign='left';
 for(const p of parts){ if(p.k){ for(const k of p.k.split(' ou ')){ x+=keyChip(k,x,y,size)+5; } x+=3; } if(p.t){ ctx.font=`600 ${size}px system-ui,Arial`; ctx.fillStyle=col||'#f3e6d6'; ctx.fillText(p.t,x,y); x+=ctx.measureText(p.t).width+14; } }
 ctx.restore(); return x; }

const TAP='Toca numa cara; outra vez escolhe.';
// Ecrã de escolha (grelha central), com o mesmo aspeto do menu: mapa por trás, painéis escuros com moldura dourada.
const GOLD='#ffcf3a', PANEL='rgba(14,6,22,0.9)';
function panel(x,y,w,h,border){ ctx.save(); ctx.shadowColor='rgba(0,0,0,0.45)'; ctx.shadowBlur=30; ctx.shadowOffsetY=8; ctx.fillStyle=PANEL; roundRect(x,y,w,h,12); ctx.fill(); ctx.restore(); ctx.save(); ctx.strokeStyle=border||'rgba(255,207,58,0.35)'; ctx.lineWidth=1.2; roundRect(x+0.5,y+0.5,w-1,h-1,12); ctx.stroke(); ctx.restore(); }
function menuTitle(s,x,y,size){ ctx.save(); ctx.translate(x,y); ctx.rotate(-0.03); ctx.font=`italic 900 ${size}px system-ui,"Segoe UI",Arial`; ctx.textAlign='center';
 ctx.shadowColor='rgba(255,122,0,0.55)'; ctx.shadowBlur=36; ctx.fillStyle='#8a2b00'; ctx.fillText(s,0,size*0.07); ctx.shadowBlur=0; ctx.fillStyle=GOLD; ctx.fillText(s,0,0); ctx.restore(); }
function lbl(s,x,y,align,col){ ctx.save(); ctx.font='700 12px system-ui'; ctx.fillStyle=col||'rgba(255,255,255,0.65)'; ctx.textAlign=align||'left'; ctx.letterSpacing='3px'; ctx.fillText(s,x,y); ctx.restore(); }
function selBackdrop(){
 if(!LAY) buildStage();
 cam.x=SW/2+Math.sin(performance.now()/5000)*160; cam.z=1.25; cam.y=0; cam.shx=cam.shy=0; drawStage({});
 ctx.setTransform(1,0,0,1,0,0);
 ctx.fillStyle='rgba(8,2,16,0.72)'; ctx.fillRect(0,0,W,H);
 const v=ctx.createRadialGradient(W/2,H*0.45,200,W/2,H*0.5,W*0.7); v.addColorStop(0,'rgba(8,2,16,0)'); v.addColorStop(1,'rgba(8,2,16,0.6)'); ctx.fillStyle=v; ctx.fillRect(0,0,W,H);
}
export function drawSelect(G){
 ctx.setTransform(1,0,0,1,0,0);
 const t=performance.now()/1000, auto=G.mode==='cpu'||G.mode==='train', online=app.mode==='host'||app.mode==='guest'||app.mode==='spec', need=G.team?2:1;
 selBackdrop();
 menuTitle('ESCOLHE O TEU CRIA',W/2,62,50);
 let sub=G.team?'MODO DUPLA · 2 LUTADORES CADA':'MODO NORMAL · 1 LUTADOR CADA';
 if(app.mode==='spec') sub+=' · ESTÁS A VER'; else if(online) sub+=' · ONLINE: TU ÉS O '+(NET.me===0?'AZUL':'VERMELHO');
 if(G.score&&(G.score[0]||G.score[1])) sub+=' · PLACAR '+G.score[0]+' - '+G.score[1];
 lbl(sub,W/2,92,'center','#ffd88a');
 if(!touch.on){ const kw=keyChip('Esc',26,42,15); ctx.font='700 15px system-ui'; ctx.fillStyle='#f3e6d6'; ctx.textAlign='left'; ctx.fillText('menu principal',26+kw+8,42); }
 for(let p=0;p<2;p++) selSide(G,p,t,auto,online,need);
 selGrid(G,t,auto);
 ctx.save(); ctx.translate(W/2,572); ctx.rotate(-0.08); metalText('VS',0,14,44); ctx.restore();
 if(G.sel[0].ok&&G.sel[1].ok){
  const a=Math.min(1,G.pt/10), pulse=1+Math.sin(t*6)*0.02;
  ctx.save(); ctx.globalAlpha=a; ctx.fillStyle='rgba(5,2,8,0.6)'; ctx.fillRect(0,0,W,H);
  ctx.translate(W/2,H/2); ctx.scale(pulse,pulse); panel(-300,-84,600,168,GOLD);
  menuTitle('COMEÇAR!',0,6,72);
  const iStart=online?(app.mode!=='spec'&&NET.me===0):true, K0=KEY_LABELS[keyScheme(app.mode,0)];
  if(iStart&&touch.on){ ctx.font='700 20px system-ui'; ctx.fillStyle='#fff'; ctx.textAlign='center'; ctx.fillText('toca para começar',0,52); }
  else if(iStart){ const l=app.mode==='local'?'jogador 1 carrega':'carrega'; ctx.font='700 20px system-ui'; const w1=ctx.measureText(l+' ').width, w2=ctx.measureText(' para começar').width;
   const x0=-(w1+40+w2)/2; ctx.fillStyle='#fff'; ctx.textAlign='left'; ctx.fillText(l,x0,52); const kw=keyChip(K0.p,x0+w1,52,20); ctx.fillStyle='#fff'; ctx.fillText(' para começar',x0+w1+kw,52); }
  else { ctx.font='700 20px system-ui'; ctx.fillStyle='#ddd'; ctx.textAlign='center'; ctx.fillText('à espera que '+((app.names&&app.names[0])||'o outro')+' comece...',0,52); }
  ctx.restore();
 }
}
// quadrado da cara i na grelha (também serve para o toque)
export function selCell(G,i){ const s=G.team?112:132, gap=12, x0=W/2-(SEL_COLS*s+(SEL_COLS-1)*gap)/2; // no modo dupla as caras são menores (os lugares ficam por baixo)
 return {x:x0+(i%SEL_COLS)*(s+gap),y:128+Math.floor(i/SEL_COLS)*(s+gap),s}; }
// grelha 4x2 com as caras; cursores azul (J1) e vermelho (J2)
function selGrid(G,t,auto){
 const waiting1=auto&&!G.sel[0].ok;
 CHARS.forEach((c,i)=>{ const {x,y,s:cs}=selCell(G,i);
  const on=[0,1].filter(p=>G.sel[p].i===i&&!(p===1&&waiting1)), picked=[0,1].filter(p=>G.sel[p].t.includes(i));
  ctx.save(); ctx.fillStyle='rgba(255,255,255,0.06)'; roundRect(x,y,cs,cs,10); ctx.fill();
  ctx.save(); roundRect(x,y,cs,cs,10); ctx.clip(); const im=IMG[c.id]; if(im.naturalWidth){ const h=cs*1.12,w=h*im.naturalWidth/im.naturalHeight; ctx.globalAlpha=on.length||picked.length?1:0.6; ctx.drawImage(im,x+cs/2-w/2,y+4,w,h); }
  ctx.globalAlpha=1; const g2=ctx.createLinearGradient(0,y+cs-44,0,y+cs); g2.addColorStop(0,'rgba(0,0,0,0)'); g2.addColorStop(1,'rgba(0,0,0,0.88)'); ctx.fillStyle=g2; ctx.fillRect(x,y,cs,cs); ctx.restore();
  ctx.font='900 italic 18px system-ui'; ctx.textAlign='center'; ctx.fillStyle='#fff'; ctx.fillText(c.name,x+cs/2,y+cs-10,cs-14);
  // moldura: normal / cursor(es)
  if(!on.length){ ctx.strokeStyle='rgba(255,255,255,0.18)'; ctx.lineWidth=2; roundRect(x+1,y+1,cs-2,cs-2,10); ctx.stroke(); }
  on.forEach((p,k)=>{ const col=p?'#ff4a3a':'#3a9dff', ins=k*6; ctx.save(); ctx.shadowColor=col; ctx.shadowBlur=16+6*Math.sin(t*8+p); ctx.strokeStyle=col; ctx.lineWidth=4; roundRect(x+2+ins,y+2+ins,cs-4-ins*2,cs-4-ins*2,9); ctx.stroke(); ctx.restore();
   ctx.save(); ctx.font='900 12px system-ui'; const tag=p?'J2':'J1', tw=ctx.measureText(tag).width+12, tx=p?x+cs-tw-8:x+8; ctx.fillStyle=col; roundRect(tx,y+8,tw,20,5); ctx.fill(); ctx.fillStyle='#fff'; ctx.textAlign='left'; ctx.fillText(tag,tx+6,y+22); ctx.restore(); });
  // escolhidos (✓ ou número no modo dupla)
  picked.forEach((p,k)=>{ const need=G.team?2:1, cx=p?x+cs-16:x+16, cy=y+cs-34-(k?0:0); ctx.fillStyle=GOLD; ctx.beginPath(); ctx.arc(cx,cy,11,0,7); ctx.fill(); ctx.fillStyle='#2a1200'; ctx.font='900 13px system-ui'; ctx.textAlign='center'; ctx.fillText(need>1?String(G.sel[p].t.indexOf(i)+1):'✓',cx,cy+5); });
  ctx.restore(); });
}
// cada lado: boneco grande, faixa com o nome e painel com os golpes
function selSide(G,p,t,auto,online,need){
 const s=G.sel[p], col=p?'#ff4a3a':'#3a9dff', dark=p?'#a3170c':'#1e5fd8';
 const isCpu=auto&&p===1, K=KEY_LABELS[keyScheme(app.mode,p)], waiting=isCpu&&!G.sel[0].ok, rolling=isCpu&&!s.ok;
 const spec=app.mode==='spec', nm=app.names&&app.names[p];
 const who=online?((nm||(p===NET.me?'TU':'AMIGO')).toUpperCase()+(!spec&&p===NET.me?' (TU)':'')):isCpu?(G.mode==='cpu'?'COMPUTADOR':'BONECO'):'JOGADOR '+(p+1);
 const fx0=p?W-148:148;
 // quem é + lugares escolhidos (modo dupla)
 const bx=p?W-36:36; lbl(who,bx,128,p?'right':'left',p?'#ffb0a0':'#a8d0ff');
 // faixa com o nome
 const name=waiting?'???':CHARS[s.i].name;
 ctx.save(); ctx.translate(bx,140); ctx.transform(1,0,-0.2,1,0,0); ctx.font='italic 900 40px system-ui'; const nw=ctx.measureText(name).width+56, x0=p?-nw:0;
 const g=ctx.createLinearGradient(x0,0,x0+nw,0); if(p){ g.addColorStop(0,col); g.addColorStop(1,dark); } else { g.addColorStop(0,dark); g.addColorStop(1,col); }
 ctx.fillStyle=g; ctx.fillRect(x0,0,nw,58); ctx.restore();
 ctx.save(); ctx.font='italic 900 40px system-ui'; ctx.fillStyle='#fff'; ctx.textAlign=p?'right':'left'; ctx.shadowColor='rgba(0,0,0,0.4)'; ctx.shadowOffsetY=3; ctx.fillText(name,p?bx-26:bx+22,184); ctx.restore();
 // boneco
 if(need>1&&!waiting){ duoSlots(G,p,t,s,K,isCpu,rolling,online,spec,nm); return; }
 if(waiting){ metalText('?',fx0,H-180,170,'center','#888'); }
 else bigFighter(p,s.i,fx0,H-30,1.5,s.ok?'win':'idle',t+p);
 // painel dos golpes
 const pw=300, ph=262, px=p?W/2+50:W/2-50-pw, py=438;
 panel(px,py,pw,ph,s.ok?(p?'rgba(255,74,58,0.8)':'rgba(58,157,255,0.8)'):undefined);
 const ix=px+20; ctx.textAlign='left';
 if(waiting){ ctx.font='600 16px system-ui'; ctx.fillStyle='#ddd'; ctx.fillText('o computador escolhe depois de ti',ix,py+48); return; }
 const c=CHARS[s.i];
 ctx.font='14px system-ui'; ctx.fillStyle='rgba(243,230,214,0.85)'; wrapText(c.bio,ix,py+30,pw-40,18);
 lbl('GOLPES ESPECIAIS',ix,py+96,'left',GOLD);
 const rows=[[[K.sp],'QCF'],[[K.sp,'frente'],'QCB'],[[K.sp,'baixo'],'DP'],[[K.su],'SU']];
 rows.forEach((r,k)=>{ const yy=py+124+k*28; let x=ix;
  if(!isCpu){ for(const part of r[0]){ if(part==='frente'||part==='baixo'){ ctx.font='600 13px system-ui'; ctx.fillStyle='#d8c8b8'; ctx.textAlign='left'; ctx.fillText('+',x+2,yy); x+=15; x+=dirChip(part,x,yy,13)+4; } else for(const kk of part.split(' ou ')) x+=keyChip(kk,x,yy,13)+4; } }
  ctx.textAlign='left'; ctx.font=(k===3?'900 italic ':'700 ')+'15px system-ui'; ctx.fillStyle=k===3?'#7cf6ff':'#fff'; ctx.fillText(c.sp[r[1]],isCpu?ix:ix+112,yy); });
 const hy=py+ph-16; ctx.textAlign='left';
 if(isCpu){ ctx.font='800 16px system-ui'; ctx.fillStyle=rolling?'#ff8a7a':'#4f4'; ctx.fillText(rolling?'A SORTEAR...':'ESCOLHIDO!',ix,hy); return; }
 if(online&&(spec||p!==NET.me)){ ctx.font='700 15px system-ui'; ctx.fillStyle=s.ok?'#4f4':'#bba'; ctx.fillText(s.ok?'PRONTO!':(nm||'o amigo')+' está a escolher...',ix,hy); return; }
 if(s.ok){ ctx.font='900 18px system-ui'; ctx.fillStyle='#4f4'; const w=ctx.measureText('PRONTO!  ').width; ctx.fillText('PRONTO!',ix,hy); if(!touch.on) keyLine([{k:K.k,t:'desfazer'}],ix+w,hy,13,'#bba'); return; }
 const verb='escolher';
 if(touch.on){ keyLine([{t:TAP}],ix,hy,14); return; }
 keyLine([{k:K.left},{k:K.right,t:'mudar'},{k:K.p,t:verb}].concat(s.t.length?[{k:K.k,t:'desfazer'}]:[]),ix,hy,12);
}
export let vsStart=0;
export function drawVS(G){
 ctx.setTransform(1,0,0,1,0,0);
 const t=performance.now()/1000, k=G.pt; const sl=ease(Math.min(1,k/18));
 selBackdrop();
 // metades diagonais
 ctx.save(); ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(W/2+90,0); ctx.lineTo(W/2-90,H); ctx.lineTo(0,H); ctx.closePath(); ctx.clip();
 let g=ctx.createLinearGradient(0,0,W/2,0); g.addColorStop(0,'rgba(20,60,170,0.85)'); g.addColorStop(1,'rgba(10,20,60,0.4)'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
 vsFace(0,charOf(G,0),W*0.25-(1-sl)*700,t); ctx.restore();
 ctx.save(); ctx.beginPath(); ctx.moveTo(W/2+90,0); ctx.lineTo(W,0); ctx.lineTo(W,H); ctx.lineTo(W/2-90,H); ctx.closePath(); ctx.clip();
 g=ctx.createLinearGradient(W/2,0,W,0); g.addColorStop(0,'rgba(60,10,10,0.4)'); g.addColorStop(1,'rgba(170,25,15,0.85)'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
 vsFace(1,charOf(G,1),W*0.75+(1-sl)*700,t); ctx.restore();
 // raio no meio
 ctx.save(); ctx.strokeStyle='#fff6c0'; ctx.shadowColor='#ffcf3a'; ctx.shadowBlur=20; ctx.lineWidth=4; ctx.beginPath(); let y=0, x=W/2+90; ctx.moveTo(x,0); while(y<H){ y+=40; x=W/2+90-180*(y/H)+(Math.random()-0.5)*26; ctx.lineTo(x,y); } ctx.stroke(); ctx.restore();
 // VS
 const vs=k<20?3-2*ease(k/20):1+Math.sin(t*6)*0.03;
 ctx.save(); ctx.translate(W/2+(k<26?(Math.random()-0.5)*14:0),H/2); ctx.scale(vs,vs); metalText('VS',0,50,170); ctx.restore();
 for(let p=0;p<2;p++){ const c=CHARS[charOf(G,p)]; const x=p?W-60:60; const off=(1-sl)*(p?400:-400);
  metalText(c.name,x+off,H-90,64,p?'right':'left',p?'#ffb0a0':'#b0d4ff');
  ctx.font='bold 16px system-ui'; ctx.textAlign=p?'right':'left'; ctx.fillStyle='#fff'; ctx.fillText('Super: '+c.sp.SU,x+off,H-56); }
 ctx.font='14px system-ui'; ctx.textAlign='center'; ctx.fillStyle='rgba(255,255,255,0.7)'; if(k>45) ctx.fillText(touch.on?'toca para começar':'soco para começar',W/2,H-16);
 if(G.score&&(G.score[0]||G.score[1])){ ctx.font='bold 14px system-ui'; ctx.fillStyle='#ffcf3a'; ctx.fillText('PLACAR',W/2,H-180); metalText(G.score[0]+' - '+G.score[1],W/2,H-140,40); }
}
export function vsFace(p,ci,x,t){ const im=IMG[CHARS[ci].id]; if(!im.naturalWidth) return; const h=560, w=h*im.naturalWidth/im.naturalHeight;
 ctx.save(); ctx.translate(x,H/2+20+Math.sin(t*2+p)*6); if(p) ctx.scale(-1,1);
 ctx.shadowColor=p?'#ff3b2f':'#2f8bff'; ctx.shadowBlur=40; ctx.drawImage(im,-w/2,-h/2,w,h); ctx.restore(); }
export function wrapText(s,x,y,w,lh){ const ws=s.split(' '); let line=''; for(const t of ws){ const tt=line?line+' '+t:t; if(ctx.measureText(tt).width>w){ ctx.fillText(line,x,y); y+=lh; line=t; } else line=tt; } ctx.fillText(line,x,y); }

// modo dupla: dois lugares por lado que se enchem à medida que escolhes (no fim ficam os 4 à vista)
function duoSlots(G,p,t,s,K,isCpu,rolling,online,spec,nm){
 const sw=215, sh=292, top=H-sh-18, xs=p?[W-40-sw,W-40-2*sw-20]:[40,40+sw+20];
 const nextK=s.t.length;
 for(let k=0;k<2;k++){ const x=xs[k], ci=s.t[k], filled=ci!==undefined, cur=!s.ok&&k===nextK;
  ctx.save(); ctx.fillStyle=filled?'rgba(14,6,22,0.75)':'rgba(14,6,22,0.45)'; roundRect(x,top,sw,sh,14); ctx.fill();
  ctx.lineWidth=filled?2:2; ctx.strokeStyle=filled?(p?'rgba(255,74,58,0.8)':'rgba(58,157,255,0.8)'):cur?'rgba(255,207,58,0.8)':'rgba(255,255,255,0.25)'; if(!filled) ctx.setLineDash([10,8]); roundRect(x+1,top+1,sw-2,sh-2,14); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
  ctx.save(); ctx.beginPath(); roundRect(x,top,sw,sh,14); ctx.clip();
  if(filled) bigFighter(p,ci,x+sw/2,top+sh-24,1.1,s.ok?'win':'idle',t+p+k*0.4);
  else if(cur&&!rolling) bigFighter(p,s.i,x+sw/2,top+sh-24,1.1,'idle',t+p+k*0.4,0.35);
  ctx.restore();
  ctx.save(); ctx.font='900 italic 22px system-ui'; ctx.textAlign='left'; ctx.fillStyle=filled?'#fff':'rgba(255,255,255,0.55)'; ctx.fillText((k+1)+'.º',x+14,top+32);
  if(filled){ ctx.textAlign='right'; ctx.font='900 italic 18px system-ui'; ctx.fillText(CHARS[ci].name,x+sw-14,top+30); }
  ctx.restore(); }
 // estado / teclas por cima dos lugares
 const hy=top-14, ix=p?W-40-2*sw-20:40; ctx.textAlign='left';
 if(isCpu){ ctx.font='800 16px system-ui'; ctx.fillStyle=rolling?'#ff8a7a':'#4f4'; ctx.fillText(rolling?'A SORTEAR...':'ESCOLHIDOS!',ix,hy); return; }
 if(online&&(spec||p!==NET.me)){ ctx.font='700 15px system-ui'; ctx.fillStyle=s.ok?'#4f4':'#bba'; ctx.fillText(s.ok?'PRONTOS!':(nm||'o amigo')+' está a escolher...',ix,hy); return; }
 if(s.ok){ ctx.font='900 18px system-ui'; ctx.fillStyle='#4f4'; const w=ctx.measureText('PRONTOS!  ').width; ctx.fillText('PRONTOS!',ix,hy); if(!touch.on) keyLine([{k:K.k,t:'desfazer'}],ix+w,hy,13,'#bba'); return; }
 if(touch.on){ keyLine([{t:TAP}],ix,hy,15); return; }
 keyLine([{k:K.left},{k:K.right,t:'mudar'},{k:K.p,t:'escolher o '+(s.t.length+1)+'.º'}].concat(s.t.length?[{k:K.k,t:'desfazer'}]:[]),ix,hy,13);
}
