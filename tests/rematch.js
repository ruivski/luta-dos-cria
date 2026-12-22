// Desforra: mantém as regras da sala (rondas, tempo, dupla) e o placar, com e sem troca de lutadores.
import * as S from './sim-api.js';
const { B } = S;
let bad = 0;
const check = (n, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) { bad++; console.log('FALHOU', n, 'deu', got, 'devia ser', want); } };
for (const [ft, rt] of [[1, 3600], [3, 0], [2, 5940]]) for (const [vote, screen] of [[B.P, 'vs'], [B.K, 'select']]) {
  const G = S.newGame('online', 5, { ft, rt, picks: [[3], [2]], ctl: [[0], [1]] });
  let n = 0;
  while (G.screen !== 'over' && n++ < 60000) { if (G.p[1]) G.p[1].hp = Math.min(G.p[1].hp, 1); S.step(G, [n % 4 < 2 ? B.P | (G.p[0] && G.p[0].f > 0 ? B.R : B.L) : 0, 0]); }
  const nome = `ft=${ft} rt=${rt} -> ${screen}`;
  check(nome + ' fim', G.screen, 'over'); check(nome + ' rondas ganhas', G.p[0].wins, ft);
  for (let i = 0; i < 110; i++) S.step(G, [0, 0]);
  S.step(G, [vote, 0]); check(nome + ' espera pelos dois', G.screen, 'over');
  S.step(G, [0, vote]);
  check(nome, [G.screen, G.ft, G.rt, G.ctl, G.score], [screen, ft, rt, [[0], [1]], [1, 0]]);
}
if (bad) process.exit(1);
console.log('desforra mantém as regras OK');
