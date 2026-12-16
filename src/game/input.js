// Leitura de comandos: direções relativas, buffer e escolha do golpe a partir do input.
import { CHARS } from './characters.js';
import { B, BUFW } from './constants.js';
import { isSpecial, moveOf } from './moves.js';
import { ev } from './state.js';

// ---------- input helpers ----------
export function dirOf(k,f){
 const fw=f>0?B.R:B.L, bk=f>0?B.L:B.R;
 const h=(k&fw)&&!(k&bk)?1:(k&bk)&&!(k&fw)?-1:0;
 const v=(k&B.U)&&!(k&B.D)?8:(k&B.D)&&!(k&B.U)?2:5;
 return v+h;
}
export function motion(f,seq,win){ let i=0; const h=f.h; for(let j=Math.max(0,h.length-win);j<h.length;j++){ if(seq[i].indexOf(h[j])>=0){ i++; if(i===seq.length) return true; } } return false; }
export const QCF=[[2],[3],[6,9]], QCB=[[2],[1],[4,7]], DPS=[[6],[2],[3]], SUP=[[2],[3],[6],[2],[3],[6,9]];
export function recent(f,mask){ for(let j=f.pb.length-1;j>=f.pb.length-BUFW;j--) if(f.pb[j]&mask) return f.pb.length-1-j; return -1; }
export function consume(f,mask){ for(let j=0;j<f.pb.length;j++) f.pb[j]&=~mask; }

export function wantMove(G,f,o,allow){
 const air=f.y<0;
 const bp=recent(f,B.P), bk=recent(f,B.K), bs=recent(f,B.S), bx=recent(f,B.X);
 if(bp<0&&bk<0&&bs<0&&bx<0) return null;
 const tryit=(id,sc,mask)=>{ if(allow&&!allow(id)) return null; return [id,sc,mask]; };
 let r;
 if(!air){
  if(f.meter>=100){
   if((bp>=0||bk>=0)&&motion(f,SUP,30)&&(r=tryit('SU',0,B.P|B.K))) return r;
   if(bx>=0&&(r=tryit('SU',0,B.X))) return r;
   if(bs>=0&&f.meter>=100&&bk>=0&&(r=tryit('SU',0,B.S|B.K))) return r;
  }
  if(bp>=0&&bk>=0&&Math.abs(bp-bk)<=2&&(r=tryit('TH',0,B.P|B.K))) return r;
  if(bp>=0&&motion(f,DPS,16)&&(r=tryit('DP',0,B.P))) return r;
  if(bp>=0&&motion(f,QCF,15)&&(r=tryit('QCF',0,B.P))) return r;
  if(bk>=0&&motion(f,QCB,15)&&(r=tryit('QCB',0,B.K))) return r;
  const dAt=age=>{ const a=f.h[f.h.length-1-age]; const c=dirOf(f.k,f.f); return (c!==5)?c:a; }; // direcção no momento em que carregou
  if(bs>=0){ const d=dAt(bs); const id=d<=3?'DP':(d===6||d===9)?'QCB':'QCF'; if((r=tryit(id,0,B.S))) return r; }
  const cur=f.st==='atk'&&f.contact?f.mv:'';
  if(bk>=0){ const d=dAt(bk); let id=d===3?'3K':d<=2?'2K':d===6?'6K':'5K'; if(id==='5K'&&cur==='5K') id='5K2'; if((r=tryit(id,0,B.K))) return r; }
  if(bp>=0){ const d=dAt(bp); let id=d<=3?'2P':d===6?'6P':'5P'; if(id==='5P'&&cur==='5P') id='5P2'; else if(id==='5P'&&cur==='5P2') id='AP3'; if((r=tryit(id,0,B.P))) return r; }
 } else if(!f.airAtk && f.st==='air'){
  if(bk>=0&&(r=tryit('jK',0,B.K))) return r;
  if(bp>=0&&(r=tryit('jP',0,B.P))) return r;
 }
 return null;
}

export function startMove(G,f,o,w){
 const [id,sc,mask]=w; const m=moveOf(f.c,id); const i=G.p.indexOf(f);
 if(id==='SU'){ if(f.meter<100) return false; f.meter-=100; G.freeze=46; G.frz=i; ev(G,{k:'super',i,c:f.c}); }
 consume(f,mask);
 if(id!=='SU'&&m.proj&&G.pr.some(p=>p.o===i)){ return false; } // um projéctil de cada vez
 f.st='atk'; f.mv=id; f.sc=sc; f.t=0; f.hitN=0; f.lastHitT=-99; f.contact=0; f.cw=0;
 if(m.air) f.airAtk=1; else { f.vx=0; }
 f.cr=m.crouch?1:0;
 f.inv=m.inv||0;
 if(isSpecial(id)&&id!=='SU'){ f.meter=Math.min(200,f.meter+4); ev(G,{k:'spname',i,s:CHARS[f.c].sp[id]}); }
 ev(G,{k:id==='TH'?'grabw':isSpecial(id)?'spw':'whoosh',i,lv:m.lv||0});
 return true;
}
