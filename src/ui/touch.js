// Controlos de toque: manípulo à esquerda, botões à direita e os botões de cada ecrã (escolha, fim, pausa).
// Só aparecem com `touch.on`: ligam-se ao primeiro toque e escondem-se quando se usa um teclado a sério.
import { app } from '../app/state.js';
import { CHARS } from '../game/characters.js';
import { B, H, SEL_COLS, W } from '../game/constants.js';
import { TOUCH_NAMES } from '../input/controls.js';
import { clearTouch, pressTouch, setTouchMode, touch } from '../input/touch.js';
import { trainKey } from '../input/keyboard.js';
import { audioInit } from '../audio/sfx.js';
import { NET } from '../net/rollback.js';
import { ROOM } from '../net/lobby.js';
import { cv, fx } from '../render/core.js';
import { selCell } from '../render/screens.js';
import { EMOS, emote } from './emotes.js';
import { setStatus } from './menu.js';
import { escKey, pauseGame } from './pause.js';

const el=document.getElementById('touch');
const PAD=[['grab',B.P|B.K],['s',B.S],['x',B.X],['p',B.P],['k',B.K],['g',B.G]]; // duas filas de três
let stick, knob, pad, bar, emos, btns=[], shown='';

// ---------- manípulo ----------
// Dentro do círculo conta a distância ao centro (dá para tocar duas vezes para correr); fora dele, o centro
// vai para o dedo. Se o dedo fugir, o centro vai atrás, para inverter a direção ser sempre rápido.
let sp=null; // {id,x,y}
const DIRS=B.L|B.R|B.U|B.D;
function stickAt(x,y){
 const r=stick.offsetWidth/2; let dx=x-sp.x, dy=y-sp.y; const d=Math.hypot(dx,dy);
 if(d>r){ sp.x+=dx*(1-r/d); sp.y+=dy*(1-r/d); dx*=r/d; dy*=r/d; }
 let k=0; const nx=dx/r, ny=dy/r;
 if(nx>0.3) k|=B.R; else if(nx<-0.3) k|=B.L;
 if(ny<-0.5) k|=B.U; else if(ny>0.42) k|=B.D; // saltar pede mais curso, para não saltar sem querer
 touch.tap|=k&~touch.held; touch.held=touch.held&~DIRS|k;
 const h=stick.parentNode.getBoundingClientRect();
 stick.style.left=sp.x-h.left+'px'; stick.style.top=sp.y-h.top+'px'; knob.style.transform=`translate(${dx*0.7}px,${dy*0.7}px)`;
}
function stickEnd(){ sp=null; touch.held&=~DIRS; stick.style.left=stick.style.top=knob.style.transform=''; }
function initStick(zone){
 zone.addEventListener('pointerdown',e=>{ if(sp) return; const b=stick.getBoundingClientRect(), cx=b.left+b.width/2, cy=b.top+b.height/2, inside=Math.hypot(e.clientX-cx,e.clientY-cy)<b.width*0.6;
  sp={id:e.pointerId,x:inside?cx:e.clientX,y:inside?cy:e.clientY}; zone.setPointerCapture(e.pointerId); stickAt(e.clientX,e.clientY); });
 zone.addEventListener('pointermove',e=>{ if(sp&&sp.id===e.pointerId) stickAt(e.clientX,e.clientY); });
 for(const t of ['pointerup','pointercancel']) zone.addEventListener(t,e=>{ if(sp&&sp.id===e.pointerId) stickEnd(); });
}

// ---------- botões ----------
// O dedo carrega no botão mais próximo e pode deslizar de um para outro sem levantar.
const fingers=new Map(); let boxes=[];
function padUpdate(){
 let k=0; const on=new Set(); for(const i of fingers.values()) if(i>=0){ k|=PAD[i][1]; on.add(i); }
 touch.tap|=k&~touch.held; touch.held=touch.held&DIRS|k; btns.forEach((b,i)=>b.classList.toggle('on',on.has(i)));
}
function padHit(e){ let best=-1, bd=1e9; boxes.forEach((b,i)=>{ const d=Math.hypot(e.clientX-b.x,e.clientY-b.y); if(d<b.r&&d<bd){ bd=d; best=i; } }); return best; }
function initPad(){
 pad.addEventListener('pointerdown',e=>{ boxes=btns.map(b=>{ const r=b.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2,r:r.width*0.85}; });
  pad.setPointerCapture(e.pointerId); fingers.set(e.pointerId,padHit(e)); padUpdate(); });
 pad.addEventListener('pointermove',e=>{ if(!fingers.has(e.pointerId)) return; const i=padHit(e); if(i>=0&&i!==fingers.get(e.pointerId)){ fingers.set(e.pointerId,i); padUpdate(); } });
 for(const t of ['pointerup','pointercancel']) pad.addEventListener(t,e=>{ if(fingers.delete(e.pointerId)) padUpdate(); });
}
export function releaseAll(){ fingers.clear(); clearTouch(); if(stick) stickEnd(); btns.forEach(b=>b.classList.remove('on')); }

