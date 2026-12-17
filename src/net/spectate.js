// Espectador: recebe os inputs confirmados de todos os lugares do combate e repete-o (sem previsão, um pouco atrasado).
import { app } from '../app/state.js';
import { step } from '../game/step.js';
import { sideInputs } from '../game/state.js';
import { handleEvents } from '../render/effects.js';
import { hashG } from './rollback.js';

export const SPEC={hashes:{},mid:-1,n:2,inp:[{},{}],last:[-1,-1],frame:0,lastMsg:0};
export function specStart(mid,delay,n){
 n=n||2; SPEC.mid=mid; SPEC.n=n; SPEC.hashes={}; SPEC.inp=[]; SPEC.last=[]; SPEC.frame=0; SPEC.lastMsg=performance.now();
 for(let s=0;s<n;s++){ SPEC.inp[s]={}; SPEC.last[s]=delay-1; for(let f=0;f<delay;f++) SPEC.inp[s][f]=0; }
}
// d = mensagem 'in' de um dos lugares (d.slot)
export function specRecv(d){
 if(d.mid!==SPEC.mid||d.t!=='in') return; const sl=d.slot===undefined?d.side:d.slot, q=SPEC.inp[sl]; if(!q) return; SPEC.lastMsg=performance.now();
 for(let j=0;j<d.k.length;j++){ const f=d.s+j; if(q[f]===undefined) q[f]=d.k[j]; }
 while(q[SPEC.last[sl]+1]!==undefined) SPEC.last[sl]++;
}
export function specTick(){
 if(!app.G) return;
 const ready=Math.min(...SPEC.last);
 // anda 1 frame por tick; se ficou para trás, apanha (até 4 de cada vez)
 let n=ready-SPEC.frame>12?4:1;
 while(n-->0&&SPEC.frame<=ready){ const f=SPEC.frame; const arr=SPEC.inp.map(q=>q[f]|0); step(app.G,sideInputs(app.G,arr)); handleEvents(app.G); SPEC.frame++; if(f%60===0) SPEC.hashes[f]=hashG(app.G);
  if(f%120===0){ for(const q of SPEC.inp) for(const k in q) if(+k<f-60) delete q[k]; } }
}
