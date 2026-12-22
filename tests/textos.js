// Textos dos combates: nunca se tapam uns aos outros nem entram no HUD.
import { overlap, place } from '../src/render/layout.js';
let s = 7; const rnd = () => (s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 2 ** 32;
const area = { top: 128, minX: 200, maxX: 1080 }; let bad = 0;
for (let n = 0; n < 5000; n++) {
  const placed = [];
  for (let i = 0; i < 6; i++) place({ x: rnd() * 1280 - 50, y: rnd() * 500 - 50, w: 60 + rnd() * 350, h: 25 + rnd() * 35 }, placed, area);
  for (let i = 0; i < 6; i++) {
    const a = placed[i];
    if (a.y < area.top || a.x < area.minX - 0.01 || a.x + a.w > area.maxX + 0.01) bad++;
    for (let j = 0; j < i; j++) if (overlap(a, placed[j])) bad++;
  }
}
console.log('textos: 5000 casos,', bad, 'sobreposições'); process.exit(bad ? 1 : 0);
