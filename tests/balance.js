// Teste de equilíbrio: vantagem em frames de cada golpe (a defender e a acertar) e bots a "spamar" contra um defensor perfeito.
// Correr: node tests/balance.js
import * as S from './sim-api.js'; const {B,CHARS,ACTIONABLE}=S;
function fight(c0,c1,seed){ const G=S.newGame('local',seed||1); G.sel=[{i:c0,ok:1,t:[]},{i:c1,ok:1,t:[]}];
 let n=0; while((G.screen!=='fight'||G.phase!=='fight')&&n++<2000) S.step(G,[n%20===0?B.P:0,n%20===0?B.P:0]); return G; }
const free=f=>ACTIONABLE[f.st]||(f.st==='atk'&&false);
const MOVES={'5P':B.P,'2P':B.D|B.P,'5K':B.K,'2K':B.D|B.K,'3K':(B.D|B.R)|B.K,'6P':B.R|B.P,'6K':B.R|B.K,'QCF':B.S,'DP':B.D|B.S,'QCB':B.R|B.S,'SU':B.X};
function adv(c,mv,block,dist){ const G=fight(c,0,3); G.train=1; const a=G.p[0], d=G.p[1]; a.x=600; d.x=600+(dist||110); a.meter=200; G.timer=99*60;
 for(let i=0;i<3;i++) S.step(G,[0,block?B.G:0]);
 const inp=MOVES[mv]; let fa=-1, fd=-1, res='whiff', started=false, hp0=d.hp;
 for(let t=0;t<260;t++){ const i1=t<2?inp:0; S.step(G,[i1,block?B.G:0]);
  if(a.st==='atk') started=true;
  if(d.st==='block') res='block'; if(d.st==='hit'||d.st==='jug'||d.st==='kd') res=res==='block'?'block':'hit';
  if(started&&fa<0&&a.st!=='atk'&&a.st!=='land'&&(ACTIONABLE[a.st]||a.st==='air')) fa=t;
  if(started&&res!=='whiff'&&fd<0&&ACTIONABLE[d.st]&&t>2) fd=t;
  if(fa>=0&&fd>=0) break; }
 return {res, adv: (fa>=0&&fd>=0)? fd-fa : null, dmg:hp0-d.hp};
}
console.log('VANTAGEM (frames; + = atacante pode atacar primeiro) — a defender com Shift / a acertar');
for(let c=0;c<CHARS.length;c++){ const row=[];
 for(const mv in MOVES){ const b=adv(c,mv,true), h=adv(c,mv,false); row.push(`${mv}:${b.res==='block'?(b.adv>=0?'+':'')+b.adv:b.res}/${h.res==='hit'?(h.adv>=0?'+':'')+h.adv:h.res}(${h.dmg})`); }
 console.log(CHARS[c].name.padEnd(7),row.join('  ')); }
// ---- spam contra defensor perfeito ----
function defender(G,i){ const me=G.p[i], o=G.p[1-i]; const fw=me.f>0?B.R:B.L; const d=Math.abs(o.x-me.x);
 const P=(G.fr%6<2)?B.P:0;
 if(o.st==='atk'){ const m=S.moveOf(o.c,o.mv); const rec=o.t>=m.s+m.a; if(rec&&d<200&&ACTIONABLE[me.st]&&o.y>=0) return P; return B.G; }
 if((o.st==='land'&&o.lr>4)||o.st==='throwing') return d<200?P:fw;
 const pr=G.pr.find(p=>p.o!==i); if(pr){ const pd=Math.abs(pr.x-me.x); if(d>260&&pd<170&&pd>60) return B.G|fw; return B.G; }
 if(d>140) return fw; return (G.fr%40<2)?(B.P|B.K):B.G; }
const SPAM={'5P':()=>B.P,'5K':()=>B.K,'2K':()=>B.D|B.K,'6P':()=>B.R|B.P,'6K':()=>B.R|B.K,'H':()=>B.S,'baixo+H':()=>B.D|B.S,'frente+H':()=>B.R|B.S,'agarrar':()=>B.P|B.K,'rolar':()=>B.G|B.R,'saltar+K':()=>B.U|B.R|B.K,'super':()=>B.X};
console.log('\nSPAM contra defensor perfeito (vida final spammer / defensor, 1 ronda)');
for(let c=0;c<CHARS.length;c++){ const row=[];
 for(const k in SPAM){ const G=fight(c,c,7); let n=0; while(G.phase==='fight'&&n++<99*60){ const a=G.p[0]; const fw=a.f>0?B.R:B.L; let i=SPAM[k](); if(i&B.R&&a.f<0) i=(i&~B.R)|B.L; S.step(G,[(G.fr%4<2)?i:(k==='rolar'?B.G:0),defender(G,1)]); }
  row.push(`${k}:${G.p[0].hp}/${G.p[1].hp}`); }
 console.log(CHARS[c].name.padEnd(7),row.join('  ')); }
