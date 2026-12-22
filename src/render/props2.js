// Adereços e projécteis das personagens inventadas: Dona Rosa, Vito, O Pica e Kika.
import { moveOf } from '../game/moves.js';
import { OUT, seg } from './fighter.js';

// texto que nunca fica ao contrário quando o lutador está virado para a esquerda
function txt(c,s,x,y,font,col,line){ c.save(); c.translate(x,y); if(c.getTransform().a<0) c.scale(-1,1); c.font=font; c.textAlign='center'; c.lineJoin='round'; if(line){ c.lineWidth=line; c.strokeStyle=OUT; c.strokeText(s,0,0); } c.fillStyle=col; c.fillText(s,0,0); c.restore(); }
function box(c,x,y,w,h,r,col){ c.fillStyle=OUT; c.beginPath(); c.roundRect(x-3,y-3,w+6,h+6,r+2); c.fill(); c.fillStyle=col; c.beginPath(); c.roundRect(x,y,w,h,r); c.fill(); }
function disc(c,x,y,r,col){ c.fillStyle=col; c.beginPath(); c.arc(x,y,r,0,7); c.fill(); }

// ---------- Dona Rosa ----------
export function slipper(c,x,y,a,s){ c.save(); c.translate(x,y); c.rotate(a); c.scale(s||1,s||1);
 c.fillStyle=OUT; c.beginPath(); c.ellipse(0,0,30,14,0,0,7); c.fill(); c.fillStyle='#f7c6d5'; c.beginPath(); c.ellipse(0,0,27,11,0,0,7); c.fill();
 c.fillStyle='#e0577f'; c.beginPath(); c.moveTo(2,-12); c.quadraticCurveTo(30,-12,28,1); c.quadraticCurveTo(26,12,2,12); c.quadraticCurveTo(10,0,2,-12); c.fill(); c.strokeStyle=OUT; c.lineWidth=1.5; c.stroke();
 for(const [px,py] of [[12,-5],[17,3],[10,5]]) disc(c,px,py,4,'#fff'); disc(c,13,1,3,'#ffd23a'); c.restore(); }
export function rollPin(c,x,y,a){ c.save(); c.translate(x,y); c.rotate(a); box(c,-8,-5,96,10,5,'#8a5a2c'); box(c,6,-12,66,24,7,'#d9a566'); c.fillStyle='rgba(255,255,255,.35)'; c.fillRect(10,-8,58,5); c.strokeStyle='#b07f42'; c.lineWidth=1.5; c.beginPath(); c.moveTo(16,3); c.lineTo(60,3); c.moveTo(24,8); c.lineTo(68,8); c.stroke(); c.restore(); }
function cart(c,t){ // carrinho de compras de rodas, aos quadrados
 c.save(); c.rotate(Math.sin(t*0.8)*0.05); c.strokeStyle=OUT; c.lineWidth=9; c.lineCap='round'; c.beginPath(); c.moveTo(-30,-14); c.lineTo(-44,-122); c.lineTo(-62,-124); c.stroke(); c.strokeStyle='#cfd6e0'; c.lineWidth=4; c.stroke(); c.lineCap='butt';
 // compras a sair
 c.fillStyle=OUT; c.beginPath(); c.roundRect(4,-146,17,60,7); c.fill(); c.fillStyle='#d9a566'; c.beginPath(); c.roundRect(6,-144,13,60,6); c.fill();
 c.strokeStyle='#2f8f3f'; c.lineWidth=7; for(const k of [-20,-12,-4]){ c.beginPath(); c.moveTo(-8,-90); c.quadraticCurveTo(k,-120,k-10,-136); c.stroke(); } disc(c,30,-108,13,OUT); disc(c,30,-108,10,'#e2502f');
 c.beginPath(); c.moveTo(-36,-104); c.lineTo(44,-104); c.lineTo(38,-14); c.lineTo(-30,-14); c.closePath(); c.fillStyle=OUT; c.lineWidth=6; c.strokeStyle=OUT; c.stroke(); c.fillStyle='#b3263b'; c.fill();
 c.save(); c.clip(); c.fillStyle='rgba(20,60,40,.6)'; for(let k=-36;k<50;k+=22) c.fillRect(k,-110,9,100); for(let k=-104;k<0;k+=22) c.fillRect(-40,k,90,9); c.strokeStyle='rgba(255,220,120,.7)'; c.lineWidth=1.5; for(let k=-20;k<50;k+=22){ c.beginPath(); c.moveTo(k,-110); c.lineTo(k,-10); c.stroke(); } c.restore();
 for(const x of [-26,30]){ disc(c,x,-12,14,OUT); disc(c,x,-12,10,'#3b3f48'); c.save(); c.translate(x,-12); c.rotate(t*0.6); c.fillStyle='#dfe5ee'; c.fillRect(-9,-1.5,18,3); c.fillRect(-1.5,-9,3,18); c.restore(); }
 c.restore(); }
