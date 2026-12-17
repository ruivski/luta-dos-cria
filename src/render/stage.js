// Cenário: rua, prédios, público e luzes.
import { H, SW, W, WALL } from '../game/constants.js';
import { GYS, cam, ctx, fx, prng, shade } from './core.js';
import { app } from '../app/state.js';
import { drawStage2 } from './stages2.js';

export const STAGES=[{id:'rua',name:'Rua à noite'},{id:'escola',name:'Sala de aula'},{id:'parque',name:'Parque de dia'}];

// ===================== CENÁRIO =====================
export let LAY=null, calcadaPat=null;
export function mk(w,h){ const c=document.createElement('canvas'); c.width=w; c.height=h; return c; }
export function buildStage(){
 const R=prng(77);
 LAY={};
 // céu
 let c=mk(W,H), g=c.getContext('2d');
 let gr=g.createLinearGradient(0,0,0,H); gr.addColorStop(0,'#140c2e'); gr.addColorStop(0.35,'#3d1f58'); gr.addColorStop(0.62,'#b8465a'); gr.addColorStop(0.8,'#f08a4b'); gr.addColorStop(1,'#ffc46b');
 g.fillStyle=gr; g.fillRect(0,0,W,H);
 for(let i=0;i<90;i++){ g.fillStyle=`rgba(255,255,255,${0.2+R()*0.6})`; g.fillRect(R()*W,R()*H*0.35,1.5,1.5); }
 const sx=W*0.62, sy=H*0.56; gr=g.createRadialGradient(sx,sy,10,sx,sy,260); gr.addColorStop(0,'rgba(255,230,160,0.95)'); gr.addColorStop(0.2,'rgba(255,170,90,0.5)'); gr.addColorStop(1,'rgba(255,120,80,0)');
 g.fillStyle=gr; g.fillRect(0,0,W,H); g.fillStyle='#ffe7a8'; g.beginPath(); g.arc(sx,sy,46,0,7); g.fill();
 for(let i=0;i<7;i++){ g.fillStyle=`rgba(${120+R()*60|0},${50+R()*40|0},${90+R()*40|0},0.45)`; const y=80+R()*240; g.beginPath(); g.ellipse(R()*W,y,120+R()*200,8+R()*14,0,0,7); g.fill(); }
 LAY.sky=c;
 // colinas com casas (longe)
 c=mk(1900,420); g=c.getContext('2d');
 const hill=(base,amp,col,win)=>{ g.fillStyle=col; g.beginPath(); g.moveTo(0,420); for(let x=0;x<=1900;x+=20){ g.lineTo(x,base-amp*Math.sin(x/260+base)-amp*0.5*Math.sin(x/97)); } g.lineTo(1900,420); g.fill();
  for(let x=0;x<1900;x+=14+R()*10){ const y=base-amp*Math.sin(x/260+base)-amp*0.5*Math.sin(x/97); const hh=10+R()*22, ww=10+R()*14; g.fillStyle=col; g.fillRect(x,y-hh,ww,hh+30); if(win) for(let k=0;k<2;k++) if(R()<0.5){ g.fillStyle=`rgba(255,${200+R()*40|0},120,${0.5+R()*0.5})`; g.fillRect(x+2+R()*(ww-5),y-hh+3+R()*(hh-6),2.5,3); } } };
 hill(260,40,'#4a2350',true); hill(320,30,'#3a1a44',true);
 g.fillStyle='#2e1438'; g.fillRect(1180,150,26,140); g.beginPath(); g.moveTo(1172,150); g.lineTo(1193,110); g.lineTo(1214,150); g.fill(); // torre
 LAY.hills=c;
 // prédios (meio)
 c=mk(2600,560); g=c.getContext('2d');
 const cols=['#e7b74f','#e48f82','#f1e6d0','#7fa6c9','#e8d27a','#c9796b','#9fc0a8','#f0c39a'];
 let x=0; let k=0;
 while(x<2600){
  const w=170+R()*110|0, h=300+R()*170|0, col=cols[(k*3+5)%cols.length]; k++;
  const top=560-h;
  g.fillStyle=col; g.fillRect(x,top,w,h);
  if(k%3===1){ // azulejo
    for(let ty=top+6;ty<560;ty+=12) for(let tx=x+2;tx<x+w-2;tx+=12){ g.fillStyle=((tx/12|0)+(ty/12|0))%2?'rgba(40,80,160,0.35)':'rgba(255,255,255,0.18)'; g.fillRect(tx,ty,11,11); g.strokeStyle='rgba(30,60,140,0.35)'; g.lineWidth=1; g.beginPath(); g.arc(tx+5.5,ty+5.5,3,0,7); g.stroke(); }
  }
  g.fillStyle='rgba(0,0,0,0.18)'; g.fillRect(x+w-8,top,8,h);
  g.fillStyle=shade(col,-50); g.fillRect(x-4,top-10,w+8,12); // cornija
  g.fillStyle='#8a3d2a'; g.beginPath(); g.moveTo(x-6,top-10); g.lineTo(x+w/2,top-34-R()*10); g.lineTo(x+w+6,top-10); g.fill(); // telhado
  const nx=Math.max(2,(w/56)|0), ny=Math.max(3,(h/80)|0);
  for(let i=0;i<nx;i++) for(let j=0;j<ny-1;j++){
   const wx=x+16+i*((w-32)/nx)+((w-32)/nx-26)/2, wy=top+24+j*76;
   const lit=R()<0.45;
   g.fillStyle=lit?'#ffd88a':'#2b2238'; g.fillRect(wx,wy,26,42);
   if(lit){ g.fillStyle='rgba(255,220,140,0.25)'; g.fillRect(wx-6,wy-6,38,54); }
   g.fillStyle='#2f6b45'; g.fillRect(wx-8,wy,7,42); g.fillRect(wx+27,wy,7,42); // portadas
   g.fillStyle='#f4f0e6'; g.fillRect(wx-3,wy-4,32,4);
   if(j>0&&R()<0.4){ g.strokeStyle='#222'; g.lineWidth=2; g.strokeRect(wx-6,wy+30,38,14); for(let b=0;b<6;b++){ g.beginPath(); g.moveTo(wx-6+b*7.6,wy+30); g.lineTo(wx-6+b*7.6,wy+44); g.stroke(); } }
  }
  // roupa estendida
  if(R()<0.5){ const ly=top+60+R()*120; g.strokeStyle='#333'; g.lineWidth=1; g.beginPath(); g.moveTo(x+10,ly); g.quadraticCurveTo(x+w/2,ly+10,x+w-10,ly); g.stroke(); for(let i=0;i<5;i++){ g.fillStyle=['#e33','#fff','#36c','#fc3','#3a3'][(i+k)%5]; g.fillRect(x+20+i*(w-40)/5,ly+3,14,18+R()*8); } }
  // porta
  g.fillStyle='#4a2b1c'; g.fillRect(x+w/2-18,560-70,36,70); g.fillStyle='rgba(255,200,120,0.4)'; g.fillRect(x+w/2-14,560-66,28,20);
  x+=w+2;
 }
 // café
 const cx=1180; g.fillStyle='#f3ead8'; g.fillRect(cx,330,300,230);
 for(let i=0;i<10;i++){ g.fillStyle=i%2?'#c8352c':'#f7f2e8'; g.beginPath(); g.moveTo(cx-10+i*32,400); g.lineTo(cx+22+i*32,400); g.lineTo(cx+26+i*32,440); g.lineTo(cx-6+i*32,440); g.fill(); }
 g.fillStyle='#2a1a12'; g.fillRect(cx+20,445,260,115); g.fillStyle='rgba(255,200,110,0.85)'; g.fillRect(cx+30,455,110,70); g.fillRect(cx+160,455,110,70);
 g.fillStyle='rgba(0,0,0,0.35)'; for(let i=0;i<4;i++) g.fillRect(cx+40+i*60,495,18,30);
 LAY.cafeX=cx; LAY.bld=c;
 // padrão de calçada portuguesa (ondas)
 const t=mk(160,80); g=t.getContext('2d'); g.fillStyle='#d9d2c3'; g.fillRect(0,0,160,80);
 for(let yy=0;yy<80;yy+=5) for(let xx=0;xx<160;xx+=5){ const wave=Math.sin(xx/160*Math.PI*2)*14; const band=((yy-wave+80)%40); const dark=band<14; g.fillStyle=dark?`rgb(${38+((xx*7+yy*3)%18)},${36+((xx*5)%16)},${40})`:`rgb(${214+((xx*3+yy)%30)},${206+((yy*7)%28)},${190+((xx)%24)})`; g.fillRect(xx+0.5,yy+0.5,4.2,4.2); }
 calcadaPat=ctx.createPattern(t,'repeat');
}

