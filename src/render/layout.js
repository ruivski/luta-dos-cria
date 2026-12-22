// Arruma textos flutuantes para não se taparem. Sem canvas, para se poder testar em Node (tests/textos.js).
const GAP = 4;
export const overlap = (a, b, gap = 0) => a.x < b.x + b.w + gap && b.x < a.x + a.w + gap && a.y < b.y + b.h + gap && b.y < a.y + a.h + gap;

// Caixa {x,y,w,h} em píxeis do ecrã -> a mesma caixa dentro de [minX,maxX], abaixo de `top` e sem tocar
// nas que já estão em `placed` (desce até haver espaço). Junta-a a `placed`.
export function place(box, placed, { top, minX, maxX }) {
  const b = { ...box, y: Math.max(box.y, top) };
  b.x = Math.max(minX, Math.min(maxX - b.w, b.x));
  for (let hit; (hit = placed.find(o => overlap(b, o, GAP - 0.01)));) b.y = hit.y + hit.h + GAP;
  placed.push(b);
  return b;
}
