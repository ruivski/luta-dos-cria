// Desenho dos projécteis.
import { CHARS } from '../game/characters.js';
import { ctx } from './core.js';
import { OUT, drawBody, seg } from './fighter.js';
import { P } from './poses.js';
import { ball, drone, pan, syringe, uaFlag } from './props.js';
import { drawProj2 } from './props2.js';

// ===================== PROJÉCTEIS =====================
export const SIBCOL=['#16a34a','#9333ea','#ea580c','#0891b2','#be123c'];
export function drawProj(p,G){
 const dir=p.vx>0?1:p.vx<0?-1:1;
 if(drawProj2(ctx,p,dir)) return;
 if(p.k==='ball'||p.k==='bigball'){ const r=p.k==='bigball'?32:14;
  for(let i=1;i<6;i++){ ctx.fillStyle=`rgba(217,242,74,${0.35-i*0.06})`; ctx.beginPath(); ctx.arc(p.x-p.vx*i*1.3,p.y-p.vy*i*1.3,r*(1-i*0.12),0,7); ctx.fill(); }
  ball(ctx,p.x,p.y,r,'ball',p.t*0.4*dir); }
 else if(p.k==='futsal'){ ctx.fillStyle='rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(p.x,2,18,5,0,0,7); ctx.fill();
  for(let i=1;i<5;i++){ ctx.strokeStyle=`rgba(255,255,255,${0.4-i*0.08})`; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(p.x-p.vx*i*1.6,p.y-p.vy*i*1.6,18,0,7); ctx.stroke(); }
  ball(ctx,p.x,p.y,18,'futsal',p.t*0.35*dir); }
 else if(p.k==='pan'){ ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.t*0.45*dir); pan(ctx,-66,0,0); ctx.restore(); }
 else if(p.k==='book'){ ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(Math.sin(p.t*0.3)*0.4); const cols=['#b91c1c','#1d4ed8','#15803d','#a16207']; const col=cols[(p.t+Math.floor(p.x))%4];
  ctx.fillStyle=OUT; ctx.fillRect(-25,-20,50,40); ctx.fillStyle=col; ctx.fillRect(-22,-17,44,34); ctx.fillStyle='#fff8e7'; ctx.fillRect(-22,10,44,7); ctx.fillStyle='rgba(255,255,255,0.8)'; ctx.font='bold 10px system-ui'; ctx.textAlign='center'; ctx.fillText(['MAT','FQ','PORT','HIST'][(Math.floor(p.x))%4],0,2); ctx.restore(); }
 else if(p.k==='bag'){ ctx.save(); ctx.translate(p.x,p.y); ctx.fillStyle=OUT; ctx.beginPath(); ctx.roundRect(-46,-42,92,84,16); ctx.fill(); ctx.fillStyle='#1e3a8a'; ctx.beginPath(); ctx.roundRect(-42,-38,84,76,13); ctx.fill(); ctx.fillStyle='#2563eb'; ctx.beginPath(); ctx.roundRect(-30,0,60,32,8); ctx.fill(); ctx.fillStyle='#ffd23a'; ctx.fillRect(-4,-30,8,8); ctx.font='900 12px system-ui'; ctx.textAlign='center'; ctx.fillStyle='#fff'; ctx.fillText('ESCOLA',0,22); ctx.restore(); }
 else if(p.k==='drone'){ ctx.save(); ctx.translate(p.x,p.y+Math.sin(p.t*0.3)*4); ctx.scale(dir,1); uaFlag(ctx,-70,-22,36,20,p.t); drone(ctx,0,0,1.1,p.t); ctx.restore(); }
 else if(p.k==='syringe'){ syringe(ctx,p.x,p.y,dir>0?0:Math.PI); ctx.strokeStyle='rgba(255,255,255,0.4)'; ctx.lineWidth=2; for(let i=1;i<4;i++){ ctx.beginPath(); ctx.moveTo(p.x-dir*(30+i*14),p.y-6+i*4); ctx.lineTo(p.x-dir*(50+i*14),p.y-6+i*4); ctx.stroke(); } }
 else if(p.k==='spit'||p.k==='flush'){ const big=p.k==='flush'; ctx.save(); ctx.translate(p.x,p.y); ctx.scale(dir,1);
  for(let i=1;i<6;i++){ ctx.fillStyle=`rgba(125,211,252,${0.5-i*0.08})`; ctx.beginPath(); ctx.ellipse(-i*16,Math.sin(p.t+i)*4,(big?50:20)*(1-i*0.1),(big?50:14)*(1-i*0.1),0,0,7); ctx.fill(); }
  ctx.fillStyle=OUT; ctx.beginPath(); ctx.ellipse(0,0,big?62:26,big?60:18,0,0,7); ctx.fill(); ctx.fillStyle='#7dd3fc'; ctx.beginPath(); ctx.ellipse(0,0,big?58:23,big?56:15,0,0,7); ctx.fill();
  ctx.fillStyle='#bef264'; ctx.beginPath(); ctx.ellipse(big?10:4,big?-6:-2,big?16:6,big?8:3,0,0,7); ctx.fill();
  ctx.fillStyle='#fff'; for(let i=0;i<(big?5:2);i++){ ctx.save(); ctx.translate((i*23%40)-20,((i*37)%30)-15); ctx.rotate(p.t*0.2+i); ctx.fillRect(-6,-6,12,12); ctx.strokeStyle='#ccc'; ctx.lineWidth=1; ctx.strokeRect(-6,-6,12,12); ctx.restore(); }
  if(big){ ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(-30,30,12,0,7); ctx.fill(); ctx.fillStyle='#ddd'; ctx.beginPath(); ctx.arc(-30,30,4,0,7); ctx.fill(); }
  ctx.restore(); }
 else if(p.k==='puddle'||p.k==='bigpuddle'){ const w=p.w*0.55; ctx.fillStyle='rgba(234,200,30,0.9)'; ctx.beginPath(); ctx.ellipse(p.x,-2,w,p.h*0.4,0,0,7); ctx.fill(); ctx.fillStyle='rgba(255,240,150,0.8)'; ctx.beginPath(); ctx.ellipse(p.x-w*0.3,-5,w*0.35,4,0,0,7); ctx.fill();
  for(let i=0;i<5;i++){ ctx.fillStyle='rgba(234,200,30,0.85)'; const k=(p.t*2+i*13)%26; ctx.beginPath(); ctx.arc(p.x+dir*(w*0.8+k),-k*1.6+k*k*0.06,3+i%2*2,0,7); ctx.fill(); }
  if(p.k==='bigpuddle'){ ctx.font='900 italic 18px system-ui'; ctx.fillStyle='#fff'; ctx.textAlign='center'; ctx.fillText('ESCORREGA!',p.x,-40); } }
 else if(p.k==='cow'){ ctx.save(); ctx.translate(p.x,0); ctx.scale(dir,1); const ph=p.t*0.6;
  ctx.fillStyle='rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(0,4,60,9,0,0,7); ctx.fill();
  for(const [lx,o] of [[-40,0],[-26,Math.PI],[30,Math.PI],[44,0]]){ const a=Math.sin(ph+o)*14; seg(ctx,lx,-60,lx+a,-6,14,11,'#f8fafc',0); seg(ctx,lx,-60,lx+a,-6,14,11,'#f8fafc',1); ctx.fillStyle='#1f2937'; ctx.fillRect(lx+a-7,-10,14,9); }
  ctx.fillStyle=OUT; ctx.beginPath(); ctx.ellipse(0,-80,70,36,0,0,7); ctx.fill(); ctx.fillStyle='#f8fafc'; ctx.beginPath(); ctx.ellipse(0,-80,66,32,0,0,7); ctx.fill();
  ctx.fillStyle='#111'; ctx.beginPath(); ctx.ellipse(-26,-88,18,12,0.3,0,7); ctx.fill(); ctx.beginPath(); ctx.ellipse(14,-70,14,10,-0.2,0,7); ctx.fill(); ctx.beginPath(); ctx.ellipse(-44,-66,9,7,0,0,7); ctx.fill();
  ctx.fillStyle='#f9a8d4'; ctx.beginPath(); ctx.ellipse(-6,-50,12,8,0,0,7); ctx.fill();
  ctx.fillStyle=OUT; ctx.beginPath(); ctx.ellipse(76,-104,30,26,0.2,0,7); ctx.fill(); ctx.fillStyle='#f8fafc'; ctx.beginPath(); ctx.ellipse(76,-104,27,23,0.2,0,7); ctx.fill();
  ctx.fillStyle='#fbcfe8'; ctx.beginPath(); ctx.ellipse(96,-96,14,12,0,0,7); ctx.fill(); ctx.fillStyle='#831843'; ctx.beginPath(); ctx.arc(92,-96,2.5,0,7); ctx.arc(100,-96,2.5,0,7); ctx.fill();
  ctx.fillStyle='#111'; ctx.beginPath(); ctx.arc(80,-112,4,0,7); ctx.fill(); ctx.fillStyle='#fef3c7'; ctx.beginPath(); ctx.moveTo(64,-124); ctx.lineTo(58,-142); ctx.lineTo(70,-126); ctx.fill(); ctx.beginPath(); ctx.moveTo(84,-126); ctx.lineTo(90,-144); ctx.lineTo(90,-124); ctx.fill();
  ctx.strokeStyle=OUT; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(-66,-90); ctx.quadraticCurveTo(-90,-80+Math.sin(p.t)*10,-84,-50); ctx.stroke();
  if(p.t%30<16){ ctx.scale(dir,1); ctx.font='900 italic 22px system-ui'; ctx.textAlign='center'; ctx.fillStyle='#fff'; ctx.strokeStyle=OUT; ctx.lineWidth=4; ctx.strokeText('MUUU!',dir*70,-160); ctx.fillText('MUUU!',dir*70,-160); }
  ctx.restore(); }
 else if(p.k==='sib'){ const n=(p.sib||0)%SIBCOL.length; const C=Object.assign({},CHARS[2],{outfit:'futsal',shirt:SIBCOL[n],shirt2:'#fff',num:String(p.sib||2),pants:'#111',sock:SIBCOL[n]});
  const fake={c:2,C,f:dir,st:'walkf',t:p.t*2,hitT:-99,chT:-99,blkT:-99}; const pose=P({hip:[6,-80],sh:[30,-146],fh:[56,-150],bh:[-30,-140]}); const ph=p.t*0.5; pose.ff=[24+Math.sin(ph)*26,-Math.max(0,Math.cos(ph))*16]; pose.bf=[-24-Math.sin(ph)*26,-Math.max(0,-Math.cos(ph))*16];
  ctx.save(); ctx.translate(p.x,0); ctx.scale(dir*0.92,0.92); ctx.fillStyle='rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(0,4,40,8,0,0,7); ctx.fill(); drawBody(ctx,fake,pose,G); ctx.restore();
  ctx.save(); ctx.strokeStyle='rgba(255,255,255,0.45)'; ctx.lineWidth=2; for(let i=0;i<4;i++){ const y=-150+i*36; ctx.beginPath(); ctx.moveTo(p.x-dir*(60+(p.t*6+i*20)%50),y); ctx.lineTo(p.x-dir*(110+(p.t*6+i*20)%50),y); ctx.stroke(); } ctx.restore(); }
}
