// Medições do online: dois jogadores com o rollback verdadeiro, em Node, com relógio virtual e uma rede simulada com semente.
// Dá sempre a mesma tabela (só os tempos por frame mudam com o PC). Falha se os dois jogos ficarem diferentes, se um parar ou se não houver luta.
// Correr: npm run bench:net            (tabela toda)
//         node tests/bench-net.js 120 10   (só 120 ms de ping e 10% de perda)
// ping = ida e volta. perda = mensagens que nunca chegam: é pior do que na realidade, porque o canal do PeerJS volta a mandar
// o que se perde (no jogo a perda aparece como atraso). Quem joga são dois CPUs no Difícil.
import { readFileSync } from 'node:fs';
import { register } from 'node:module';
register('./bench/stubs.js', import.meta.url);

const SRC = new URL('../src/', import.meta.url).href;
const { newGame } = await import(SRC + 'game/state.js');
const { CHARS } = await import(SRC + 'game/characters.js');
const { B } = await import(SRC + 'game/constants.js');
const { AI, cpuInput } = await import(SRC + 'ai/cpu.js');

const SECS = 60, MATCHES = CHARS.length, JITTER = 0.15, FRAME = 1000 / 60;
const PINGS = [0, 50, 100, 200], LOSSES = [0, 2, 5];

// atraso das teclas igual ao do jogo (delayFor em lobby.js, que não se pode importar sem browser)
const delayFor = ping => ping < 45 ? 1 : ping < 100 ? 2 : ping < 160 ? 3 : 4;
if (!readFileSync(new URL('net/lobby.js', SRC), 'utf8').includes('r<45?1:r<100?2:r<160?3:4')) {
  console.log('FALHOU: o delayFor de src/net/lobby.js mudou; atualiza o deste ficheiro.'); process.exit(1);
}

