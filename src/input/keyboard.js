// Teclado: teclas carregadas, atalhos globais (Esc, M silenciar, bocas, treino).
import { DUMMY_NAMES } from '../ai/cpu.js';
import { app } from '../app/state.js';
import { toggleMute } from '../audio/settings.js';
import { audioInit } from '../audio/sfx.js';
import { startRound } from '../game/state.js';
import { fx } from '../render/core.js';
import { EMOKEYS, emote } from '../ui/emotes.js';
import { escKey } from '../ui/pause.js';

// ===================== INPUT =====================
export const keys=new Set(), tapped=new Set(); export const has=c=>keys.has(c)||tapped.has(c);
export const GAMEKEYS=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','F2','F3','F4','Slash','Quote','ShiftLeft','ShiftRight'];
addEventListener('keydown',e=>{
 if(document.activeElement&&document.activeElement.tagName==='INPUT') return;
 if(GAMEKEYS.includes(e.code)) e.preventDefault();
 keys.add(e.code); tapped.add(e.code); audioInit();
 if(e.code==='Escape'){ escKey(); return; }
 if(e.code==='KeyM'){ toggleMute(); return; }
 if(app.paused) return;
 const em=EMOKEYS[e.code]; if(em&&app.G&&app.G.screen==='fight') emote(em[0],em[1]);
 if(app.G&&app.G.train){ if(e.code==='F2') fx.showBoxes=!fx.showBoxes; if(e.code==='F3') app.dummyMode=(app.dummyMode+1)%DUMMY_NAMES.length; if(e.code==='F4'&&app.G.screen==='fight'){ const s=app.G.sel; startRound(app.G); app.G.phase='fight'; app.G.msg=''; for(const f of app.G.p){ f.st='idle'; } } }
});
addEventListener('keyup',e=>keys.delete(e.code));
