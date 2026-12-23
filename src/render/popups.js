// Textos que saltam nos combates (nomes dos golpes, PARRY!, CONTRA!...) e bocas, arrumados para não se taparem.
import { app } from '../app/state.js';
import { GYS, cam, ctx, fx } from './core.js';
import { H, W } from '../game/constants.js';
import { drawEmotes } from './fighter.js';
import { place } from './layout.js';
import { touch } from '../input/touch.js';

const RISE = 0.8, SIDE = 200; // SIDE: margem dos lados, onde fica o contador de golpes
const toX = x => W / 2 + (x - cam.x) * cam.z + cam.shx, toY = y => GYS + (y - cam.y) * cam.z + cam.shy;

// o: {s texto, x, y (mundo), c cor, sz tamanho, own? lado do nome do especial}
export function popup(o) {
  // só um nome de especial por lutador: o novo tira o anterior
  if (o.own !== undefined) fx.popups = fx.popups.filter(p => p.own !== o.own);
  else {
    // o mesmo texto ainda no ecrã (HOPAK! HOPAK! HOPAK!) volta a saltar no mesmo sítio
    const same = fx.popups.find(p => p.s === o.s);
    if (same) { same.y -= same.t * RISE; same.t = 0; return; }
  }
  fx.popups.push({ t: 0, ...o });
}

// Até onde vai o HUD de cima (nomes, relógio e, por baixo dele, treino, torneio ou fila)
function hudBottom(G) {
  const R = app.roomInfo;
  if (G.train) return 176;
  if (R && R.tour) return 170;
  if (touch.on) return 182; // a barra do super está em cima
  return R && R.queue && R.queue.length ? 140 : 128;
}

export function drawTexts(G) {
  const top = hudBottom(G), placed = drawEmotes(G, toX, toY, top);
  if (fx.superFx && fx.superFx.t < 40) return; // a faixa do super já diz o nome
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  for (const p of fx.popups) {
    const z = cam.z, font = `900 italic ${p.sz * z}px system-ui,Arial`;
    ctx.font = font;
    const w = ctx.measureText(p.s).width + 10, h = p.sz * z * 1.05 + 6, y0 = toY(p.y - p.t * RISE) - p.sz * z * 0.82 - 3;
    // com K.O. ou TEMPO! no meio do ecrã, os textos vão para o espaço livre por cima
    const box = { x: toX(p.x) - w / 2, y: G.msg ? top : y0, w, h }, area = { top, minX: SIDE, maxX: W - SIDE };
    let b = place(box, placed, area);
    // quando o texto de cima desaparece, este sobe a deslizar (sem nunca passar por cima de outro)
    const off = p.off === undefined ? 0 : p.off + (b.y - y0 - p.off) * 0.35;
    if (!G.msg && off > b.y - y0 + 0.5) { placed.pop(); b = place({ ...box, y: y0 + off }, placed, area); }
    if (G.msg && b.y + h > H / 2 - 125) { placed.pop(); p.box = null; continue; }
    p.off = b.y - y0; p.box = b;
    const a = p.t < 40 ? 1 : Math.max(0, 1 - (p.t - 40) / 20), sc = p.t < 6 ? 1.3 - 0.3 * p.t / 6 : 1;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(b.x + w / 2, b.y + 3 + p.sz * z * 0.82); ctx.scale(sc, sc);
    ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 6 * z; ctx.strokeStyle = '#000'; ctx.strokeText(p.s, 0, 0);
    ctx.fillStyle = p.c; ctx.fillText(p.s, 0, 0); ctx.restore();
  }
}
