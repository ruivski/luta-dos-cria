// Estado do jogo: RNG determinístico, criação de lutadores, novo jogo e nova ronda.
import { HIST, ROUND_TIME, SW } from './constants.js';

// ---------- RNG determinístico ----------
export function rnd(G){ G.rng=(Math.imul(G.rng,1664525)+1013904223)|0; return ((G.rng>>>8)&0xffff)/65536; }

// ---------- estado ----------
export function newFighter(c,side){
 return {c, x: side? SW/2+170 : SW/2-170, y:0, vx:0, vy:0, pv:0, f: side?-1:1,
  hp:1000, rhp:1000, rhpT:0, meter:0, st:'intro', t:0, mv:'', sc:0, hitN:0, lastHitT:-99, contact:0, cw:0,
  stun:0, stop:0, combo:0, cdmg:0, jug:0, kdl:0, inv:0, tinv:0, k:0, pk:0,
  h:new Array(HIST).fill(5), pb:new Array(HIST).fill(0), gpt:99, gm:100, jd:0, airAtk:0, wins:0, lr:0, bnc:0, hitT:-99, chT:-99, blkT:-99, guard:0};
}
export function newGame(mode,seed,opt){
 opt=opt||{};
 // opt.team: modo dupla (cada um escolhe 2 lutadores; quando um cai entra o outro)
 // opt.queue: sala com fila (no fim não há desforra; quem manda é o anfitrião). opt.presel: cursores começam nos lutadores da partida anterior
 const ps=opt.presel||[0,1];
 return {mode, train:mode==='train'?1:0, team:opt.team&&mode!=='train'?1:0, queue:opt.queue?1:0, di:[0,0], carry:[null,null], screen:'select', sel:[{i:ps[0]|0,ok:0,t:[]},{i:ps[1]|0,ok:0,t:[]}], fr:0, rng:seed|0||12345,
  p:[], pr:[], ev:[], pi:[0,0], round:1, timer:ROUND_TIME, phase:'intro', pt:0, msg:'', msg2:'', msgT:0,
  freeze:0, frz:-1, slow:0, rw:-1, champ:-1, adv:null, fa:null, pid:0, roll:0, score:[0,0]};
}
// lutador em campo do jogador i (no modo dupla vai pela ordem escolhida)
export function charOf(G,i){ const s=G.sel[i]; return s.t.length?s.t[Math.min(G.di[i],s.t.length-1)]:s.i; }
export function startRound(G){
 const w=G.p.length?[G.p[0].wins,G.p[1].wins]:[0,0];
 G.p=[newFighter(charOf(G,0),0),newFighter(charOf(G,1),1)];
 G.p[0].wins=w[0]; G.p[1].wins=w[1];
 // modo dupla: quem ganhou a ronda continua com a vida e a barra que tinha
 if(G.team) for(let i=0;i<2;i++){ const c=G.carry[i]; if(c){ G.p[i].hp=G.p[i].rhp=c.hp; G.p[i].meter=c.meter; } }
 if(G.train){ G.p[0].meter=G.p[1].meter=200; }
 G.pr=[]; G.timer=ROUND_TIME; G.phase='intro'; G.pt=0; G.freeze=0; G.slow=0; G.adv=null; G.fa=null;
}
export function ev(G,o){ o.fr=G.fr; G.ev.push(o); }