function potShape(c){ // panela a entornar sopa
 c.fillStyle=OUT; c.fillRect(-62,-12,124,14); c.fillStyle='#8f98a6'; c.fillRect(-59,-9,118,8);
 box(c,-44,-36,88,76,12,'#c3cad6'); c.fillStyle='rgba(255,255,255,.55)'; c.fillRect(-34,-26,10,56); c.fillStyle='rgba(0,0,0,.18)'; c.fillRect(24,-30,18,66);
 c.fillStyle=OUT; c.beginPath(); c.ellipse(0,-36,48,13,0,0,7); c.fill(); c.fillStyle='#6fae3c'; c.beginPath(); c.ellipse(0,-36,44,10,0,0,7); c.fill(); for(const [x,r] of [[-20,6],[6,7],[24,5]]){ disc(c,x,-37,r,'#a53a24'); disc(c,x,-37,r*0.55,'#e08a5c'); } }

// ---------- Vito ----------
export function rim(c,x,y,r,a){ c.save(); c.translate(x,y); c.rotate(a); disc(c,0,0,r+3,OUT); disc(c,0,0,r,'#25262b'); disc(c,0,0,r*0.76,'#59606c'); c.fillStyle='#e8edf5'; for(let i=0;i<5;i++){ c.save(); c.rotate(i*Math.PI*2/5); c.beginPath(); c.moveTo(-r*0.13,0); c.lineTo(-r*0.2,-r*0.74); c.lineTo(r*0.2,-r*0.74); c.lineTo(r*0.13,0); c.fill(); c.restore(); }
 c.strokeStyle='#e8edf5'; c.lineWidth=r*0.1; c.beginPath(); c.arc(0,0,r*0.74,0,7); c.stroke(); disc(c,0,0,r*0.2,'#d8283a'); c.restore(); }
function exhaust(c,x,y,a,f,m){ c.save(); c.translate(x,y); c.rotate(a);
 if(f.t>=m.s&&f.t<m.s+m.a+4){ const k=Math.min(1,(f.t-m.s+1)/3); for(let i=7;i>=1;i--){ const d=66+i*17*k; c.fillStyle=i>5?'rgba(80,90,255,.55)':i>2?'rgba(255,150,30,.85)':'rgba(180,240,255,.95)'; c.beginPath(); c.ellipse(d,Math.sin(f.t*1.9+i)*5,14+i*2,7+i*3.4,0,0,7); c.fill(); } }
 box(c,-14,-5,40,10,3,'#8f98a6'); box(c,16,-13,54,26,9,'#d5dce6'); c.fillStyle='rgba(255,255,255,.7)'; c.fillRect(22,-9,42,5); c.fillStyle=OUT; c.beginPath(); c.ellipse(70,0,6,13,0,0,7); c.fill(); c.restore(); }
function wheel(c,x,y){ c.lineWidth=11; c.strokeStyle=OUT; c.beginPath(); c.ellipse(x,y,14,20,0.2,0,7); c.stroke(); c.lineWidth=6; c.strokeStyle='#d8283a'; c.stroke(); c.lineWidth=4; c.strokeStyle='#cfd6e0'; c.beginPath(); c.moveTo(x-10,y-4); c.lineTo(x+10,y+4); c.stroke(); }
function subwoofer(c,x,t,on){ c.save(); c.translate(x,0); const k=on?1+Math.sin(t*1.6)*0.07:1;
 c.fillStyle=`rgba(80,220,255,${on?0.55:0.25})`; c.beginPath(); c.ellipse(0,2,70,13,0,0,7); c.fill();
 box(c,-48,-170,96,170,8,'#1f2027'); c.strokeStyle=t%8<4?'#50dcff':'#ff4fa8'; c.lineWidth=3; c.beginPath(); c.roundRect(-42,-164,84,158,6); c.stroke();
 for(const [y,r] of [[-122,28],[-52,38]]){ disc(c,0,y,r+3,'#aab3c0'); disc(c,0,y,r,'#111216'); disc(c,0,y,r*0.76*k,'#3a3d47'); disc(c,0,y,r*0.34*k,'#d8283a'); }
 c.restore(); }

