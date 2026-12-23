// Adereços dos golpes (drone, bandeira, garrafa, teclado, sanita, trela...).
import { CHARS } from '../game/characters.js';
import { isSpecial, moveOf } from '../game/moves.js';
import { IMG, VIS, ctx, fx } from './core.js';
import { OUT, drawBody, seg } from './fighter.js';
import { P, mix, targetPose } from './poses.js';
import { backProps2, props2 } from './props2.js';
import { mk } from './stage.js';

// ---------- adereços novos ----------
export function isDog(f){ return CHARS[f.c].id==='falcao'&&f.st==='atk'&&f.mv==='SU'&&f.t>=8&&f.t<moveOf(f.c,'SU').s+moveOf(f.c,'SU').a+18; }
export function uaFlag(c,x,y,w,h,t){ c.save(); c.translate(x,y); c.fillStyle='#6b4a2b'; c.fillRect(-3,0,6,h*2.6); c.fillStyle=OUT; c.fillRect(-4,-3,8,6);
 const wave=k=>Math.sin(t*0.35+k*0.06)*6*(k/w);
 for(let k=0;k<w;k+=4){ c.fillStyle='#0057b7'; c.fillRect(k+3,wave(k),5,h/2); c.fillStyle='#ffd700'; c.fillRect(k+3,wave(k)+h/2,5,h/2); }
 c.restore(); }
export function drone(c,x,y,s,t){ c.save(); c.translate(x,y); c.scale(s,s);
 c.strokeStyle=OUT; c.lineWidth=5; c.beginPath(); c.moveTo(-30,-6); c.lineTo(30,-6); c.stroke(); c.strokeStyle='#4b5320'; c.lineWidth=3; c.stroke();
 for(const sx of [-30,30]){ c.fillStyle=OUT; c.fillRect(sx-3,-14,6,10); c.fillStyle='rgba(220,220,220,0.55)'; c.beginPath(); c.ellipse(sx,-15,18,(t%2?3:5),0,0,7); c.fill(); }
 c.fillStyle=OUT; c.beginPath(); c.roundRect(-20,-10,40,20,6); c.fill(); c.fillStyle='#556b2f'; c.beginPath(); c.roundRect(-17,-7,34,14,5); c.fill();
 c.fillStyle='#0057b7'; c.fillRect(-10,-5,14,5); c.fillStyle='#ffd700'; c.fillRect(-10,0,14,5);
 c.fillStyle=t%20<10?'#ff3030':'#550000'; c.beginPath(); c.arc(16,3,3,0,7); c.fill();
 c.fillStyle='#333'; c.fillRect(-6,10,12,10); c.fillStyle='#b91c1c'; c.fillRect(-4,18,8,4);
 c.restore(); }
export function bottle(c,x,y,a){ c.save(); c.translate(x,y); c.rotate(a); c.fillStyle=OUT; c.fillRect(-8,-40,16,46); c.fillRect(-4,-54,8,16); c.fillStyle='#2f7d32'; c.fillRect(-6,-38,12,42); c.fillRect(-2,-52,4,14); c.fillStyle='#f5e6b8'; c.fillRect(-6,-26,12,12); c.fillStyle='#8b1a1a'; c.font='bold 7px system-ui'; c.textAlign='center'; c.fillText('XXX',0,-17); c.restore(); }
export function keyboardProp(c,x,y,a){ c.save(); c.translate(x,y); c.rotate(a); c.fillStyle=OUT; c.fillRect(-8,-16,110,32); c.fillStyle='#2d3340'; c.fillRect(-5,-13,104,26);
 c.fillStyle='#cfd6e0'; for(let r=0;r<3;r++) for(let k=0;k<12;k++) c.fillRect(-2+k*8.5,-10+r*8,6.5,6); c.fillStyle='#22c55e'; c.fillRect(88,-10,8,6); c.restore(); }
