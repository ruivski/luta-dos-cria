// Ciclo de jogo a 60 Hz fixos: lê inputs, avança a simulação e desenha.
import { TEST } from './test-hooks.js';
import { cpuInput, dummyInput } from '../ai/cpu.js';
import { musicTick } from '../audio/music.js';
import { app } from './state.js';
import { B } from '../game/constants.js';
import { step } from '../game/step.js';
import { touch } from '../input/touch.js';
import { readP1, readP2, readPad, readSolo } from '../input/controls.js';
import { tapped } from '../input/keyboard.js';
import { NET, hashG, netTick } from '../net/rollback.js';
import { specTick } from '../net/spectate.js';
import { handleEvents } from '../render/effects.js';
import { logInput, render } from '../render/index.js';
import { touchTick } from '../ui/touch.js';

// ===================== CICLO =====================
export let acc=0, last=performance.now();
export function frame(now){
 acc+=Math.min(100,now-last); last=now;
 while(acc>=1000/60){ acc-=1000/60; tick(); tapped.clear(); }
 touchTick(); render(app.G); musicTick(app.G); requestAnimationFrame(frame);
}
export function tick(){
 if(!app.G||!app.mode) return;
 if(app.mode==='spec'){ specTick(); return; }
 if(app.paused&&!(app.mode==='host'||app.mode==='guest')) return;
 if(app.mode==='host'||app.mode==='guest'){ netTick(); return; }
 if(touch.turn) return; // telemóvel ao alto: o jogo espera que o rodes (online não pode parar)
 let i1,i2;
 // 2 jogadores no mesmo PC: cada um no seu lado do teclado. Nos outros modos: teclas solo (WASD + J K L I U).
 if(app.mode==='local'){ i1=readP1()|readPad(0); i2=readP2()|readPad(1); }
 else if(app.mode==='cpu'){ i1=readSolo()|readPad(0); i2=cpuInput(app.G,1,app.cpuLevel); }
 else if(app.mode==='train'){ i1=readSolo()|readPad(0); i2=dummyInput(app.G,1); }
 if(TEST.override) { const o=TEST.override(app.G); if(o){ i1=o[0]; i2=o[1]; } }
 step(app.G,[i1,i2]);
 if(app.G.screen==='fight') logInput(i1,app.G.p[0]?app.G.p[0].f:1);
 handleEvents(app.G);
}
// arranca o ciclo de jogo (chamado por main.js depois de tudo carregado)
export function startLoop(){ requestAnimationFrame(frame); }
