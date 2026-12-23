// HUD: barras de vida, guarda e super, anúncios e animação do super.
import { app } from '../app/state.js';
import { CHARS } from '../game/characters.js';
import { H, W } from '../game/constants.js';
import { touch } from '../input/touch.js';
import { IMG, ctx, ease, fx } from './core.js';
import { ALT } from './fighter.js';

// ===================== HUD =====================
export function para(x,y,w,h,sk){ ctx.beginPath(); ctx.moveTo(x+sk,y); ctx.lineTo(x+w+sk,y); ctx.lineTo(x+w,y+h); ctx.lineTo(x,y+h); ctx.closePath(); }
export function hpBar(f,side,G){
 const w=500,h=30,y=34; const x=side?W/2+56:W/2-56-w;
 const hp=f.hp/1000, rh=f.rhp/1000;
 ctx.save();
 if(side){ ctx.translate(W,0); ctx.scale(-1,1); }
 const X=side?W-x-w:x;
 para(X-6,y-6,w+12,h+12,-14); ctx.fillStyle='rgba(10,5,15,0.85)'; ctx.fill();
 para(X,y,w,h,-10); ctx.fillStyle='#3a0d12'; ctx.fill();
 ctx.save(); para(X,y,w,h,-10); ctx.clip();
 ctx.fillStyle='#ff3b30'; ctx.fillRect(X+w*(1-rh),y,w*rh,h);
 const low=hp<0.25&&Math.floor(performance.now()/200)%2;
 const g=ctx.createLinearGradient(0,y,0,y+h); g.addColorStop(0,low?'#ffe08a':'#fff4a8'); g.addColorStop(0.5,low?'#ff9a1a':'#ffd21a'); g.addColorStop(1,low?'#c44':'#e89a00');
 ctx.fillStyle=g; ctx.fillRect(X+w*(1-hp),y,w*hp,h);
 ctx.fillStyle='rgba(255,255,255,0.35)'; ctx.fillRect(X,y+3,w,4);
 ctx.restore();
 para(X,y,w,h,-10); ctx.strokeStyle='#ffcf3a'; ctx.lineWidth=2; ctx.stroke();
 ctx.restore();
 // retrato + nome
 const C=CHARS[f.c]; const im=IMG[C.id]; const px=side?W-46:46;
 ctx.save(); ctx.beginPath(); ctx.arc(px,52,40,0,7); ctx.fillStyle='#1b0f22'; ctx.fill(); ctx.lineWidth=4; ctx.strokeStyle=side?'#ff4a3a':'#3a9dff'; ctx.stroke(); ctx.clip();
 if(im.naturalWidth){ const hh=96, ww=hh*im.naturalWidth/im.naturalHeight; ctx.drawImage(im,px-ww/2,8,ww,hh); }
 ctx.restore();
 ctx.font='900 italic 22px system-ui,Arial'; ctx.textAlign=side?'right':'left'; ctx.lineWidth=5; ctx.strokeStyle='#000';
 const nx=side?W-96:96; const nm=C.name+(ALT[1]&&side?' (2)':''); ctx.strokeText(nm,nx,92); ctx.fillStyle='#fff'; ctx.fillText(nm,nx,92);
 const pn=app.sideNames&&G&&G.ctl?app.sideNames[side][Math.min(G.di[side],app.sideNames[side].length-1)]:app.names&&app.names[side];
 if(pn){ const w=ctx.measureText(nm).width; ctx.font='800 15px system-ui'; ctx.lineWidth=4; const px2=side?nx-w-10:nx+w+10; ctx.strokeText(pn,px2,91); ctx.fillStyle=side?'#ffb0a0':'#a8d0ff'; ctx.fillText(pn,px2,91); }
 // barra de guarda
 { const gw=150, gx=side?W-96-gw:96, gy=100; ctx.fillStyle='rgba(0,0,0,0.6)'; ctx.fillRect(gx-2,gy-2,gw+4,9); const gv=f.gm/100; ctx.fillStyle=gv<0.3?'#ff7a3a':'#9fe0ff'; ctx.fillRect(side?gx+gw*(1-gv):gx,gy,gw*gv,5); ctx.font='bold 10px system-ui'; ctx.textAlign=side?'right':'left'; ctx.fillStyle='#cfe8ff'; ctx.fillText('GUARDA',side?gx+gw:gx,gy+18); }
 // modo dupla: as duas caras da equipa (a que já caiu fica riscada)
 if(G&&G.team&&G.sel[side].t.length===2){ for(let i=0;i<2;i++){ const ci=G.sel[side].t[i], cx=side?W/2+86+i*34:W/2-86-i*34, out=i<G.di[side], cur=i===Math.min(G.di[side],1);
   ctx.save(); ctx.beginPath(); ctx.arc(cx,84,14,0,7); ctx.fillStyle='#1b0f22'; ctx.fill(); ctx.clip(); const fi=IMG[CHARS[ci].id]; if(fi.naturalWidth){ const hh=34, ww=hh*fi.naturalWidth/fi.naturalHeight; ctx.globalAlpha=out?0.35:1; ctx.drawImage(fi,cx-ww/2,68,ww,hh); } ctx.restore();
   ctx.beginPath(); ctx.arc(cx,84,14,0,7); ctx.lineWidth=cur?3:2; ctx.strokeStyle=cur?'#ffcf3a':'rgba(255,255,255,0.5)'; ctx.stroke();
   if(out){ ctx.strokeStyle='#ff3b2f'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(cx-10,74); ctx.lineTo(cx+10,94); ctx.moveTo(cx+10,74); ctx.lineTo(cx-10,94); ctx.stroke(); } }
  return; }
 // vitórias
 const nw=(app.G&&app.G.ft)||2; for(let i=0;i<nw;i++){ const cx=side?W/2+80+i*26:W/2-80-i*26; ctx.beginPath(); ctx.arc(cx,84,9,0,7); ctx.fillStyle=f.wins>i?'#ffcf3a':'rgba(0,0,0,0.6)'; ctx.fill(); ctx.strokeStyle='#ffcf3a'; ctx.lineWidth=2; ctx.stroke(); }
}
export function meterBar(f,side){
 // no telemóvel vai para baixo da guarda: em baixo ficava tapada pelos botões
 const T=touch.on, w=T?240:300,h=T?12:16,y=T?146:H-40; const x=side?W-(T?96:30)-w:T?96:30;
 const v=f.meter/200; const ready=f.meter>=100;
 ctx.fillStyle='rgba(10,5,15,0.85)'; ctx.fillRect(x-4,y-4,w+8,h+8);
 const g=ctx.createLinearGradient(x,0,x+w,0); g.addColorStop(0,'#1a6aff'); g.addColorStop(1,'#3ad0ff');
 ctx.fillStyle=g; const vw=w*v; ctx.fillRect(side?x+w-vw:x,y,vw,h);
 if(ready){ ctx.fillStyle=`rgba(255,255,255,${0.25+0.25*Math.sin(performance.now()/90)})`; ctx.fillRect(side?x+w-vw:x,y,vw,h); }
 ctx.strokeStyle='#ffcf3a'; ctx.lineWidth=2; ctx.strokeRect(x,y,w,h); ctx.beginPath(); ctx.moveTo(x+w/2,y); ctx.lineTo(x+w/2,y+h); ctx.stroke();
 ctx.font=`900 italic ${T?15:20}px system-ui`; ctx.textAlign=side?'right':'left'; ctx.fillStyle=ready?'#ffcf3a':'#8aa'; ctx.lineWidth=4; ctx.strokeStyle='#000';
 const s=(f.meter>=200?'2':f.meter>=100?'1':'0')+'  SUPER'; const tx=side?x+w:x, ty=T?y+29:y-10; ctx.strokeText(s,tx,ty); ctx.fillText(s,tx,ty);
}
export const COMBO=[{n:0,t:0,d:0},{n:0,t:0,d:0}];
export function drawHud(G){
 ctx.setTransform(1,0,0,1,0,0);
 const [a,b]=G.p;
 hpBar(a,0,G); hpBar(b,1,G);
 // relógio
 ctx.fillStyle='rgba(10,5,15,0.9)'; ctx.beginPath(); ctx.moveTo(W/2-46,22); ctx.lineTo(W/2+46,22); ctx.lineTo(W/2+36,96); ctx.lineTo(W/2-36,96); ctx.closePath(); ctx.fill(); ctx.strokeStyle='#ffcf3a'; ctx.lineWidth=3; ctx.stroke();
 ctx.font='900 46px system-ui,Arial'; ctx.textAlign='center'; ctx.fillStyle=G.timer<600&&!G.train&&G.rt!==0?'#ff5a4a':'#ffcf3a'; ctx.fillText(G.train||G.rt===0?'∞':String(Math.ceil(G.timer/60)),W/2,78);
 meterBar(a,0); meterBar(b,1);
 if(G.score&&(G.score[0]||G.score[1])&&!G.train){ ctx.font='900 14px system-ui'; ctx.textAlign='center'; ctx.fillStyle='rgba(10,5,15,0.85)'; ctx.fillRect(W/2-34,100,68,20); ctx.fillStyle='#fff'; ctx.fillText(G.score[0]+' - '+G.score[1],W/2,115); }
 // combos
 for(let i=0;i<2;i++){ const d=G.p[1-i], C=COMBO[i];
  if(d.combo>=2){ C.n=d.combo; C.d=d.cdmg; C.t=performance.now(); }
  const age=performance.now()-C.t;
  if(C.n>=2&&age<1400){ const a2=age<1000?1:1-(age-1000)/400; const x=i?W-60:60; const pop=d.combo>=2&&age<90?1.25:1;
   ctx.save(); ctx.globalAlpha=a2; ctx.translate(x,250); ctx.scale(pop,pop); ctx.textAlign=i?'right':'left';
   ctx.font='900 italic 64px system-ui,Arial'; ctx.lineWidth=8; ctx.strokeStyle='#2a0d00'; ctx.strokeText(C.n,0,0); ctx.fillStyle='#ffcf3a'; ctx.fillText(C.n,0,0);
   ctx.font='900 italic 26px system-ui,Arial'; ctx.lineWidth=5; ctx.strokeText('GOLPES',0,30); ctx.fillStyle='#fff'; ctx.fillText('GOLPES',0,30);
   ctx.font='bold 18px system-ui'; ctx.fillStyle='#ffb3a8'; ctx.strokeText(C.d+' dano',0,54); ctx.fillText(C.d+' dano',0,54);
   ctx.restore(); }
 }
}
export function bigText(s,y,size,col,scale,alpha){
 ctx.save(); ctx.globalAlpha=alpha==null?1:alpha; ctx.translate(W/2,y); ctx.scale(scale||1,scale||1); ctx.rotate(-0.04);
 ctx.font=`900 italic ${size}px system-ui,Arial`; ctx.textAlign='center';
 ctx.lineWidth=size/5; ctx.strokeStyle='#2a0d00'; ctx.lineJoin='round'; ctx.strokeText(s,0,0);
 const g=ctx.createLinearGradient(0,-size*0.8,0,size*0.1); g.addColorStop(0,'#fff6c0'); g.addColorStop(0.5,col||'#ffcf3a'); g.addColorStop(1,'#ff7a00');
 ctx.fillStyle=g; ctx.fillText(s,0,0); ctx.restore();
}
export function drawAnnounce(G){
 if(!G.msg) return;
 const age=G.fr-G.msgT; const sc=age<8?2.2-1.2*ease(age/8):1+Math.min(0.06,age*0.002);
 const size=G.msg.length>10?72:120;
 bigText(G.msg,H/2-10,size,null,sc);
 if(G.msg2){ ctx.setTransform(1,0,0,1,0,0); ctx.font='italic bold 28px system-ui'; ctx.textAlign='center'; ctx.lineWidth=6; ctx.strokeStyle='#000'; ctx.strokeText(G.msg2,W/2,H/2+50); ctx.fillStyle='#fff'; ctx.fillText(G.msg2,W/2,H/2+50); }
}
// retrato do super com sombra, feito uma vez por lutador (shadowBlur em cada frame pesava)
const SP={};
function superPortrait(id){ if(SP[id]) return SP[id]; const im=IMG[id]; if(!im||!im.naturalWidth) return null;
 const hh=300, ww=Math.round(hh*im.naturalWidth/im.naturalHeight), pad=40, c=document.createElement('canvas'); c.width=ww+pad*2; c.height=hh+pad*2;
 const g=c.getContext('2d'); g.shadowColor='rgba(0,0,0,0.6)'; g.shadowBlur=24; g.drawImage(im,pad,pad,ww,hh); return SP[id]=c; }