export function toiletProp(c,x){ c.save(); c.translate(x,0);
 c.fillStyle=OUT; c.beginPath(); c.roundRect(14,-150,56,74,8); c.fill(); c.fillStyle='#f8fafc'; c.beginPath(); c.roundRect(18,-146,48,66,6); c.fill(); c.fillStyle='#cbd5e1'; c.fillRect(24,-140,36,6);
 c.fillStyle=OUT; c.beginPath(); c.moveTo(-40,-80); c.lineTo(46,-80); c.quadraticCurveTo(46,-30,14,-24); c.lineTo(20,0); c.lineTo(-20,0); c.lineTo(-14,-26); c.quadraticCurveTo(-40,-34,-40,-80); c.fill();
 c.fillStyle='#ffffff'; c.beginPath(); c.moveTo(-36,-77); c.lineTo(42,-77); c.quadraticCurveTo(42,-34,12,-28); c.lineTo(16,-3); c.lineTo(-16,-3); c.lineTo(-11,-29); c.quadraticCurveTo(-36,-37,-36,-77); c.fill();
 c.fillStyle='#e2e8f0'; c.beginPath(); c.ellipse(3,-80,42,9,0,0,7); c.fill(); c.fillStyle='#7dd3fc'; c.beginPath(); c.ellipse(3,-80,32,6,0,0,7); c.fill(); c.fillStyle='#a3e635'; c.beginPath(); c.ellipse(-4,-80,8,2.5,0,0,7); c.fill();
 c.fillStyle=OUT; c.beginPath(); c.ellipse(-46,-100,10,24,0,0,7); c.fill(); c.fillStyle='#f1f5f9'; c.beginPath(); c.ellipse(-46,-100,7,21,0,0,7); c.fill(); // tampa aberta
 c.fillStyle=OUT; c.beginPath(); c.arc(70,-48,13,0,7); c.fill(); c.fillStyle='#fff'; c.beginPath(); c.arc(70,-48,10,0,7); c.fill(); c.fillStyle='#ddd'; c.beginPath(); c.arc(70,-48,4,0,7); c.fill(); c.fillStyle='#fff'; c.fillRect(70,-40,8,30); // rolo de papel
 c.restore(); }
export function syringe(c,x,y,a){ c.save(); c.translate(x,y); c.rotate(a); c.fillStyle=OUT; c.fillRect(-28,-8,46,16); c.fillStyle='#e0f2fe'; c.fillRect(-25,-5,40,10); c.fillStyle='#4ade80'; c.fillRect(-5,-4,20,8);
 c.fillStyle=OUT; c.fillRect(-36,-10,8,20); c.fillRect(-28,-2,-10,4); c.strokeStyle='#cbd5e1'; c.lineWidth=2; c.beginPath(); c.moveTo(18,0); c.lineTo(40,0); c.stroke(); c.restore(); }
