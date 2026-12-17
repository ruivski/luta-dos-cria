// Espectador: recebe os inputs confirmados dos dois lutadores e repete o combate (sem previsão, um pouco atrasado).
import { app } from '../app/state.js';
import { step } from '../game/step.js';
import { handleEvents } from '../render/effects.js';
import { hashG } from './rollback.js';

export const SPEC={hashes:{},mid:-1,inp:[{},{}],last:[-1,-1],frame:0,lastMsg:0};
export function specStart(mid,delay){
 SPEC.mid=mid; SPEC.hashes={}; SPEC.inp=[{},{}]; SPEC.last=[delay-1,delay-1]; SPEC.frame=0; SPEC.lastMsg=performance.now();
 for(let f=0;f<delay;f++){ SPEC.inp[0][f]=0; SPEC.inp[1][f]=0; }
}
// d = mensagem 'in' de um dos lutadores (d.side = 0 ou 1)
export function specRecv(d){
 if(d.mid!==SPEC.mid||d.t!=='in') return; const q=SPEC.inp[d.side]; if(!q) return; SPEC.lastMsg=performance.now();
 for(let j=0;j<d.k.length;j++){ const f=d.s+j; if(q[f]===undefined) q[f]=d.k[j]; }
 while(q[SPEC.last[d.side]+1]!==undefined) SPEC.last[d.side]++;
}
export function specTick(){
 if(!app.G) return;
 const ready=Math.min(SPEC.last[0],SPEC.last[1]);
 // anda 1 frame por tick; se ficou para trás, apanha (até 4 de cada vez)
 let n=ready-SPEC.frame>12?4:1;
 while(n-->0&&SPEC.frame<=ready){ const f=SPEC.frame; step(app.G,[SPEC.inp[0][f]|0,SPEC.inp[1][f]|0]); handleEvents(app.G); SPEC.frame++; if(f%60===0) SPEC.hashes[f]=hashG(app.G);
  if(f%120===0){ for(const k in SPEC.inp[0]) if(+k<f-60){ delete SPEC.inp[0][k]; delete SPEC.inp[1][k]; } } }
}
