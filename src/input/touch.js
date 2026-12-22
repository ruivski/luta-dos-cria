// Toque (telemóvel e tablet): estado dos botões do ecrã, lido como mais um teclado por readSolo().
// Quem desenha os botões e trata dos dedos é src/ui/touch.js.
// turn: telemóvel ao alto com um jogo aberto (aparece o aviso para rodar)
export const touch={on:false,turn:false,held:0,tap:0,queue:[]};
const subs=[];
export function onTouchMode(fn){ subs.push(fn); }
export function setTouchMode(on){ if(touch.on===on) return; touch.on=on; clearTouch(); if(typeof document!=='undefined') document.body.classList.toggle('touch',on); subs.forEach(f=>f(on)); }
export function clearTouch(){ touch.held=touch.tap=0; touch.queue.length=0; }
// carrega e larga, um botão por frame (a simulação só reage quando a tecla passa de solta a carregada)
export function pressTouch(...bits){ for(const b of bits) touch.queue.push(b,0); }
// chamado uma vez por frame lido; `tap` guarda os toques mais curtos do que um frame
export function readTouch(){ if(!touch.on) return 0; if(touch.queue.length) return touch.queue.shift(); const v=touch.held|touch.tap; touch.tap=0; return v; }