export function backProps(c,f,p){ if(f.st!=='atk') return; const m=moveOf(f.c,f.mv);
 if(m.an==='hopak') uaFlag(c,-96,-236,96,58,f.t);
 if(m.an==='toilet') toiletProp(c,92);
 backProps2(c,f,m);
}
// adereços dos especiais
export function props(c,f,p,j,G){
 const id=CHARS[f.c].id, h=j.hand;
 props2(c,f,p,j,id);
 const hx=p.sh[0]+4, mouth=[hx+12,p.sh[1]-22];
 if(f.st==='win'){ if(id==='falcao') syringe(c,h[0],h[1]-6,-1.2); if(id==='tomas') racket(c,h[0],h[1],-0.6); if(id==='rui') ball(c,h[0]+4,h[1]-18,15,'futsal',0); if(id==='ze') pan(c,h[0],h[1],-0.9); return; }
 if(f.st!=='atk') return;
 const m=moveOf(f.c,f.mv); const act=f.t>=m.s&&f.t<m.s+m.a+4;
 if(m.an==='serve'||m.an==='smash') racket(c,h[0],h[1],m.an==='smash'?(f.t<m.s?-2.2:-0.4):(f.t<m.s?-2.6:0.2));
 if(m.an==='serve'&&f.t<m.s) ball(c,j.bhand[0],j.bhand[1]-14-f.t*3,9,'ball',0);
 if(m.an==='toss'&&f.t<m.s) pan(c,h[0],h[1],-1.4+f.t*0.1);
 if(m.an==='drone'&&f.t<m.s) drone(c,h[0]+6,h[1]-16,0.8,f.t);
 if(m.an==='inject'&&f.t<m.s+2) syringe(c,h[0]+8,h[1],-0.2);
 if(m.an==='booze'){ if(f.t<m.s+2) bottle(c,h[0],h[1],2.5); else bottle(c,j.bhand[0],j.bhand[1],0.3);
  if(f.t>=m.s&&f.t<m.s+m.a+4){ const k=Math.min(1,(f.t-m.s+1)/3); for(let i=8;i>=1;i--){ const d=i*20*k; const x=mouth[0]+d*0.55, y=mouth[1]-d; const r=6+i*4; c.fillStyle=i>5?'rgba(255,80,20,0.75)':i>2?'rgba(255,170,30,0.85)':'rgba(255,240,150,0.95)'; c.beginPath(); c.ellipse(x+Math.sin(f.t*1.7+i)*4,y,r*0.8,r,0.5,0,7); c.fill(); } } }
 if(m.an==='keyboard') keyboardProp(c,h[0],h[1],Math.atan2(h[1]-j.bhand[1],h[0]-j.bhand[0])-0.3);
 if(m.an==='toilet'&&f.t>=m.s-4&&f.t<m.s+m.a+20){ c.strokeStyle='rgba(125,211,252,0.85)'; c.lineWidth=10; c.lineCap='round'; c.beginPath(); c.moveTo(mouth[0],mouth[1]); c.lineTo(mouth[0]+130,mouth[1]+Math.sin(f.t)*6); c.stroke(); c.lineCap='butt'; }
 if(m.an==='pee'){ const k=Math.min(1,f.t/14); c.fillStyle='rgba(234,200,30,0.85)'; c.beginPath(); c.ellipse(p.hip[0]+4,p.hip[1]+20,10+14*k,6+22*k,0,0,7); c.fill();
  if(f.t>6){ c.strokeStyle='rgba(234,200,30,0.8)'; c.lineWidth=4; c.beginPath(); c.moveTo(p.hip[0]+6,p.hip[1]+30); c.lineTo(p.hip[0]+10+Math.sin(f.t)*2,0); c.stroke(); c.fillStyle='rgba(234,200,30,0.7)'; c.beginPath(); c.ellipse(10,0,30+40*k,7,0,0,7); c.fill(); }
  c.fillStyle='rgba(150,200,255,0.9)'; for(let i=0;i<2;i++){ c.beginPath(); c.ellipse(hx-14+i*30,p.sh[1]-60+((f.t*3+i*20)%30),3,5,0,0,7); c.fill(); } }
 if(m.an==='horn'){ const hy=p.sh[1]-78; for(const sx of [-1,1]){ c.fillStyle=OUT; c.beginPath(); c.moveTo(hx+sx*16,hy+6); c.quadraticCurveTo(hx+sx*40,hy-4,hx+sx*34,hy-30); c.lineTo(hx+sx*28,hy-28); c.quadraticCurveTo(hx+sx*30,hy+2,hx+sx*8,hy+10); c.fill(); c.fillStyle='#fef3c7'; c.beginPath(); c.moveTo(hx+sx*16,hy+3); c.quadraticCurveTo(hx+sx*36,hy-4,hx+sx*32,hy-26); c.quadraticCurveTo(hx+sx*28,hy+0,hx+sx*10,hy+7); c.fill(); } }
 if(m.an==='build'&&f.t>=m.s-2&&f.t<m.s+m.a+m.r-4) ramp(c,f,m);
 if(m.an==='shoot'&&f.t<m.s) ball(c,j.ff[0]+16,j.ff[1]-16,15,'futsal',0);
 if(m.an==='throwup'&&f.t<m.s+6){ c.fillStyle='#2f4f9a'; c.fillRect(h[0]-14,h[1]-34,28,30); c.fillStyle='#fff'; c.fillRect(h[0]-10,h[1]-30,20,4); }
 if(m.an==='call'&&f.t<m.s+8){ c.fillStyle=OUT; c.beginPath(); c.arc(h[0]+4,h[1]-2,14,0,7); c.fill(); c.fillStyle='#fff'; c.font='bold 22px system-ui'; c.textAlign='center'; c.fillText('!',h[0]+4,h[1]+6); }
}
export function drawDog(c,f){ const t=f.t, ph=t*0.7; const brown='#a86b3c', light='#d9a066';
 const leg=(x,o)=>{ const a=Math.sin(ph+o)*16; seg(c,x,-56,x+a,-4,14,11,brown,0); seg(c,x,-56,x+a,-4,14,11,brown,1); c.fillStyle=OUT; c.beginPath(); c.ellipse(x+a+4,-3,10,6,0,0,7); c.fill(); };
 leg(-40,Math.PI); leg(34,0);
 c.strokeStyle=OUT; c.lineWidth=12; c.lineCap='round'; c.beginPath(); c.moveTo(-58,-70); c.quadraticCurveTo(-84,-96+Math.sin(t*1.3)*14,-92,-118); c.stroke(); c.strokeStyle=brown; c.lineWidth=7; c.stroke(); c.lineCap='butt';
 c.fillStyle=OUT; c.beginPath(); c.ellipse(-4,-66,70,32,0,0,7); c.fill(); c.fillStyle=brown; c.beginPath(); c.ellipse(-4,-66,66,28,0,0,7); c.fill(); c.fillStyle=light; c.beginPath(); c.ellipse(0,-54,48,13,0,0,7); c.fill();
 leg(-24,0); leg(50,Math.PI);
 // cabeça = cara do Falcão
 const im=IMG.falcao; const hh=96, hw=im&&im.naturalWidth?hh*im.naturalWidth/im.naturalHeight:64; const hx=74, hy=-178+Math.sin(ph*2)*3;
 seg(c,40,-80,hx-6,hy+80,34,26,'#a86b3c',0); seg(c,40,-80,hx-6,hy+80,34,26,'#a86b3c',1);
 c.fillStyle=OUT; c.beginPath(); c.ellipse(hx-34,hy+26,13,28,0.4,0,7); c.fill(); c.beginPath(); c.ellipse(hx+34,hy+26,13,28,-0.4,0,7); c.fill();
 c.fillStyle='#7a4a24'; c.beginPath(); c.ellipse(hx-34,hy+26,10,25,0.4,0,7); c.fill(); c.beginPath(); c.ellipse(hx+34,hy+26,10,25,-0.4,0,7); c.fill();
 if(im&&im.naturalWidth) c.drawImage(im,hx-hw/2,hy-10,hw,hh);
 c.fillStyle='#dc2626'; c.save(); c.translate(48,-86); c.rotate(-1.0); c.fillRect(-16,-6,32,10); c.fillStyle='#fbbf24'; c.beginPath(); c.arc(0,8,5,0,7); c.fill(); c.restore();
}
export const SOFC={id:'sofia',outfit:'dress',shirt:'#e1306c',shirt2:'#be185d',pants:'#e1306c',shoes:'#f8fafc',skin:'#e8b9a0',acc:'#ffffff',sock:'#e8b9a0'};
export function drawSofia(G){ for(let i=0;i<2;i++){ const f=G.p[i]; if(!f) continue; const v=VIS[i];
  const on=CHARS[f.c].id==='falcao'&&f.st==='atk'&&f.mv==='SU';
  if(!on){ v.sof=null; continue; }
  if(!v.sof) v.sof={x:f.x-f.f*150,f:f.f,t0:performance.now()};
  const s=v.sof, age=(performance.now()-s.t0)/1000, a=Math.min(1,age*5);
  const pose=P({fh:[64,-150],bh:[-12,-150],sh:[-10,-152],hip:[-4,-84],hd:-0.12,ff:[26,0],bf:[-26,0]});
  ctx.save(); ctx.globalAlpha=a; ctx.translate(s.x,0); ctx.scale(s.f*0.95,0.95); ctx.fillStyle='rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(0,4,40,8,0,0,7); ctx.fill();
  drawBody(ctx,{c:f.c,C:SOFC,f:s.f,st:'idle',t:0},pose,G); ctx.restore();
  if(isDog(f)){ const hx=s.x+s.f*64*0.95, hy=-150*0.95, dx=f.x+f.f*48, dy=f.y-86; ctx.save(); ctx.globalAlpha=a; ctx.strokeStyle='#dc2626'; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(hx,hy); ctx.quadraticCurveTo((hx+dx)/2,Math.max(hy,dy)+40-Math.min(60,Math.abs(dx-hx)/6),dx,dy); ctx.stroke(); ctx.restore(); }
  if(age<1.2){ ctx.save(); ctx.globalAlpha=1-age/1.2; ctx.fillStyle='#ff4d8d'; ctx.font='900 34px system-ui'; ctx.textAlign='center'; ctx.fillText('♥ SOFIA ♥',s.x,-300-age*40); ctx.restore(); }
 } }
