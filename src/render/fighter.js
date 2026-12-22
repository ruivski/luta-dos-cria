// Desenho do lutador (corpo, roupa, cara) e cores alternativas em espelho.
import { CHARS } from '../game/characters.js';
import { W } from '../game/constants.js';
import { IMG, cam, ctx, fx, shade } from './core.js';

// ===================== DESENHO DO LUTADOR =====================
export function ik(ax,ay,bx,by,l1,l2,bend,st){
 if(st>0){ const d0=Math.hypot(bx-ax,by-ay), k=Math.min(1+0.6*st,Math.max(1,d0/(l1+l2-0.5))); l1*=k; l2*=k; }
 let dx=bx-ax, dy=by-ay, d=Math.hypot(dx,dy)||0.01; const max=l1+l2-0.01; if(d>max){ bx=ax+dx/d*max; by=ay+dy/d*max; dx=bx-ax; dy=by-ay; d=max; }
 const a=(l1*l1-l2*l2+d*d)/(2*d), h=Math.sqrt(Math.max(0,l1*l1-a*a));
 const mx=ax+dx*a/d, my=ay+dy*a/d; return [mx+bend*(-dy)*h/d, my+bend*(dx)*h/d, bx, by];
}
export const OUT='#140b10';
export let emotes=[];
// Bocas em balão, por cima de cada lutador. Devolve as caixas ocupadas no ecrã, para os outros textos se desviarem.
export function drawEmotes(G,toX,toY,top){ const now=performance.now(), z=cam.z; emotes=emotes.filter(e=>now-e.t<1800);
 // uma boca por lutador: a mais recente
 const L=emotes.filter((e,k)=>G.p[e.i]&&!emotes.some((o,m)=>m>k&&o.i===e.i)).map(e=>{ const f=G.p[e.i], age=(now-e.t)/1000; ctx.font='900 italic 24px system-ui'; const w=ctx.measureText(e.s).width+28;
  return {e,age,w,x:toX(f.x),y:Math.max(top+28*z,toY(f.y-300-age*10))}; }).sort((a,b)=>a.x-b.x);
 // lutadores encostados: os dois balões afastam-se para os lados
 if(L.length===2){ const need=(L[0].w+L[1].w)/2*z+12-(L[1].x-L[0].x); if(need>0){ L[0].x-=need/2; L[1].x+=need/2; } }
 for(const o of L){ const hw=o.w*z/2+4; o.x=Math.max(hw,Math.min(W-hw,o.x)); }
 if(L.length===2){ const need=(L[0].w+L[1].w)/2*z+12-(L[1].x-L[0].x); if(need>0){ if(L[0].x<W/2) L[1].x+=need; else L[0].x-=need; } }
 for(const {e,age,w,x,y} of L){ const a=age<1.4?1:1-(age-1.4)/0.4; const pop=(age<0.12?0.6+age/0.3:1)*z;
  ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.globalAlpha=Math.max(0,a); ctx.translate(x,y); ctx.scale(pop,pop);
  ctx.font='900 italic 24px system-ui';
  ctx.fillStyle='#fff'; ctx.strokeStyle=e.i?'#ff4a3a':'#3a9dff'; ctx.lineWidth=4; ctx.beginPath(); ctx.roundRect(-w/2,-24,w,40,12); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-8,16); ctx.lineTo(0,30); ctx.lineTo(8,16); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#1b0f22'; ctx.textAlign='center'; ctx.fillText(e.s,0,4); ctx.restore(); }
 return L.map(o=>({x:o.x-o.w*z/2-2,y:o.y-26*z,w:o.w*z+4,h:56*z})); }
