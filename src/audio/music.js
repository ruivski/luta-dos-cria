// Música de fundo gerada por código. Duas músicas diferentes, como nos jogos de luta:
// - menu e lobby: calma e lenta (pad, arpejo e baixo suave, sem bateria), para estar à espera sem cansar;
// - combate: intensa e rápida (bombo a direito, tarola, baixo a correr e riff), e quando alguém
//   está quase a cair entra uma camada extra (mais pratos e melodia aguda), à maneira do Street Fighter 6.
// Cada mapa tem a sua música de combate: rua (noite, lá menor, baixo serrilhado), escola (dó maior,
// mais rápida e saltitante, tipo 8 bits) e parque (sol maior, solarenga, com palmas).
// Respeita o M (silenciar) e o volume da música. Muda de secção ao longo do tempo para não se repetir.
import { app } from '../app/state.js';
import { som } from './settings.js';
import { au, noise, tone } from './sfx.js';

const BPM={fight:138,lobby:72};
let mode='fight', SPB=60/BPM.fight/4, hot=0; // SPB = duração de uma semicolcheia; hot = alguém com pouca vida
// acordes (notas MIDI da fundamental + tipo) em lá menor
const CH={Am:[57,'m'],F:[53,'M'],C:[48,'M'],G:[55,'M'],Dm:[50,'m'],E:[52,'M'],Em:[52,'m'],D:[50,'M'],Bm:[47,'m']};
// secções de 4 compassos
const SEC={
 // combate
 A:{ch:['Am','Am','F','G'],drums:2,riff:1},
 B:{ch:['Dm','Am','F','E'],drums:2,riff:2},
 C:{ch:['F','G','Am','Am'],drums:2,riff:1,lead:0.5},
 D:{ch:['Am','F','Dm','E'],drums:1,riff:0,lead:0.35}, // respiração: só bombo e baixo
 // escola (dó maior, saltitante)
 S1:{ch:['C','Am','F','G'],drums:2,riff:3},
 S2:{ch:['F','G','C','Am'],drums:2,riff:3,lead:0.55},
 S3:{ch:['Dm','G','C','C'],drums:1,riff:0,lead:0.4},
 // parque (sol maior, solarengo, com palmas)
 P1:{ch:['G','D','Em','C'],drums:2,riff:4,clap:1},
 P2:{ch:['C','G','D','G'],drums:2,riff:4,clap:1,lead:0.5},
 P3:{ch:['Em','C','G','D'],drums:1,riff:0,lead:0.35},
 // lobby
 L1:{ch:['Am','F','C','G'],soft:1,lead:0.18},
 L2:{ch:['F','C','Dm','E'],soft:1,lead:0.25},
 L3:{ch:['Am','Em','F','G'],soft:1,lead:0.1},
};
const ORDER={fight:['A','B','A','C','D','B','C','A'],lobby:['L1','L2','L3','L1','L2'],
 escola:['S1','S2','S1','S3','S2','S1'],parque:['P1','P2','P1','P3','P2','P1']};
// cada mapa: andamento, ordem das secções, timbres do baixo e da melodia, escala e nota base da melodia
const THEME={rua:{bpm:138,order:'fight',bass:'sawtooth',lead:'square',scale:[0,3,5,7,10],root:69},
 escola:{bpm:150,order:'escola',bass:'square',lead:'triangle',scale:[0,2,4,7,9],root:72},
 parque:{bpm:128,order:'parque',bass:'triangle',lead:'triangle',scale:[0,2,4,7,9],root:67}};
let theme=THEME.rua;
const PENTA=[0,3,5,7,10]; // pentatónica menor de lá
// riffs do baixo (semicolcheias: número = meio-tons acima da fundamental, null = pausa)
const RIFF={3:[0,null,12,null,7,null,12,null,0,null,12,7,5,null,4,null],4:[0,null,null,7,null,null,12,null,0,null,null,7,9,null,7,null],1:[0,null,0,12,0,null,0,7,0,null,0,12,0,10,7,null],2:[0,0,12,0,0,10,0,7,0,0,12,0,3,null,5,7]};

let fade=null, timer=null, next=0, bar=0, step=0, playing=false, stopAt=0;
const hz=n=>440*Math.pow(2,(n-69)/12);
const rnd=a=>a[Math.floor(Math.random()*a.length)];
function chordNotes(name){ const [r,q]=CH[name]; return [r, r+(q==='m'?3:4), r+7]; }