const clockNow = performance.now.bind(performance), mathRandom = Math.random;
let clock = 0, runs = 0;
globalThis.location = { search: '' };
function rng(seed) {
  let r = seed;
  return () => { r = (r + 0x6D2B79F5) | 0; let t = Math.imul(r ^ r >>> 15, 1 | r); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

async function makePlayer(slot, delay, seed) {
  const tag = `?peer=r${runs}s${slot}`;
  const { NET, netRecv, netReset, netTick } = await import(SRC + 'net/rollback.js' + tag);
  const { app } = await import('stub:/app/state.js' + tag), { TEST } = await import('stub:/app/test-hooks.js' + tag);
  const { seen } = await import('stub:/render/effects.js' + tag), { lost } = await import('stub:/ui/menu.js' + tag);
  const c = (seed - 1) % CHARS.length;
  app.G = newGame('online', seed, { picks: [[c], [(c + 3) % CHARS.length]] });
  TEST.netIn = (G, me) => G.screen === 'over' ? (G.pt % 30 < 2 ? B.P : 0) : cpuInput(G, me, 2); // no fim pedem os dois desforra
  netReset(slot, delay, 2, slot);
  return { NET, app, seen, lost, netRecv, netTick, next: slot * 7.3, checked: 0, depth: [], ms: [] };
}

// Um combate. damage(G) estraga o estado de um dos lados a meio (para provar que a verificação apanha).
async function play({ ping, loss, seed, damage }) {
  runs++; clock = 0;
  const rnd = rng(seed), inputRnd = rng(seed + 1000), queue = [], states = new Map(), out = { same: 0, diff: 0 };
  performance.now = () => clock; Math.random = inputRnd;
  for (let i = 0; i < 2; i++) AI[i] = { q: [], seen: -1, cool: 0 };
  const P = [await makePlayer(0, delayFor(ping), seed), await makePlayer(1, delayFor(ping), seed)];
  P.forEach((p, i) => { p.NET.out = d => {
    const lost = rnd() * 100 < loss, late = ping / 2 * (1 - JITTER + 2 * JITTER * rnd());
    if (!lost) queue.push({ at: clock + late, to: P[1 - i], d: structuredClone(d) });
  }; });
  for (; clock < SECS * 1000; clock++) {
    for (let j = 0; j < queue.length;) if (queue[j].at <= clock) { const [m] = queue.splice(j, 1); m.to.netRecv(m.d); } else j++;
    for (const p of P) while (clock >= p.next) {
      p.next += FRAME; const { NET } = p;
      if (damage && p === P[1] && NET.frame === 1200) { damage(p.app.G); damage = null; }
      const before = NET.frame, back = NET.frame - NET.rb, t0 = clockNow();
      p.netTick(); p.ms.push(clockNow() - t0);
      if (NET.frame > before && back > 0) p.depth.push(back);
      // compara o estado inteiro de cada frame já confirmado (o jogo só compara um resumo, de 60 em 60)
      for (const last = Math.min(NET.lastRemote, NET.frame - 1, NET.rb); p.checked <= last; p.checked++) {
        const f = p.checked, s = JSON.stringify(NET.states[f]);
        if (!states.has(f)) states.set(f, s); else { out[states.get(f) === s ? 'same' : 'diff']++; states.delete(f); }
      }
    }
  }
  performance.now = clockNow; Math.random = mathRandom;
  return { ...out, P };
}

const pct = (a, p) => a.length ? a[Math.min(a.length - 1, Math.floor(a.length * p))] : 0;
const n1 = x => x.toFixed(1).replace('.', ',');
const allMs = [], bad = []; let total = 0;
async function row(ping, loss) {
  const depth = []; let same = 0, diff = 0, frames = 0, back = 0, stalls = 0, slow = Infinity;
  for (let seed = 1; seed <= MATCHES; seed++) {
    const r = await play({ ping, loss, seed }); same += r.same; diff += r.diff; total++;
    for (const p of r.P) {
      frames += p.NET.frame; back += p.NET.rollbacks; stalls += p.NET.stalls; depth.push(...p.depth); for (const t of p.ms.slice(60)) allMs.push(t);
      slow = Math.min(slow, p.NET.frame / SECS);
      const why = p.lost.msg || (p.NET.desync ? 'aviso de dessincronização' : p.checked < p.NET.frame - 120 ? 'parou de confirmar frames' : !p.seen.hits ? 'ninguém bateu' : '');
      if (why) bad.push(`${ping} ms, ${loss}%, combate ${seed}: ${why}`);
    }
    if (r.diff || !r.same) bad.push(`${ping} ms, ${loss}%, combate ${seed}: ${r.diff} frames diferentes em ${r.same + r.diff}`);
    if (Math.min(...r.P.map(p => p.NET.frame)) < SECS * 60 * 0.8) bad.push(`${ping} ms, ${loss}%, combate ${seed}: o jogo parou ou ficou lento`);
  }
  depth.sort((a, b) => a - b);
  console.log(`| ${ping} ms | ${loss}% | ${delayFor(ping)} | ${n1(back / (frames / 60))} | ${pct(depth, 0.95)} / ${pct(depth, 1)} | ${n1(stalls / (frames / 3600))} | ${n1(slow)} | ${diff} em ${same + diff} |`);
}

const only = process.argv.slice(2).map(Number);
if (only.some(x => !(x >= 0))) { console.log('Uso: node tests/bench-net.js [ping em ms] [perda em %]'); process.exit(1); }
console.log('| Ping | Perda | Atraso das teclas (frames) | Rollbacks/s | Frames refeitos p95 / máx. | Esperas/min | Frames/s (pior jogador) | Frames diferentes |');
console.log('|---|---|---|---|---|---|---|---|');
if (only.length) await row(only[0], only[1] || 0); else for (const ping of PINGS) for (const loss of LOSSES) await row(ping, loss);

// controlo: com um jogo estragado de propósito a comparação tem de acusar (senão os zeros da tabela não valiam nada)
const ctl = await play({ ping: 100, loss: 0, seed: 1, damage: G => { G.p[0].gm -= 20; } });
if (!ctl.diff) bad.push('controlo: estraguei um dos jogos e a comparação não deu por isso');

allMs.sort((a, b) => a - b);
console.log(`\n${total} combates de ${SECS} s, os ${CHARS.length} lutadores. Controlo com um jogo estragado: ${ctl.diff ? 'apanhado' : 'NÃO apanhado'}.`);
console.log(`Simulação + rollback por frame (varia com o PC, sem desenho): p50 ${pct(allMs, 0.5).toFixed(2)} ms, p99 ${pct(allMs, 0.99).toFixed(2)} ms (um frame a 60 Hz são 16,7 ms).`);
console.log(bad.length ? 'FALHOU\n' + bad.slice(0, 20).join('\n') : 'rede OK');
process.exit(bad.length ? 1 : 0);
