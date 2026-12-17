// Pausa (Esc) com controlos e confirmação para sair.
import { app } from '../app/state.js';
import { keys } from '../input/keyboard.js';
import { toMenu } from './menu.js';

// ---- pausa (Esc) ----
export const pauseEl=document.getElementById('pause');
export function escKey(){ const rk=document.getElementById('ranking'); if(rk&&!rk.classList.contains('hidden')){ rk.classList.add('hidden'); return; } const hi=document.getElementById('history'); if(!hi.classList.contains('hidden')){ hi.classList.add('hidden'); return; } const mv=document.getElementById('moves'); if(!mv.classList.contains('hidden')){ mv.classList.add('hidden'); return; } if(!app.G) return; if(!app.paused&&!app.roomInfo&&(app.G.screen==='select'||app.G.screen==='over'&&app.G.pt>100)){ toMenu(); return; } if(app.paused) resume(); else pauseGame(); }
export function pauseGame(){ app.paused=true; keys.clear(); pauseEl.classList.remove('hidden'); document.getElementById('pSolo').classList.toggle('hidden',app.mode==='local'); document.getElementById('pLocal').classList.toggle('hidden',app.mode!=='local'); document.getElementById('pOnline').classList.toggle('hidden',!(app.mode==='host'||app.mode==='guest'||app.mode==='spec')); document.getElementById('pConfirm').classList.add('hidden'); document.getElementById('pQuit').classList.remove('hidden'); const R=app.roomInfo; document.getElementById('pLobby').classList.toggle('hidden',!(R&&R.host)); document.getElementById('pQuit').textContent=R?'Sair da sala':'Sair para o menu'; document.getElementById('pResume').focus(); }
export function resume(){ app.paused=false; keys.clear(); pauseEl.classList.add('hidden'); }
document.getElementById('pResume').onclick=resume;
document.getElementById('pQuit').onclick=()=>{ document.getElementById('pConfirm').classList.remove('hidden'); document.getElementById('pQuit').classList.add('hidden'); document.getElementById('pYes').focus(); };
document.getElementById('pNo').onclick=()=>{ document.getElementById('pConfirm').classList.add('hidden'); document.getElementById('pQuit').classList.remove('hidden'); };
document.getElementById('pYes').onclick=()=>{ resume(); toMenu(); };
document.getElementById('pLobby').onclick=()=>{ resume(); if(app.roomApi) app.roomApi.lobby(); };