function fightStep(sec,ch,t,s){
 const r=ch[0]-12;
 // bateria: bombo nos 4 tempos, tarola em 2 e 4, chimbal em colcheias (semicolcheias quando está quente)
 if(s%4===0) tone('sine',120,42,0.16,0.32,t,fade);
 if(sec.drums>1&&(s===4||s===12)){ noise(0.12,'bandpass',1800,0.16,t,0.8,fade); tone('triangle',190,150,0.06,0.06,t,fade); }
 if(sec.drums>1&&(s%2===0||hot)) noise(0.025,'highpass',8000,s%4===2?0.05:0.03,t,0,fade);
 if(hot&&s===0&&bar%2===0) noise(0.6,'highpass',5000,0.06,t,0,fade); // prato
 if(sec.clap&&(s===4||s===12)) for(let k=0;k<3;k++) noise(0.05,'bandpass',1200,0.07,t+k*0.012,1.2,fade); // palmas
 // baixo a correr
 const R=RIFF[sec.riff];
 if(R){ const v=R[s]; if(v!==null) tone(theme.bass,hz(r+v),hz(r+v)*0.99,SPB*0.9,theme.bass==='triangle'?0.12:0.06,t,fade); }
 else if(s%2===0) tone('triangle',hz(r),hz(r)*0.995,SPB*1.6,0.13,t,fade);
 // acorde curto (stab) nos contratempos
 if(sec.riff&&(s===6||s===14)) for(const n of ch) tone('square',hz(n+12),hz(n+12),SPB*0.7,0.012,t,fade);
 // melodia: mais frequente e uma oitava acima quando alguém está quase a cair
 const lead=(sec.lead||0.25)+(hot?0.3:0);
 if(s%2===0&&Math.random()<lead*(s%4===0?1:0.5)){
  const n=theme.root+rnd(theme.scale)+(hot||Math.random()<0.25?12:0);
  tone(theme.lead,hz(n),hz(n),SPB*(Math.random()<0.3?3:1.5),theme.lead==='square'?0.022:0.035,t,fade);
 }
}
function lobbyStep(sec,ch,t,s){
 // pad longo, baixo suave em 1 e 3, arpejo lento e melodia rara
 if(s===0) for(const n of ch) tone('sine',hz(n+12),hz(n+12),SPB*16,0.03,t,fade);
 if(s===0||s===8) tone('triangle',hz(ch[0]-12),hz(ch[0]-12)*0.995,SPB*6,0.1,t,fade);
 if(s%4===0) tone('sine',hz(ch[(s/4)%3]+24),hz(ch[(s/4)%3]+24),SPB*3,0.018,t,fade);
 if(s===8&&Math.random()<sec.lead*2){ const n=57+12+rnd(PENTA); tone('triangle',hz(n),hz(n),SPB*6,0.03,t,fade); }
}

function schedule(){
 if(!au.AC) return;
 if(!playing&&au.AC.currentTime>stopAt){ clearInterval(timer); timer=null; return; }
 while(next<au.AC.currentTime+0.2){
  const O=mode==='lobby'?ORDER.lobby:ORDER[theme.order], sec=SEC[O[Math.floor(bar/4)%O.length]], ch=chordNotes(sec.ch[bar%4]), t=next, s=step;
  if(playing){ if(mode==='lobby') lobbyStep(sec,ch,t,s); else fightStep(sec,ch,t,s); }
  step=(step+1)%16; if(step===0) bar++; next+=SPB;
 }
}

function ensureFade(){ if(!fade&&au.AC){ fade=au.AC.createGain(); fade.gain.value=0; fade.connect(au.MUSIC); } }

const bpmOf=m=>m==='lobby'?BPM.lobby:theme.bpm;
export function startMusic(m){
 m=m||'fight';
 const th=THEME[app.stage]||THEME.rua;
 if(playing&&(m!==mode||(m==='fight'&&th!==theme))){ mode=m; theme=th; SPB=60/bpmOf(m)/4; bar=0; } // troca sem cortar
 if(!au.AC||playing) return; ensureFade(); playing=true; mode=m; theme=th; SPB=60/bpmOf(m)/4;
 const t=au.AC.currentTime; fade.gain.cancelScheduledValues(t); fade.gain.setTargetAtTime(1,t,0.4);
 if(!timer){ next=t+0.08; step=0; bar=Math.floor(Math.random()*2)*4; timer=setInterval(schedule,50); }
}
export function stopMusic(){
 if(!au.AC||!playing) return; playing=false;
 const t=au.AC.currentTime; fade.gain.cancelScheduledValues(t); fade.gain.setTargetAtTime(0,t,0.3); stopAt=t+1.5;
}
// chamado a cada frame: música calma no menu e no lobby da sala (a mesma, sem cortar ao entrar numa sala)
// e música de combate na luta, se não estiver silenciada
export function musicTick(G){
 const fight=!!(G&&G.screen==='fight'), want=(fight||!G)&&!som.mute&&som.music>0;
 hot=fight&&G.p&&G.p.length===2&&!G.train&&(G.p[0].hp<300||G.p[1].hp<300)?1:0;
 if(want) startMusic(fight?'fight':'lobby'); else stopMusic();
}
export function musicPlaying(){ return playing; }