export function racket(c,x,y,a){ c.save(); c.translate(x,y); c.rotate(a); c.strokeStyle=OUT; c.lineWidth=7; c.beginPath(); c.moveTo(0,0); c.lineTo(0,-34); c.stroke(); c.strokeStyle='#222'; c.lineWidth=4; c.stroke();
 c.beginPath(); c.ellipse(0,-58,17,24,0,0,7); c.lineWidth=7; c.strokeStyle=OUT; c.stroke(); c.lineWidth=4; c.strokeStyle='#1f5fd1'; c.stroke(); c.fillStyle='rgba(255,255,255,0.25)'; c.fill();
 c.strokeStyle='rgba(255,255,255,0.7)'; c.lineWidth=1; for(let i=-12;i<=12;i+=6){ c.beginPath(); c.moveTo(i,-78); c.lineTo(i,-38); c.stroke(); c.beginPath(); c.moveTo(-15,-58+i*1.4); c.lineTo(15,-58+i*1.4); c.stroke(); } c.restore(); }
export function ball(c,x,y,r,k,rot){ c.save(); c.translate(x,y); c.rotate(rot||0);
 c.fillStyle=OUT; c.beginPath(); c.arc(0,0,r+2.5,0,7); c.fill();
 if(k==='ball'||k==='bigball'){ c.fillStyle='#d9f24a'; c.beginPath(); c.arc(0,0,r,0,7); c.fill(); c.strokeStyle='#fff'; c.lineWidth=Math.max(1.5,r*0.14); c.beginPath(); c.arc(-r*1.1,0,r*0.9,-0.9,0.9); c.stroke(); c.beginPath(); c.arc(r*1.1,0,r*0.9,Math.PI-0.9,Math.PI+0.9); c.stroke(); }
 else { c.fillStyle='#fafafa'; c.beginPath(); c.arc(0,0,r,0,7); c.fill(); c.fillStyle='#111'; const pent=(px,py,s)=>{ c.beginPath(); for(let i=0;i<5;i++){ const a=-Math.PI/2+i*Math.PI*2/5; c.lineTo(px+Math.cos(a)*s,py+Math.sin(a)*s); } c.fill(); }; pent(0,0,r*0.33); for(let i=0;i<5;i++){ const a=-Math.PI/2+i*Math.PI*2/5; pent(Math.cos(a)*r*0.78,Math.sin(a)*r*0.78,r*0.22); } }
 c.fillStyle='rgba(255,255,255,0.35)'; c.beginPath(); c.arc(-r*0.35,-r*0.35,r*0.3,0,7); c.fill(); c.restore(); }
