// Música de fundo gerada por código (M liga/desliga).
import { au, audioInit, noise, tone } from './sfx.js';

// música procedimental simples (M liga/desliga)
export function toggleMusic(){ audioInit(); au.musicOn=!au.musicOn; if(au.musicOn) startMusic(); else { clearInterval(au.musicTimer); au.musicTimer=null; } }
export let mStep=0, mNext=0;
export function startMusic(){ if(!au.AC) return; mNext=au.AC.currentTime+0.05; mStep=0; clearInterval(au.musicTimer); au.musicTimer=setInterval(schedMusic,40); }
export const BASS=[45,45,57,45,43,43,55,43,41,41,53,41,43,43,55,47];
export function schedMusic(){ if(!au.AC||!au.musicOn) return; const spb=60/118/4;
 while(mNext<au.AC.currentTime+0.15){ const s=mStep%16, t=mNext;
  if(s%4===0){ tone('sine',140,40,0.18,0.55,t); }
  if(s===4||s===12){ const f=au.AC.createBiquadFilter(); noise(0.12,'bandpass',1800,0.28,t,0.8); }
  if(s%2===1) noise(0.03,'highpass',8000,0.08,t);
  const n=BASS[(Math.floor(mStep/16)%4)*4+Math.floor(s/4)]; if(s%2===0){ const hz=440*Math.pow(2,(n-69)/12); tone('sawtooth',hz,hz*0.98,spb*1.6,0.05,t); }
  if(s===0||s===10){ const hz=440*Math.pow(2,(n+12-69)/12); tone('square',hz*2,hz*2,spb*0.8,0.025,t); }
  mStep++; mNext+=spb; } }
