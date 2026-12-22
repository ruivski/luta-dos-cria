// Teclas -> botões do jogo. Cada esquema é uma tabela: botão -> lista de teclas (KeyboardEvent.code).
// SOLO: contra o CPU, treino e online. Uma mão no WASD, a outra no J K L I U, defesa no espaço.
// P1 / P2: dois jogadores no mesmo teclado (cada um no seu lado).
import { B } from '../game/constants.js';
import { has, keys } from './keyboard.js';
import { onTouchMode, readTouch, touch } from './touch.js';

const GRAB = B.P | B.K;

// Ações que se podem mudar (nome curto, texto, bit). As teclas por defeito ficam em DEFAULTS;
// o que o jogador mudar fica em localStorage 'ldc.teclas' ({esquema:{ação:[códigos]}}).
export const ACTS = [
  ['u', 'Saltar', B.U], ['d', 'Agachar', B.D], ['l', 'Esquerda', B.L], ['r', 'Direita', B.R],
  ['p', 'Soco', B.P], ['k', 'Pontapé', B.K], ['s', 'Especial', B.S], ['x', 'Super', B.X],
  ['grab', 'Arremesso', GRAB], ['g', 'Defender', B.G],
];
const DEFAULTS = {
  solo: { l: ['KeyA', 'ArrowLeft'], r: ['KeyD', 'ArrowRight'], u: ['KeyW', 'ArrowUp'], d: ['KeyS', 'ArrowDown'],
    p: ['KeyJ', 'KeyF'], k: ['KeyK', 'KeyG'], s: ['KeyL', 'KeyH'], x: ['KeyR', 'KeyI'], grab: ['KeyE', 'KeyU'], g: ['ShiftLeft', 'Space'] },
  p1: { l: ['KeyA'], r: ['KeyD'], u: ['KeyW'], d: ['KeyS'], p: ['KeyF'], k: ['KeyG'], s: ['KeyH'], x: ['KeyR'], grab: ['KeyE'], g: ['ShiftLeft'] },
  p2: { l: ['ArrowLeft'], r: ['ArrowRight'], u: ['ArrowUp'], d: ['ArrowDown'], p: ['Comma', 'Numpad1'], k: ['Period', 'Numpad2'],
    s: ['Slash', 'Minus', 'Numpad3'], x: ['KeyL', 'NumpadAdd'], grab: ['KeyK', 'Numpad4'], g: ['ShiftRight', 'Numpad0'] },
};
const ENTER = { solo: ['Enter'], p1: ['Enter', 'Space'], p2: ['NumpadEnter'] };
const clone = o => JSON.parse(JSON.stringify(o));
const store = typeof localStorage !== 'undefined' ? localStorage : null;
export const KEYMAP = (() => { const m = clone(DEFAULTS); try { const c = JSON.parse(store.getItem('ldc.teclas') || '{}') || {};
  for (const sc in m) for (const a in m[sc]) if (c[sc] && Array.isArray(c[sc][a]) && c[sc][a].length) m[sc][a] = c[sc][a].filter(x => typeof x === 'string').slice(0, 4); } catch (e) {} return m; })();

// no telemóvel as ajudas mostram os nomes dos botões do ecrã em vez das teclas
export const TOUCH_NAMES = { u: '↑', d: '↓', l: '←', r: '→', p: 'SOCO', k: 'PONTAPÉ', s: 'ESP', x: 'SUPER', grab: 'AGARRA', g: 'DEFESA' };
const onScreen = sc => touch.on && sc === 'solo';
const mainKey = (sc, a) => onScreen(sc) ? TOUCH_NAMES[a] : keyName(KEYMAP[sc][a][0]);
const twoKeys = (sc, a) => onScreen(sc) ? [TOUCH_NAMES[a]] : KEYMAP[sc][a].slice(0, 2).map(keyName);