export function pan(c,x,y,a){ c.save(); c.translate(x,y); c.rotate(a); c.fillStyle=OUT; c.fillRect(-4,-4,46,9); c.fillStyle='#6b3f1f'; c.fillRect(-2,-2,42,5);
 c.fillStyle=OUT; c.beginPath(); c.ellipse(66,0,28,24,0,0,7); c.fill(); c.fillStyle='#3a3d44'; c.beginPath(); c.ellipse(66,0,25,21,0,0,7); c.fill(); c.fillStyle='#55595f'; c.beginPath(); c.ellipse(66,0,19,15,0,0,7); c.fill();
 c.fillStyle='#ffe08a'; c.beginPath(); c.ellipse(68,1,8,6,0,0,7); c.fill(); c.fillStyle='#fff'; c.beginPath(); c.ellipse(64,-1,12,9,0,0,7); c.globalAlpha=0.0; c.fill(); c.globalAlpha=1; c.restore(); }
export function ramp(c,f,m){ const e=Math.min(1,(f.t-m.s+3)/5); const fade=f.t>m.s+m.a+m.r-10?Math.max(0,(m.s+m.a+m.r-4-f.t)/6):1;
 c.save(); c.globalAlpha=fade; const H=230*e;
 c.fillStyle=OUT; c.beginPath(); c.moveTo(20,4); c.lineTo(160,4); c.lineTo(160,4-H); c.closePath(); c.fill();
 c.fillStyle='#b07a3c'; c.beginPath(); c.moveTo(26,0); c.lineTo(156,0); c.lineTo(156,-H+6); c.closePath(); c.fill();
 c.strokeStyle='#7a4f22'; c.lineWidth=3; for(let i=1;i<6;i++){ const x=26+i*22; c.beginPath(); c.moveTo(x,0); c.lineTo(x,-(x-26)/130*(H-6)); c.stroke(); }
 c.strokeStyle='rgba(120,200,255,0.8)'; c.lineWidth=2; c.setLineDash([6,5]); c.strokeRect(22,-H,138,H); c.setLineDash([]);
 c.restore(); }