// ---------- O Pica ----------
export function fineSheet(c,x,y,a,s){ c.save(); c.translate(x,y); c.rotate(a); c.scale(s||1,s||1); c.fillStyle=OUT; c.fillRect(-29,-17,58,34); c.fillStyle='#fff3c4'; c.fillRect(-26,-14,52,28); c.fillStyle='#d8283a'; c.fillRect(-26,-14,52,9); c.strokeStyle='#8a8468'; c.lineWidth=1.5; c.beginPath(); c.moveTo(-20,1); c.lineTo(8,1); c.moveTo(-20,6); c.lineTo(2,6); c.stroke(); txt(c,'MULTA',0,-6.5,'900 9px system-ui','#fff'); txt(c,'120€',14,9,'900 10px system-ui','#1d2f54'); c.restore(); }
function clipper(c,x,y,a,open){ c.save(); c.translate(x,y); c.rotate(a); for(const s of [-1,1]){ c.save(); c.rotate(s*open); c.fillStyle=OUT; c.fillRect(-20,-7,90,14); c.fillStyle=s>0?'#aab3c0':'#dfe5ee'; c.fillRect(-17,-4,84,8); c.fillStyle='#d8283a'; c.fillRect(-17,-4,30,8); c.fillStyle=OUT; c.beginPath(); c.moveTo(66,-9); c.lineTo(86,s*2); c.lineTo(66,9); c.fill(); c.restore(); } disc(c,22,0,6,OUT); disc(c,22,0,3.5,'#e0b73c'); c.restore(); }
function briefcase(c,x,y,a){ c.save(); c.translate(x,y); c.rotate(a); c.strokeStyle=OUT; c.lineWidth=6; c.beginPath(); c.arc(0,4,10,Math.PI,0); c.stroke(); box(c,-30,6,60,40,5,'#6d4222'); c.fillStyle='#4f2e16'; c.fillRect(-30,22,60,4); c.fillStyle='#e0b73c'; c.fillRect(-18,19,8,10); c.fillRect(10,19,8,10); c.restore(); }
function bus(c,t){ // virado para +x, chão em y=0
 c.fillStyle='rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(0,4,130,11,0,0,7); c.fill(); const b=Math.sin(t*0.9)*2; c.save(); c.translate(0,b);
 box(c,-122,-178,236,158,16,'#f2b705'); c.fillStyle='#fff'; c.fillRect(-122,-84,236,14); c.fillStyle='#1d2f54'; c.fillRect(-122,-70,236,8);
 for(let i=0;i<4;i++){ c.fillStyle=OUT; c.fillRect(-112+i*46,-148,40,48); c.fillStyle='#9fd8ee'; c.fillRect(-109+i*46,-145,34,42); c.fillStyle='rgba(255,255,255,.5)'; c.beginPath(); c.moveTo(-100+i*46,-145); c.lineTo(-90+i*46,-145); c.lineTo(-102+i*46,-103); c.lineTo(-109+i*46,-103); c.fill(); }
 // passageiros aflitos
 for(const [i,s] of [[0,'#d9a08a'],[2,'#b57a55']]){ disc(c,-92+i*46,-118,11,s); disc(c,-96+i*46,-120,2,OUT); disc(c,-88+i*46,-120,2,OUT); c.fillStyle=OUT; c.beginPath(); c.ellipse(-92+i*46,-112,3,4,0,0,7); c.fill(); }
 c.fillStyle=OUT; c.fillRect(76,-148,38,62); c.fillStyle='#c9eefb'; c.fillRect(80,-145,34,56);
 box(c,-4,-172,112,18,3,'#15161b'); txt(c,'SEM PARAR',52,-158,'900 14px ui-monospace,Consolas,monospace','#ffb02e');
 disc(c,106,-44,10,OUT); disc(c,106,-44,7,'#fff7c2'); const g=c.createLinearGradient(110,0,220,0); g.addColorStop(0,'rgba(255,247,194,.55)'); g.addColorStop(1,'rgba(255,247,194,0)'); c.fillStyle=g; c.beginPath(); c.moveTo(110,-50); c.lineTo(220,-80); c.lineTo(220,-6); c.lineTo(110,-38); c.fill(); c.restore();
 for(const x of [-70,66]) rim(c,x,-22,22,t*0.4); }

