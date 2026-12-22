// Poses do esqueleto para cada estado/golpe.
import { CHARS } from '../game/characters.js';
import { moveOf } from '../game/moves.js';
import { clamp, ease, lerp } from './core.js';

// ===================== POSES =====================
export const BASE={hip:[-2,-84],sh:[6,-154],hd:0,fh:[38,-158],bh:[24,-148],ff:[26,0],bf:[-26,0],rot:0,dy:0,lean:0};
export function P(o){ const p={hip:BASE.hip.slice(),sh:BASE.sh.slice(),hd:0,fh:BASE.fh.slice(),bh:BASE.bh.slice(),ff:BASE.ff.slice(),bf:BASE.bf.slice(),rot:0,dy:0,str:0}; return Object.assign(p,o||{}); }
export const CROUCH=()=>P({hip:[-4,-50],sh:[10,-118],fh:[40,-124],bh:[26,-114],ff:[32,0],bf:[-32,0]});
export function mix(a,b,t){ const o={}; for(const k in a){ if(Array.isArray(a[k])) o[k]=[lerp(a[k][0],b[k][0],t),lerp(a[k][1],b[k][1],t)]; else o[k]=lerp(a[k],b[k],t); } return o; }
export function phase(f,m){ const t=f.t; if(t<m.s) return {e:ease(t/m.s),ph:0}; if(t<m.s+m.a) return {e:1,ph:1}; return {e:1-ease((t-m.s-m.a)/Math.max(1,m.r||10)),ph:2}; }
export function targetPose(f,G){
 const t=f.t, now=G?G.fr:0; const bob=Math.sin((now+f.c*9)*0.11)*2.4;
 switch(f.st){
  case 'idle': case 'intro': { const p=P(); p.hip[1]+=bob; p.sh[1]+=bob; p.fh[1]+=bob; p.bh[1]+=bob*0.8; return p; }
  case 'walkf': case 'walkb': { const ph=t*(f.st==='walkf'?0.24:-0.2); const p=P(); p.ff=[24+Math.sin(ph)*18,-Math.max(0,Math.cos(ph))*10]; p.bf=[-24-Math.sin(ph)*18,-Math.max(0,-Math.cos(ph))*10]; p.hip[1]+=-Math.abs(Math.sin(ph))*3; p.sh[1]=p.hip[1]-70; p.sh[0]+=f.st==='walkf'?4:-4; return p; }
  case 'crouch': return CROUCH();
  case 'shield': { const p=f.cr?Object.assign(CROUCH(),{fh:[34,-136],bh:[30,-126],sh:[0,-116]}):P({fh:[30,-182],bh:[34,-170],sh:[-2,-152],hip:[-6,-82],hd:-0.1}); return p; }
  case 'guard': return P({fh:[30,-176],bh:[34,-160],sh:[0,-152],hip:[-6,-82],hd:-0.08});
  case 'block': return f.cr? Object.assign(CROUCH(),{fh:[30,-136],bh:[34,-124],sh:[2,-116]}) : P({fh:[28,-178],bh:[32,-162],sh:[-4,-150],hip:[-8,-82],hd:-0.12});
  case 'prejump': return P({hip:[-2,-62],sh:[8,-130],fh:[36,-132],bh:[22,-124],ff:[26,0],bf:[-26,0]});
  case 'land': return P({hip:[-2,-64],sh:[8,-132],fh:[36,-136],bh:[22,-126],ff:[28,0],bf:[-28,0]});
  case 'air': { const p=P({hip:[0,-90],sh:[4,-160],ff:[24,-44],bf:[-10,-30],fh:[36,-168],bh:[16,-176]}); if(f.jd){ p.rot=clamp(t/36,0,1)*Math.PI*2*(f.jd>0?1:-1)*0.999; p.ff=[20,-60]; p.bf=[-6,-50]; p.fh=[30,-120]; p.bh=[10,-110]; } return p; }
  case 'dashf': return P({hip:[4,-80],sh:[26,-146],fh:[52,-148],bh:[34,-140],ff:[30,-6],bf:[-40,-10]});
  case 'roll': { const e=Math.min(1,f.t/16); if(f.t>16) return P({hip:[0,-70],sh:[14,-128],fh:[40,-130],bh:[22,-120]}); const r=(f.rd>0?1:-1)*e*Math.PI*2; const p=P({hip:[0,-54],sh:[10,-104],fh:[30,-90],bh:[16,-84],ff:[26,-40],bf:[-6,-30],hd:0.3}); p.rot=r; p.dy=-10; return p; }
  case 'dashb': return P({hip:[-8,-86],sh:[-16,-156],fh:[20,-160],bh:[4,-150],ff:[30,-14],bf:[-20,0]});
  case 'hit': { const e=1-clamp(t/Math.max(1,f.stun),0,1); if(f.cr) return Object.assign(CROUCH(),{sh:[-10*e,-116],hd:-0.3*e,fh:[10,-110],bh:[0,-104]});
    return P({hip:[-6*e-2,-84],sh:[-22*e,-150],hd:-0.35*e,fh:[4,-136],bh:[-10,-128],ff:[22,0],bf:[-30,0]}); }
  case 'jug': case 'thrown': { const p=P({hip:[0,-80],sh:[-30,-140],hd:-0.5,fh:[10,-190],bh:[-20,-180],ff:[40,-40],bf:[10,-20]}); p.rot=-0.9-Math.min(1,t/30)*0.5; if(f.st==='thrown'){ p.rot=-0.3; } return p; }
  case 'kd': return P({rot:-Math.PI/2,dy:74,hip:[0,-84],sh:[0,-154],fh:[30,-170],bh:[-10,-150],ff:[22,-4],bf:[-16,-8],hd:-0.2});
  case 'ko': { if(f.y<0) { const p=P({sh:[-30,-140],hd:-0.6,fh:[10,-200],bh:[-30,-190],ff:[40,-40],bf:[10,-20]}); p.rot=-1.2; return p; } return P({rot:-Math.PI/2,dy:74,fh:[40,-170],bh:[-20,-190],ff:[30,-8],bf:[-14,-4],hd:-0.3}); }
  case 'rise': { const e=clamp(t/14,0,1); return mix(P({rot:-Math.PI/2,dy:74}),P({hip:[-2,-64],sh:[8,-132]}),ease(e)); }
  case 'throwing': { const e=clamp(t/10,0,1); return P({sh:[20,-150],fh:[60-60*e,-160-60*e],bh:[50-50*e,-150-60*e],hip:[4,-84],hd:0.1}); }
  case 'win': { const C=CHARS[f.c]; const w=Math.sin(t*0.18);
    if(C.id==='tomas') return P({fh:[30,-236+w*6],bh:[-24,-150],sh:[2,-158],hd:0.08});
    if(C.id==='rui') return P({fh:[46,-210],bh:[20,-142],sh:[4,-158],hd:-0.1+w*0.05});
    if(C.id==='rosa') return P({fh:[44,-206+w*10],bh:[-26,-112],sh:[2,-154],hd:0.05+w*0.04});
    if(C.id==='vito') return P({fh:[40,-214],bh:[-34,-118],sh:[-4,-158],hd:-0.12+w*0.06});
    if(C.id==='pica') return P({fh:[62,-196+w*3],bh:[-20,-96],sh:[0,-158],hd:-0.04});
    if(C.id==='kika') return P({fh:[56,-214+w*4],bh:[22,-186],sh:[-4,-156],ff:[16,0],bf:[-20,0],hd:-0.16});
    return P({fh:[58,-226+w*8],bh:[-34,-140],sh:[2,-158],hd:0.06}); }
  case 'atk': return atkPose(f);
 }
 return P();
}
// Golpes normais: o membro que bate vai até à ponta da hitbox (estica em cartoon), para se ver o contacto.
const REACH={kick:'ff',roundhouse:'ff',low:'ff',sweep:'ff',hkick:'ff',akick:'ff',jab:'fh',cjab:'fh',apunch:'fh',over:'fh',upcut:'fh',cross:'bh'};
export function atkPose(f){
 const p=atkPose0(f), m=moveOf(f.c,f.mv), limb=REACH[m.an];
 if(!limb||!m.box||m.an==='over'&&f.t<m.s) return p;
 const {e}=phase(f,m), b=m.box, tx=b[2]-10, ty=m.an==='upcut'?b[1]+16:(b[1]+b[3])/2;
 p[limb]=[lerp(p[limb][0],tx,e),lerp(p[limb][1],ty,e)]; p.str=e;
 // o corpo acompanha um bocadinho
 p.hip[0]+=6*e; p.sh[0]+=8*e;
 return p;
}
function atkPose0(f){
 const m=moveOf(f.c,f.mv); const {e,ph}=phase(f,m); const t=f.t;
 // antecipação: nos golpes fortes o corpo recua antes de bater
 const wind=ph===0&&m.s>=7?Math.sin(Math.min(1,t/m.s)*Math.PI)*0.8:0;
 const back=(p,k)=>{ p.sh[0]-=k*14; p.hip[0]-=k*5; return p; };
 switch(m.an){
  case 'jab': return mix(P(),P({fh:[102,-160],sh:[18,-152],hip:[4,-84],bh:[20,-150],ff:[34,0]}),e);
  case 'cross': return mix(back(P(),wind),P({bh:[112,-162],fh:[30,-150],sh:[26,-150],hip:[8,-82],ff:[38,0],bf:[-30,0],hd:0.05}),e);
  case 'upcut': return mix(back(CROUCH(),wind),P({fh:[52,-250],bh:[18,-150],sh:[18,-170],hip:[4,-98],ff:[30,-4],bf:[-20,0],hd:-0.15}),e);
  case 'cjab': return mix(CROUCH(),Object.assign(CROUCH(),{fh:[94,-98],sh:[22,-114]}),e);
  case 'kick': return mix(back(P(),wind),P({ff:[126,-104],hip:[-8,-90],sh:[-14,-158],bh:[-20,-140],fh:[20,-160]}),e);
  case 'roundhouse': { const p=mix(back(P(),wind),P({ff:[132,-170],hip:[-10,-94],sh:[-34,-150],bh:[-30,-130],fh:[0,-150],bf:[-14,0],hd:-0.12}),e); return p; }
  case 'low': return mix(CROUCH(),Object.assign(CROUCH(),{ff:[126,-12],hip:[-10,-50],sh:[-8,-116]}),e);
  case 'sweep': return mix(CROUCH(),Object.assign(CROUCH(),{ff:[142,-6],bf:[-20,0],hip:[-16,-40],sh:[-26,-96],fh:[-30,-40],bh:[0,-50]}),e);
  case 'over': { if(ph===0){ const k=ease(f.t/m.s); return mix(P(),P({fh:[-10,-252],bh:[-20,-240],sh:[-6,-162],hip:[-4,-90]}),k); } return mix(P(),P({fh:[104,-170],bh:[90,-176],sh:[30,-148],hip:[8,-80],ff:[40,0]}),e); }
  case 'hkick': return mix(back(P(),wind),P({ff:[134,-182],hip:[-12,-92],sh:[-30,-152],fh:[0,-150],bh:[-24,-140],bf:[-20,0],hd:-0.1}),e);
  case 'apunch': return mix(P({hip:[0,-90],sh:[4,-160],ff:[24,-44],bf:[-10,-30]}),P({hip:[0,-90],sh:[16,-156],fh:[92,-128],bh:[10,-160],ff:[24,-50],bf:[-10,-36]}),e);
  case 'akick': return mix(P({hip:[0,-90],ff:[24,-44],bf:[-10,-30]}),P({hip:[-6,-96],sh:[-10,-162],ff:[106,-72],bf:[-14,-50],fh:[20,-170],bh:[0,-176]}),e);
  case 'grab': return mix(P(),P({fh:[76,-156],bh:[66,-146],sh:[22,-152],hip:[4,-84],ff:[36,0]}),e);
  // Tomás
  case 'serve': { if(ph===0) return mix(P(),P({bh:[30,-250],fh:[-30,-210],sh:[-6,-162],hip:[-4,-90],hd:-0.2}),ease(t/m.s)); return mix(P(),P({fh:[80,-180],bh:[10,-150],sh:[24,-150],hip:[6,-84],ff:[40,0],bf:[-30,-6]}),Math.max(e,0.3)); }
  case 'smash': { const p=mix(CROUCH(),P({fh:[40,-262],bh:[-10,-160],sh:[10,-170],hip:[0,-98],ff:[20,-40],bf:[-16,-12]}),ph===0?e*0.4:e); return p; }
  case 'hopak': { const s=Math.floor(t/6)%2; const p=Object.assign(CROUCH(),{hip:[0,-46],sh:[4,-116],fh:[40,-150],bh:[-30,-150]}); if(ph===1){ p.ff=s?[110,-40]:[30,0]; p.bf=s?[-30,0]:[100,-40]; } return mix(CROUCH(),p,e); }
  // Rui
  case 'shoot': return mix(back(P(),wind*1.4),P({ff:[96,-40],bf:[-24,0],hip:[-4,-88],sh:[-18,-156],fh:[30,-150],bh:[-40,-150]}),e);
  case 'build': return mix(P(),P({fh:[70,-200],bh:[60,-120],sh:[16,-156],hip:[2,-84],hd:-0.1}),e);
  case 'dribble': { const s=Math.floor(t/4)%2; const p=P({hip:[6,-70],sh:[28,-136],fh:[46,-140],bh:[-20,-130]}); if(ph===1){ p.ff=s?[60,-10]:[20,0]; p.bf=s?[-30,0]:[50,-14]; } return mix(P(),p,e); }
  case 'throwup': return mix(P(),P({fh:[40,-250],bh:[20,-240],sh:[6,-160],hd:-0.3}),ph===0?ease(t/m.s):Math.max(e,0.4));
  // Zé
  case 'toss': { if(ph===0) return mix(P(),P({fh:[-50,-190],sh:[-10,-158],hip:[-6,-86]}),ease(t/m.s)); return mix(P(),P({fh:[90,-200],sh:[22,-156],hip:[6,-84],ff:[40,0]}),e); }
  case 'swim': { const s=Math.floor(t/5)%2; const p=mix(CROUCH(),P({fh:s?[60,-250]:[-40,-240],bh:s?[-40,-240]:[60,-250],sh:[10,-170],hip:[0,-98],ff:[10,-30],bf:[-10,-20],hd:-0.1}),ph===0?e*0.4:e); return p; }
  case 'call': return mix(P(),P({fh:[20,-196],bh:[-30,-170],sh:[-4,-158],hd:-0.25}),ph===0?ease(t/m.s):Math.max(e,0.3));
  case 'drone': case 'inject': { if(ph===0) return mix(P(),P({fh:[-50,-190],sh:[-10,-158],hip:[-6,-86]}),ease(t/m.s)); return mix(P(),P({fh:[96,-176],sh:[22,-156],hip:[6,-84],ff:[40,0]}),e); }
  case 'booze': { if(ph===0) return mix(P(),P({fh:[22,-206],bh:[-10,-140],sh:[-8,-158],hip:[-4,-88],hd:-0.5}),ease(t/m.s)); return mix(P(),P({fh:[-14,-150],bh:[-26,-140],sh:[20,-162],hip:[4,-90],hd:-0.45,ff:[34,0],bf:[-30,0]}),e); }
  case 'keyboard': { if(ph===0) return mix(P(),P({fh:[-40,-96],bh:[-30,-104],sh:[-12,-136],hip:[-6,-74],ff:[30,0],bf:[-34,0]}),ease(t/m.s)); return mix(P(),P({fh:[44,-262],bh:[34,-252],sh:[16,-172],hip:[4,-98],hd:-0.15,ff:[30,-4],bf:[-20,0]}),e); }
  case 'toilet': { if(t<m.s-4){ const k=Math.min(1,t/6), w=Math.sin(t*0.9)*4; return mix(P(),P({hip:[-12,-88],sh:[44,-118+w],fh:[78,-74],bh:[60,-70],hd:0.75,ff:[30,0],bf:[-30,0]}),k); }
    return mix(P({hip:[-12,-88],sh:[44,-118],fh:[78,-74],bh:[60,-70],hd:0.75}),P({sh:[24,-156],hip:[4,-86],fh:[-20,-150],bh:[-34,-140],hd:-0.12,ff:[36,0],bf:[-32,0]}),Math.min(1,(t-m.s+4)/5)); }
  case 'pee': { const w=Math.sin(t*0.7)*3; return mix(P(),P({ff:[12,0],bf:[-8,0],hip:[0,-82],sh:[4+w,-150],fh:[14,-94],bh:[6,-98],hd:0.4}),Math.min(1,t/6)); }
  case 'horn': return mix(CROUCH(),P({fh:[30,-200],bh:[-10,-186],sh:[26,-176],hip:[0,-98],ff:[20,-40],bf:[-16,-12],hd:0.3}),ph===0?e*0.4:e);
  case 'dog': return P();
  // Dona Rosa
  case 'slipper': { if(ph===0){ const k=t/m.s; return mix(P(),k<0.5?P({fh:[20,-24],sh:[22,-128],hip:[-6,-78],bh:[-14,-120],hd:0.3}):P({fh:[-46,-206],sh:[-10,-158],hip:[-6,-86]}),ease(k<0.5?k*2:(k-0.5)*2)); } return mix(P(),P({fh:[90,-190],sh:[24,-152],hip:[6,-84],ff:[40,0]}),e); }
  case 'rollpin': { if(ph===0) return mix(P(),P({fh:[-30,-100],bh:[-24,-120],sh:[-12,-136],hip:[-6,-74],ff:[30,0],bf:[-34,0]}),ease(t/m.s)); return mix(P(),P({fh:[46,-226],bh:[-20,-140],sh:[16,-170],hip:[4,-98],hd:-0.15,ff:[30,-4],bf:[-20,0]}),e); }
  case 'cart': { if(ph===0) return mix(P(),P({fh:[14,-128],bh:[4,-122],sh:[-14,-150],hip:[-10,-82]}),ease(t/m.s)); return mix(P(),P({fh:[84,-136],bh:[74,-130],sh:[32,-142],hip:[8,-80],ff:[44,0],bf:[-40,0],hd:0.1}),e); }
  case 'soup': { const s=ph===0?ease(t/m.s):Math.max(e,0.4), w=t>=m.s&&t<m.s+24?Math.sin(t*1.25)*18:0; return mix(P(),P({fh:[70+w,-172+w*0.6],bh:[30,-112],sh:[14,-150],hip:[0,-84],ff:[34,0],bf:[-32,0]}),s); }
  // Vito
  case 'rim': { if(ph===0) return mix(P(),P({fh:[-42,-100],sh:[12,-134],hip:[-6,-72],bh:[34,-130],ff:[34,0],bf:[-34,0]}),ease(t/m.s)); return mix(P(),P({fh:[74,-60],sh:[34,-124],hip:[2,-66],bh:[-20,-130],ff:[48,0],bf:[-40,0],hd:0.15}),e); }
  case 'exhaust': { if(ph===0) return mix(P(),P({fh:[26,-116],bh:[10,-112],sh:[-6,-146],hip:[-6,-78],hd:0.1}),ease(t/m.s)); return mix(P(),P({fh:[44,-182],bh:[26,-164],sh:[2,-156],hip:[-4,-86],ff:[36,0],bf:[-32,0],hd:-0.25}),e); }
  case 'drift': return mix(CROUCH(),Object.assign(CROUCH(),{hip:[-10,-34],sh:[-22,-102],fh:[22,-92],bh:[18,-80],ff:[74,-6],bf:[42,0],hd:-0.12}),e);
  case 'subw': { const w=ph===0&&t<m.s-6?0:Math.sin(t*0.8)*5; return mix(P(),P({fh:[52,-176+w],bh:[-34,-206-w],sh:[0,-152+w*0.6],hip:[-6,-84],hd:0.12+w*0.03}),Math.min(1,t/8)*(ph===2?Math.max(e,0.3):1)); }
  // O Pica
  case 'fine': { if(ph===0) return mix(P(),P({fh:[34,-146],bh:[28,-138],sh:[0,-154],hd:0.2}),ease(t/m.s)); return mix(P(),P({fh:[96,-170],bh:[-16,-120],sh:[20,-154],hip:[6,-84],ff:[40,0]}),e); }
  case 'clipper': return mix(CROUCH(),P({fh:[40,-214],bh:[24,-196],sh:[12,-170],hip:[0,-98],ff:[20,-40],bf:[-16,-12]}),ph===0?e*0.4:e);
  case 'inspect': { const s=Math.sin(t*1.05); const p=P({sh:[24,-140],hip:[4,-76],fh:[72+s*18,-124+s*22],bh:[-26,-140],hd:0.12}); if(ph===1){ p.ff=[34+s*22,s>0?-8:0]; p.bf=[-28-s*22,s<0?-8:0]; } return mix(P(),p,e); }
  case 'whistle': return mix(P(),t<m.s+18?P({fh:[40,-168],bh:[-44,-216],sh:[-4,-158],hd:-0.12}):P({fh:[92,-160],bh:[-14,-104],sh:[10,-156]}),Math.min(1,t/7)*(ph===2?Math.max(e,0.35):1));
  // Kika
  case 'like': { if(ph===0) return mix(P(),P({fh:[24,-190],bh:[-20,-130],sh:[-8,-156],hd:-0.12}),ease(t/m.s)); return mix(P(),P({fh:[80,-178],bh:[10,-200],sh:[8,-154],hip:[-2,-84],ff:[30,0],hd:-0.1}),e); }
  case 'ringlight': { if(ph===0) return mix(P(),P({fh:[-34,-150],bh:[-28,-130],sh:[-10,-146],hip:[-6,-78]}),ease(t/m.s)); return mix(P(),P({fh:[50,-196],bh:[36,-184],sh:[14,-166],hip:[2,-94],hd:0.1,ff:[34,0],bf:[-26,0]}),e); }
  case 'scooter': return mix(P(),P({fh:[44,-112],bh:[30,-114],sh:[14,-166],hip:[-10,-100],ff:[16,-20],bf:ph===1&&t%8<4?[-54,-30]:[-22,-20],hd:0.08}),e);
  case 'cancel': { const w=ph!==0&&t<40?Math.sin(t*1.25)*8:0; return mix(P(),P({fh:[74+w,-184],bh:[-30,-100],sh:[-2,-156],hip:[-6,-84],ff:[28,0],hd:-0.14}),ph===0?ease(t/m.s):Math.max(e,0.4)); }
 }
 return P();
}
