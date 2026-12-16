// Computador (3 níveis) e boneco do modo treino.
import { app } from '../app/state.js';
import { CHARS } from '../game/characters.js';
import { ACTIONABLE, B } from '../game/constants.js';
import { moveOf } from '../game/moves.js';

// ===================== CPU / BONECO =====================
export const AI=[{q:[],seen:-1,cool:0},{q:[],seen:-1,cool:0}];
export const DUMMY_NAMES=['parado','agachado','defende tudo','salta','CPU'];
export function seqQ(list){ const q=[]; for(const [b,n] of list) for(let i=0;i<n;i++) q.push(b); return q; }
export function cpuInput(G,i,lvl){
 const A=AI[i];
 if(G.screen==='select'){ A.t=(A.t||0)+1; if(G.sel[i].ok) return 0; if(A.t%25===0&&Math.random()<0.5) return B.R; if(A.t>90+Math.random()*60) { A.t=0; return B.P; } return 0; }
 if(G.screen!=='fight'||G.phase!=='fight') { A.q=[]; return 0; }
 const me=G.p[i], o=G.p[1-i]; const fw=me.f>0?B.R:B.L, bk=me.f>0?B.L:B.R; const d=Math.abs(o.x-me.x);
 const react=[0.22,0.5,0.82][lvl], aa=[0.15,0.45,0.85][lvl], pun=[0.2,0.55,0.9][lvl];
 if(A.q.length) return A.q.shift();
 if(A.cool>0) A.cool--;
 // está a levar / a defender: continua a defender
 if(me.st==='block') return bk|(me.cr?B.D:0);
 if(me.st==='hit'||me.st==='jug'||me.st==='kd'||me.st==='rise') return Math.random()<react?bk:0;
 const om=o.st==='atk'?moveOf(o.c,o.mv):null;
 // anti-aéreo
 if(o.y<-60&&o.st!=='jug'&&d<240&&o.vy>-6&&A.seen!==o.t+1000*o.jd&&ACTIONABLE[me.st]){ A.seen=o.t+1000*o.jd; if(Math.random()<aa){ A.q=seqQ([[B.D|B.S,2],[0,4]]); return A.q.shift(); } }
 // defender ataques
 if(om&&o.t<om.s&&d<260&&A.seen!==G.fr-o.t){ A.seen=G.fr-o.t; if(Math.random()<react){ const low=om.g==='l'; A.q=seqQ([[Math.random()<0.5?B.G:(bk|(low?B.D:0)),om.s+om.a+6]]); return A.q.shift(); } }
 // projéctil a vir
 for(const p of G.pr) if(p.o!==i&&Math.abs(p.x-me.x)<280&&(p.vx>0)===(p.x<me.x)&&A.cool<=0){ A.cool=30; if(Math.random()<react*0.6){ A.q=seqQ([[B.U|fw,3],[0,20],[B.K,2]]); } else A.q=seqQ([[bk,26]]); return A.q.shift(); }
 // castigar
 if(om&&o.t>=om.s+om.a&&d<170&&A.cool<=0){ A.cool=20; if(Math.random()<pun){
   if(me.meter>=100&&Math.random()<0.5) A.q=seqQ([[B.D|B.P,2],[B.D,6],[B.D|B.K,2],[0,4],[B.X,2],[0,4]]);
   else A.q=seqQ(Math.random()<0.5?[[B.P,2],[0,5],[B.P,2],[0,6],[B.P,2],[0,24],[B.D|B.S,2],[0,4]]:[[B.P,2],[0,5],[B.P,2],[0,6],[B.S,2],[0,8]]);
   return A.q.shift(); } }
 if(!ACTIONABLE[me.st]) return 0;
 const r=Math.random(); const C=CHARS[me.c].id;
 if(d>330){
  if(r<0.02*(lvl+1)&&!G.pr.some(p=>p.o===i)){ A.q=seqQ([[B.S,2],[0,12]]); return A.q.shift(); }
  if(r<0.006+lvl*0.003){ A.q=seqQ([[B.U|fw,4],[fw,26],[B.K,2],[0,10]]); return A.q.shift(); }
  if(r<0.02){ A.q=seqQ([[fw,2],[0,2],[fw,2],[0,14]]); return A.q.shift(); }
  return fw;
 }
 if(d>150){
  if(r<0.03){ A.q=seqQ([[fw|B.K,2],[0,20]]); return A.q.shift(); }
  if(r<0.045){ A.q=seqQ([[fw|B.S,2],[0,14]]); return A.q.shift(); }
  if(r<0.07) { A.q=seqQ([[bk,14]]); return A.q.shift(); }
  if(r<0.085){ A.q=seqQ([[B.D|bk|B.K,2],[0,10]]); return A.q.shift(); }
  return r<0.6?fw:0;
 }
 // perto
 if(r<0.05+lvl*0.02){ A.q=seqQ([[B.D|B.P,2],[B.D,6],[B.D|B.P,2],[B.D,6],[B.D|B.K,2],[0,4],[fw|B.S,2],[0,6]]); return A.q.shift(); }
 if(r<0.08+lvl*0.02){ A.q=seqQ([[B.P|B.K,2],[0,10]]); return A.q.shift(); }
 if(r<0.10){ A.q=seqQ([[fw|B.P,2],[0,14]]); return A.q.shift(); }
 if(r<0.13){ A.q=seqQ([[B.D|B.K,2],[0,10]]); return A.q.shift(); }
 if(r<0.16){ A.q=seqQ([[bk,10]]); return A.q.shift(); }
 if(r<0.18){ A.q=seqQ([[bk,2],[0,2],[bk,2],[0,16]]); return A.q.shift(); }
 return 0;
}
export function dummyInput(G,i){
 if(G.screen==='select') return cpuInput(G,i,1);
 if(app.dummyMode===4) return cpuInput(G,i,app.cpuLevel);
 const me=G.p[i], o=G.p[1-i]; if(!me) return 0; const bk=me.f>0?B.L:B.R;
 if(app.dummyMode===1) return B.D;
 if(app.dummyMode===3) return (G.fr%50<3)?B.U:0;
 if(app.dummyMode===2) return B.G;
 return 0;
}