// Super: enquanto o jogo está parado (46 frames) escurece só o cenário, por trás dos lutadores, e passa uma faixa
// com o nome por cima das cabeças. Tudo desaparece antes de o golpe começar, para não o tapar.
const SUP_END=46, supA=t=>t<34?1:Math.max(0,1-(t-34)/(SUP_END-34));
export function drawSuperBack(){
 if(!fx.superFx) return; const t=fx.superFx.t, a=supA(t);
 ctx.setTransform(1,0,0,1,0,0);
 ctx.fillStyle=`rgba(5,0,15,${0.6*a})`; ctx.fillRect(0,0,W,H);
 // linhas de velocidade
 ctx.strokeStyle=`rgba(255,220,120,${0.35*a})`; ctx.lineWidth=2;
 for(let i=0;i<40;i++){ const y=(i*53+t*37)%H; const l=200+((i*97)%300); const x=((i*211+t*60)%(W+600))-300; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+l,y); ctx.stroke(); }
}
export function drawSuperFx(){
 if(!fx.superFx) return; const t=++fx.superFx.t; if(t>=SUP_END){ fx.superFx=null; return; }
 const side=fx.superFx.i?1:-1, slide=t<10?ease(t/10):1, C=CHARS[fx.superFx.c];
 ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.globalAlpha=supA(t); ctx.translate(W/2,218); ctx.rotate(-0.04);
 ctx.fillStyle=fx.superFx.i?'#b3261e':'#1f5fd1'; ctx.fillRect(-W,-42,W*2,84); ctx.fillStyle='rgba(255,255,255,0.15)'; ctx.fillRect(-W,-42,W*2,6); ctx.fillRect(-W,36,W*2,6);
 // o retrato fica do lado de quem usa o super, junto à margem
 const im=superPortrait(C.id); if(im){ const h=190, w=im.width*h/im.height; ctx.drawImage(im,side*(W*0.36)+(1-slide)*side*700-w/2,-h/2-4,w,h); }
 ctx.font='900 italic 52px system-ui,Arial'; ctx.textAlign='center'; ctx.lineWidth=9; ctx.strokeStyle='#000'; const tx=(1-slide)*-side*900;
 ctx.strokeText(C.sp.SU,tx,18); ctx.fillStyle='#ffe27a'; ctx.fillText(C.sp.SU,tx,18);
 ctx.restore();
}
