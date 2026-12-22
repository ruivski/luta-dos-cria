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
// todos os lutadores: cada um usa os especiais e o super, e o combate repete-se igual (com rollback a meio)
{ const {B,CHARS}=S, K=[B.S,B.D|B.S,B.R|B.S,B.L|B.S,B.X,B.P,B.K,B.U|B.R,B.G,0];
 for(let c=0;c<CHARS.length;c++){
  const play=rb=>{ let r=c+5; const R=()=>{ r=(r+0x6D2B79F5)|0; let t=Math.imul(r^r>>>15,1|r); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
   let G=S.newGame('local',c+1,{picks:[[c],[(c+3)%CHARS.length]]}), h=[0,0]; const mv=new Set();
   for(let i=0;i<9000;i++){ h=h.map(k=>R()<0.2?K[Math.floor(R()*K.length)]:k);
    if(G.p.length&&i%50===0) for(const f of G.p){ f.meter=200; f.hp=Math.max(f.hp,900); } // barra cheia e vida, para a luta durar
    if(rb&&i%7===0){ const g=structuredClone(G); S.step(G,[B.P,B.K]); G=g; } // previsão errada: volta atrás
    S.step(G,h.slice()); if(G.p.length&&G.p[0].st==='atk') mv.add(G.p[0].mv); }
   return [JSON.stringify(G),mv]; };
  const [a,mv]=play(false),[b]=play(true), falta=['QCF','DP','QCB','SU'].filter(m=>!mv.has(m));
  if(a!==b||falta.length){ console.log('FALHOU',CHARS[c].name,a!==b?'dessincronizou':'não usou '+falta); process.exit(1); } }
 console.log('todos os lutadores OK ('+CHARS.length+')'); }
