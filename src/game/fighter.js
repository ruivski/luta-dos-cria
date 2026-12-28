// Atualização de cada lutador por frame (estados, movimento, ataques).
import { koF } from './combat.js';
import { ACTIONABLE, B, GRAV, SW, WALK, WALL } from './constants.js';
import { grounded, ov, wbox } from './hitboxes.js';
import { consume, dirOf, motion, recent, startMove, wantMove } from './input.js';
import { moveOf } from './moves.js';
import { ev } from './state.js';

// ---------- update do lutador ----------
export function toIdle(f){ f.wb=0; f.st='idle'; f.t=0; f.mv=''; f.vx=0; f.cr=0; f.combo=0; f.cdmg=0; f.jug=0; f.kdl=0; f.sc=0; }
export function threat(G,f,o){
 if(o.st==='atk'&&Math.abs(o.x-f.x)<260) return true;
 const i=G.p.indexOf(f);
 for(const p of G.pr) if(p.o!==i&&Math.abs(p.x-f.x)<340&&(p.vx>0)===(p.x<f.x)) return true;
 return false;
}
export function updFighter(G,f,o,i){
 if(f.stop>0){ f.stop--; return; }
 f.t++;
 if(f.inv>0) f.inv--; if(f.tinv>0) f.tinv--; if(f.cw>0) f.cw--;
 const wasAir=f.y<0;
 switch(f.st){
  case 'hit': case 'block': if(f.t>=f.stun){ toIdle(f); f.tinv=3; } break;
  case 'kd': if(f.t>=32){ f.st='rise'; f.t=0; } break;
  case 'rise': if(f.t>=14){ toIdle(f); f.tinv=6; f.inv=22; } break; // ~1/3 s invencível ao levantar (sai se atacares): o super lançado logo após a queda já não apanha garantido
  case 'land': if(f.t>=f.lr){ toIdle(f); } break;
  case 'prejump': if(f.t>=4){ f.st='air'; f.t=0; f.vy=-16.2; f.vx=f.jd*4.6*f.f; f.airAtk=0; ev(G,{k:'jump',x:f.x,i}); } break;
  case 'dashf': f.vx=f.f*(f.t<=10?10:f.t<=15?3:0); if(f.t>=17){ toIdle(f); } break;
  case 'dashb': f.vx=-f.f*(f.t<=12?8.5:1); if(f.t>=22){ toIdle(f); } break;
  case 'roll': f.vx=f.f*f.rd*(f.t<=16?7.2:0); if(f.t>=26){ toIdle(f); f.f=o.x>f.x?1:-1; } break;
  case 'throwing': if(f.t>=f.lr){ toIdle(f); } break;
  case 'thrown': {
    if(f.t<=9){ if(recent(f,B.P)>=0&&recent(f,B.K)>=0){ // técnica
      consume(f,B.P|B.K); toIdle(f); f.pv=-f.f*14; o.st='throwing'; o.t=0; o.lr=12; o.pv=-o.f*12; ev(G,{k:'tech',x:(f.x+o.x)/2,y:-150}); } }
    else if(f.t===10){ const dir=o.f; let dmg=120; if(G.train&&f.hp-dmg<=0) dmg=f.hp-1; f.hp=Math.max(0,f.hp-dmg); f.combo=1; f.cdmg=dmg;
      if(o.bthrow){ const tx=f.x; f.x=o.x; o.x=tx; o.f=-o.f; }
      const d2=o.bthrow?-dir:dir;
      f.st='jug'; f.t=0; f.vy=-9; f.vx=(o.bthrow?-1:1)*o.f*4.5; f.kdl=1; f.y=-1; o.meter=Math.min(200,o.meter+12);
      ev(G,{k:'hit',x:f.x,y:-120,lv:2,dir:d2,i:G.p.indexOf(f)}); if(f.hp<=0) koF(G,o,f,o.f,0); }
    break; }
  case 'atk': // agarrão tolerante: soco e pontapé com até ~5 frames de diferença também agarra
   if(f.t<=5&&!f.contact&&grounded(f)&&(((f.mv==='5P'||f.mv==='2P')&&recent(f,B.K)>=0)||((f.mv==='5K'||f.mv==='2K')&&recent(f,B.P)>=0))){ consume(f,B.P|B.K); f.st='idle'; f.mv=''; if(startMove(G,f,o,['TH',0,0])) break; }
   runMove(G,f,o,i); break;
 }
 // acções
 if(ACTIONABLE[f.st]&&G.phase==='fight'){
  if(grounded(f)&&Math.abs(o.x-f.x)>1) f.f=o.x>f.x?1:-1;
  const w=wantMove(G,f,o,null);
  if(w&&startMove(G,f,o,w)){ }
  else {
   const d=dirOf(f.k,f.f); const h=f.h, L=h.length;
   const fresh=h[L-1]!==h[L-2];
   if(fresh&&d===6&&motion(f,[[6],[5],[6]],12)) { f.st='dashf'; f.t=0; ev(G,{k:'dash',x:f.x,i,dir:f.f}); }
   else if(fresh&&d===4&&motion(f,[[4],[5],[4]],12)) { f.st='dashb'; f.t=0; f.inv=7; f.tinv=10; ev(G,{k:'dash',x:f.x,i,dir:-f.f}); }
   else if((f.k&B.G)&&grounded(f)&&(f.pb[f.pb.length-1]&(B.L|B.R))&&(d===6||d===4)){ f.st='roll'; f.t=0; f.rd=d===6?1:-1; f.inv=15; f.cr=0; ev(G,{k:'dash',x:f.x,i,dir:f.f*f.rd}); }
   else if(f.k&B.G){ if(f.st!=='shield'){ f.st='shield'; f.t=0; } f.cr=(f.k&B.D)?1:0; f.vx=0; }
   else if(d>=7){ f.st='prejump'; f.t=0; f.jd=d===9?1:d===7?-1:0; f.vx=0; f.cr=0; }
   else if(d<=3){ if(f.st!=='crouch'){ f.st='crouch'; f.t=0; } f.cr=1; f.vx=0; }
   else if(d===6){ if(f.st!=='walkf'){ f.st='walkf'; f.t=0; } f.cr=0; f.vx=f.f*WALK; }
   else if(d===4){ f.cr=0; if(threat(G,f,o)){ if(f.st!=='guard'){ f.st='guard'; f.t=0; } f.vx=0; } else { if(f.st!=='walkb'){ f.st='walkb'; f.t=0; } f.vx=-f.f*WALK*0.75; } }
   else { if(f.st!=='idle'){ f.st='idle'; f.t=0; } f.cr=0; f.vx=0; }
  }
 } else if(f.st==='air'&&G.phase==='fight'){
  const w=wantMove(G,f,o,null); if(w) startMove(G,f,o,w);
 }
 // física
 if(f.y<0||f.vy<0) f.vy+=GRAV*(f.st==='jug'||f.st==='ko'?0.95:1);
 f.x+=f.vx+f.pv; f.pv*=0.78; if(f.pv<0.15&&f.pv>-0.15) f.pv=0;
 f.y+=f.vy;
 if((f.x<WALL||f.x>SW-WALL)&&f.st==='jug'&&!f.wb&&Math.abs(f.vx)>2.5&&f.kdl&&f.y<-20){ f.wb=1; f.vx=-f.vx*0.6; f.vy=Math.min(f.vy,-6); f.stop=8; ev(G,{k:'wall',x:f.x<WALL?WALL:SW-WALL,y:f.y-80,i}); }
 if(f.x<WALL) f.x=WALL; if(f.x>SW-WALL) f.x=SW-WALL;
 if(f.y>=0){ f.y=0; f.vy=0; if(wasAir) onLand(G,f,i); }
 if(['hit','block','kd','rise','land','throwing','thrown','guard'].indexOf(f.st)>=0) f.vx=0;
}
export function onLand(G,f,i){
 if(f.st==='air'||(f.st==='atk'&&moveOf(f.c,f.mv).air)){ f.st='land'; f.t=0; f.lr=3; f.vx=0; f.mv=''; ev(G,{k:'land',x:f.x,i}); }
 else if(f.st==='atk'){ const m=moveOf(f.c,f.mv); if(m.jump){ f.st='land'; f.t=0; f.lr=m.lr||10; f.vx=0; f.mv=''; ev(G,{k:'land',x:f.x,i}); } }
 else if(f.st==='jug'){ if(f.kdl){ f.st='kd'; f.t=0; f.vx=0; ev(G,{k:'thud',x:f.x,i}); } else { f.st='land'; f.t=0; f.lr=4; f.vx=0; } }
 else if(f.st==='ko'){ if(!f.bnc){ f.bnc=1; f.vy=-5; f.y=-1; f.vx*=0.6; ev(G,{k:'thud',x:f.x,i}); } else { f.vx=0; } }
}
export function runMove(G,f,o,i){
 const m=moveOf(f.c,f.mv), t=f.t;
 if(m.vx){ let set=false; for(const q of m.vx) if(t>=q[0]&&t<=q[1]){ f.vx=q[2]*f.f; set=true; } if(!set&&grounded(f)) f.vx=0; }
 if(m.jump&&t===m.jump[0]){ f.vy=m.jump[1]; f.vx=m.jump[2]*f.f; f.y=-1; }
 if(m.proj&&t===m.proj.at) spawnProj(G,f,m.proj,i);
 if(m.projs) for(const p of m.projs) if(t===p.at) spawnProj(G,f,p,i);
 if(!m.jump&&t>=m.s+m.a+m.r){ if(grounded(f)) toIdle(f); else { f.st='air'; f.t=0; f.mv=''; } }
}