// ---------- Kika ----------
export function phone(c,x,y,a,flash){ c.save(); c.translate(x,y); c.rotate(a); box(c,-9,-20,18,36,4,'#7ce7e0'); disc(c,-3,-13,3,OUT); disc(c,4,-13,3,OUT); if(flash){ const g=c.createRadialGradient(6,-12,2,6,-12,60); g.addColorStop(0,'rgba(255,255,255,.95)'); g.addColorStop(1,'rgba(255,255,255,0)'); c.fillStyle=g; c.fillRect(-60,-80,130,130); } c.restore(); }
function heart(c,r){ c.beginPath(); c.moveTo(0,r*0.9); c.bezierCurveTo(-r*1.5,-r*0.1,-r*0.8,-r*1.2,0,-r*0.4); c.bezierCurveTo(r*0.8,-r*1.2,r*1.5,-r*0.1,0,r*0.9); c.closePath(); }
function ringLight(c,x,y,a,on){ c.save(); c.translate(x,y); c.rotate(a); c.strokeStyle=OUT; c.lineWidth=9; c.beginPath(); c.moveTo(0,8); c.lineTo(0,-22); c.stroke(); c.strokeStyle='#cfd6e0'; c.lineWidth=4; c.stroke(); c.translate(0,-58);
 if(on){ const g=c.createRadialGradient(0,0,10,0,0,95); g.addColorStop(0,'rgba(255,240,250,.9)'); g.addColorStop(1,'rgba(255,170,220,0)'); c.fillStyle=g; c.beginPath(); c.arc(0,0,95,0,7); c.fill(); }
 c.lineWidth=17; c.strokeStyle=OUT; c.beginPath(); c.arc(0,0,33,0,7); c.stroke(); c.lineWidth=11; c.strokeStyle=on?'#fff':'#f6d7e8'; c.stroke(); c.restore(); }
function scooter(c,t){ c.strokeStyle=OUT; c.lineWidth=11; c.lineCap='round'; c.beginPath(); c.moveTo(50,-14); c.lineTo(36,-112); c.moveTo(24,-114); c.lineTo(50,-110); c.moveTo(-40,-16); c.lineTo(46,-16); c.stroke(); c.strokeStyle='#7ce7e0'; c.lineWidth=6; c.stroke(); c.lineCap='butt';
 for(const x of [-44,54]){ disc(c,x,-9,12,OUT); disc(c,x,-9,8,'#4a4e59'); c.save(); c.translate(x,-9); c.rotate(t*0.7); c.fillStyle='#fff'; c.fillRect(-7,-1,14,2); c.restore(); } }

