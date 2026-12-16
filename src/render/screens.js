// Ecrãs de escolha de lutador e VS.
import { charOf } from '../game/state.js';
import { KEY_LABELS } from '../input/controls.js';
import { app } from '../app/state.js';
import { CHARS } from '../game/characters.js';
import { H, W } from '../game/constants.js';
import { NET } from '../net/rollback.js';
import { IMG, ctx, ease } from './core.js';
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
export function bigFighter(p,ci,x,y,sc,st,t){
 const fake={c:ci,x:0,y:0,f:p?-1:1,st,t:Math.floor(t*60),vx:0,vy:0,hitT:-99,chT:-99,blkT:-99,stun:1,cr:0};
 renderFighterOff(p,fake,{fr:Math.floor(t*60)},true);
 ctx.save(); ctx.translate(x,y); ctx.scale(sc,sc);
 const gl=ctx.createRadialGradient(0,-120,10,0,-120,190); gl.addColorStop(0,p?'rgba(255,70,50,0.35)':'rgba(60,140,255,0.35)'); gl.addColorStop(1,'rgba(0,0,0,0)'); ctx.fillStyle=gl; ctx.fillRect(-200,-320,400,330);
 ctx.fillStyle='rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.ellipse(0,2,70,13,0,0,7); ctx.fill();
 ctx.drawImage(OFF[p],-OX,-OY,560,520); ctx.restore();
}
export function drawSelect(G){
 ctx.setTransform(1,0,0,1,0,0);
 const t=performance.now()/1000;
 selBg(t);
 metalText('ESCOLHE O TEU CRIA',W/2,70,54);
 const auto=G.mode==='cpu'||G.mode==='train';
 // lutadores grandes dos lados
 for(let p=0;p<2;p++){ const s=G.sel[p], c=CHARS[s.i], x=p?W-200:200;
  const rolling=auto&&p===1&&!s.ok;
  if(rolling&&!G.sel[0].ok){ metalText('?',x,400,200,'center','#888'); ctx.font='bold 16px system-ui'; ctx.fillStyle='#bbb'; ctx.textAlign='center'; ctx.fillText('o computador escolhe a seguir',x,460); continue; }
  bigFighter(p,s.i,x,560,1.45,s.ok?'win':'idle',t+p);
  ctx.save(); ctx.translate(x,620); ctx.rotate(-0.04); ctx.fillStyle=p?'rgba(160,20,10,0.9)':'rgba(15,60,160,0.9)'; ctx.beginPath(); ctx.moveTo(-150,-34); ctx.lineTo(160,-34); ctx.lineTo(150,14); ctx.lineTo(-160,14); ctx.closePath(); ctx.fill(); ctx.restore();
  metalText(c.name,x,608,46);
  if(G.team){ const tt=s.t; ctx.font='900 italic 16px system-ui'; ctx.textAlign='center'; ctx.fillStyle='#ffcf3a';
   ctx.fillText(tt.length===0?'DUPLA · escolhe o 1.º':tt.length===1?'1.º '+CHARS[tt[0]].name+' · escolhe o 2.º':'DUPLA: '+CHARS[tt[0]].name+' + '+CHARS[tt[1]].name,x,160); }
  ctx.font='13px system-ui'; ctx.fillStyle='#f3e6d6'; ctx.textAlign='center'; wrapText(c.bio,x,652,330,16);
  if(rolling){ metalText('A SORTEAR...',x,130,26,'center','#ff8a7a'); }
  else if(p===1&&auto){ metalText(G.mode==='cpu'?'COMPUTADOR':'BONECO',x,130,24,'center','#ff8a7a'); }
  else metalText(p?'JOGADOR 2':'JOGADOR 1',x,130,24,'center',p?'#ff8a7a':'#8ac4ff');
 }
 // grelha de retratos ao centro
 const cw=124, ch=150, gap=14, x0=W/2-(CHARS.length*cw+(CHARS.length-1)*gap)/2, y=200;
 CHARS.forEach((c,i)=>{ const x=x0+i*(cw+gap);
  const sel0=G.sel[0].i===i, sel1=G.sel[1].i===i;
  ctx.save();
  ctx.fillStyle='#120606'; ctx.fillRect(x-6,y-6,cw+12,ch+12);
  const bev=ctx.createLinearGradient(x,y,x,y+ch); bev.addColorStop(0,'#8a6a3a'); bev.addColorStop(0.5,'#3b2a14'); bev.addColorStop(1,'#a8844a'); ctx.strokeStyle=bev; ctx.lineWidth=5; ctx.strokeRect(x-3,y-3,cw+6,ch+6);
  ctx.beginPath(); ctx.rect(x,y,cw,ch); ctx.clip();
  const bgc=ctx.createLinearGradient(0,y,0,y+ch); bgc.addColorStop(0,'#3a1410'); bgc.addColorStop(1,'#0c0404'); ctx.fillStyle=bgc; ctx.fillRect(x,y,cw,ch);
  const im=IMG[c.id]; if(im.naturalWidth){ const h=ch*1.05,w=h*im.naturalWidth/im.naturalHeight; ctx.drawImage(im,x+cw/2-w/2,y+4,w,h); }
  if(!sel0&&!sel1){ ctx.fillStyle='rgba(0,0,0,0.45)'; ctx.fillRect(x,y,cw,ch); }
  const g2=ctx.createLinearGradient(0,y+ch-40,0,y+ch); g2.addColorStop(0,'rgba(0,0,0,0)'); g2.addColorStop(1,'rgba(0,0,0,0.9)'); ctx.fillStyle=g2; ctx.fillRect(x,y,cw,ch);
  ctx.font='900 italic 20px system-ui'; ctx.textAlign='center'; ctx.fillStyle='#fff'; ctx.fillText(c.name,x+cw/2,y+ch-10);
  ctx.restore();
  for(let p=0;p<2;p++) if(G.sel[p].i===i){ const ok=G.sel[p].ok; const col=p?'#ff3b2f':'#2f8bff';
   ctx.save(); ctx.shadowColor=col; ctx.shadowBlur=ok?28:14+8*Math.sin(t*8); ctx.strokeStyle=col; ctx.lineWidth=ok?7:4; const o=p*7; ctx.strokeRect(x-8-o,y-8-o,cw+16+o*2,ch+16+o*2); ctx.restore();
   ctx.font='900 18px system-ui'; ctx.fillStyle=col; ctx.textAlign='center'; ctx.fillText(p?'P2':'P1',x+(p?cw-12:12),y-14-p*7); }
 });
 // golpes: um painel por jogador, com as teclas de cada um
 const online=app.mode==='host'||app.mode==='guest';
 const solo=app.mode!=='local';
 const panel=(p,x,w)=>{ const ci=G.sel[p].i, c=CHARS[ci], by=392, col=p?'#ff8a7a':'#8ac4ff';
  const cpu=auto&&p===1; const K=solo?KEY_LABELS.solo:p===0?KEY_LABELS.p1:KEY_LABELS.p2;
  ctx.fillStyle='rgba(10,3,3,0.78)'; ctx.fillRect(x,by,w,200); ctx.fillStyle=col; ctx.fillRect(x,by,w,4);
  ctx.font='900 italic 17px system-ui'; ctx.fillStyle=col; ctx.textAlign='left';
  const who=online?(p===NET.me?'TU':'AMIGO'):cpu?(G.mode==='cpu'?'COMPUTADOR':'BONECO'):'JOGADOR '+(p+1);
  ctx.fillText(who+' · '+c.name,x+14,by+28);
  if(cpu&&!G.sel[1].ok){ ctx.font='15px system-ui'; ctx.fillStyle='#ccc'; ctx.fillText('à espera do sorteio...',x+14,by+60); return; }
  const rows=cpu?[['','QCF'],['','QCB'],['','DP'],['','SU']]:[[K.sp,'QCF'],[K.fsp,'QCB'],[K.dsp,'DP'],[K.su+' (barra)','SU']];
  rows.forEach((r,k)=>{ const yy=by+58+k*25; ctx.textAlign='left'; ctx.font='bold 14px system-ui'; ctx.fillStyle='#ffcf3a'; if(r[0]) ctx.fillText(r[0],x+14,yy); ctx.font='bold 15px system-ui'; ctx.fillStyle='#fff'; ctx.fillText(c.sp[r[1]],x+(cpu?14:118),yy); });
  if(!cpu){ ctx.font='13px system-ui'; ctx.fillStyle='#d8c8b8'; ctx.fillText('Defender: '+K.g+' · Agarrar: '+K.grab,x+14,by+152); ctx.fillText('Rolar: '+K.g+' + frente/trás',x+14,by+170);
   ctx.fillStyle=G.sel[p].ok?'#4f4':'#bba'; ctx.fillText(G.sel[p].ok?'PRONTO! ('+K.pick.split(' · ').pop()+')':K.pick,x+14,by+188); }
 };
 panel(0,W/2-262,256); panel(1,W/2+6,256);
 if(online){ ctx.fillStyle='#3f3'; ctx.font='bold 16px system-ui'; ctx.textAlign='center'; ctx.fillText('ONLINE · tu és o '+(NET.me===0?'da esquerda (azul)':'da direita (vermelho)'),W/2,176); }
 if(G.score&&(G.score[0]||G.score[1])){ metalText(G.score[0]+' - '+G.score[1],W/2,H-22,30); }
}
export let vsStart=0;
export function drawVS(G){
 ctx.setTransform(1,0,0,1,0,0);
 const t=performance.now()/1000, k=G.pt; const sl=ease(Math.min(1,k/18));
 selBg(t,'#3a0a06');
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
 ctx.font='14px system-ui'; ctx.textAlign='center'; ctx.fillStyle='rgba(255,255,255,0.7)'; if(k>45) ctx.fillText('soco para começar',W/2,H-16);
 if(G.score&&(G.score[0]||G.score[1])){ ctx.font='bold 14px system-ui'; ctx.fillStyle='#ffcf3a'; ctx.fillText('PLACAR',W/2,H-180); metalText(G.score[0]+' - '+G.score[1],W/2,H-140,40); }
}
export function vsFace(p,ci,x,t){ const im=IMG[CHARS[ci].id]; if(!im.naturalWidth) return; const h=560, w=h*im.naturalWidth/im.naturalHeight;
 ctx.save(); ctx.translate(x,H/2+20+Math.sin(t*2+p)*6); if(p) ctx.scale(-1,1);
 ctx.shadowColor=p?'#ff3b2f':'#2f8bff'; ctx.shadowBlur=40; ctx.drawImage(im,-w/2,-h/2,w,h); ctx.restore(); }
export function wrapText(s,x,y,w,lh){ const ws=s.split(' '); let line=''; for(const t of ws){ const tt=line?line+' '+t:t; if(ctx.measureText(tt).width>w){ ctx.fillText(line,x,y); y+=lh; line=t; } else line=tt; } ctx.fillText(line,x,y); }
