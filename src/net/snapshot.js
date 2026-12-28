// Foto do combate para quem entra a meio: um estado que já não muda + as teclas a partir daí.
// Sem nada do browser, para se poder testar em Node (tests/bugs.js).

// N = NET (rollback.js), G = estado atual. Devolve {G,f,inp} ou null.
export function confirmedSnapshot(N,G){
 let last=Infinity; for(let s=0;s<N.n;s++) if(s!==N.slot) last=Math.min(last,N.last[s]);
 // N.rb: primeiro frame com uma previsão falhada ainda por corrigir. Daí para a frente os estados guardados estão errados.
 const f=Math.min(last+1,N.frame,N.rb), st=N.states[f]||(f===N.frame?G:null); if(!st) return null;
 const inp=[]; for(let s=0;s<N.n;s++){ const Q=N.inp[s], k=[]; for(let j=f;s===N.slot?Q[j]!==undefined:j<=N.last[s];j++) k.push(Q[j]|0); inp.push({s:f,k}); }
 return {G:JSON.parse(JSON.stringify(st)),f,inp};
}