// ---------- escolha de lutador: tocar numa cara leva o cursor até lá; tocar outra vez escolhe ----------
const mySide=()=>app.mode==='host'||app.mode==='guest'?NET.me:0;
function tapFace(x,y){
 const G=app.G, s=G.sel[mySide()], n=CHARS.length; if(G.sel[0].ok&&G.sel[1].ok&&mySide()===0){ pressTouch(B.P); return; } if(s.ok||touch.queue.length) return;
 const i=CHARS.findIndex((c,j)=>{ const b=selCell(G,j); return x>=b.x&&x<=b.x+b.s&&y>=b.y&&y<=b.y+b.s; });
 if(i<0) return; if(i===s.i){ pressTouch(B.P); return; }
 // caminho mais curto: com ou sem mudar de linha, e depois para a esquerda ou para a direita
 let best=null; for(const row of [0,1]){ const d=((i-s.i-row*SEL_COLS)%n+n)%n, p=[...Array(row).fill(B.D),...(d<=n/2?Array(d).fill(B.R):Array(n-d).fill(B.L))]; if(!best||p.length<best.length) best=p; }
 pressTouch(...best);
}
function initCanvas(){
 cv.addEventListener('pointerup',e=>{ const G=app.G; if(!touch.on||!G||app.paused||app.mode==='spec') return;
  if(G.screen==='vs'){ pressTouch(B.P); return; }
  if(G.screen==='select'){ const r=cv.getBoundingClientRect(); tapFace((e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height); } });
}

// ---------- que botões aparecem em cada ecrã ----------
const ACT={esc:escKey,p:()=>pressTouch(B.P),k:()=>pressTouch(B.K),emo:()=>emos.classList.toggle('hidden'),boneco:()=>trainKey('F3'),repor:()=>trainKey('F4')};
const b=(a,t,c)=>`<button class="tb ${c||''}" data-a="${a}">${t}</button>`;
function barHtml(G,scr){
 if(app.mode==='spec') return '';
 if(scr==='select'){ const s=G.sel[mySide()], go=G.sel[0].ok&&G.sel[1].ok, can=go?mySide()===0:!s.ok;
  return b('esc',app.roomInfo?'Pausa':'Menu')+(s.t.length?b('k','Desfazer'):'')+'<span class="tsp"></span>'+(can?b('p',go?'COMEÇAR!':G.team?'Escolher o '+(s.t.length+1)+'.º':'Escolher','go'):''); }
 if(scr==='over'&&G.pt>100&&!G.queue){ const v=(G.rm||[])[mySide()]; return b('p','Desforra',v===2?'':'go')+b('k','Outros lutadores',v===2?'go':'')+b('esc',app.roomInfo?'Pausa':'Menu'); }
 return '';
}
// chamado a cada frame pelo ciclo; só mexe no HTML quando alguma coisa muda
export function touchTick(){
 const G=app.G, scr=G?G.screen:'menu';
 if(document.body.dataset.ecra!==scr){ document.body.dataset.ecra=scr; releaseAll(); if(emos) emos.classList.add('hidden'); }
 const turn=touch.on&&!!G&&innerHeight>innerWidth; if(turn!==touch.turn){ touch.turn=turn; releaseAll(); }
 if(!touch.on||!bar) return;
 const html=G?barHtml(G,scr):'', play=scr==='fight'&&app.mode!=='spec', key=html+'|'+play+app.mode;
 if(key!==shown){ shown=key; bar.innerHTML=html; el.classList.toggle('play',play); el.classList.toggle('train',app.mode==='train'); el.classList.toggle('spec',app.mode==='spec'); }
 // durante um super os botões ficam quase transparentes (continuam a funcionar)
 el.classList.toggle('sup',play&&(!!fx.superFx||G.p.some(f=>f.st==='atk'&&f.mv==='SU')));
 if(play){ const f=G.p[mySide()]; btns[2].classList.toggle('ready',!!f&&f.meter>=100); }
}

// ---------- ecrã inteiro e ecrã sempre ligado ----------
const root=document.documentElement;
const standalone=()=>matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches||navigator.standalone===true;
function goFull(){ if(!root.requestFullscreen||document.fullscreenElement||standalone()) return; root.requestFullscreen({navigationUI:'hide'}).then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape')).catch(()=>{}); }
export function toggleFull(){
 if(document.fullscreenElement){ document.exitFullscreen(); return; }
 if(root.requestFullscreen){ if(touch.on) goFull(); else root.requestFullscreen().catch(()=>{}); return; }
 setStatus('No iPhone: carrega em Partilhar e depois em "Adicionar ao ecrã principal". A partir daí abre em ecrã inteiro.');
}
// na sala ou a jogar, o telemóvel não se pode apagar sozinho (a sala fechava)
let lock=null, asking=false;
function keepAwake(){
 const want=touch.on&&!document.hidden&&(ROOM.on||!!app.G);
 if(!want){ if(lock){ lock.release().catch(()=>{}); lock=null; } return; }
 if(lock||asking||!navigator.wakeLock) return; asking=true;
 navigator.wakeLock.request('screen').then(l=>{ lock=l; l.addEventListener('release',()=>{ if(lock===l) lock=null; }); }).catch(()=>{}).finally(()=>{ asking=false; });
}

export function initTouch(){
 el.innerHTML=`<div class="tzone"><div class="tstick"><i>▲</i><i>▶</i><i>▼</i><i>◀</i><b></b></div></div>
 <div class="tpad">${PAD.map(([a])=>`<button class="ta ta-${a}" tabindex="-1">${TOUCH_NAMES[a]}</button>`).join('')}</div>
 <div class="tside l"><button class="ti" data-a="esc" aria-label="Pausa">❚❚</button><button class="ti tr" data-a="boneco">Boneco</button></div>
 <div class="tside r"><button class="ti em" data-a="emo" aria-label="Bocas">💬</button><button class="ti tr" data-a="repor">Repor</button></div>
 <div class="temos hidden">${EMOS.map((s,i)=>`<button class="tb" data-emo="${i}">${s}</button>`).join('')}</div>
 <div class="tbar"></div><div class="trot"><i></i><b>Roda o telemóvel</b><p>O jogo joga-se com o telemóvel deitado. Se não rodar, desliga o bloqueio de rotação.</p><button class="tb" data-a="esc">Menu</button></div>`;
 const q=s=>el.querySelector(s); stick=q('.tstick'); knob=q('.tstick b'); pad=q('.tpad'); bar=q('.tbar'); emos=q('.temos'); btns=[...el.querySelectorAll('.ta')];
 initStick(q('.tzone')); initPad(); initCanvas();
 el.addEventListener('click',e=>{ const t=e.target.closest('button'); if(!t) return; if(t.dataset.emo){ emote(mySide(),+t.dataset.emo); emos.classList.add('hidden'); } else if(ACT[t.dataset.a]) ACT[t.dataset.a](); });
 // sem isto o iPhone abre a lupa, seleciona texto ou faz zoom com dois dedos a meio da luta
 for(const n of [q('.tzone'),pad]) n.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
 el.addEventListener('contextmenu',e=>e.preventDefault());

 if(matchMedia('(hover: none) and (pointer: coarse)').matches) setTouchMode(true);
 addEventListener('pointerdown',e=>{ if(e.pointerType==='touch') setTouchMode(true); },true);
 addEventListener('keydown',e=>{ if(e.code&&e.isTrusted&&!(e.target&&e.target.tagName==='INPUT')) setTouchMode(false); },true);
 addEventListener('click',e=>{ if(touch.on&&e.target.closest&&e.target.closest('[data-cpu],#bTrain,#lStart,#lReady')) goFull(); });
 document.getElementById('bFull').onclick=toggleFull;
 if(standalone()) document.getElementById('bFull').classList.add('hidden');
 addEventListener('blur',releaseAll);
 // o iPhone só dá som depois de largar o dedo, e corta-o quando se sai da app
 addEventListener('pointerup',audioInit,true);
 document.addEventListener('visibilitychange',()=>{ releaseAll(); if(document.hidden&&touch.on&&app.G&&app.G.screen==='fight'&&(app.mode==='cpu'||app.mode==='train')&&!app.paused) pauseGame(); keepAwake(); });
 setInterval(keepAwake,2000);
}