export const BINDINGS = { solo: [], p1: [], p2: [] };
// Texto das teclas para os ecrãs de ajuda (seleção, pausa, fim de partida); atualiza quando mudas as teclas
export const KEY_LABELS = { solo: {}, p1: {}, p2: {} };
// nome curto de uma tecla para mostrar no ecrã (teclado português)
export function keyName(code) {
  if (!code) return '?';
  const N = { Space: 'Espaço', ShiftLeft: 'Shift', ShiftRight: 'Shift dir.', ControlLeft: 'Ctrl', ControlRight: 'Ctrl dir.', AltLeft: 'Alt', AltRight: 'Alt Gr',
    ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Comma: ',', Period: '.', Slash: '-', Minus: "'", Semicolon: 'Ç', Quote: 'º',
    BracketLeft: '+', BracketRight: '´', Backslash: '~', IntlBackslash: '<', Enter: 'Enter', Tab: 'Tab', CapsLock: 'Caps', Backspace: 'Apagar', NumpadEnter: 'Enter num.', NumpadAdd: '+ num.' };
  if (N[code]) return N[code];
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  if (code.startsWith('Numpad')) return code.slice(6) + ' num.';
  return code;
}
function rebuild() {
  for (const sc in KEYMAP) {
    BINDINGS[sc] = ACTS.map(([a, , bit]) => [bit, KEYMAP[sc][a]]).concat([[B.ENT, ENTER[sc]]]);
    const n = a => mainKey(sc, a), two = a => twoKeys(sc, a).join(' ou ');
    Object.assign(KEY_LABELS[sc], { p: n('p'), k: n('k'), sp: n('s'), su: two('x'), grab: two('grab'), g: n('g'), left: n('l'), right: n('r'), down: n('d'), up: n('u') });
  }
  applyKeyLabels();
}
// Atualiza as teclas escritas no HTML: <kbd data-key="solo.p"> (1.ª tecla) e <span data-keys="solo.x"> (até 2 teclas, "X ou Y")
export function applyKeyLabels() {
  if (typeof document === 'undefined') return;
  const safe = s => s.replace(/[&<>]/g, '');
  for (const el of document.querySelectorAll('[data-key]')) { const [sc, a] = el.dataset.key.split('.'); el.textContent = mainKey(sc, a); }
  for (const el of document.querySelectorAll('[data-keys]')) { const [sc, a] = el.dataset.keys.split('.');
    el.innerHTML = twoKeys(sc, a).map(c => '<kbd>' + safe(c) + '</kbd>').join('<i>ou</i>'); }
}
function save() { const out = {}; for (const sc in KEYMAP) for (const a in KEYMAP[sc]) if (JSON.stringify(KEYMAP[sc][a]) !== JSON.stringify(DEFAULTS[sc][a])) (out[sc] = out[sc] || {})[a] = KEYMAP[sc][a];
  try { store.setItem('ldc.teclas', JSON.stringify(out)); } catch (e) {} }
// Muda a tecla principal de uma ação. Se essa tecla já era de outra ação do mesmo esquema, trocam
// (a outra fica com a tecla antiga desta), para nunca haver duas ações na mesma tecla.
export function setKey(sc, act, code) {
  const M = KEYMAP[sc], old = M[act][0];
  for (const a in M) if (a !== act && M[a].includes(code)) { const wasMain = M[a][0] === code; M[a] = M[a].filter(c => c !== code); if (wasMain || !M[a].length) M[a].unshift(old); }
  M[act] = [code, ...M[act].filter(c => c !== code && c !== old)];
  for (const a in M) if (a !== act) M[act] = M[act].filter((c, i) => i === 0 || !M[a].includes(c)); // alternativas que chocam saem
  save(); rebuild();
}
export function resetKeys(sc) { KEYMAP[sc] = clone(DEFAULTS[sc]); save(); rebuild(); }
export function changedKeys(sc) { return JSON.stringify(KEYMAP[sc]) !== JSON.stringify(DEFAULTS[sc]); }
rebuild(); onTouchMode(rebuild);

export const keyScheme = (mode, side) => (mode === 'local' ? (side ? 'p2' : 'p1') : 'solo');

export function readKeys(scheme) {
  let k = 0;
  for (const [bit, codes] of BINDINGS[scheme]) if (codes.some(has)) k |= bit;
  return k;
}
export const readSolo = () => readKeys('solo') | readTouch();
export const readP1 = () => readKeys('p1');
export const readP2 = () => readKeys('p2');

addEventListener('blur', () => keys.clear());

// Comando (gamepad) opcional, igual em todos os modos.
export function readPad(n) {
  const ps = navigator.getGamepads ? navigator.getGamepads() : [];
  const p = ps && ps[n]; if (!p) return 0;
  const b = i => p.buttons[i] && p.buttons[i].pressed;
  const ax = p.axes[0] || 0, ay = p.axes[1] || 0;
  let k = 0;
  if (b(14) || ax < -0.5) k |= B.L; if (b(15) || ax > 0.5) k |= B.R;
  if (b(12) || ay < -0.5) k |= B.U; if (b(13) || ay > 0.5) k |= B.D;
  if (b(2)) k |= B.P; if (b(0)) k |= B.K; if (b(3) || b(1)) k |= B.S;
  if (b(5) || b(7)) k |= B.X; if (b(4) || b(6)) k |= B.G; if (b(9)) k |= B.ENT;
  return k;
}