// ---------- por lutador ----------
// atrás do corpo
export function backProps2(c,f,m){
 if(m.an==='subw') subwoofer(c,92,f.t,f.t>=m.s-6);
 if(m.an==='drift'&&f.t>=m.s-3) for(let i=0;i<7;i++){ const k=(f.t*3+i*17)%90; c.fillStyle=`rgba(225,225,232,${0.55*(1-k/90)})`; c.beginPath(); c.arc(-24-k,-10-k*0.35-(i%3)*8,12+k*0.26,0,7); c.fill(); }
}
export function props2(c,f,p,j,id){ const h=j.hand, b=j.bhand;
 if(f.st==='win'){ if(id==='rosa') rollPin(c,h[0],h[1],-1.1); if(id==='vito') rim(c,h[0]+4,h[1]-24,24,f.t*0.05); if(id==='pica') fineSheet(c,h[0]+4,h[1]-16,-0.15,1.2); if(id==='kika') phone(c,h[0]+4,h[1]-10,-0.2,f.t%50<6); return; }
 if(f.st!=='atk') return; const m=moveOf(f.c,f.mv), t=f.t, live=t>=m.s&&t<m.s+m.a+4;
 switch(m.an){
  case 'slipper': if(t<m.s) slipper(c,h[0]+6,h[1]-8,-0.8); break;
  case 'rollpin': rollPin(c,h[0],h[1],t<m.s?-2.3:-1.0); break;
  case 'soup': if(t<m.s+m.a+24){ c.save(); c.translate(b[0]+16,b[1]+26); c.scale(0.62,0.62); potShape(c); c.restore(); c.strokeStyle=OUT; c.lineWidth=8; c.beginPath(); c.moveTo(h[0]-8,h[1]+4); c.lineTo(h[0]+34,h[1]-12); c.stroke(); c.strokeStyle='#cfd6e0'; c.lineWidth=4; c.stroke(); disc(c,h[0]+40,h[1]-12,12,OUT); disc(c,h[0]+40,h[1]-12,9,'#6fae3c'); } break;
  case 'rim': if(t<m.s) rim(c,h[0]+8,h[1]+6,24,t*0.2); break;
  case 'exhaust': exhaust(c,h[0],h[1],t<m.s?0.3:-1.15,f,m); break;
  case 'drift': wheel(c,h[0]+4,h[1]); break;
  case 'fine': if(t<m.s) fineSheet(c,h[0]+8,h[1]-6,-0.3); break;
  case 'clipper': clipper(c,h[0],h[1],-1.1,live&&t%4<2?0.04:0.24); break;
  case 'inspect': briefcase(c,h[0],h[1],live?Math.sin(t*1.05)*0.9:0); break;
  case 'whistle': if(t<m.s+18){ const x=p.sh[0]+34,y=p.sh[1]-16; box(c,x,y-4,16,8,3,'#e0b73c'); disc(c,x+4,y+4,7,OUT); disc(c,x+4,y+4,5,'#e0b73c'); if(t>5&&t%6<4){ c.strokeStyle='#fff'; c.lineWidth=3; for(const r of [12,22]){ c.beginPath(); c.arc(x+16,y,r,-0.7,0.7); c.stroke(); } } } break;
  case 'like': case 'cancel': phone(c,h[0]+6,h[1]-10,0.1,t>=m.s-2&&t<m.s+4||m.an==='cancel'&&t>=m.s&&t<36&&t%5<2); break;
  case 'ringlight': ringLight(c,h[0],h[1],t<m.s?-1.2:0.15,live); break;
  case 'scooter': scooter(c,t); break;
 }
}

