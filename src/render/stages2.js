// Mapas extra: sala de aula e parque de dia. Só visual (não mexe na simulação).
import { H, SW, W, WALL } from '../game/constants.js';
import { GYS, cam, ctx, fx, prng, shade } from './core.js';
import { mk, setWorld } from './stage.js';

const L={};

// ---------- SALA DE AULA ----------
function buildEscola(){
 const R=prng(31), o={};
 // parede de fundo (ecrã)
 let c=mk(W,H), g=c.getContext('2d');
 g.fillStyle='#efe4c8'; g.fillRect(0,0,W,H);
 g.fillStyle='#d9ccab'; for(let y=0;y<H;y+=4) if(R()<0.3) g.fillRect(0,y,W,1);
 g.fillStyle='#3d3a45'; g.fillRect(0,0,W,46); // teto
 for(let x=60;x<W;x+=300){ g.fillStyle='#fffbe8'; g.fillRect(x,40,200,12); const gr=g.createLinearGradient(0,52,0,260); gr.addColorStop(0,'rgba(255,252,220,0.45)'); gr.addColorStop(1,'rgba(255,252,220,0)'); g.fillStyle=gr; g.beginPath(); g.moveTo(x,52); g.lineTo(x+200,52); g.lineTo(x+260,260); g.lineTo(x-60,260); g.fill(); }
 o.wall=c;
 // parede do meio: quadro, janelas, relógio, cartazes
 c=mk(2400,560); g=c.getContext('2d');
 g.fillStyle='#e8dcbc'; g.fillRect(0,0,2400,560);
 g.fillStyle='#5f8f6e'; g.fillRect(0,400,2400,160); g.fillStyle='#4a7357'; g.fillRect(0,396,2400,8); // lambrim
 // janelas
 for(const wx of [80,420,1780,2120]){
  const gr=g.createLinearGradient(0,90,0,330); gr.addColorStop(0,'#7cc4ff'); gr.addColorStop(1,'#d8f0ff'); g.fillStyle='#f6f2e6'; g.fillRect(wx-10,80,240,260); g.fillStyle=gr; g.fillRect(wx,90,220,240);
  g.fillStyle='#3f8f3f'; for(let i=0;i<6;i++){ g.beginPath(); g.arc(wx+20+i*40,320-R()*30,30+R()*16,0,7); g.fill(); }
  g.fillStyle='#ffffff'; g.beginPath(); g.ellipse(wx+70,140,40,12,0,0,7); g.ellipse(wx+150,170,30,9,0,0,7); g.fill();
  g.fillStyle='#f6f2e6'; g.fillRect(wx+106,90,8,240); g.fillRect(wx,206,220,8);
  g.fillStyle='rgba(255,255,255,0.25)'; g.beginPath(); g.moveTo(wx+20,90); g.lineTo(wx+60,90); g.lineTo(wx+10,200); g.lineTo(wx,200); g.fill();
 }
 // quadro
 const qx=800, qy=90, qw=820, qh=270;
 g.fillStyle='#8a5a2b'; g.fillRect(qx-16,qy-16,qw+32,qh+32); g.fillStyle='#24483a'; g.fillRect(qx,qy,qw,qh);
 g.fillStyle='rgba(255,255,255,0.05)'; for(let i=0;i<14;i++){ g.beginPath(); g.ellipse(qx+R()*qw,qy+R()*qh,60+R()*80,14,R()*3,0,7); g.fill(); }
 g.fillStyle='#8a5a2b'; g.fillRect(qx-20,qy+qh+12,qw+40,10); g.fillStyle='#fff'; g.fillRect(qx+80,qy+qh+6,24,6); g.fillStyle='#ffd23a'; g.fillRect(qx+120,qy+qh+6,20,6);
 // desenho a giz: professora de matemática contra professor de físico-química
 const ch='rgba(245,245,235,0.9)'; g.strokeStyle=ch; g.fillStyle=ch; g.lineWidth=5; g.lineCap='round'; g.lineJoin='round';
 const ln=(pts)=>{ g.beginPath(); g.moveTo(pts[0],pts[1]); for(let i=2;i<pts.length;i+=2) g.lineTo(pts[i],pts[i+1]); g.stroke(); };
 // ela (esquerda): cabelo comprido, saia, a dar um pontapé, régua na mão
 const ax=qx+230, ay=qy+70;
 g.beginPath(); g.arc(ax,ay,24,0,7); g.stroke();
 ln([ax-22,ay-6, ax-30,ay+34]); ln([ax+22,ay-6, ax+28,ay+30]); ln([ax-24,ay-16, ax,ay-26, ax+24,ay-16]); // cabelo
 g.beginPath(); g.arc(ax-8,ay-2,2.5,0,7); g.arc(ax+8,ay-2,2.5,0,7); g.fill(); ln([ax-8,ay+10, ax,ay+14, ax+8,ay+10]);
 ln([ax,ay+24, ax,ay+90]); ln([ax-26,ay+130, ax,ay+90, ax+26,ay+130, ax-26,ay+130]); // saia
 ln([ax,ay+44, ax+52,ay+30]); ln([ax,ay+44, ax-36,ay+66]); // braços
 ln([ax+52,ay+30, ax+96,ay-4]); g.lineWidth=3; for(let k=1;k<5;k++){ const ux=ax+52+k*9, uy=ay+30-k*7; ln([ux,uy, ux+4,uy+5]); } g.lineWidth=5; // régua
 ln([ax-10,ay+130, ax-14,ay+176]); ln([ax+10,ay+130, ax+66,ay+112]); // pernas (pontapé)
 g.font='700 26px "Comic Sans MS",system-ui'; g.textAlign='left'; g.fillText('π  √  ∑',ax-60,ay+212-170);
 // ele (direita): óculos, careca com risca, bata, balão de laboratório
 const bx2=qx+qw-230, by2=qy+70;
 g.beginPath(); g.arc(bx2,by2,24,0,7); g.stroke();
 g.beginPath(); g.arc(bx2-9,by2-2,7,0,7); g.arc(bx2+9,by2-2,7,0,7); g.stroke(); ln([bx2-2,by2-2, bx2+2,by2-2]);
 ln([bx2-8,by2+12, bx2+8,by2+12]); ln([bx2-20,by2-14, bx2-6,by2-22, bx2+8,by2-22, bx2+20,by2-14]);
 ln([bx2,by2+24, bx2,by2+100]); ln([bx2-22,by2+30, bx2-24,by2+104]); ln([bx2+22,by2+30, bx2+24,by2+104]); // bata
 ln([bx2,by2+44, bx2-56,by2+26]); ln([bx2,by2+44, bx2+34,by2+70]);
 ln([bx2-56,by2+26, bx2-70,by2+4]); g.beginPath(); g.moveTo(bx2-76,by2-4); g.lineTo(bx2-66,by2-4); g.lineTo(bx2-58,by2+20); g.lineTo(bx2-86,by2+20); g.closePath(); g.stroke(); // balão
 g.lineWidth=3; for(let k=0;k<3;k++){ g.beginPath(); g.arc(bx2-72+k*6,by2-16-k*12,4+k,0,7); g.stroke(); } g.lineWidth=5;
 ln([bx2,by2+100, bx2-20,by2+176]); ln([bx2,by2+100, bx2+22,by2+176]);
 // POW no meio
 const mx=(ax+bx2)/2, my=qy+120; g.beginPath(); for(let k=0;k<16;k++){ const r=k%2?26:56, an=k/16*Math.PI*2; g.lineTo(mx+Math.cos(an)*r*1.3,my+Math.sin(an)*r); } g.closePath(); g.stroke();
 g.font='900 34px "Comic Sans MS",system-ui'; g.textAlign='center'; g.fillText('POW!',mx,my+12);
 // nomes
 g.font='700 30px "Comic Sans MS",system-ui'; g.fillText('MARTINHA',ax,qy+qh-14); g.fillText('HERNANI',bx2,qy+qh-14);
 g.textAlign='left';
 // relógio
 g.fillStyle='#fff'; g.strokeStyle='#333'; g.lineWidth=6; g.beginPath(); g.arc(1210,50,0,0,7); g.arc(700,60,0,0,7);
 g.beginPath(); g.arc(1700,60,34,0,7); g.fill(); g.stroke(); g.lineWidth=4; g.beginPath(); g.moveTo(1700,60); g.lineTo(1700,36); g.moveTo(1700,60); g.lineTo(1718,66); g.stroke();
 // cartazes
 const poster=(x,y,w,h,col,txt)=>{ g.fillStyle=col; g.fillRect(x,y,w,h); g.fillStyle='rgba(0,0,0,0.15)'; g.fillRect(x+w-5,y,5,h); g.fillStyle='#c33'; g.beginPath(); g.arc(x+w/2,y+6,4,0,7); g.fill(); g.fillStyle='#222'; g.font='800 16px system-ui'; g.textAlign='center'; txt.split('\n').forEach((t,i)=>g.fillText(t,x+w/2,y+32+i*20)); g.textAlign='left'; };
 poster(690,140,90,120,'#ffe08a','TABUADA\n2×2=4\n3×3=9');
 poster(1650,130,100,110,'#bde3ff','SILÊNCIO\nPOR\nFAVOR');
 poster(330,360,0,0,'#fff','');
 // estante + cacifos
 g.fillStyle='#7a4a24'; g.fillRect(1180,0,0,0);
 for(let i=0;i<8;i++){ g.fillStyle=i%2?'#4a78b8':'#3f6aa6'; g.fillRect(i*58+40,410,54,150); g.fillStyle='#2b4a7a'; g.fillRect(i*58+50,440,34,4); g.fillRect(i*58+50,450,34,4); }
 for(let i=0;i<8;i++){ g.fillStyle=i%2?'#c85a4a':'#b84c3e'; g.fillRect(1900+i*58,410,54,150); g.fillStyle='#7a2b22'; g.fillRect(1910+i*58,440,34,4); g.fillRect(1910+i*58,450,34,4); }
 o.mid=c;
 // soalho em tacos
 const t=mk(120,60); g=t.getContext('2d');
 for(let y=0;y<60;y+=15) for(let x=-((y/15)%2)*30;x<120;x+=60){ const v=R()*22|0; g.fillStyle=`rgb(${176+v},${122+v},${72+v/2})`; g.fillRect(x,y,59,14); g.fillStyle='rgba(80,40,10,0.25)'; g.fillRect(x,y+14,60,1); g.fillRect(x+59,y,1,15); }
 o.floor=ctx.createPattern(t,'repeat');
 L.escola=o;
}
function drawEscola(){
 const o=L.escola, z=cam.z, dxw=cam.x-SW/2;
 ctx.setTransform(1,0,0,1,0,0);
 ctx.drawImage(o.wall,-dxw*0.02*z-20,0,W+40,H);
 const horizon=GYS-(cam.y*z*0.3);
 const s=0.82+(z-1.3)*0.45, lw=o.mid.width*s, lh=o.mid.height*s;
 ctx.drawImage(o.mid,W/2-lw/2-dxw*0.45*z,horizon-lh-30*s,lw,lh);
 drawDesks(horizon,z,dxw);
 setWorld();
 ctx.fillStyle=o.floor; ctx.fillRect(-600,0,SW+1200,400);
 const gr=ctx.createLinearGradient(0,0,0,140); gr.addColorStop(0,'rgba(60,30,10,0.35)'); gr.addColorStop(1,'rgba(20,10,5,0.35)'); ctx.fillStyle=gr; ctx.fillRect(-600,0,SW+1200,400);
 ctx.fillStyle='#5a3a22'; ctx.fillRect(-600,-6,SW+1200,8);
 sideWalls();
}
// alunos sentados nas mesas (em vez do público)
const KIDS=(()=>{ const R=prng(5); const a=[]; for(let i=0;i<40;i++) a.push({x:i*62+R()*14-300,c:R(),ph:R()*6,arm:R()<0.5,skin:R()}); return a; })();
const HOOD=['#e24b4b','#3a7bd5','#f2c94c','#27ae60','#9b51e0','#333a48','#f2994a','#56ccf2'];
const SKIN=['#f1c7a3','#d9a27c','#a8714f','#f5d5b8'];
function drawDesks(horizon,z,dxw){
 const t=performance.now()/1000, s=0.95+(z-1.3)*0.8, ox=W/2-dxw*0.8*z-1200*s, by=horizon+6;
 fx.crowdHype*=0.985;
 for(const p of KIDS){
  const jump=Math.max(0,Math.sin(t*(4+fx.crowdHype*6)+p.ph))*(1+fx.crowdHype*8)*s, x=ox+p.x*s, y=by-26*s-jump;
  const col=HOOD[(p.c*HOOD.length)|0];
  ctx.fillStyle=col; ctx.beginPath(); ctx.ellipse(x,y-22*s,17*s,24*s,0,0,7); ctx.fill();
  ctx.fillStyle=SKIN[(p.skin*SKIN.length)|0]; ctx.beginPath(); ctx.arc(x,y-54*s,12*s,0,7); ctx.fill();
  ctx.fillStyle='#2a1a12'; ctx.beginPath(); ctx.arc(x,y-58*s,12*s,Math.PI,0); ctx.fill();
  if(p.arm&&fx.crowdHype>0.15){ ctx.strokeStyle=col; ctx.lineWidth=7*s; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(x+8*s,y-36*s); ctx.lineTo(x+16*s,y-78*s-Math.sin(t*10+p.ph)*5*s); ctx.stroke(); }
 }
 // mesas
 for(let i=-6;i<46;i++){ const x=ox+i*124*s-40*s; ctx.fillStyle='#c8955a'; ctx.fillRect(x,by-30*s,104*s,9*s); ctx.fillStyle='#8a5f33'; ctx.fillRect(x,by-21*s,104*s,3*s); ctx.fillStyle='#6b6f78'; ctx.fillRect(x+6*s,by-21*s,4*s,21*s); ctx.fillRect(x+94*s,by-21*s,4*s,21*s);
  if(i%3===0){ ctx.fillStyle='#fff'; ctx.fillRect(x+20*s,by-34*s,26*s,4*s); } if(i%4===1){ ctx.fillStyle='#e24b4b'; ctx.fillRect(x+60*s,by-36*s,22*s,6*s); } }
}

