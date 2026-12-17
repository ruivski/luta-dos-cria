// Equilíbrio: CPU contra CPU entre todos os pares. Correr: node tests/winrate.js [combates por par] [nível CPU 1-3]
import * as S from './sim-api.js';
import { cpuInput, AI } from '../src/ai/cpu.js';
const {CHARS}=S, N=+process.argv[2]||60, lvl=+process.argv[3]||3;
const W=CHARS.map(()=>CHARS.map(()=>0)), T=CHARS.map(()=>CHARS.map(()=>0)); const tot=CHARS.map(()=>[0,0]);
let seed=1;
for(let a=0;a<CHARS.length;a++) for(let b=0;b<CHARS.length;b++){ if(a===b) continue;
 for(let k=0;k<N;k++){ const side=k%2; const c=side?[b,a]:[a,b];
  const G=S.newGame('cpu',seed++*7919,{picks:[[c[0]],[c[1]]],ft:2}); AI[0]={q:[],seen:-1,cool:0}; AI[1]={q:[],seen:-1,cool:0};
  let n=0; while(G.screen!=='over'&&n++<60*60*8) S.step(G,[cpuInput(G,0,lvl),cpuInput(G,1,lvl)]);
  if(G.screen!=='over') continue; const winC=c[G.champ];
  T[a][b]++; if(winC===a) W[a][b]++; } }
console.log('vitórias de linha contra coluna (%), CPU nível',lvl,'-',N,'combates por par');
console.log('        '+CHARS.map(c=>c.name.padEnd(8)).join(''));
for(let a=0;a<CHARS.length;a++){ let s=0,t=0; console.log(CHARS[a].name.padEnd(8)+CHARS.map((_,b)=>a===b?'  -     ':(Math.round(100*W[a][b]/T[a][b])+'%').padEnd(8)).join('')+' total '+Math.round(100*W[a].reduce((x,y)=>x+y)/T[a].reduce((x,y)=>x+y))+'%'); }
