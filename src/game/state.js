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
 // opt.ft: vitórias para ganhar (melhor de 1/3/5 = 1/2/3); opt.rt: frames por ronda (0 = sem tempo)
 // opt.ctl: duplas online, que jogador (lugar) controla cada lado: [[lugares do lado 0],[lugares do lado 1]]; entra o seguinte quando um lutador cai
 // opt.picks: lutadores já escolhidos no lobby ([[...],[...]]): salta a escolha e vai logo para o VS
 const ps=opt.presel||[0,1];
 const G={mode, train:mode==='train'?1:0, team:opt.team&&mode!=='train'?1:0, queue:opt.queue?1:0, di:[0,0], carry:[null,null], screen:'select', sel:[{i:ps[0]|0,ok:0,t:[]},{i:ps[1]|0,ok:0,t:[]}], fr:0, rng:seed|0||12345,
  p:[], pr:[], ev:[], pi:[0,0], round:1, timer:ROUND_TIME, phase:'intro', pt:0, msg:'', msg2:'', msgT:0,
  freeze:0, frz:-1, slow:0, rw:-1, kosu:0, champ:-1, adv:null, fa:null, pid:0, roll:0, rm:[0,0], score:[0,0], ft:opt.ft||2, rt:opt.rt===undefined?ROUND_TIME:opt.rt, ctl:opt.ctl||null};
 if(opt.picks){ G.team=opt.picks[0].length>1||opt.picks[1].length>1?1:G.team; G.sel=opt.picks.map(t=>({i:t[0],ok:1,t:G.team?(t.length>1?t.slice(0,2):[t[0],t[0]]):[]})); G.screen='vs'; }
 G.timer=G.rt||ROUND_TIME; return G;
}
// entradas por lugar -> entradas por lado (só conta quem está a controlar o lutador em campo)
export function sideInputs(G,arr){ const c=G.ctl; if(!c) return [arr[0]|0,arr[1]|0];
 return [0,1].map(s=>{ const L=c[s]; return arr[L[Math.min(G.di[s],L.length-1)]]|0; }); }
// lutador em campo do jogador i (no modo dupla vai pela ordem escolhida)
export function charOf(G,i){ const s=G.sel[i]; return s.t.length?s.t[Math.min(G.di[i],s.t.length-1)]:s.i; }
export function startRound(G){
 const w=G.p.length?[G.p[0].wins,G.p[1].wins]:[0,0];
 G.p=[newFighter(charOf(G,0),0),newFighter(charOf(G,1),1)];
 G.p[0].wins=w[0]; G.p[1].wins=w[1];
 // modo dupla: quem ganhou a ronda continua com a vida e a barra que tinha
 if(G.team) for(let i=0;i<2;i++){ const c=G.carry[i]; if(c){ G.p[i].hp=G.p[i].rhp=c.hp; G.p[i].meter=c.meter; } }
 if(G.train){ G.p[0].meter=G.p[1].meter=200; }
 G.pr=[]; G.timer=G.rt||ROUND_TIME; G.phase='intro'; G.pt=0; G.freeze=0; G.slow=0; G.adv=null; G.fa=null;
}
export function ev(G,o){ o.fr=G.fr; G.ev.push(o); }
// impressão digital do estado (os PCs comparam-na para ver se os jogos ficaram diferentes): conta tudo, menos os
// eventos do frame, que são só para desenhar. Assim um campo novo fica logo vigiado.
export function hashG(G){ let h=2166136261; const s=JSON.stringify({...G,ev:0}); for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return h>>>0; }