// projécteis novos; devolve false se não for nenhum destes
export function drawProj2(ctx,p,dir){
 const at=(y,fn)=>{ ctx.save(); ctx.translate(p.x,y); ctx.scale(dir,1); fn(); ctx.restore(); }, t=p.t;
 const speed=(x,y,h)=>{ ctx.strokeStyle='rgba(255,255,255,.45)'; ctx.lineWidth=2; for(let i=0;i<4;i++){ const o=(t*6+i*19)%46; ctx.beginPath(); ctx.moveTo(x-o,y+i*h/3); ctx.lineTo(x-o-46,y+i*h/3); ctx.stroke(); } };
 switch(p.k){
  case 'slipper': at(p.y,()=>slipper(ctx,0,0,t*0.42,1.05)); return true;
  case 'cart': at(0,()=>{ ctx.fillStyle='rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(0,4,48,8,0,0,7); ctx.fill(); speed(-66,-100,70); cart(ctx,t); }); return true;
  case 'soup': at(p.y,()=>{ for(let i=4;i>=0;i--){ ctx.fillStyle=i?`rgba(111,174,60,${0.6-i*0.11})`:OUT; ctx.beginPath(); ctx.ellipse(-i*15,Math.sin(t+i)*4,i?20-i*2:28,i?14-i*2:20,0,0,7); ctx.fill(); } ctx.fillStyle='#7fc046'; ctx.beginPath(); ctx.ellipse(0,0,25,17,0,0,7); ctx.fill(); disc(ctx,6,-3,7,'#a53a24'); disc(ctx,6,-3,4,'#e08a5c'); disc(ctx,-10,5,4,'#f08a24'); }); return true;
  case 'pot': at(p.y,()=>{ for(let i=1;i<6;i++){ ctx.fillStyle=`rgba(111,174,60,${0.55-i*0.09})`; ctx.beginPath(); ctx.arc(-26-i*18,-20+Math.sin(t*0.6+i)*14,20-i*2,0,7); ctx.fill(); } ctx.rotate(0.35+Math.sin(t*0.3)*0.12); potShape(ctx); }); return true;
  case 'rim': at(p.y,()=>{ ctx.fillStyle='rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(0,-p.y+2,26,6,0,0,7); ctx.fill(); speed(-34,-16,34); ctx.fillStyle='#ffcf5a'; for(let i=0;i<4;i++){ const k=(t*4+i*9)%30; ctx.fillRect(-14-k,24-k*0.5,5,3); } rim(ctx,0,0,26,t*0.4); }); return true;
  case 'bass': case 'bigbass': { const big=p.k==='bigbass', R=big?100:56; at(p.y,()=>{ ctx.lineCap='round'; for(let i=0;i<(big?4:3);i++){ ctx.globalAlpha=1-i*0.22; const r=R-i*(big?18:13); ctx.strokeStyle=OUT; ctx.lineWidth=big?14:10; ctx.beginPath(); ctx.arc(-R*0.55,0,r,-0.85,0.85); ctx.stroke(); ctx.strokeStyle=(t+i)%6<3?'#50dcff':'#ff4fa8'; ctx.lineWidth=big?8:5; ctx.stroke(); } }); if(big) txt(ctx,'TUM TUM',p.x,p.y-112,'900 italic 26px system-ui','#fff',6); return true; }
  case 'fine': at(p.y,()=>{ speed(-36,-10,20); }); ctx.save(); fineSheet(ctx,p.x,p.y,Math.sin(t*0.5)*0.25*dir,1); ctx.restore(); return true;
  case 'bus': at(0,()=>{ speed(-140,-150,110); bus(ctx,t); }); if(t%24<14) txt(ctx,'PIIII!',p.x+dir*60,-206,'900 italic 26px system-ui','#fff',6); return true;
  case 'like': at(p.y+Math.sin(t*0.25)*5,()=>{ const k=1+Math.sin(t*0.5)*0.08; for(let i=1;i<4;i++){ ctx.globalAlpha=0.45-i*0.1; ctx.save(); ctx.translate(-i*22,Math.sin(t*0.4+i)*6); heart(ctx,12-i*2); ctx.fillStyle='#ff4f9a'; ctx.fill(); ctx.restore(); } ctx.globalAlpha=1; ctx.scale(k,k); heart(ctx,25); ctx.lineWidth=6; ctx.strokeStyle=OUT; ctx.stroke(); ctx.fillStyle='#ff3d7f'; ctx.fill(); ctx.fillStyle='rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(-11,-9,6,4,-0.6,0,7); ctx.fill(); ctx.strokeStyle='#fff'; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(-9,-5); ctx.lineTo(-2,-1); ctx.moveTo(9,-5); ctx.lineTo(2,-1); ctx.moveTo(-6,8); ctx.quadraticCurveTo(0,3,6,8); ctx.stroke(); }); return true;
  case 'dislike': at(p.y,()=>{ speed(-28,-14,28); ctx.rotate(Math.sin(t*0.5)*0.15); disc(ctx,0,0,25,OUT); disc(ctx,0,0,22,'#3d6bff'); ctx.fillStyle='#fff'; ctx.beginPath(); ctx.roundRect(-12,-12,7,14,2); ctx.fill(); ctx.beginPath(); ctx.roundRect(-3,-12,15,14,4); ctx.fill(); ctx.beginPath(); ctx.moveTo(-3,0); ctx.lineTo(7,0); ctx.lineTo(4,13); ctx.quadraticCurveTo(-1,15,-1,9); ctx.closePath(); ctx.fill(); }); return true;
  case 'cancel': ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(-0.1+Math.sin(t*0.4)*0.04); ctx.fillStyle='rgba(20,11,16,.9)'; ctx.fillRect(-92,-38,184,76); ctx.strokeStyle='#ff2f4e'; ctx.lineWidth=6; ctx.strokeRect(-86,-32,172,64); txt(ctx,'CANCELADO',0,9,'900 24px system-ui','#ff2f4e'); ctx.restore(); return true;
 }
 return false;
}