export const ALTC={tomas:{shirt:'#1d2b5a',shirt2:'#ffd23a',pants:'#1d2b5a',acc:'#ffd23a',shoes:'#ffd23a'},
 rui:{shirt:'#f97316',shirt2:'#111111',stripes:0,pants:'#111111',sock:'#f97316',shoes:'#ffffff',acc:'#111111'},
 ze:{shirt:'#8a3412',shirt2:'#5a200c',pants:'#3f3f46',shoes:'#fbbf24'},
 falcao:{shirt:'#7c3aed',shirt2:'#5b21b6',pants:'#7c3aed',shoes:'#111827'},
 rosa:{shirt:'#2f7f95',shirt2:'#c2543f',sleeve:'#c2543f',pants:'#2f7f95',shoes:'#8fd0c0'},
 vito:{shirt:'#1f6f4a',pants:'#e8e8ec',shoes:'#1c1d22'},
 pica:{shirt:'#7a2f3a',shirt2:'#4a1a24',pants:'#3a3f4a',shoes:'#4a2a18'},
 kika:{shirt:'#9be04f',pants:'#3a3f4a',shoes:'#ff7ab8',acc:'#ff7ab8'}};
export let ALT=[0,0];
export function charC(ci,i){ const C=CHARS[ci]; return ALT[i]?Object.assign({},C,ALTC[C.id]):C; }
export function setAlt(G){ ALT=[0,0]; if(G.screen==='select'||G.screen==='vs'){ if(G.sel[0].i===G.sel[1].i) ALT[1]=1; } else if(G.p.length===2&&G.p[0].c===G.p[1].c) ALT[1]=1; }
// segmento afunilado (parece um membro a sério em vez de um tubo)
export function seg(c,x1,y1,x2,y2,w1,w2,col,pass,caps){
 if(caps===undefined) caps=3;
 const dx=x2-x1, dy=y2-y1, L=Math.hypot(dx,dy)||0.01, nx=-dy/L, ny=dx/L;
 const o=pass===0?3:0, a=w1/2+o, b=w2/2+o;
 c.fillStyle=pass===0?OUT:col; c.beginPath();
 c.moveTo(x1+nx*a,y1+ny*a); c.lineTo(x2+nx*b,y2+ny*b); if(caps&2) c.arc(x2,y2,b,Math.atan2(ny,nx),Math.atan2(ny,nx)+Math.PI,true); else c.lineTo(x2-nx*b,y2-ny*b);
 c.lineTo(x1-nx*a,y1-ny*a); if(caps&1) c.arc(x1,y1,a,Math.atan2(-ny,-nx),Math.atan2(-ny,-nx)+Math.PI,true); c.closePath(); c.fill();
 if(pass===1&&caps===3){ c.strokeStyle='rgba(255,255,255,0.16)'; c.lineWidth=Math.max(2,w2*0.28); c.lineCap='butt'; c.beginPath(); c.moveTo(x1-nx*a*0.45,y1-ny*a*0.45); c.lineTo(x2-nx*b*0.45,y2-ny*b*0.45); c.stroke();
  c.strokeStyle='rgba(0,0,0,0.16)'; c.lineWidth=Math.max(2,w2*0.3); c.beginPath(); c.moveTo(x1+nx*a*0.55,y1+ny*a*0.55); c.lineTo(x2+nx*b*0.55,y2+ny*b*0.55); c.stroke(); }
}
export const pt=(x1,y1,x2,y2,t)=>[x1+(x2-x1)*t,y1+(y2-y1)*t];
const LONG={chef:1,casual:1,avo:1,tuning:1,inspetor:1,influ:1}, TROUSERS={chef:1,vet:1,casual:1,tuning:1,inspetor:1,influ:1}, SKIRT={dress:1,avo:1};
export function arm(c,C,sx,sy,e,back,pass){
 const sk=back?shade(C.skin,-28):C.skin, sl=back?shade(C.sleeve||C.shirt,-30):C.sleeve||C.shirt;
 const longSleeve=!!LONG[C.outfit];
 // braço
 seg(c,sx,sy,e[0],e[1],19,14,sk,pass);
 if(pass===1){ const m=pt(sx,sy,e[0],e[1],longSleeve?1:0.55); seg(c,sx,sy,m[0],m[1],21,longSleeve?16:17,sl,1,longSleeve?3:1); if(!longSleeve&&C.outfit==='tennis'){ const m2=pt(sx,sy,e[0],e[1],0.47); seg(c,m2[0],m2[1],m[0],m[1],18,17,back?'#1a4aa8':C.acc,1,0); } }
 // antebraço
 seg(c,e[0],e[1],e[2],e[3],14,10,longSleeve?sl:sk,pass);
 if(pass===1&&C.outfit==='tennis'&&!back){ const m=pt(e[0],e[1],e[2],e[3],0.78); const m3=pt(e[0],e[1],e[2],e[3],0.92); seg(c,m[0],m[1],m3[0],m3[1],13,12,'#ffffff',1,0); c.fillStyle=C.shirt2; c.fillRect(m[0]-3,m[1]-2,6,4); }
 if(pass===1&&C.outfit==='tuning'){ stripe(c,sx,sy,e[0],e[1],back); stripe(c,e[0],e[1],e[2],e[3],back); }
 if(pass===1&&C.outfit==='inspetor'){ const m=pt(e[0],e[1],e[2],e[3],0.72), n=pt(e[0],e[1],e[2],e[3],0.82); seg(c,m[0],m[1],n[0],n[1],12.5,12,C.acc,1,0); }
 // mão (punho fechado)
 const ang=Math.atan2(e[3]-e[1],e[2]-e[0]);
 c.save(); c.translate(e[2],e[3]); c.rotate(ang);
 if(pass===0){ c.fillStyle=OUT; c.beginPath(); c.ellipse(4,0,13,11,0,0,7); c.fill(); }
 else { c.fillStyle=sk; c.beginPath(); c.ellipse(4,0,10,8.5,0,0,7); c.fill(); c.strokeStyle='rgba(0,0,0,0.25)'; c.lineWidth=1.5; c.beginPath(); c.moveTo(10,-6); c.lineTo(10,6); c.moveTo(6,-7); c.lineTo(6,7); c.stroke(); c.fillStyle=shade(back?shade(C.skin,-28):C.skin,-15); c.beginPath(); c.ellipse(0,-6,5,3,0.3,0,7); c.fill(); }
 c.restore();
}
// risca branca do fato de treino
function stripe(c,x1,y1,x2,y2,back){ c.strokeStyle=back?'#aaa':'#fff'; c.lineWidth=3; c.lineCap='butt'; c.beginPath(); c.moveTo(x1,y1); c.lineTo(x2,y2); c.stroke(); }
export function leg(c,C,hx,hy,k,back,pass){
 const sk=back?shade(C.skin,-28):C.skin, pa=back?shade(C.pants,-30):C.pants, so=back?shade(C.sock,-30):C.sock;
 const bare=!!SKIRT[C.outfit], shorts=!TROUSERS[C.outfit]&&!bare;
 seg(c,hx,hy,k[0],k[1],26,18,shorts||bare?sk:pa,pass);
 const ank=pt(k[0],k[1],k[2],k[3],0.84); seg(c,k[0],k[1],ank[0],ank[1],18,12,shorts||bare?sk:pa,pass,1);
 if(pass===1){
  if(shorts){ const m=pt(hx,hy,k[0],k[1],0.62); seg(c,hx,hy,m[0],m[1],29,23,pa,1,1); if(C.outfit==='futsal'){ c.strokeStyle=back?'#999':'#fff'; c.lineWidth=2; c.beginPath(); c.moveTo(m[0],m[1]-10); c.lineTo(hx,hy); c.stroke(); } }
  const s0=pt(k[0],k[1],k[2],k[3],C.outfit==='futsal'?0.22:0.66); seg(c,s0[0],s0[1],ank[0],ank[1],C.outfit==='futsal'?17:15,12.5,so,1,0);
  if(C.outfit==='futsal'){ const s1=pt(k[0],k[1],k[2],k[3],0.3), s2=pt(k[0],k[1],k[2],k[3],0.38); seg(c,s1[0],s1[1],s2[0],s2[1],17,16.5,back?'#bbb':'#fff',1,0); }
 }
 if(pass===1&&C.outfit==='tuning'){ stripe(c,hx,hy,k[0],k[1],back); stripe(c,k[0],k[1],ank[0],ank[1],back); }
 // sapatilha: roda com a canela (num pontapé o pé acompanha a perna)
 shoe(c,C,k,back,pass);
}
export function shoe(c,C,k,back,pass){
 const x=k[2], y=k[3]; const sh=back?shade(C.shoes,-30):C.shoes;
 let ang=Math.atan2(k[3]-k[1],k[2]-k[0])-Math.PI/2; ang=Math.max(-1.7,Math.min(1.7,ang))*0.85; if(y>-6) ang*=0.25;
 c.save(); c.translate(x,y); c.rotate(ang);
 const body=()=>{ c.beginPath(); c.moveTo(-12,-15); c.quadraticCurveTo(-17,-6,-13,0); c.lineTo(24,0); c.quadraticCurveTo(33,-1,31,-7); c.quadraticCurveTo(28,-13,13,-14); c.lineTo(5,-19); c.lineTo(-8,-19); c.closePath(); };
 if(pass===0){ body(); c.lineWidth=6; c.lineJoin='round'; c.strokeStyle=OUT; c.stroke(); c.fillStyle=OUT; c.fill(); c.restore(); return; }
 body(); c.fillStyle=sh; c.fill();
 c.save(); body(); c.clip();
 c.fillStyle=back?'#9aa0a6':'#f8fafc'; c.fillRect(-20,-5,60,6); // sola
 c.fillStyle=back?'#555':'#2b2f36'; c.fillRect(-20,-1,60,3); // piso
 c.fillStyle=shade(C.shoes,-35); c.beginPath(); c.moveTo(-14,-16); c.lineTo(-4,-16); c.lineTo(-6,-5); c.lineTo(-16,-5); c.fill(); // calcanhar
 c.strokeStyle=back?'rgba(255,255,255,0.35)':'rgba(255,255,255,0.75)'; c.lineWidth=2.5; c.beginPath(); c.moveTo(-4,-7); c.quadraticCurveTo(8,-9,22,-6); c.stroke(); // risca lateral
 c.fillStyle='rgba(255,255,255,0.25)'; c.beginPath(); c.ellipse(22,-9,7,3,0.2,0,7); c.fill(); // biqueira
 c.restore();
 c.strokeStyle=back?'#bbb':'#fff'; c.lineWidth=1.6; for(let i=0;i<3;i++){ c.beginPath(); c.moveTo(-3+i*4.5,-18+i*1.5); c.lineTo(3+i*4.5,-15+i*1.5); c.stroke(); } // atacadores
 c.restore();
}
export function drawBody(c,f,p,G){
 const C=f.C||charC(f.c,fx.CURI);
 const hip=p.hip, sh=[p.sh[0],p.sh[1]];
 const kb=ik(hip[0]-8,hip[1],p.bf[0],p.bf[1],47,46,-1), kf=ik(hip[0]+8,hip[1],p.ff[0],p.ff[1],47,46,-1,p.str);
 const eb=ik(sh[0]-8,sh[1]+8,p.bh[0],p.bh[1],38,35,1,p.str), ef=ik(sh[0]+8,sh[1]+8,p.fh[0],p.fh[1],38,35,1,p.str);
 const im=IMG[C.id]; const hh=C.hh||82, hw=im.naturalWidth? hh*im.naturalWidth/im.naturalHeight : 64;
 const hx=sh[0]+4, hy=sh[1]-hh+6;
 for(let pass=0;pass<2;pass++){
  leg(c,C,hip[0]-8,hip[1],kb,true,pass);
  arm(c,C,sh[0]-8,sh[1]+8,eb,true,pass);
  torso(c,C,hip,sh,pass);
  leg(c,C,hip[0]+8,hip[1],kf,false,pass);
  // pescoço + cabeça
  seg(c,sh[0]+2,sh[1]+4,hx,hy+hh*0.82,17,15,shade(C.skin,-12),pass);
  if(pass===1){
   c.save(); c.translate(hx,hy+hh*0.85); c.rotate(p.hd||0); c.translate(-hx,-(hy+hh*0.85));
   if(im.complete&&im.naturalWidth){ c.shadowColor='rgba(0,0,0,0.35)'; c.shadowBlur=6; c.drawImage(im,hx-hw/2,hy,hw,hh); c.shadowBlur=0; } else { c.fillStyle=C.skin; c.beginPath(); c.arc(hx,hy+hh/2,30,0,7); c.fill(); }
   c.restore();
  }
 if(SKIRT[C.outfit]) skirt(c,C,hip,pass);
  arm(c,C,sh[0]+8,sh[1]+8,ef,false,pass);
 }
 return {ef,ff:[kf[2],kf[3]],hand:[ef[2],ef[3]],bhand:[eb[2],eb[3]]};
}
export function skirt(c,C,hip,pass){ const x=hip[0], y=hip[1], w=C.outfit==='avo'?20:6; // cintura mais subida na bata
 c.beginPath(); c.moveTo(x-24,y-w); c.lineTo(x+24,y-w); c.quadraticCurveTo(x+40,y+30,x+44,y+58); c.quadraticCurveTo(x,y+66,x-44,y+58); c.quadraticCurveTo(x-40,y+30,x-24,y-w); c.closePath();
 if(pass===0){ c.lineWidth=6; c.strokeStyle=OUT; c.stroke(); return; }
 const g=c.createLinearGradient(x-44,0,x+44,0); g.addColorStop(0,shade(C.shirt,-30)); g.addColorStop(0.6,C.shirt); g.addColorStop(1,shade(C.shirt,18)); c.fillStyle=g; c.fill();
 c.strokeStyle='rgba(0,0,0,0.18)'; c.lineWidth=2; for(const k of [-18,0,18]){ c.beginPath(); c.moveTo(x+k*0.5,y); c.lineTo(x+k*1.4,y+58); c.stroke(); }
 c.fillStyle='rgba(255,255,255,0.85)'; for(let i=0;i<7;i++){ c.beginPath(); c.arc(x-30+i*10,y+20+(i%2)*14,2.2,0,7); c.fill(); } }
