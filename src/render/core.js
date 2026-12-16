// Canvas, imagens das caras, câmara base e estado visual partilhado (fx).
import { FACES } from '../data/faces.js';
import { H, SW } from '../game/constants.js';

// ===================== RENDER =====================
export const cv=document.getElementById('c'), ctx=cv.getContext('2d');
export const IMG={}; for(const k in FACES){ const im=new Image(); im.src=FACES[k]; IMG[k]=im; }
export const GYS=H-92;               // linha do chão no ecrã
export const cam={x:SW/2,z:1.3,y:0,shx:0,shy:0,shake:0,kz:0};
export const VIS=[{},{}];             // poses suavizadas (só visual)
// estado visual partilhado entre os módulos de desenho (não entra na simulação)
export const fx={parts:[],popups:[],trails:[[],[]],flashW:0,superFx:null,crowdHype:0,lastEvFr:0,showBoxes:false,koFlash:0,koTags:null,CURI:0};
export const lerp=(a,b,t)=>a+(b-a)*t, clamp=(v,a,b)=>v<a?a:v>b?b:v;
export const ease=t=>t<0?0:t>1?1:1-(1-t)*(1-t);

// ---------- utilidades de cor ----------
export function shade(hex,p){ const n=parseInt(hex.slice(1),16); const r=n>>16,g=n>>8&255,b=n&255; const f=v=>Math.max(0,Math.min(255,Math.round(v+p))); return `rgb(${f(r)},${f(g)},${f(b)})`; }
export function prng(seed){ let s=seed; return ()=>{ s=(Math.imul(s,1664525)+1013904223)|0; return ((s>>>8)&0xffff)/65536; }; }
