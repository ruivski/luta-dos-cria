// Deixa correr o src/net/rollback.js verdadeiro em Node: troca só os módulos do browser (desenho, som, menus, teclas) por versões vazias.
// Cada jogador importa o rollback com ?peer=..., o que lhe dá uma cópia só sua do estado (como se fosse outro PC).
// A simulação (src/game/) não é trocada.
const STUBS = {
  '/app/test-hooks.js': 'export const TEST = { netIn: null };',
  '/app/state.js': "export const app = { G: null, paused: false, mode: 'host' };",
  '/input/controls.js': 'export const readPad = () => 0, readSolo = () => 0;',
  '/render/core.js': 'export const ctx = {};',
  '/render/effects.js': 'export const seen = { hits: 0 }; export function handleEvents(G) { for (const e of G.ev) if (e.k === "hit" || e.k === "block") seen.hits++; }',
  '/render/index.js': 'export function logInput() {}',
  '/ui/emotes.js': 'export function emote() {}',
  '/ui/menu.js': 'export const lost = { msg: "" }; export function setStatus(s) { lost.msg = s; } export function toMenu() {}',
};
export async function resolve(spec, ctx, next) {
  if (spec.startsWith('stub:')) return { url: spec, shortCircuit: true };
  const peer = /\/src\/net\/rollback\.js(\?peer=\w+)$/.exec(ctx.parentURL || '');
  const key = peer && Object.keys(STUBS).find(k => spec.endsWith(k) && !spec.includes('/game/'));
  return key ? { url: 'stub:' + key + peer[1], shortCircuit: true } : next(spec, ctx);
}
export async function load(url, ctx, next) {
  if (!url.startsWith('stub:')) return next(url, ctx);
  return { format: 'module', source: STUBS[url.slice(5).split('?')[0]], shortCircuit: true };
}
