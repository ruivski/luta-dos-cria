// Fronteira de confiança do online: tudo o que chega de outro PC passa por aqui antes de tocar no jogo.
// Quem está do outro lado pode ter o jogo alterado, por isso nunca se usa o objeto recebido: constrói-se um novo
// só com os campos conhecidos, com o tipo e os limites certos. Devolve null quando a mensagem não presta.
// Sem nada do browser, para se poder testar em Node (tests/seguranca.js).
import { CHARS } from '../game/characters.js';
import { NORMALS, isSpecial } from '../game/moves.js';
import { newFighter, newGame } from '../game/state.js';

export const MAXP=5;
export const MAPS=['rua','escola','parque'];
export const FMTS=['rei','torneio','duplas'];

// ---------- peças pequenas ----------
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const isObj=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
const isInt=(v,lo,hi)=>Number.isSafeInteger(v)&&v>=lo&&v<=hi;
const num=v=>typeof v==='number'&&Number.isFinite(v)?v:0;
const text=(v,max)=>typeof v==='string'?v.replace(/[<>]/g,'').slice(0,max):'';
const MAXF=1e8; // frames: nunca lá chega (18 dias de combate)
export const clean=s=>text(s,1000).trim().slice(0,20)||'Amigo';
export const isId=v=>typeof v==='string'&&/^(H|g\d{1,9})$/.test(v);
const ids=(v,max)=>Array.isArray(v)?[...new Set(v.slice(0,max).filter(isId))]:[];
// {id: valor}: só ids a sério; f devolve undefined para deitar fora
function byId(o,f){ const r={}; if(isObj(o)) for(const k of Object.keys(o).slice(-100)) if(isId(k)){ const v=f(o[k]); if(v!==undefined) r[k]=v; } return r; }
export function cleanPick(p){ return Array.isArray(p)&&p.length?p.slice(0,2).map(x=>((x|0)%CHARS.length+CHARS.length)%CHARS.length):undefined; }

// regras da sala; serve também para as guardadas no browser
export function fixCfg(c){ if(!isObj(c)) c={}; const fmt=FMTS.includes(c.fmt)?c.fmt:'rei', hi=fmt==='duplas'?4:MAXP;
 return {fmt,max:Math.max(2,Math.min(hi,c.max|0||hi)),team:c.team?1:0,map:MAPS.includes(c.map)||c.map==='sorte'?c.map:'rua',
  ft:[1,2,3].includes(c.ft)?c.ft:2,rt:[0,60*60,99*60].includes(c.rt)?c.rt:99*60,pub:c.pub===0?0:1}; }

function cleanTour(t){ if(!isObj(t)) return null; const L=v=>Array.isArray(v)?v.slice(0,MAXP).map(s=>text(s,50)):[];
 return {label:text(t.label,20),champ:t.champ?clean(t.champ):null,n:num(t.n),next:L(t.next),waiting:L(t.waiting)}; }

// ---------- durante o combate ----------
const KEYS=1023; // todos os botões de B
const keys=(k,max)=>Array.isArray(k)&&k.length<=max?k.map(x=>x&KEYS):null;
function fight(d){
 if(!isInt(d.mid,0,MAXF)||!isInt(d.slot,0,3)) return null;
 const r={t:d.t,mid:d.mid,slot:d.slot}; if(d.side===0||d.side===1) r.side=d.side;
 if(d.t==='in'){ const k=keys(d.k,64); if(!k||!isInt(d.s,0,MAXF)) return null;
  return Object.assign(r,{s:d.s,k,ack:Array.isArray(d.ack)?d.ack.slice(0,4).map(x=>isInt(x,-1,MAXF)?x:-1):[],adv:num(d.adv),ts:num(d.ts)}); }
 if(d.t==='h') return isInt(d.f,0,MAXF)&&isInt(d.h,0,0xffffffff)?Object.assign(r,{f:d.f,h:d.h}):null;
 if(d.t==='emo') return isInt(d.n,0,3)?Object.assign(r,{n:d.n}):null;
 if(d.t==='ping') return Object.assign(r,{ts:num(d.ts)});
 if(d.t==='pong'){ if(isInt(d.to,0,3)) r.to=d.to; return Object.assign(r,{ts:num(d.ts)}); }
 return null;
}
const isFight=d=>d.mid!==undefined&&d.slot!==undefined;

