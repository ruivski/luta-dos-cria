// "Mudar teclas" (dentro de Controlos e golpes): escolhe o esquema, clica numa ação e carrega na tecla nova.
// Guardado em localStorage 'ldc.teclas'. Esc cancela. M, Esc, Enter e os números (bocas) não se podem usar.
import { ACTS, KEYMAP, changedKeys, keyName, resetKeys, setKey } from '../input/controls.js';

const SCHEMES=[['solo','Sozinho e online'],['p1','Mesmo PC: jogador 1'],['p2','Mesmo PC: jogador 2']];
const BLOCKED=/^(Escape|KeyM|Enter|NumpadEnter|Digit\d|F\d+|Tab|Meta.*|ContextMenu)$/;
let sc='solo', waiting=null;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

function draw(){
 const box=document.getElementById('kScheme'), grid=document.getElementById('kGrid'); if(!box||!grid) return;
 box.innerHTML=SCHEMES.map(([v,t])=>`<button class="chip${sc===v?' on':''}" data-sc="${v}" role="radio" aria-checked="${sc===v}">${t}</button>`).join('');
 grid.innerHTML=ACTS.map(([a,t])=>`<button class="kbtn${waiting===a?' wait':''}" data-act="${a}"><span>${t}</span><span class="kk">${waiting===a?'<b>carrega numa tecla…</b>':KEYMAP[sc][a].slice(0,2).map(c=>'<kbd>'+esc(keyName(c))+'</kbd>').join('<i>ou</i>')}</span></button>`).join('')
  +`<button class="kbtn reset" data-reset="1"${changedKeys(sc)?'':' disabled'}><span>Repor as teclas de origem</span></button>`;
}
function onKey(e){
 if(!waiting) return;
 e.preventDefault(); e.stopImmediatePropagation();
 const note=document.getElementById('kNote');
 if(e.code==='Escape'){ waiting=null; draw(); return; }
 if(BLOCKED.test(e.code)){ if(note) note.textContent='Essa tecla ('+keyName(e.code)+') já faz outra coisa no jogo. Escolhe outra.'; return; }
 setKey(sc,waiting,e.code); waiting=null; if(note) note.textContent='Guardado. Clica noutra ação para mudar mais.'; draw();
}
export function initKeys(){
 const root=document.getElementById('keysEdit'); if(!root) return;
 root.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return;
  if(b.dataset.sc){ sc=b.dataset.sc; waiting=null; draw(); return; }
  if(b.dataset.reset){ resetKeys(sc); waiting=null; draw(); return; }
  if(b.dataset.act){ waiting=waiting===b.dataset.act?null:b.dataset.act; draw(); } });
 addEventListener('keydown',onKey,true); // antes dos atalhos do jogo (Esc fecha a janela, etc.)
 draw();
}
export const keysWaiting=()=>!!waiting;
