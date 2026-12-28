// Modo dupla: escolhe 2 lutadores cada, luta até um dos lados ficar sem ninguém.
import * as S from './sim-api.js';
const { B } = S;
const G = S.newGame('local', 99, { team: true });
const press = (a, b) => { S.step(G, [a, b]); S.step(G, [0, 0]); };
press(B.P, B.P); press(B.P, B.P); // 1.º e 2.º de cada lado
if (G.sel[0].t.length !== 2 || G.sel[1].t.length !== 2) throw new Error('escolha falhou ' + JSON.stringify(G.sel));
const teams = G.sel.map(s => s.t.slice());
let fr = 0, combats = new Set(), seen = [];
while (G.screen !== 'over' && fr++ < 200000) {
  // jogador 0 avança e ataca, jogador 1 fica parado: o 0 tem de ganhar 2 combates seguidos, sempre com o mesmo lutador
  const frente = G.p[0] && G.p[0].f < 0 ? B.L : B.R;
  S.step(G, [fr % 40 < 20 ? frente : fr % 4 < 2 ? B.P : 0, 0]);
  if (G.screen === 'fight') { combats.add(G.round); seen.push(G.p.map(f => f.c).join('-')); }
}
const uniq = [...new Set(seen)];
console.log('equipas', teams, 'combates', [...combats], 'lutadores em campo', uniq, 'campeão', G.champ);
if (G.champ !== 0 || combats.size !== 2 || uniq.join() !== [0, 1].map(i => teams[0][0] + '-' + teams[1][i]).join()) { console.log('FALHOU'); process.exit(1); }
console.log('modo dupla OK');
