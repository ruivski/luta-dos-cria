// Bugs já corrigidos que não podem voltar: empates, arremessos ao mesmo tempo, mensagem do super, foto a meio e deteção de jogos diferentes.
import assert from 'assert';
import * as S from './sim-api.js';
import { confirmedSnapshot } from '../src/net/snapshot.js';
const { B } = S;
const luta = (picks, opt) => { const G = S.newGame('online', 7, { picks, ...opt }); while (G.phase !== 'fight' || G.screen !== 'fight') S.step(G, [0, 0]); return G; };
const anda = (G, ate, max = 2000) => { let n = 0; while (!ate(G)) { assert(n++ < max, 'nunca aconteceu: ' + ate); S.step(G, [0, 0]); } };
const mata = (G, ...lados) => { for (const i of lados) G.p[i].hp = 0; const r = G.round; anda(G, () => G.round !== r || G.screen === 'over'); if (G.screen !== 'over') anda(G, () => G.phase === 'fight'); };

// 1) duplas: K.O. duplo com os dois no último lutador repete o combate; ninguém ganha por ser o lado 1
{ const G = luta([[0, 1], [2, 3]], { team: 1 });
  mata(G, 0, 1); assert.deepStrictEqual([G.di, G.p.map(f => f.c)], [[1, 1], [1, 3]]);
  G.p[0].hp = 500; G.p[1].hp = 0; G.p[0].hp = 0; mata(G, 0, 1);
  assert.deepStrictEqual([G.screen, G.di, G.score, G.p.map(f => [f.c, f.hp])], ['fight', [1, 1], [0, 0], [[1, 1000], [3, 1000]]]);
  mata(G, 0); assert.deepStrictEqual([G.screen, G.champ, G.score], ['over', 1, [0, 1]]); }
// empate quando um lado ainda tem lutador: esse lado ganha
for (const w of [0, 1]) { const G = luta([[0, 1], [2, 3]], { team: 1 }); mata(G, 1 - w); mata(G, 0, 1); assert.deepStrictEqual([G.screen, G.champ], ['over', w]); }

// 2) arremessos: no mesmo frame largam-se os dois; se um chega antes, ganha esse, seja de que lado for
const TH = B.P | B.K;
const agarra = (t0, t1) => { const G = luta([[0], [1]]); G.p[0].x = 600; G.p[1].x = 680; const evs = [];
  for (let i = 0; i < 60; i++) { S.step(G, [i === t0 ? TH : 0, i === t1 ? TH : 0]); evs.push(...G.ev.map(e => e.k)); } return { hp: G.p.map(f => f.hp), evs, G }; };
{ const r = agarra(2, 2); assert.deepStrictEqual(r.hp, [1000, 1000]); assert(r.evs.includes('tech') && !r.evs.includes('grab'));
  assert.strictEqual(r.G.p[0].x + r.G.p[1].x, 1280, 'afastam-se o mesmo');
  assert.deepStrictEqual(agarra(2, 4).hp, [1000, 880]); assert.deepStrictEqual(agarra(4, 2).hp, [880, 1000]);
  assert.deepStrictEqual(agarra(2, -1).hp, [1000, 880]); assert.deepStrictEqual(agarra(-1, 2).hp, [880, 1000]); }

// 3) "K.O. COM SUPER!" só quando foi mesmo o super a acabar
const fim = (G, inp) => { let n = 0, e; while (!(e = G.ev.find(x => x.k === 'ko'))) { assert(n++ < 400); S.step(G, [n < 3 ? inp : 0, 0]); } return e.tags; };
{ const G = luta([[2], [1]]); G.p[0].x = 600; G.p[1].x = 680; G.p[0].meter = 200; G.p[1].hp = 20;
  assert(fim(G, B.X).includes('K.O. COM SUPER!')); anda(G, () => G.round === 2 && G.phase === 'fight');
  G.p[0].x = 600; G.p[1].x = 680; G.p[1].hp = 20; G.p[0].hp = 700; assert(!fim(G, TH).includes('K.O. COM SUPER!')); }

// 4) quem entra a meio logo depois de uma previsão falhada recebe um estado certo
{ const tecla = f => f % 9 < 3 ? B.P : B.R, eu = f => f % 13 < 4 ? B.K : B.L, N = 40, CONF = 30, RB = 21;
  const certo = [luta([[0], [1]])]; for (let f = 0; f < N; f++) { const G = structuredClone(certo[f]); S.step(G, [eu(f), tecla(f)]); certo.push(G); }
  const NET = { n: 2, slot: 0, frame: N, rb: RB, last: [N + 1, CONF], states: {}, inp: [{}, {}] };
  for (let f = 0; f < N + 2; f++) NET.inp[0][f] = eu(f); for (let f = 0; f <= CONF; f++) NET.inp[1][f] = tecla(f);
  let G = structuredClone(certo[0]); for (let f = 0; f < N; f++) { NET.states[f] = structuredClone(G); S.step(G, [eu(f), f < RB ? tecla(f) : 0]); } // a partir de RB previu mal
  const ve = s => { const V = s.G; for (let f = s.f; f <= CONF; f++) S.step(V, s.inp.map(q => q.k[f - q.s])); return S.hashG(V); };
  assert.notStrictEqual(S.hashG(NET.states[CONF + 1]), S.hashG(certo[CONF + 1]), 'o teste tem de ter uma previsão falhada');
  assert.strictEqual(ve(confirmedSnapshot(NET, G)), S.hashG(certo[CONF + 1]));
  NET.rb = Infinity; NET.states = { ...certo }; const s = confirmedSnapshot(NET, certo[N]); assert.strictEqual(s.f, CONF + 1); assert.deepStrictEqual(s.inp.map(q => q.k.length), [N + 2 - s.f, 0]); }

// 5) a comparação entre PCs dá por qualquer campo diferente (antes escapavam a guarda, o acaso e o placar)
{ const G = luta([[0], [1]]), h = S.hashG(G); assert.strictEqual(S.hashG(JSON.parse(JSON.stringify(G))), h);
  for (const f of [g => g.rng++, g => g.score[1]++, g => g.p[0].gm--, g => g.p[1].wins++, g => g.timer--, g => g.p[0].stun++, g => g.di[0]++]) { const g = structuredClone(G); f(g); assert.notStrictEqual(S.hashG(g), h, String(f)); }
  const g = structuredClone(G); g.ev = [{ k: 'ui' }]; assert.strictEqual(S.hashG(g), h); }
console.log('bugs corrigidos OK');