// ---------- PARQUE DE DIA ----------
function buildParque(){
 const R=prng(53), o={};
 let c=mk(W,H), g=c.getContext('2d');
 let gr=g.createLinearGradient(0,0,0,H); gr.addColorStop(0,'#3d8fe0'); gr.addColorStop(0.55,'#8cc8f5'); gr.addColorStop(1,'#d9f0ff');
 g.fillStyle=gr; g.fillRect(0,0,W,H);
 gr=g.createRadialGradient(1040,110,10,1040,110,220); gr.addColorStop(0,'rgba(255,250,210,1)'); gr.addColorStop(0.25,'rgba(255,240,170,0.6)'); gr.addColorStop(1,'rgba(255,240,170,0)'); g.fillStyle=gr; g.fillRect(0,0,W,H);
 g.fillStyle='#fff7c8'; g.beginPath(); g.arc(1040,110,44,0,7); g.fill();
 for(let i=0;i<8;i++){ const cx=R()*W, cy=60+R()*220, k=0.6+R()*0.8; g.fillStyle='rgba(255,255,255,0.92)'; for(let j=0;j<5;j++){ g.beginPath(); g.arc(cx+(j-2)*28*k,cy-(j%2)*14*k,(26+R()*12)*k,0,7); g.fill(); } }
 o.sky=c;
 // colinas verdes com árvores e casinhas
 c=mk(1900,420); g=c.getContext('2d');
 const hill=(base,amp,col,trees)=>{ g.fillStyle=col; g.beginPath(); g.moveTo(0,420); for(let x=0;x<=1900;x+=20) g.lineTo(x,base-amp*Math.sin(x/300+base)-amp*0.4*Math.sin(x/110)); g.lineTo(1900,420); g.fill();
  for(let x=0;x<1900;x+=26+R()*40){ const y=base-amp*Math.sin(x/300+base)-amp*0.4*Math.sin(x/110); if(trees&&R()<0.7){ g.fillStyle=shade(col,-25); g.beginPath(); g.arc(x,y-14,12+R()*8,0,7); g.fill(); } else if(R()<0.25){ g.fillStyle='#f4eee0'; g.fillRect(x,y-18,22,20); g.fillStyle='#c4523a'; g.beginPath(); g.moveTo(x-3,y-18); g.lineTo(x+11,y-30); g.lineTo(x+25,y-18); g.fill(); } } };
 hill(250,40,'#8fc96a',true); hill(320,30,'#6fb352',true);
 o.hills=c;
 // árvores, baloiço, baliza, quiosque
 c=mk(2600,560); g=c.getContext('2d');
 const tree=(x,h,col)=>{ g.fillStyle='#6b4423'; g.fillRect(x-9,560-h,18,h); g.fillStyle=col; for(let j=0;j<6;j++){ g.beginPath(); g.arc(x+(R()-0.5)*90,560-h-20+(R()-0.5)*70,40+R()*24,0,7); g.fill(); } g.fillStyle='rgba(255,255,255,0.12)'; g.beginPath(); g.arc(x-20,560-h-40,30,0,7); g.fill(); };
 for(let x=40;x<2600;x+=150+R()*120){ if(x>1050&&x<1500) continue; tree(x,200+R()*140,R()<0.5?'#3f9a46':'#4caf50'); }
 // quiosque
 const kx=1120; g.fillStyle='#fff'; g.fillRect(kx,380,300,180); for(let i=0;i<10;i++){ g.fillStyle=i%2?'#ff7a59':'#fff'; g.beginPath(); g.moveTo(kx-10+i*32,360); g.lineTo(kx+22+i*32,360); g.lineTo(kx+26+i*32,400); g.lineTo(kx-6+i*32,400); g.fill(); }
 g.fillStyle='#2e86de'; g.fillRect(kx+30,420,240,70); g.fillStyle='#fff'; g.font='900 36px system-ui'; g.textAlign='center'; g.fillText('GELADOS',kx+150,468);
 g.fillStyle='#8a5a2b'; g.fillRect(kx+20,500,260,60);
 // baliza
 g.strokeStyle='#fff'; g.lineWidth=8; g.beginPath(); g.moveTo(1650,560); g.lineTo(1650,450); g.lineTo(1850,450); g.lineTo(1850,560); g.stroke();
 g.strokeStyle='rgba(255,255,255,0.4)'; g.lineWidth=1.5; for(let x=1660;x<1850;x+=14){ g.beginPath(); g.moveTo(x,454); g.lineTo(x+10,560); g.stroke(); } for(let y=462;y<560;y+=14){ g.beginPath(); g.moveTo(1654,y); g.lineTo(1846,y); g.stroke(); }
 // bancos
 for(const bx of [520,2200]){ g.fillStyle='#8a5a2b'; g.fillRect(bx,510,140,10); g.fillRect(bx,488,140,8); g.fillStyle='#333'; g.fillRect(bx+10,520,8,40); g.fillRect(bx+122,520,8,40); }
 // arbustos
 for(let x=0;x<2600;x+=60+R()*60){ g.fillStyle=R()<0.5?'#2f8a3c':'#3a9a48'; g.beginPath(); g.arc(x,556,26+R()*18,Math.PI,0); g.fill(); if(R()<0.3){ g.fillStyle=['#ff6b9a','#ffd23a','#fff'][R()*3|0]; for(let k=0;k<5;k++){ g.beginPath(); g.arc(x+(R()-0.5)*40,546-R()*16,3,0,7); g.fill(); } } }
 o.mid=c;
 // relva
 const t=mk(64,64); g=t.getContext('2d'); g.fillStyle='#5fae45'; g.fillRect(0,0,64,64);
 for(let i=0;i<260;i++){ g.fillStyle=R()<0.5?'#4e9a38':'#72c255'; g.fillRect(R()*64,R()*64,2,3+R()*4); }
 o.floor=ctx.createPattern(t,'repeat');
 L.parque=o;
}
const PEOPLE=(()=>{ const R=prng(13); const a=[]; for(let i=0;i<60;i++) a.push({x:i*40+R()*20-300,h:58+R()*28,w:24+R()*10,c:R(),sk:R(),ph:R()*6,ph2:R()*6,arm:R()<0.4}); return a; })();
function drawPeople(horizon,z,dxw){
 const t=performance.now()/1000, s=0.95+(z-1.3)*0.8, ox=W/2-dxw*0.8*z-1200*s, by=horizon+6;
 fx.crowdHype*=0.985;
 for(const p of PEOPLE){
  const jump=Math.max(0,Math.sin(t*(4+fx.crowdHype*6)+p.ph))*(2+fx.crowdHype*10)*s, x=ox+p.x*s, y=by-jump, col=HOOD[(p.c*HOOD.length)|0];
  ctx.fillStyle=col; ctx.beginPath(); ctx.ellipse(x,y-p.h*s*0.45,p.w*s*0.55,p.h*s*0.5,0,0,7); ctx.fill();
  ctx.fillStyle=SKIN[(p.sk*SKIN.length)|0]; ctx.beginPath(); ctx.arc(x,y-p.h*s-6*s,10*s,0,7); ctx.fill();
  if(p.arm&&fx.crowdHype>0.15){ ctx.strokeStyle=col; ctx.lineWidth=6*s; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(x+6*s,y-p.h*s*0.8); ctx.lineTo(x+14*s,y-p.h*s-26*s-Math.sin(t*10+p.ph2)*6*s); ctx.stroke(); }
 }
 // vedação de madeira
 ctx.fillStyle='#c08a52'; ctx.fillRect(0,by-30*s,W,6*s); ctx.fillRect(0,by-16*s,W,6*s);
 for(let x=((ox%50)+50)%50;x<W;x+=50*s){ ctx.fillRect(x,by-40*s,7*s,40*s); }
}
function drawParque(){
 const o=L.parque, z=cam.z, dxw=cam.x-SW/2;
 ctx.setTransform(1,0,0,1,0,0);
 ctx.drawImage(o.sky,-dxw*0.02*z-20,0,W+40,H);
 const horizon=GYS-(cam.y*z*0.3);
 let s=0.9+(z-1.3)*0.15, lw=o.hills.width*s, lh=o.hills.height*s;
 ctx.drawImage(o.hills,W/2-lw/2-dxw*0.15*z,horizon-lh-70*s+40,lw,lh);
 s=0.82+(z-1.3)*0.45; lw=o.mid.width*s; lh=o.mid.height*s;
 ctx.drawImage(o.mid,W/2-lw/2-dxw*0.45*z,horizon-lh-34*s,lw,lh);
 drawPeople(horizon,z,dxw);
 setWorld();
 ctx.fillStyle=o.floor; ctx.fillRect(-600,0,SW+1200,400);
 const gr=ctx.createLinearGradient(0,0,0,140); gr.addColorStop(0,'rgba(255,255,220,0.12)'); gr.addColorStop(1,'rgba(20,60,10,0.3)'); ctx.fillStyle=gr; ctx.fillRect(-600,0,SW+1200,400);
 ctx.fillStyle='#4a8a35'; ctx.fillRect(-600,-6,SW+1200,8);
 sideWalls();
}
function sideWalls(){ ctx.fillStyle='rgba(0,0,0,0.18)'; ctx.fillRect(-600,-600,600+WALL-30,700); ctx.fillRect(SW-WALL+30,-600,600,700); }

export function drawStage2(id){
 if(id==='escola'){ if(!L.escola) buildEscola(); drawEscola(); return true; }
 if(id==='parque'){ if(!L.parque) buildParque(); drawParque(); return true; }
 return false;
}
