// Controlo de som (menu e pausa): botão para silenciar (M) e volumes da música e dos efeitos.
import { audioInit, sfx } from '../audio/sfx.js';
import { onSom, setSom, som } from '../audio/settings.js';

function build(el){
 el.innerHTML=`<button class="som-btn" type="button" aria-pressed="false"><span class="som-ico" aria-hidden="true"></span><span class="som-txt"></span> <kbd class="k-only">M</kbd></button>
 <label class="som-sl"><span>Música</span><input type="range" min="0" max="100" step="5" data-k="music" aria-label="Volume da música"></label>
 <label class="som-sl"><span>Efeitos</span><input type="range" min="0" max="100" step="5" data-k="sfx" aria-label="Volume dos efeitos"></label>`;
 el.querySelector('.som-btn').onclick=e=>{ audioInit(); setSom({mute:!som.mute}); e.currentTarget.blur(); };
 el.querySelectorAll('input[type=range]').forEach(r=>{
  r.oninput=()=>{ audioInit(); setSom({[r.dataset.k]:r.value/100, mute:false}); };
  r.onchange=()=>{ if(r.dataset.k==='sfx') sfx('hit',0); r.blur(); };
 });
}
function paint(el){
 const b=el.querySelector('.som-btn'); b.setAttribute('aria-pressed',String(som.mute)); b.classList.toggle('off',som.mute);
 el.querySelector('.som-ico').textContent=som.mute?'🔇':'🔊';
 el.querySelector('.som-txt').textContent=som.mute?'Som desligado':'Som ligado';
 el.querySelectorAll('input[type=range]').forEach(r=>{ r.value=Math.round(som[r.dataset.k]*100); r.disabled=som.mute; });
 el.classList.toggle('muted',som.mute);
}
export function initSound(){
 const els=[...document.querySelectorAll('[data-som]')];
 els.forEach(build); els.forEach(paint);
 onSom(()=>els.forEach(paint));
}
