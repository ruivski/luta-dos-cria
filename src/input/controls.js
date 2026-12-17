// Teclas -> botões do jogo. Cada esquema é uma tabela: botão -> lista de teclas (KeyboardEvent.code).
// SOLO: contra o CPU, treino e online. Uma mão no WASD, a outra no J K L I U, defesa no espaço.
// P1 / P2: dois jogadores no mesmo teclado (cada um no seu lado).
import { B } from '../game/constants.js';
import { has, keys } from './keyboard.js';

const GRAB = B.P | B.K;

export const BINDINGS = {
  solo: [
    [B.L, ['KeyA', 'ArrowLeft']], [B.R, ['KeyD', 'ArrowRight']],
    [B.U, ['KeyW', 'ArrowUp']],   [B.D, ['KeyS', 'ArrowDown']],
    [B.P, ['KeyJ', 'KeyF']],      [B.K, ['KeyK', 'KeyG']],
    [B.S, ['KeyL', 'KeyH']],      [B.X, ['KeyI', 'KeyR']],
    [GRAB, ['KeyU', 'KeyE']],     [B.G, ['Space', 'ShiftLeft']],
    [B.ENT, ['Enter']],
  ],
  p1: [
    [B.L, ['KeyA']], [B.R, ['KeyD']], [B.U, ['KeyW']], [B.D, ['KeyS']],
    [B.P, ['KeyF']], [B.K, ['KeyG']], [B.S, ['KeyH']], [B.X, ['KeyR']],
    [GRAB, ['KeyE']], [B.G, ['ShiftLeft']], [B.ENT, ['Enter', 'Space']],
  ],
  p2: [
    [B.L, ['ArrowLeft']], [B.R, ['ArrowRight']], [B.U, ['ArrowUp']], [B.D, ['ArrowDown']],
    [B.P, ['Comma', 'Numpad1']], [B.K, ['Period', 'Numpad2']],
    [B.S, ['Slash', 'Minus', 'Numpad3']], [B.X, ['KeyL', 'NumpadAdd']],
    [GRAB, ['KeyK', 'Numpad4']], [B.G, ['ShiftRight', 'Numpad0']], [B.ENT, ['NumpadEnter']],
  ],
};

// Texto das teclas para os ecrãs de ajuda (seleção, pausa). As alternativas (F G H, Espaço) funcionam na mesma.
export const KEY_LABELS = {
  solo: { p: 'J', k: 'K', sp: 'L', su: 'R ou I', grab: 'E ou U', g: 'Shift', left: 'A', right: 'D', down: 'S' },
  p1:   { p: 'F', k: 'G', sp: 'H', su: 'R', grab: 'E', g: 'Shift esq.', left: 'A', right: 'D', down: 'S' },
  p2:   { p: ',', k: '.', sp: '-', su: 'L', grab: 'K', g: 'Shift dir.', left: '←', right: '→', down: '↓' },
};
export const keyScheme = (mode, side) => (mode === 'local' ? (side ? 'p2' : 'p1') : 'solo');

export function readKeys(scheme) {
  let k = 0;
  for (const [bit, codes] of BINDINGS[scheme]) if (codes.some(has)) k |= bit;
  return k;
}
export const readSolo = () => readKeys('solo');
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