// offscreen por lutador (para flash de impacto, rasto e contorno)
export const OS=2, OFF=[mk(560*OS,520*OS),mk(560*OS,520*OS)], OX=280, OY=440;
export function renderFighterOff(i,f,G,preview){
 fx.CURI=i;
 const v=VIS[i]; const tgt=targetPose(f,G);
 let rate=0.42; if(f.st==='atk'){ const m=moveOf(f.c,f.mv); rate=f.t>=m.s-1&&f.t<m.s+m.a?1:0.6; } if(f.st==='hit'||f.st==='block'||f.st==='jug') rate=0.7; if(f.st==='roll') rate=1;
 if(!v.p||preview||Math.abs((v.rot||0)-tgt.rot)>2.5) v.p=tgt; else v.p=mix(v.p,tgt,rate);
 const p=v.p; const c=OFF[i].getContext('2d'); c.setTransform(1,0,0,1,0,0); c.clearRect(0,0,560*OS,520*OS);
 c.setTransform(OS,0,0,OS,0,0); c.translate(OX,OY+p.dy); c.scale(f.f,1);
 if(p.rot){ c.translate(p.hip[0],p.hip[1]); c.rotate(p.rot); c.translate(-p.hip[0],-p.hip[1]); }
 if(isDog(f)){ drawDog(c,f); } else { backProps(c,f,p); const j=drawBody(c,f,p,G); props(c,f,p,j,G); }
 // tintas
 const sinceHit=G?G.fr-f.hitT:99;
 c.setTransform(OS,0,0,OS,0,0); c.globalCompositeOperation='source-atop';
 if(sinceHit<4){ const o=G.p[1-i]; c.fillStyle=o&&o.st==='atk'&&o.mv==='SU'?'rgba(255,255,255,0.4)':'rgba(255,255,255,0.85)'; /* mais fraco nos supers, que acertam muitas vezes seguidas */ c.fillRect(0,0,560,520); }
 else if(G&&G.fr-f.chT<10){ c.fillStyle='rgba(255,40,40,0.35)'; c.fillRect(0,0,560,520); }
 if(G&&G.fr-f.blkT<4){ c.fillStyle='rgba(120,200,255,0.35)'; c.fillRect(0,0,560,520); }
 if(f.st==='atk'&&f.mv==='SU'){ c.fillStyle=`rgba(255,${180+Math.sin(f.t)*60|0},60,0.25)`; c.fillRect(0,0,560,520); }
 const rim=c.createLinearGradient(0,0,560,0); rim.addColorStop(0,'rgba(80,40,140,0.18)'); rim.addColorStop(0.5,'rgba(0,0,0,0)'); rim.addColorStop(1,'rgba(255,150,70,0.16)'); c.fillStyle=rim; c.fillRect(0,0,560,520);
 c.globalCompositeOperation='source-over';
 v.rot=p.rot;
}
export function drawFighterWorld(i,f,G){
 // sombra
 const hgt=-f.y; ctx.fillStyle=`rgba(0,0,0,${0.38*Math.max(0.3,1-hgt/300)})`; ctx.beginPath(); ctx.ellipse(f.x,4,52*Math.max(0.45,1-hgt/400),10,0,0,7); ctx.fill();
 renderFighterOff(i,f,G,false);
 let sx=0; if(f.stop>0&&G.fr-f.hitT<20) sx=(G.fr%2?1:-1)*4;
 ctx.drawImage(OFF[i],f.x-OX+sx,f.y-OY,560,520);
 // rasto
 const trailOn=(f.st==='dashf'||f.st==='dashb'||(f.st==='atk'&&(isSpecial(f.mv)))||f.st==='jug');
 if(trailOn&&G.fr%2===0){ const tr=fx.trails[i]; let cnv=tr.length>=6?tr.shift().c:mk(280,260); const g=cnv.getContext('2d'); g.globalCompositeOperation='copy'; g.drawImage(OFF[i],0,0,280,260); g.globalCompositeOperation='source-atop'; g.fillStyle=f.mv==='SU'?'rgba(255,200,60,1)':i?'rgba(255,80,80,1)':'rgba(80,160,255,1)'; g.fillRect(0,0,280,260); g.globalCompositeOperation='source-over'; tr.push({c:cnv,x:f.x,y:f.y,t:performance.now()}); }
}
export function drawTrails(i){
 const now=performance.now(); const tr=fx.trails[i];
 for(const e of tr){ const a=1-(now-e.t)/260; if(a<=0) continue; ctx.globalAlpha=a*0.35; ctx.drawImage(e.c,e.x-OX,e.y-OY,560,520); }
 ctx.globalAlpha=1;
 while(tr.length&&now-tr[0].t>300) tr.shift();
}
