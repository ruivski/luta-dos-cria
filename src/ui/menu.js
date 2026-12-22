// Menu principal e arranque dos modos.
import { AI } from '../ai/cpu.js';
import { app } from '../app/state.js';
import { audioInit } from '../audio/sfx.js';
import { newGame } from '../game/state.js';
import { NET } from '../net/rollback.js';
import { fx } from '../render/core.js';
import { STAGES, stageThumb } from '../render/stage.js';
import { pauseEl } from './pause.js';

// ===================== MENU / MODOS =====================

export const menu=document.getElementById('menu'), status=document.getElementById('status');
export function setStatus(s){ status.textContent=s; }
export const QS=new URLSearchParams(location.search);
// link de convite (?sala=CÓDIGO): o código já vem escrito
if(QS.get('sala')){ const c=QS.get('sala').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,4); document.getElementById('code').value=c; if(c.length===4) setStatus('Convite para a sala '+c+': carrega em Entrar na sala.'); setTimeout(()=>document.getElementById('bJoin').scrollIntoView({block:'center'}),0); }
export function seed0(){ return QS.get('seed')?+QS.get('seed'):(Date.now()&0x7fffffff); }
export function startMode(m){ audioInit(); app.mode=m; AI[0]={q:[],seen:-1,cool:0}; AI[1]={q:[],seen:-1,cool:0}; app.G=newGame(m==='train'?'train':m,seed0(),{team:app.team}); menu.classList.add('hidden'); document.getElementById('moves').classList.add('hidden'); fx.parts=[]; fx.popups=[]; fx.superFx=null; }
export function toMenu(keepRoom){ try{ app.stage=localStorage.getItem('ldc.mapa')||'rua'; }catch(e){} app.paused=false; pauseEl.classList.add('hidden'); app.mode=null; app.G=null; NET.started=false; menu.classList.remove('hidden'); if(!keepRoom){ if(app.peer&&app.sayBye) app.sayBye(); dropPeer(); if(app.leaveRoom) app.leaveRoom(); } }
// larga a ligação online. Tira-a de app.peer ANTES de a destruir: o PeerJS avisa "ligação fechada" logo durante o destroy()
// e o lobby tem de perceber que foste tu a sair (senão tentava voltar à sala sozinho).
export function dropPeer(){ const p=app.peer; app.peer=null; app.conn=null; if(p) try{ p.destroy(); }catch(e){} }
document.getElementById('bLocal').onclick=()=>startMode('local');
document.getElementById('bTrain').onclick=()=>startMode('train');
document.querySelectorAll('[data-cpu]').forEach(b=>b.onclick=()=>{ app.cpuLevel=+b.dataset.cpu; startMode('cpu'); });
document.getElementById('bMoves').onclick=()=>document.getElementById('moves').classList.toggle('hidden');
document.getElementById('bMovesClose').onclick=()=>document.getElementById('moves').classList.add('hidden');

// Modo: duas caixas (Normal / Dupla). Vale para CPU, mesmo PC e online (quem cria a sala decide).
const modeCards=[...document.querySelectorAll('.mode-card')];
function setTeam(on){ app.team=on; modeCards.forEach(b=>{ const sel=(b.dataset.team==='1')===on; b.classList.toggle('sel',sel); b.setAttribute('aria-checked',String(sel)); }); }
modeCards.forEach(b=>b.onclick=()=>setTeam(b.dataset.team==='1'));

// escolha de mapa (o fundo do menu muda logo para se ver)
const MAP_ART={rua:'linear-gradient(#3d1f58,#b8465a 55%,#f08a4b 70%,#2a1a12 72%)',escola:'linear-gradient(#efe4c8 0 30%,#24483a 30% 62%,#5f8f6e 62% 78%,#b9824e 78%)',parque:'linear-gradient(#3d8fe0,#8cc8f5 50%,#3f9a46 52% 74%,#5fae45 76%)'};
// miniatura feita a partir do cenário verdadeiro (o gradiente fica de reserva)
function mapArt(id){ const u=stageThumb(id); return u?`url(${u}) center/cover no-repeat, ${MAP_ART[id]}`:MAP_ART[id]; }
const mapList=document.querySelector('#maps .map-list');
function setStage(id){ app.stage=id; try{ localStorage.setItem('ldc.mapa',id); }catch(e){} drawMaps(); }
function drawMaps(){ mapList.innerHTML=STAGES.map(s=>`<button class="map${app.stage===s.id?' sel':''}" role="radio" aria-checked="${app.stage===s.id}" data-id="${s.id}"><i style="background:${mapArt(s.id)}"></i><span>${s.name}</span></button>`).join(''); }
mapList.onclick=e=>{ const b=e.target.closest('.map'); if(b) setStage(b.dataset.id); };
drawMaps();