export function drawStage(G){
 if(drawStage2(app.stage)) return;
 const z=cam.z, dxw=cam.x-SW/2;
 ctx.setTransform(1,0,0,1,0,0);
 ctx.drawImage(LAY.sky,-dxw*0.02*z-20,0,W+40,H);
 const horizon=GYS-(cam.y*z*0.3);
 // colinas
 let s=0.9+(z-1.3)*0.15; let lw=LAY.hills.width*s, lh=LAY.hills.height*s;
 ctx.drawImage(LAY.hills,W/2-lw/2-dxw*0.15*z,horizon-lh-70*s+40,lw,lh);
 // prédios
 s=0.82+(z-1.3)*0.45; lw=LAY.bld.width*s; lh=LAY.bld.height*s;
 const bx=W/2-lw/2-dxw*0.45*z, by=horizon-lh-34*s;
 ctx.drawImage(LAY.bld,bx,by,lw,lh);
 // neon do café
 const t=performance.now()/1000;
 const nx=bx+(LAY.cafeX+150)*s, ny=by+360*s;
 const fl=(Math.sin(t*23)>0.93||Math.sin(t*3.1)>0.98)?0.35:1;
 ctx.save(); ctx.globalAlpha=fl; ctx.font=`900 ${34*s}px system-ui,Arial`; ctx.textAlign='center'; ctx.shadowColor='#ff4fd8'; ctx.shadowBlur=22*s; ctx.fillStyle='#ffd1f5'; ctx.fillText('CAFÉ CRIA',nx,ny); ctx.shadowBlur=0; ctx.restore();
 // fios de luzes
 const ls=0.9+(z-1.3)*0.6;
 for(let r=0;r<2;r++){
  const ox=-dxw*0.6*z, y0=horizon-430*ls+r*60*ls;
  ctx.strokeStyle='rgba(20,10,20,0.8)'; ctx.lineWidth=1.5; ctx.beginPath();
  for(let i=-1;i<=8;i++){ const x0=ox+i*260*ls-200, x1=x0+260*ls; ctx.moveTo(x0,y0); ctx.quadraticCurveTo((x0+x1)/2,y0+60*ls,x1,y0); }
  ctx.stroke();
  for(let i=-1;i<=8;i++) for(let j=1;j<8;j++){ const x0=ox+i*260*ls-200, u=j/8; const xx=x0+u*260*ls, yy=y0+2*u*(1-u)*60*ls;
   const on=0.6+0.4*Math.sin(t*2+i*1.7+j*2.3+r); ctx.fillStyle=`rgba(255,${210+j*5},${120+r*60},${on})`; ctx.beginPath(); ctx.arc(xx,yy+4,3.2*ls,0,7); ctx.fill();
   ctx.fillStyle=`rgba(255,200,120,${on*0.18})`; ctx.beginPath(); ctx.arc(xx,yy+4,10*ls,0,7); ctx.fill(); }
 }
 // multidão
 drawCrowd(horizon,z,dxw);
 // chão (mundo)
 setWorld();
 ctx.fillStyle=calcadaPat; ctx.fillRect(-600,0,SW+1200,400);
 let gr=ctx.createLinearGradient(0,0,0,120); gr.addColorStop(0,'rgba(60,20,40,0.55)'); gr.addColorStop(0.4,'rgba(40,15,30,0.15)'); gr.addColorStop(1,'rgba(10,5,15,0.5)');
 ctx.fillStyle=gr; ctx.fillRect(-600,0,SW+1200,400);
 ctx.fillStyle='#6d5a52'; ctx.fillRect(-600,-6,SW+1200,8);
 // candeeiros (mundo)
 for(const lx of [-40,520,980,1540]){ drawLamp(lx,t); }
 // paredes laterais (limites)
 ctx.fillStyle='rgba(0,0,0,0.25)'; ctx.fillRect(-600,-600,600+WALL-30,700); ctx.fillRect(SW-WALL+30,-600,600,700);
}
export function drawLamp(x,t){
 ctx.fillStyle='#1d1820'; ctx.fillRect(x-5,-330,10,330); ctx.fillRect(x-14,-12,28,12);
 ctx.beginPath(); ctx.moveTo(x,-330); ctx.quadraticCurveTo(x+10,-360,x+40,-352); ctx.lineWidth=6; ctx.strokeStyle='#1d1820'; ctx.stroke();
 ctx.fillStyle='#1d1820'; ctx.beginPath(); ctx.moveTo(x+28,-354); ctx.lineTo(x+52,-354); ctx.lineTo(x+46,-336); ctx.lineTo(x+34,-336); ctx.fill();
 const gr=ctx.createRadialGradient(x+40,-334,4,x+40,-334,120); gr.addColorStop(0,'rgba(255,220,150,0.9)'); gr.addColorStop(0.15,'rgba(255,190,110,0.35)'); gr.addColorStop(1,'rgba(255,150,80,0)');
 ctx.fillStyle=gr; ctx.beginPath(); ctx.arc(x+40,-334,120,0,7); ctx.fill();
 const g2=ctx.createRadialGradient(x+40,0,4,x+40,0,140); g2.addColorStop(0,'rgba(255,210,140,0.3)'); g2.addColorStop(1,'rgba(255,190,110,0)');
 ctx.fillStyle=g2; ctx.beginPath(); ctx.ellipse(x+40,4,150,36,0,0,7); ctx.fill();
}
export const CROWD=(()=>{ const R=prng(9); const a=[]; for(let i=0;i<70;i++) a.push({x:i*34+R()*20-300,h:58+R()*28,w:24+R()*10,c:R(),ph:R()*6,ph2:R()*6,phone:R()<0.15,arm:R()<0.4}); return a; })();
export function drawCrowd(horizon,z,dxw){
 const t=performance.now()/1000, s=0.95+(z-1.3)*0.8, ox=W/2-dxw*0.8*z-1200*s;
 fx.crowdHype*=0.985;
 ctx.fillStyle='#120a18';
 const by=horizon+6;
 for(const p of CROWD){
  const jump=Math.max(0,Math.sin(t*(4+fx.crowdHype*6)+p.ph))*(2+fx.crowdHype*10)*s;
  const x=ox+p.x*s*1.0, y=by-jump;
  const sh=p.c<0.33?'#1d1226':p.c<0.66?'#25162c':'#170e1f';
  ctx.fillStyle=sh;
  ctx.beginPath(); ctx.ellipse(x,y-p.h*s*0.45,p.w*s*0.55,p.h*s*0.5,0,0,7); ctx.fill();
  ctx.beginPath(); ctx.arc(x,y-p.h*s-6*s,10*s,0,7); ctx.fill();
  if(p.arm&&fx.crowdHype>0.15){ ctx.strokeStyle=sh; ctx.lineWidth=6*s; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(x+6*s,y-p.h*s*0.8); ctx.lineTo(x+14*s,y-p.h*s-26*s-Math.sin(t*10+p.ph2)*6*s); ctx.stroke(); }
  if(p.phone&&Math.sin(t*0.7+p.ph*3)>0.96){ ctx.fillStyle='rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.arc(x+10*s,y-p.h*s-20*s,5*s,0,7); ctx.fill(); ctx.fillStyle='rgba(255,255,255,0.15)'; ctx.beginPath(); ctx.arc(x+10*s,y-p.h*s-20*s,22*s,0,7); ctx.fill(); ctx.fillStyle=sh; }
 }
 // grade
 ctx.fillStyle='rgba(30,20,30,0.9)'; ctx.fillRect(0,by-34*s,W,5*s);
 for(let x=((ox%40)+40)%40;x<W;x+=40*s){ ctx.fillRect(x,by-34*s,3*s,34*s); }
}
export function setWorld(){ ctx.setTransform(cam.z,0,0,cam.z,W/2-cam.x*cam.z+cam.shx,GYS-cam.y*cam.z+cam.shy); }

// Miniatura de um mapa (para o menu): desenha o cenário verdadeiro no canvas principal,
// copia para um canvas pequeno e devolve o dataURL. O canvas principal é redesenhado no frame seguinte.
const THUMBS={};
export function stageThumb(id,tw=320,th=150){
 if(THUMBS[id]) return THUMBS[id];
 if(!LAY) buildStage();
 const keep=app.stage, kc={...cam};
 try{
  app.stage=id; cam.x=SW/2; cam.z=1.05; cam.y=0; cam.shx=cam.shy=0;
  ctx.save(); drawStage({}); ctx.restore(); ctx.setTransform(1,0,0,1,0,0);
  const c=mk(tw,th), g=c.getContext('2d');
  // recorte centrado um pouco abaixo do meio (chão + cenário onde se luta)
  const sw=W, sh=W*th/tw, sy=Math.max(0,Math.min(H-sh,GYS-sh*0.78));
  g.drawImage(ctx.canvas,0,sy,sw,sh,0,0,tw,th);
  THUMBS[id]=c.toDataURL('image/jpeg',0.85);
 }catch(e){ THUMBS[id]=null; }
 app.stage=keep; Object.assign(cam,kc);
 return THUMBS[id];
}
