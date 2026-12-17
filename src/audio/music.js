// Música de fundo gerada por código. Toca durante os combates e, mais calma, no lobby da sala online;
// baixinha e muda de secção ao longo do tempo para não cansar. M silencia tudo.
import { som } from './settings.js';
import { au, noise, tone } from './sfx.js';

const BPM={fight:96,lobby:78}; // o lobby é mais lento e sem bateria
let mode='fight', SPB=60/BPM.fight/4; // duração de uma semicolcheia
// acordes (notas MIDI da fundamental + tipo) em lá menor
const CH={Am:[57,'m'],F:[53,'M'],C:[48,'M'],G:[55,'M'],Dm:[50,'m'],E:[52,'M'],Em:[52,'m']};
// secções de 4 compassos; a ordem varia para a música não se repetir logo
const SEC={
 A:{ch:['Am','F','C','G'],kick:1,hat:0,lead:0.35},
 B:{ch:['Dm','Am','F','E'],kick:1,hat:1,lead:0.55},
 C:{ch:['F','G','Em','Am'],kick:1,hat:1,lead:0.7},
 P:{ch:['Am','Am','F','E'],kick:0,hat:0,lead:0.2}, // pausa calma
 // lobby: acordes abertos, sem bombo, só um tique leve e melodia esparsa
 L1:{ch:['Am','F','C','G'],kick:0,hat:1,lead:0.22,soft:1},
 L2:{ch:['F','C','Dm','E'],kick:0,hat:0,lead:0.3,soft:1},
};
const LOBBY_ORDER=['L1','L2','L1','P','L2'];
const ORDER=['A','B','A','C','P','B','C','A','P','C'];
const PENTA=[0,3,5,7,10]; // escala pentatónica menor (a partir de lá)

let fade=null, timer=null, next=0, bar=0, step=0, playing=false, stopAt=0;
const hz=n=>440*Math.pow(2,(n-69)/12);
const rnd=a=>a[Math.floor(Math.random()*a.length)];

function chordNotes(name){ const [r,q]=CH[name]; return [r, r+(q==='m'?3:4), r+7]; }

function schedule(){
 if(!au.AC) return;
 if(!playing&&au.AC.currentTime>stopAt){ clearInterval(timer); timer=null; return; }
 while(next<au.AC.currentTime+0.2){
  const O=mode==='lobby'?LOBBY_ORDER:ORDER, sec=SEC[O[Math.floor(bar/4)%O.length]], name=sec.ch[bar%4], ch=chordNotes(name), t=next, s=step;
  if(playing){
   // pad suave no início de cada compasso
   if(s===0) for(const n of ch) tone('sine',hz(n+12),hz(n+12),SPB*15,0.035,t,fade);
   // baixo redondo nos tempos 1 e 3 (e às vezes um extra)
   if(s===0||s===8||(!sec.soft&&s===14&&bar%2)) tone('triangle',hz(ch[0]-12),hz(ch[0]-12)*0.995,SPB*(s===14?2:5),0.16,t,fade);
   // bombo suave e tarola leve
   if(sec.kick&&(s===0||s===8)) tone('sine',110,45,0.18,0.28,t,fade);
   if(sec.kick&&(s===4||s===12)) noise(0.09,'bandpass',1500,0.08,t,0.7,fade);
   if(sec.hat&&s%4===2&&(!sec.soft||s===6)) noise(0.025,'highpass',7000,sec.soft?0.018:0.03,t,0,fade);
   // lobby: arpejo suave do acorde
   if(sec.soft&&s%4===0) tone('sine',hz(ch[(s/4)%3]+24),hz(ch[(s/4)%3]+24),SPB*3,0.02,t,fade);
   // melodia: notas da pentatónica perto do acorde, de forma aleatória e esparsa
   if(s%2===0&&Math.random()<sec.lead*(s%4===0?1:0.6)){
    const n=57+12+rnd(PENTA)+(Math.random()<0.3?12:0);
    tone('triangle',hz(n),hz(n),SPB*(Math.random()<0.3?4:2),0.045,t,fade);
   }
  }
  step=(step+1)%16; if(step===0) bar++; next+=SPB;
 }
}

function ensureFade(){ if(!fade&&au.AC){ fade=au.AC.createGain(); fade.gain.value=0; fade.connect(au.MUSIC); } }

export function startMusic(m){
 m=m||'fight';
 if(playing&&m!==mode){ mode=m; SPB=60/BPM[m]/4; bar=0; } // troca de lobby para combate sem cortar
 if(!au.AC||playing) return; ensureFade(); playing=true; mode=m; SPB=60/BPM[m]/4;
 const t=au.AC.currentTime; fade.gain.cancelScheduledValues(t); fade.gain.setTargetAtTime(1,t,0.4);
 if(!timer){ next=t+0.08; step=0; bar=Math.floor(Math.random()*4)*4; timer=setInterval(schedule,50); }
}
export function stopMusic(){
 if(!au.AC||!playing) return; playing=false;
 const t=au.AC.currentTime; fade.gain.cancelScheduledValues(t); fade.gain.setTargetAtTime(0,t,0.3); stopAt=t+1.5;
}
// chamado a cada frame: música no combate e no lobby da sala (lobby = mais calma), se não estiver silenciada
export function musicTick(G,lobby){
 const fight=!!(G&&G.screen==='fight'), want=(fight||(!G&&!!lobby))&&!som.mute&&som.music>0;
 if(want) startMusic(fight?'fight':'lobby'); else stopMusic();
}
export function musicPlaying(){ return playing; }