// ---------- arremessos ----------
// f apanha o neste frame?
function grabs(f,o){
 if(f.st!=='atk') return false;
 const m=moveOf(f.c,f.mv); if(!m.throw||f.t<m.s||f.t>=m.s+m.a) return false;
 if(!ov(wbox(f,m.box),[o.x-30,o.y-190,o.x+30,o.y])||!grounded(o)||o.tinv>0||o.inv>0) return false;
 if(['hit','block','kd','rise','ko','jug','thrown','prejump'].indexOf(o.st)>=0) return false;
 return !(o.st==='atk'&&moveOf(o.c,o.mv).inv&&o.t<=moveOf(o.c,o.mv).inv);
}
// Corre depois de os dois lutadores se mexerem, para nenhum lado ter prioridade: se os dois se agarram no mesmo frame, largam-se.
export function resolveThrows(G){
 const [a,b]=G.p, ga=grabs(a,b), gb=grabs(b,a);
 if(ga&&gb){
  for(const f of G.p){ f.st='throwing'; f.t=0; f.lr=12; f.mv=''; f.vx=0; f.pv=-f.f*12; }
  ev(G,{k:'tech',x:(a.x+b.x)/2,y:-150}); return;
 }
 if(!ga&&!gb) return;
 const f=ga?a:b, o=ga?b:a, d=dirOf(f.k,f.f);
 f.st='throwing'; f.t=0; f.lr=30; f.bthrow=d===4||d===1||d===7?1:0;
 o.st='thrown'; o.t=0; o.vx=0; o.pv=0; o.x=f.x+f.f*62; o.mv=''; o.f=-f.f;
 ev(G,{k:'grab',x:(f.x+o.x)/2,y:-150,i:ga?0:1});
}

export function spawnProj(G,f,p,i){
 const back=p.back||0, o=G.p[1-i];
 const x0=p.ox!==undefined? o.x+p.ox*f.f : f.x+f.f*(back?-back:60);
 G.pr.push({o:i,k:p.k,x:x0,y:(p.ox!==undefined?0:f.y)+p.y,fall:p.fall||0,bounce:p.bounce||0,sib:p.sib||0,vx:p.vx*f.f,vy:p.vy||0,ay:p.ay||0,w:p.w,h:p.h,
   m:{dmg:p.dmg,hs:p.hs,bs:p.bs,lv:p.lv,chip:p.chip,g:p.g,kd:p.kd,launch:p.launch,push:p.push,su:p.su},dur:p.dur,hits:1,t:0,stop:0,dead:0,hitN:0,sc:f.sc});
 ev(G,{k:'proj',pk:p.k,i});
}
