import * as S from './sim-api.js';
function run(seed,n){
 let r=seed; const R=()=>{r=(r*1103515245+12345)&0x7fffffff; return r/0x7fffffff;};
 const G=S.newGame('local',7); let hold=[0,0];
 const stats={hits:0,blocks:0,ko:0,moves:{},states:{}};
 for(let i=0;i<n;i++){
  const inp=[0,1].map(p=>{ if(R()<0.15) hold[p]=Math.floor(R()*1024)&~256; return hold[p]; });
  if(G.screen==='select'||G.screen==='over') { inp[0]=i%3?0:16; inp[1]=i%3?0:16; }
  S.step(G,inp);
  for(const e of G.ev){ if(e.k==='hit')stats.hits++; if(e.k==='block')stats.blocks++; if(e.k==='ko')stats.ko++; }
  if(G.p.length) for(const f of G.p){ stats.states[f.st]=(stats.states[f.st]||0)+1; if(f.st==='atk') stats.moves[f.mv]=(stats.moves[f.mv]||0)+1; if(!isFinite(f.x)||!isFinite(f.y)) throw new Error('nan'); }
 }
 return [G,stats];
}
const [g1,s1]=run(1,40000); const [g2]=run(1,40000);
const ok=JSON.stringify(g1)===JSON.stringify(g2);
console.log(s1);
console.log(ok?'determinista OK':'DESYNC'); if(!ok) process.exit(1);
