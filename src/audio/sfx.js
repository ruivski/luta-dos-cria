// Efeitos sonoros gerados por código (Web Audio).
// ===================== ÁUDIO =====================
// contexto de áudio partilhado com a música
// MASTER (silenciar) <- SFX (volume dos efeitos) e MUSIC (volume da música)
import { onSom, som } from './settings.js';
export const au={AC:null,MASTER:null,SFX:null,MUSIC:null};
export function applySom(){ if(!au.AC) return; const t=au.AC.currentTime;
 au.MASTER.gain.setTargetAtTime(som.mute?0:0.8,t,0.03); au.SFX.gain.setTargetAtTime(som.sfx,t,0.03); au.MUSIC.gain.setTargetAtTime(som.music,t,0.03); }
onSom(applySom);
export function audioInit(){ if(au.AC){ if(au.AC.state!=='running') au.AC.resume().catch(()=>{}); /* no iPhone também pode ficar 'interrupted' */ return; } try{ au.AC=new (window.AudioContext||window.webkitAudioContext)(); au.MASTER=au.AC.createGain(); const comp=au.AC.createDynamicsCompressor(); au.MASTER.connect(comp); comp.connect(au.AC.destination);
 au.SFX=au.AC.createGain(); au.SFX.connect(au.MASTER); au.MUSIC=au.AC.createGain(); au.MUSIC.connect(au.MASTER); au.MASTER.gain.value=som.mute?0:0.8; au.SFX.gain.value=som.sfx; au.MUSIC.gain.value=som.music; }catch(e){ au.AC=null; } }
// ruído: um só buffer de 1 s feito uma vez (antes gerava milhares de amostras em cada som, pesado nos supers)
let NOISE=null;
function noiseBuf(){ if(!NOISE){ const n=au.AC.sampleRate; NOISE=au.AC.createBuffer(1,n,n); const d=NOISE.getChannelData(0); for(let i=0;i<n;i++) d[i]=Math.random()*2-1; } return NOISE; }
export function noise(dur,filt,freq,vol,t0,q,out){
 const s=au.AC.createBufferSource(); s.buffer=noiseBuf(); const f=au.AC.createBiquadFilter(); f.type=filt; f.frequency.value=freq; if(q) f.Q.value=q;
 const g=au.AC.createGain(); g.gain.setValueAtTime(vol,t0); g.gain.setTargetAtTime(0,t0,dur/3.2); // cai como antes ((1-t)²)
 s.connect(f); f.connect(g); g.connect(out||au.SFX); s.start(t0,Math.random()*0.5); s.stop(t0+dur+0.02); return f; }
export function tone(type,f0,f1,dur,vol,t0,out){ const o=au.AC.createOscillator(), g=au.AC.createGain(); o.type=type; o.frequency.setValueAtTime(f0,t0); o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t0+dur); g.gain.setValueAtTime(vol,t0); g.gain.exponentialRampToValueAtTime(0.001,t0+dur); o.connect(g); g.connect(out||au.SFX); o.start(t0); o.stop(t0+dur+0.02); }
export function sfx(type,lv){
 if(!au.AC||som.mute||som.sfx<=0) return; const t=au.AC.currentTime; lv=lv||0;
 switch(type){
  case 'hit': noise(0.12,'lowpass',1600+lv*300,0.7,t); tone('sine',160,50,0.12,0.6,t); break;
  case 'big': noise(0.22,'lowpass',900,0.9,t); tone('sine',120,35,0.25,0.9,t); tone('square',90,40,0.08,0.2,t); break;
  case 'block': noise(0.08,'bandpass',3200,0.5,t,3); tone('triangle',900,600,0.06,0.15,t); break;
  case 'whoosh': { const f=noise(0.14+lv*0.04,'bandpass',800,0.25+lv*0.08,t,1.2); f.frequency.setValueAtTime(400,t); f.frequency.exponentialRampToValueAtTime(2400,t+0.12); break; }
  case 'grab': tone('square',220,110,0.1,0.15,t); noise(0.08,'lowpass',600,0.5,t); break;
  case 'land': noise(0.06,'lowpass',400,0.35,t); break;
  case 'thud': noise(0.25,'lowpass',300,0.9,t); tone('sine',80,30,0.3,0.8,t); break;
  case 'dash': { const f=noise(0.16,'bandpass',1200,0.2,t,0.8); f.frequency.exponentialRampToValueAtTime(300,t+0.15); break; }
  case 'sp': tone('sawtooth',220,880,0.22,0.12,t); tone('square',330,990,0.2,0.06,t+0.03); break;
  case 'throw': tone('triangle',500,900,0.12,0.12,t); break;
  case 'glass': for(let i=0;i<3;i++) tone('sine',2400+i*700,1800+i*500,0.18,0.08,t+i*0.03); noise(0.15,'highpass',4000,0.3,t); break;
  case 'car': tone('sawtooth',55,110,0.7,0.25,t); tone('sawtooth',58,115,0.7,0.2,t); noise(0.6,'lowpass',500,0.25,t); break;
  case 'honk': tone('square',392,392,0.35,0.15,t); tone('square',494,494,0.35,0.12,t); break;
  case 'flash': tone('square',2200,600,0.25,0.12,t); noise(0.08,'highpass',5000,0.5,t); break;
  case 'super': tone('sawtooth',110,880,0.6,0.2,t); tone('sawtooth',165,1320,0.6,0.12,t); noise(0.5,'bandpass',1500,0.3,t,0.7); break;
  case 'ko': tone('sawtooth',300,40,1.0,0.25,t); noise(0.6,'lowpass',500,0.8,t); break;
  case 'go': tone('square',440,880,0.25,0.12,t); tone('square',660,1320,0.25,0.08,t+0.05); break;
  case 'ui': tone('square',700,900,0.05,0.08,t); break;
  case 'parry': tone('triangle',1400,2200,0.18,0.2,t); tone('sine',700,1400,0.2,0.15,t); noise(0.06,'highpass',6000,0.3,t); break;
  case 'run': for(let i=0;i<4;i++) noise(0.04,'lowpass',500,0.3,t+i*0.09); break;
  case 'kickball': noise(0.05,'lowpass',900,0.6,t); tone('sine',180,90,0.08,0.4,t); break;
  case 'racket': tone('triangle',900,500,0.06,0.25,t); noise(0.04,'bandpass',2500,0.4,t,2); break;
  case 'build': for(let i=0;i<3;i++){ tone('square',300+i*120,260+i*120,0.05,0.1,t+i*0.05); noise(0.03,'lowpass',1500,0.3,t+i*0.05); } break;
 }
}