// ---------- foto do combate (para quem entra a meio) ----------
// cópia só de dados: sem chaves perigosas, sem textos enormes, sem profundidade a mais. undefined = não presta
function plain(v,depth){
 if(v===null||typeof v==='boolean') return v;
 if(typeof v==='number') return Number.isFinite(v)?v:undefined;
 if(typeof v==='string') return text(v,160);
 if(typeof v!=='object'||depth<=0) return undefined;
 if(Array.isArray(v)){ if(v.length>128) return undefined; const r=[]; for(const x of v){ const y=plain(x,depth-1); if(y===undefined) return undefined; r.push(y); } return r; }
 const K=Object.keys(v), r={}; if(K.length>100) return undefined;
 for(const k of K){ if(!/^\w{1,20}$/.test(k)||k==='__proto__'||k==='constructor'||k==='prototype') return undefined; const y=plain(v[k],depth-1); if(y===undefined) return undefined; r[k]=y; }
 return r;
}
// tem todos os campos do modelo, do mesmo tipo (campos a null no modelo podem ter qualquer coisa)
const kind=v=>Array.isArray(v)?'array':typeof v;
const like=(o,model)=>isObj(o)&&Object.keys(model).every(k=>has(o,k)&&(model[k]===null||kind(o[k])===kind(model[k])));
const isChar=c=>isInt(c,0,CHARS.length-1);
const pair=(a,f)=>Array.isArray(a)&&a.length===2&&a.every(f);
const isNum=v=>typeof v==='number';
const isMove=m=>m===''||has(NORMALS,m)||isSpecial(m);
const GAME=newGame('online',1), FIGHTER=newFighter(0,0);
function cleanState(v,ctl){
 const G=plain(v,7); if(!like(G,GAME)) return null;
 const ok=G.mode==='online'&&['select','vs','fight','over'].includes(G.screen)&&isInt(G.champ,-1,1)&&isInt(G.rw,-1,1)&&isInt(G.frz,-1,1)
  &&pair(G.sel,s=>like(s,{i:0,ok:0,t:[]})&&isChar(s.i)&&s.t.length<=2&&s.t.every(isChar))
  &&pair(G.di,x=>isInt(x,0,2))&&pair(G.pi,isNum)&&pair(G.score,isNum)&&pair(G.rm,isNum)&&pair(G.carry,c=>c===null||like(c,{hp:0,meter:0}))
  &&(G.p.length===2||(G.p.length===0&&(G.screen==='select'||G.screen==='vs')))
  &&G.p.every(f=>like(f,FIGHTER)&&isChar(f.c)&&isMove(f.mv)&&(f.f===1||f.f===-1)&&f.h.length===FIGHTER.h.length&&f.pb.length===FIGHTER.pb.length&&[...f.h,...f.pb].every(isNum))
  &&G.pr.every(p=>like(p,{o:0,k:'',x:0,y:0,vx:0,vy:0,ay:0,w:0,h:0,t:0,dur:0,hits:0,m:{}})&&isInt(p.o,0,1))
  &&(G.adv===null||isObj(G.adv))&&(G.fa===null||(like(G.fa,{a:0,af:0,df:0,f0:0})&&isInt(G.fa.a,0,1)));
 if(!ok) return null; G.ctl=G.ctl?ctl:null; G.ev=[]; return G;
}
function cleanSnap(s,n,ctl){
 if(!isObj(s)||!isInt(s.f,0,MAXF)||!Array.isArray(s.inp)||s.inp.length!==n) return null;
 const inp=[]; for(const q of s.inp){ const k=isObj(q)&&isInt(q.s,0,MAXF)?keys(q.k,3600):null; if(!k) return null; inp.push({s:q.s,k}); }
 const G=cleanState(s.G,ctl); return G?{G,f:s.f,inp}:null;
}

// ---------- começo de um combate ----------
function match(d){
 const slots=ids(d.slots,4), n=slots.length;
 if(n<2||n!==d.slots.length||!isInt(d.mid,0,MAXF)||!isInt(d.seed,0,0xffffffff)||!isInt(d.delay,1,10)||!isInt(d.ft,1,3)||!isInt(d.rt,0,99*60)) return null;
 // cada lugar controla um lado, e só um
 if(!pair(d.ctl,L=>Array.isArray(L)&&(L.length===1||L.length===2)&&L.every(i=>isInt(i,0,n-1)))) return null;
 const all=[...d.ctl[0],...d.ctl[1]]; if(all.length!==n||new Set(all).size!==n) return null;
 const ctl=d.ctl.map(L=>L.slice());
 const r={t:'match',mid:d.mid,seed:d.seed,delay:d.delay,ft:d.ft,rt:d.rt,team:d.team?1:0,duo:d.duo?1:0,queue:d.queue?1:0,map:MAPS.includes(d.map)?d.map:'rua',
  slots,ctl,names:byId(d.names,clean),queueList:ids(d.queueList,MAXP),tour:cleanTour(d.tour)};
 if(d.picks){ if(!pair(d.picks,cleanPick)) return null; r.picks=d.picks.map(cleanPick); }
 if(d.presel){ if(!pair(d.presel,isChar)) return null; r.presel=d.presel.slice(); }
 if(d.snap){ r.snap=cleanSnap(d.snap,n,ctl); if(!r.snap) return null; }
 return r;
}

// ---------- mensagens que o anfitrião recebe ----------
export function fromGuest(d){
 if(!isObj(d)) return null; if(isFight(d)) return fight(d);
 switch(d.t){
  case 'ping': case 'pong': return {t:d.t,ts:num(d.ts)};
  case 'ready': return {t:'ready',v:!!d.v};
  case 'team': return {t:'team',v:d.v?1:0};
  case 'pick': { const c=cleanPick(d.c); return c?{t:'pick',c}:null; }
  case 'nick': return {t:'nick',n:clean(d.n)};
  case 'join': return {t:'join',n:clean(d.n),pick:cleanPick(d.pick)};
 }
 return null;
}
// ---------- mensagens que quem entrou recebe do anfitrião ----------
export function fromHost(d){
 if(!isObj(d)) return null; if(isFight(d)) return fight(d);
 switch(d.t){
  case 'ping': case 'pong': return {t:d.t,ts:num(d.ts)};
  case 'bye': case 'kicked': return {t:d.t};
  case 'full': return {t:'full',max:isInt(d.max,2,MAXP)?d.max:MAXP};
  case 'welcome': return isId(d.id)&&d.id!=='H'?{t:'welcome',id:d.id}:null;
  case 'lobby': return {t:'lobby',msg:text(d.msg,120)};
  case 'match': return match(d);
  case 'room': return {t:'room',members:ids(d.members,MAXP),names:byId(d.names,clean),queue:ids(d.queue,MAXP),fighters:Array.isArray(d.fighters)?ids(d.fighters,4):null,
   playing:!!d.playing,tour:cleanTour(d.tour),cfg:fixCfg(d.cfg),ready:byId(d.ready,v=>!!v),team:byId(d.team,v=>v===1?1:0),pick:byId(d.pick,cleanPick)};
 }
 return null;
}
