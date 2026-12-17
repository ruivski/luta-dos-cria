// Ecrãs de escolha de lutador e VS.
import { charOf } from '../game/state.js';
import { KEY_LABELS, keyScheme } from '../input/controls.js';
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

// Ecrã de escolha: cada jogador tem o seu lado, com cursor, cartões, ficha do lutador e lutadores escolhidos.
export function drawSelect(G){
 ctx.setTransform(1,0,0,1,0,0);
 const t=performance.now()/1000;
 selBg(t,'#3a0d07');
 const auto=G.mode==='cpu'||G.mode==='train', online=app.mode==='host'||app.mode==='guest', need=G.team?2:1;
 metalText('ESCOLHE O TEU CRIA',W/2,60,46);
 ctx.font='800 16px system-ui'; ctx.textAlign='center'; ctx.fillStyle='#ffd88a';
 let sub=G.team?'MODO DUPLA · cada um escolhe 2 lutadores':'MODO NORMAL · 1 lutador cada';
 if(online) sub+=' · ONLINE: tu és o '+(NET.me===0?'da esquerda (azul)':'da direita (vermelho)');
 if(G.score&&(G.score[0]||G.score[1])) sub+=' · PLACAR '+G.score[0]+' - '+G.score[1];
 ctx.fillText(sub,W/2,88);
 for(let p=0;p<2;p++) selColumn(G,p,t,auto,online,need);
 // VS no meio
 ctx.save(); ctx.translate(W/2,236); ctx.rotate(-0.08); metalText('VS',0,14,40); ctx.restore();
 // os dois prontos: COMEÇAR
 if(G.sel[0].ok&&G.sel[1].ok){
  const a=Math.min(1,G.pt/10), pulse=1+Math.sin(t*6)*0.03;
  ctx.save(); ctx.globalAlpha=a; ctx.fillStyle='rgba(5,2,8,0.6)'; ctx.fillRect(0,0,W,H);
  ctx.translate(W/2,H/2); ctx.scale(pulse,pulse);
  ctx.fillStyle='rgba(20,8,4,0.95)'; ctx.strokeStyle='#ffcf3a'; ctx.lineWidth=4; roundRect(-300,-80,600,160,14); ctx.fill(); ctx.stroke();
  metalText('COMEÇAR!',0,0,72);
  const iStart=online?NET.me===0:true, K0=KEY_LABELS[keyScheme(app.mode,0)];
  if(iStart){ const lbl=online?'carrega':(app.mode==='local'?'jogador 1 carrega':'carrega'); ctx.font='700 20px system-ui'; const w1=ctx.measureText(lbl+' ').width, w2=ctx.measureText(' para começar').width;
   const x0=-(w1+40+w2)/2; ctx.fillStyle='#fff'; ctx.textAlign='left'; ctx.fillText(lbl,x0,48); const kw=keyChip(K0.p,x0+w1,48,20); ctx.fillStyle='#fff'; ctx.fillText(' para começar',x0+w1+kw,48); }
  else { ctx.font='700 20px system-ui'; ctx.fillStyle='#ddd'; ctx.textAlign='center'; ctx.fillText('à espera que o anfitrião comece...',0,48); }
  ctx.restore();
 }
}
function selColumn(G,p,t,auto,online,need){
 const s=G.sel[p], x0=p?W/2+20:40, cw=W/2-60, col=p?'#ff5a48':'#3a9dff', soft=p?'#ffb0a0':'#a8d0ff';
 const isCpu=auto&&p===1, K=KEY_LABELS[keyScheme(app.mode,p)];
 const who=online?(p===NET.me?'TU':'AMIGO'):isCpu?(G.mode==='cpu'?'COMPUTADOR':'BONECO'):'JOGADOR '+(p+1);
 const rolling=isCpu&&!s.ok, waiting=isCpu&&!G.sel[0].ok;
 // cabeçalho com os escolhidos
 ctx.save(); ctx.fillStyle=p?'rgba(150,25,15,0.85)':'rgba(20,60,160,0.85)'; ctx.beginPath(); ctx.moveTo(x0,108); ctx.lineTo(x0+cw,108); ctx.lineTo(x0+cw-12,146); ctx.lineTo(x0-12,146); ctx.closePath(); ctx.fill(); ctx.restore();
 metalText(who,x0+14,138,26,'left',soft);
 for(let k=0;k<need;k++){ const cx=x0+cw-34-(need-1-k)*50, cy=127, ci=s.t[k];
  ctx.save(); ctx.beginPath(); ctx.arc(cx,cy,20,0,7); ctx.fillStyle='rgba(0,0,0,0.6)'; ctx.fill(); ctx.lineWidth=3; ctx.strokeStyle=ci!==undefined?'#ffcf3a':'rgba(255,255,255,0.35)'; ctx.stroke();
  if(ci!==undefined){ ctx.clip(); const im=IMG[CHARS[ci].id]; if(im.naturalWidth){ const h=46,w=h*im.naturalWidth/im.naturalHeight; ctx.drawImage(im,cx-w/2,cy-24,w,h); } }
  else { ctx.font='900 20px system-ui'; ctx.fillStyle='rgba(255,255,255,0.5)'; ctx.textAlign='center'; ctx.fillText(need>1?String(k+1)+'º':'?',cx,cy+7); }
  ctx.restore(); }
 // cartões dos lutadores
 const n=CHARS.length, gap=10, cwid=(cw-gap*(n-1))/n, ch=132, y=160;
 CHARS.forEach((c,i)=>{ const x=x0+i*(cwid+gap), on=s.i===i&&!waiting, picked=s.t.includes(i);
  ctx.save(); ctx.translate(x,y); if(on){ ctx.translate(0,-4); }
  ctx.fillStyle='#160806'; ctx.fillRect(0,0,cwid,ch);
  ctx.save(); ctx.beginPath(); ctx.rect(0,0,cwid,ch); ctx.clip(); const im=IMG[c.id]; if(im.naturalWidth){ const h=ch*1.1,w=h*im.naturalWidth/im.naturalHeight; ctx.globalAlpha=on||picked?1:0.55; ctx.drawImage(im,cwid/2-w/2,2,w,h); } ctx.restore();
  const g2=ctx.createLinearGradient(0,ch-38,0,ch); g2.addColorStop(0,'rgba(0,0,0,0)'); g2.addColorStop(1,'rgba(0,0,0,0.9)'); ctx.fillStyle=g2; ctx.fillRect(0,0,cwid,ch);
  ctx.font='900 italic 17px system-ui'; ctx.textAlign='center'; ctx.fillStyle='#fff'; ctx.fillText(c.name,cwid/2,ch-9);
  ctx.lineWidth=on?5:2; ctx.strokeStyle=on?col:picked?'#ffcf3a':'rgba(255,207,58,0.35)'; if(on){ ctx.shadowColor=col; ctx.shadowBlur=14+6*Math.sin(t*8); } ctx.strokeRect(0,0,cwid,ch);
  if(picked){ const k=s.t.indexOf(i); ctx.shadowBlur=0; ctx.fillStyle='#ffcf3a'; ctx.beginPath(); ctx.arc(cwid-14,14,12,0,7); ctx.fill(); ctx.fillStyle='#2a1200'; ctx.font='900 14px system-ui'; ctx.fillText(need>1?String(k+1):'✓',cwid-14,19); }
  ctx.restore(); });
 // parte de baixo: lutador grande + ficha
 const by=318;
 ctx.fillStyle='rgba(12,4,4,0.82)'; ctx.fillRect(x0,by,cw,H-by-24); ctx.fillStyle=col; ctx.fillRect(x0,by,cw,4);
 if(waiting){ metalText('?',x0+cw/2,by+200,150,'center','#888'); ctx.font='600 17px system-ui'; ctx.fillStyle='#ccc'; ctx.textAlign='center'; ctx.fillText('o computador escolhe depois de ti',x0+cw/2,by+260); return; }
 const c=CHARS[s.i];
 ctx.save(); ctx.beginPath(); ctx.rect(x0,by+4,cw,H-by-28); ctx.clip(); bigFighter(p,s.i,x0+118,H-40,1.0,s.ok?'win':'idle',t+p); ctx.restore();
 const ix=x0+236, iw=cw-250;
 metalText(c.name,ix,by+46,38,'left',soft);
 ctx.font='15px system-ui'; ctx.fillStyle='#f3e6d6'; ctx.textAlign='left'; wrapText(c.bio,ix,by+74,iw,19);
 ctx.font='800 13px system-ui'; ctx.fillStyle='#ffcf3a'; ctx.fillText('GOLPES ESPECIAIS',ix,by+150);
 const rows=[[[K.sp],'QCF'],[[K.sp,'frente'],'QCB'],[[K.sp,'baixo'],'DP'],[[K.su],'SU']];
 rows.forEach((r,k)=>{ const yy=by+180+k*32; let x=ix;
  if(!isCpu){ for(const part of r[0]){ if(part==='frente'||part==='baixo'){ ctx.font='600 14px system-ui'; ctx.fillStyle='#d8c8b8'; ctx.textAlign='left'; ctx.fillText('+',x+2,yy); x+=16; x+=dirChip(part,x,yy,14)+4; } else for(const kk of part.split(' ou ')) x+=keyChip(kk,x,yy,14)+4; } }
  ctx.font=(k===3?'900 italic ':'700 ')+'16px system-ui'; ctx.fillStyle=k===3?'#7cf6ff':'#fff'; ctx.fillText(c.sp[r[1]],isCpu?ix:ix+128,yy); });
 // estado / ajuda
 const hy=H-44;
 if(isCpu){ ctx.font='800 17px system-ui'; ctx.fillStyle=rolling?'#ff8a7a':'#4f4'; ctx.fillText(rolling?'A SORTEAR...':'ESCOLHIDO!',ix,hy); return; }
 if(online&&p!==NET.me){ ctx.font='700 16px system-ui'; ctx.fillStyle=s.ok?'#4f4':'#bba'; ctx.fillText(s.ok?'PRONTO!':'o amigo está a escolher...',ix,hy); return; }
 if(s.ok){ ctx.font='900 20px system-ui'; ctx.fillStyle='#4f4'; const w=ctx.measureText('PRONTO!  ').width; ctx.fillText('PRONTO!',ix,hy); keyLine([{k:K.k,t:'desfazer'}],ix+w,hy,14,'#bba'); return; }
 const left=need-s.t.length; const verb=need>1?(s.t.length?'escolher o 2.º':'escolher o 1.º'):'escolher';
 keyLine([{k:K.left},{k:K.right,t:'mudar'},{k:K.p,t:verb}].concat(s.t.length?[{k:K.k,t:'desfazer'}]:[]),ix,hy,14);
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
