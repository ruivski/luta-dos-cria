// Menu principal e arranque dos modos.
import { AI } from '../ai/cpu.js';
import { app } from '../app/state.js';
import { audioInit } from '../audio/sfx.js';
import { newGame } from '../game/state.js';
import { NET } from '../net/rollback.js';
import { fx } from '../render/core.js';
import { pauseEl } from './pause.js';

// ===================== MENU / MODOS =====================

export const menu=document.getElementById('menu'), status=document.getElementById('status');
export function setStatus(s){ status.textContent=s; }
export const QS=new URLSearchParams(location.search);
if(QS.get('sala')) document.getElementById('code').value=QS.get('sala').toUpperCase().slice(0,4);
export function seed0(){ return QS.get('seed')?+QS.get('seed'):(Date.now()&0x7fffffff); }
export function startMode(m){ audioInit(); app.mode=m; AI[0]={q:[],seen:-1,cool:0}; AI[1]={q:[],seen:-1,cool:0}; app.G=newGame(m==='train'?'train':m,seed0(),{team:app.team}); menu.classList.add('hidden'); document.getElementById('moves').classList.add('hidden'); fx.parts=[]; fx.popups=[]; fx.superFx=null; }
export function toMenu(){ app.paused=false; pauseEl.classList.add('hidden'); app.mode=null; app.G=null; NET.started=false; menu.classList.remove('hidden'); if(app.peer){ try{app.peer.destroy();}catch(e){} app.peer=null; app.conn=null; } }
document.getElementById('bLocal').onclick=()=>startMode('local');
document.getElementById('bTrain').onclick=()=>startMode('train');
document.querySelectorAll('[data-cpu]').forEach(b=>b.onclick=()=>{ app.cpuLevel=+b.dataset.cpu; startMode('cpu'); });
document.getElementById('bMoves').onclick=()=>document.getElementById('moves').classList.toggle('hidden');
document.getElementById('bMovesClose').onclick=()=>document.getElementById('moves').classList.add('hidden');

// Modo dupla: cada jogador escolhe 2 lutadores; quando um cai, entra o outro (vale para CPU, 2 jogadores e online)
const bTeam=document.getElementById('bTeam');
bTeam.onclick=()=>{ app.team=!app.team; bTeam.setAttribute('aria-pressed',String(app.team)); bTeam.textContent='Modo dupla: '+(app.team?'LIGADO':'desligado'); bTeam.classList.toggle('alt',!app.team); };
