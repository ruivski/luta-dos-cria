// Defesa, parry e aplicação de golpes (dano, atordoamento, combos).
import { ACTIONABLE, B, HITSTOP, PARRY_WIN, SW, WALL } from './constants.js';
import { toIdle } from './fighter.js';
import { grounded } from './hitboxes.js';
import { dirOf } from './input.js';
import { isSpecial, moveOf } from './moves.js';
import { ev } from './state.js';

// ---------- bloqueio ----------
export function canBlock(d,g){
 if(!grounded(d)) return false;
 if(!(ACTIONABLE[d.st]||d.st==='block')) return false;
 if(d.k&B.G) return true; // tecla de defesa: defende tudo
 const dd=dirOf(d.k,d.f); if(!(dd===1||dd===4||dd===7)) return false;
 const crouch=dd===1;
 if(g==='l'&&!crouch) return false;
 if(g==='h'&&crouch) return false;
 return true;
}

// ---------- aplicar golpe ----------
export function applyHit(G,a,d,m,dir,isProj){
 const ai=G.p.indexOf(a), di=G.p.indexOf(d);
 const fin = m.fin && !isProj && a.hitN+1>=(m.hits||1) ? m.fin : null;
 const M = fin? Object.assign({},m,fin) : m;
 const lv=M.lv||0, hsP=HITSTOP[lv];
 const scMul = a.hp<250? 1.1 : 1; // pequena ajuda a quem está quase a perder
 if(canBlock(d,M.g)){
  // parry: carregar em defesa mesmo antes do golpe
  if((d.k&B.G)&&d.gpt<=PARRY_WIN&&(d.gprev===undefined||d.gprev>=24)){
   d.stop=10; if(!isProj){ a.stop=10; a.st='hit'; a.t=0; a.stun=20; a.mv=''; a.cw=0; a.cr=0; }
   toIdle(d); d.st='shield'; d.meter=Math.min(200,d.meter+15); d.gm=100; d.gpt=99;
   ev(G,{k:'parry',x:d.x-dir*24,y:d.y-130,i:di}); return 'parry';
  }
  // projéteis normais defendidos com a tecla de defesa não tiram vida (só os dos supers): atirar coisas não ganha jogos sozinho
  const chip=isProj&&!M.su&&(d.k&B.G)?0:Math.floor((M.chip||0)*scMul);
  d.hp=Math.max(0,d.hp-chip); d.st='block'; d.t=0; d.stun=M.bs; d.cr=dirOf(d.k,d.f)===1||((d.k&B.G)&&(d.k&B.D))?1:0; d.vx=0;
  d.gm-=M.su?3:Math.floor(M.dmg*0.3)+5;
  // projéteis e especiais gastam a guarda mas nunca a partem (só golpes normais a partem):
  // repetir o mesmo especial ou atirar coisas de longe não dá vitórias fáceis
  if((isProj||isSpecial(a.mv))&&!M.su&&d.gm<1) d.gm=1;
  if(d.gm<=0){ d.gm=60; d.st='hit'; d.stun=46; d.stop=hsP; if(!isProj) a.stop=hsP; d.pv=dir*M.push; ev(G,{k:'gbreak',x:d.x,y:d.y-200,i:di}); d.blkT=G.fr; return 'block'; }
  if(d.x<WALL+70||d.x>SW-WALL-70){ if(!isProj) a.pv=-dir*M.push*0.9; d.pv=dir*M.push*0.3; } else d.pv=dir*M.push;
  d.stop=Math.ceil(hsP*2/3); if(!isProj) a.stop=Math.ceil(hsP*2/3);
  a.meter=Math.min(200,a.meter+Math.floor(M.dmg/16)+1); d.meter=Math.min(200,d.meter+Math.floor(M.dmg/20));
  d.blkT=G.fr;
  ev(G,{k:'block',x:d.x-dir*24,y:d.y-(M.g==='l'?40:M.g==='h'?170:120),lv,dir,i:di});
  if(d.hp<=0)koF(G,a,d,dir,M.su);
  return 'block';
 }
 // contra-ataque / punição
 let tag='';
 if(d.st==='atk'){ const dm=moveOf(d.c,d.mv); if(d.t<dm.s+dm.a) tag='COUNTER'; else tag='PUNISH'; }
 else if(d.st==='land'&&d.lr>4) tag='PUNISH';
 const ch=tag==='COUNTER';
 const n=d.combo; const scale=Math.max(M.su?0.85:0.4, 1-0.1*Math.max(0,n-1));
 let dmg=Math.floor(M.dmg*scale*scMul*(ch?1.2:1));
 if(G.train&&d.hp-dmg<=0) dmg=d.hp-1;
 d.hp=Math.max(0,d.hp-dmg);
 d.combo++; d.cdmg+=dmg; d.hitT=G.fr; if(ch) d.chT=G.fr;
 if(d.combo===1&&!G.train){ d.rhpT=G.fr; }
 a.meter=Math.min(200,a.meter+Math.floor(M.dmg/8)+2); d.meter=Math.min(200,d.meter+Math.floor(M.dmg/14));
 d.stop=hsP+(ch?4:0); if(!isProj) a.stop=hsP;
 const hs=Math.max(8,M.hs+(ch?6:0)-Math.floor(n/3));
 const wasAir=!grounded(d)||d.st==='jug';
 if(d.st==='jug') d.jug++;
 d.mv=''; d.cw=0; d.airAtk=1;
 if(M.launch||M.kd||wasAir){
  d.st='jug'; d.t=0; d.vy=M.launch||(wasAir?-7:-7.5); d.vx=dir*(M.launch?2.2:3.6); d.y=Math.min(d.y,-1);
  d.kdl=(M.kd||M.launch||d.kdl)?1:0; d.pv=0;
  if(wasAir&&!M.launch&&!M.kd) d.kdl=d.kdl||0;
 } else {
  d.st='hit'; d.t=0; d.stun=hs; d.vx=0;
  d.cr=(d.cr||M.g==='l')&&n===0?d.cr:d.cr;
  if(d.x<WALL+70||d.x>SW-WALL-70){ if(!isProj) a.pv=-dir*M.push*0.9; d.pv=dir*M.push*0.3; } else d.pv=dir*M.push;
 }
 if(M.stunfx) ev(G,{k:'txt',x:d.x,y:d.y-250,s:'ENCANDEADO!',c:'#bff'});
 if(tag) ev(G,{k:'tag',i:ai,s:tag});
 ev(G,{k:'hit',x:d.x-dir*14,y:d.y-(M.g==='l'?42:M.launch?150:130),lv,dir,ch,i:di,proj:isProj?1:0,c:a.c,mv:a.mv});
 if(d.lo===undefined||d.hp<d.lo) d.lo=d.hp;
 if(d.hp<=0)koF(G,a,d,dir,M.su);
 return 'hit';
}
// su: o golpe que acabou com o lutador foi um super (para a mensagem "K.O. COM SUPER!")
export function koF(G,a,d,dir,su){
 G.kosu=su?1:0;
 d.st='ko'; d.t=0; d.vy=-11; d.vx=dir*5.5; d.y=Math.min(d.y,-1); d.bnc=0; d.inv=0;
}