export function torso(c,C,hip,sh,pass){
 const path=()=>{ c.beginPath(); c.moveTo(hip[0]-22,hip[1]+10); c.quadraticCurveTo(hip[0]-25,(hip[1]+sh[1])/2+6,sh[0]-30,sh[1]+6); c.quadraticCurveTo(sh[0],sh[1]-12,sh[0]+30,sh[1]+6); c.quadraticCurveTo(hip[0]+26,(hip[1]+sh[1])/2+6,hip[0]+22,hip[1]+10); c.closePath(); };
 if(pass===0){ path(); c.lineWidth=6; c.strokeStyle=OUT; c.stroke(); c.fillStyle=OUT; c.fill(); return; }
 const gr=c.createLinearGradient(sh[0]-30,0,sh[0]+30,0); gr.addColorStop(0,shade(C.shirt,-30)); gr.addColorStop(0.55,C.shirt); gr.addColorStop(1,shade(C.shirt,20));
 path(); c.fillStyle=gr; c.fill();
 c.save(); path(); c.clip();
 const mx=(hip[0]+sh[0])/2, my=(hip[1]+sh[1])/2;
 if(C.outfit==='futsal'){ c.fillStyle=C.shirt2; if(C.stripes){ for(let x=-36;x<40;x+=16) c.fillRect(sh[0]+x,sh[1]-20,8,220); c.fillStyle='rgba(0,0,0,0.12)'; c.fillRect(sh[0]-40,sh[1]-20,14,220); } else { c.fillRect(sh[0]-30,sh[1]-10,8,200); c.fillRect(sh[0]+22,sh[1]-10,8,200); }
  c.font='900 26px system-ui'; c.textAlign='center'; c.fillStyle='#fff'; c.strokeStyle=C.stripes?'#0b2a66':'rgba(0,0,0,0.3)'; c.lineWidth=C.stripes?5:2; c.fillStyle=C.stripes?'#ffffff':C.shirt2; c.save(); c.translate(mx+2,my+10); if(c.getTransform().a<0) c.scale(-1,1); c.strokeText(C.num,0,0); c.fillText(C.num,0,0); c.restore();
  c.fillStyle='#fff'; c.beginPath(); c.moveTo(sh[0]-8,sh[1]-4); c.lineTo(sh[0]+2,sh[1]+8); c.lineTo(sh[0]+12,sh[1]-4); c.fill(); }
 if(C.outfit==='tennis'){ c.fillStyle=C.acc; c.fillRect(sh[0]-32,sh[1]+30,70,5); c.fillStyle=C.shirt2; c.fillRect(sh[0]-32,sh[1]+35,70,5);
  c.fillStyle='#e8e8e2'; c.beginPath(); c.moveTo(sh[0]-12,sh[1]-6); c.lineTo(sh[0]+2,sh[1]+12); c.lineTo(sh[0]+16,sh[1]-6); c.lineTo(sh[0]+10,sh[1]+2); c.lineTo(sh[0]+2,sh[1]+4); c.lineTo(sh[0]-6,sh[1]+2); c.closePath(); c.fill(); c.strokeStyle='#bbb'; c.lineWidth=1; c.stroke();
  c.fillStyle=C.acc; c.fillRect(sh[0]+12,sh[1]+14,9,6); c.fillStyle=C.shirt2; c.fillRect(sh[0]+12,sh[1]+20,9,6); }
 if(C.outfit==='chef'){ // hoodie + avental
  c.fillStyle=shade(C.shirt,-18); c.beginPath(); c.ellipse(sh[0]+2,sh[1]+2,22,10,0,0,7); c.fill();
  c.fillStyle=C.acc; c.beginPath(); c.moveTo(sh[0]-14,sh[1]+16); c.lineTo(sh[0]+18,sh[1]+16); c.lineTo(hip[0]+22,hip[1]+12); c.lineTo(hip[0]-18,hip[1]+12); c.closePath(); c.fill();
  c.strokeStyle='rgba(0,0,0,0.15)'; c.lineWidth=1.5; c.stroke(); c.strokeStyle='#c33'; c.lineWidth=2; c.beginPath(); c.moveTo(sh[0]-14,sh[1]+16); c.lineTo(sh[0]-6,sh[1]); c.moveTo(sh[0]+18,sh[1]+16); c.lineTo(sh[0]+10,sh[1]); c.stroke();
  c.font='bold 13px ui-monospace,Consolas,monospace'; c.textAlign='center'; c.fillStyle='#1f2a44'; c.save(); c.translate(mx+2,my+8); if(c.getTransform().a<0) c.scale(-1,1); c.fillText('</>',0,0); c.restore(); }
 if(C.outfit==='vet'){ // farda (scrubs) + estetoscópio
  c.fillStyle=shade(C.shirt,-40); c.beginPath(); c.moveTo(sh[0]-12,sh[1]-2); c.lineTo(sh[0]+2,sh[1]+22); c.lineTo(sh[0]+16,sh[1]-2); c.closePath(); c.fill();
  c.fillStyle=C.shirt2; c.fillRect(sh[0]-24,sh[1]+30,18,16); c.fillStyle='#1d4ed8'; c.fillRect(sh[0]-20,sh[1]+24,3,14);
  c.strokeStyle='#2b2f36'; c.lineWidth=3; c.beginPath(); c.moveTo(sh[0]-14,sh[1]-2); c.quadraticCurveTo(sh[0]-16,sh[1]+40,sh[0]+4,sh[1]+46); c.quadraticCurveTo(sh[0]+20,sh[1]+40,sh[0]+16,sh[1]-2); c.stroke();
  c.fillStyle=C.acc; c.beginPath(); c.ellipse(sh[0]+4,sh[1]+48,6,6,0,0,7); c.fill(); c.strokeStyle='#555'; c.lineWidth=1.5; c.stroke(); }
 if(C.outfit==='dress'){ c.fillStyle=C.skin; c.beginPath(); c.moveTo(sh[0]-14,sh[1]-4); c.quadraticCurveTo(sh[0]+2,sh[1]+20,sh[0]+18,sh[1]-4); c.fill(); c.fillStyle=C.shirt2; c.fillRect(hip[0]-24,hip[1]-14,50,6); }
 if(C.outfit==='casual'){ c.strokeStyle='#c9a227'; c.lineWidth=1.5; c.beginPath(); c.moveTo(sh[0]-10,sh[1]); c.quadraticCurveTo(sh[0]+2,sh[1]+26,sh[0]+14,sh[1]); c.stroke(); c.fillStyle='#c9a227'; c.beginPath(); c.ellipse(sh[0]+2,sh[1]+20,3,4,0,0,7); c.fill(); }
 if(C.outfit==='avo'){ // bata às flores e casaco de malha aberto
  for(let i=0;i<14;i++){ const x=hip[0]-22+(i%4)*15, y=sh[1]+4+Math.floor(i/4)*20+(i%2)*8; c.fillStyle='#ffd9ec'; for(const [a,b] of [[-3,0],[3,0],[0,-3],[0,3]]){ c.beginPath(); c.arc(x+a,y+b,2.6,0,7); c.fill(); } c.fillStyle='#ffd23a'; c.beginPath(); c.arc(x,y,1.8,0,7); c.fill(); }
  c.fillStyle=C.shirt2; c.beginPath(); c.moveTo(sh[0]-34,sh[1]-14); c.lineTo(sh[0]-8,sh[1]-10); c.lineTo(hip[0]-8,hip[1]+14); c.lineTo(hip[0]-34,hip[1]+14); c.fill(); c.beginPath(); c.moveTo(sh[0]+34,sh[1]-14); c.lineTo(sh[0]+14,sh[1]-10); c.lineTo(hip[0]+18,hip[1]+14); c.lineTo(hip[0]+34,hip[1]+14); c.fill();
  c.fillStyle='#fff'; for(let i=0;i<7;i++){ const a=-0.2+i*0.58; c.beginPath(); c.arc(sh[0]+3+Math.cos(a)*14,sh[1]-1+Math.sin(a)*10,3,0,7); c.fill(); } }
 if(C.outfit==='tuning'){ c.fillStyle='#fff'; c.fillRect(sh[0]-34,sh[1]+22,72,5); c.fillStyle=C.pants; c.fillRect(sh[0]-34,sh[1]+27,72,8);
  c.fillStyle='#f4f4f4'; c.beginPath(); c.moveTo(sh[0]-10,sh[1]-6); c.lineTo(sh[0]+3,sh[1]+26); c.lineTo(sh[0]+16,sh[1]-6); c.fill(); c.strokeStyle='rgba(0,0,0,.35)'; c.lineWidth=2; c.beginPath(); c.moveTo(sh[0]+3,sh[1]+26); c.lineTo(hip[0]+4,hip[1]+8); c.stroke();
  c.strokeStyle='#7d5f12'; c.lineWidth=6; c.beginPath(); c.moveTo(sh[0]-11,sh[1]-4); c.quadraticCurveTo(sh[0]+3,sh[1]+36,sh[0]+17,sh[1]-4); c.stroke(); c.strokeStyle=C.acc; c.lineWidth=3.5; c.stroke(); c.fillStyle=C.acc; c.beginPath(); c.arc(sh[0]+3,sh[1]+20,7,0,7); c.fill(); c.strokeStyle='#7d5f12'; c.lineWidth=1.5; c.stroke(); }
 if(C.outfit==='inspetor'){ c.fillStyle='#e9eef7'; c.beginPath(); c.moveTo(sh[0]-11,sh[1]-6); c.lineTo(sh[0]+4,sh[1]+30); c.lineTo(sh[0]+18,sh[1]-6); c.fill(); c.fillStyle='#b3263b'; c.beginPath(); c.moveTo(sh[0],sh[1]-3); c.lineTo(sh[0]+8,sh[1]-3); c.lineTo(sh[0]+8,sh[1]+16); c.lineTo(sh[0]+4,sh[1]+27); c.lineTo(sh[0],sh[1]+16); c.fill();
  c.strokeStyle=C.shirt2; c.lineWidth=2; c.beginPath(); c.moveTo(sh[0]+4,sh[1]+30); c.lineTo(hip[0]+4,hip[1]+8); c.stroke(); c.fillStyle=C.acc; for(const k of [38,50]){ c.beginPath(); c.arc(sh[0]+9,sh[1]+k,2.4,0,7); c.fill(); } c.beginPath(); c.moveTo(sh[0]-22,sh[1]+14); c.lineTo(sh[0]-10,sh[1]+14); c.lineTo(sh[0]-11,sh[1]+24); c.lineTo(sh[0]-16,sh[1]+29); c.lineTo(sh[0]-21,sh[1]+24); c.fill();
  c.strokeStyle='#15161b'; c.lineWidth=5; c.beginPath(); c.moveTo(sh[0]+26,sh[1]-4); c.lineTo(hip[0]-24,hip[1]+2); c.stroke(); }
 if(C.outfit==='influ'){ c.fillStyle=shade(C.shirt,-22); c.beginPath(); c.ellipse(sh[0]+3,sh[1]+1,21,10,0,0,7); c.fill(); c.strokeStyle='#fff'; c.lineWidth=2; c.beginPath(); c.moveTo(sh[0]-4,sh[1]+8); c.lineTo(sh[0]-6,sh[1]+26); c.moveTo(sh[0]+10,sh[1]+8); c.lineTo(sh[0]+12,sh[1]+24); c.stroke();
  c.fillStyle=C.acc; c.save(); c.translate(mx+3,my+6); c.beginPath(); c.moveTo(0,10); c.bezierCurveTo(-16,-2,-8,-13,0,-4); c.bezierCurveTo(8,-13,16,-2,0,10); c.fill(); c.restore(); c.strokeStyle='rgba(0,0,0,.2)'; c.lineWidth=2; c.beginPath(); c.moveTo(hip[0]-14,hip[1]+2); c.lineTo(hip[0]-9,hip[1]-14); c.lineTo(hip[0]+15,hip[1]-14); c.lineTo(hip[0]+20,hip[1]+2); c.stroke(); }
 // sombra de dobras
 c.fillStyle='rgba(0,0,0,0.12)'; c.beginPath(); c.ellipse(hip[0]-6,hip[1]-6,18,6,0,0,7); c.fill();
 c.restore();
 // cinto/cós
 c.fillStyle=shade(C.pants,-35); c.beginPath(); c.moveTo(hip[0]-22,hip[1]+4); c.lineTo(hip[0]+22,hip[1]+4); c.lineTo(hip[0]+23,hip[1]+12); c.lineTo(hip[0]-23,hip[1]+12); c.fill();
}
