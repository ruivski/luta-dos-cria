// Tabelas de golpes (frame data): normais, especiais e supers de cada lutador.
import { CHARS } from './characters.js';

// ---------- golpes ----------
// s=frame do 1º activo, a=frames activos, r=recuperação, dmg (vida=1000), hs=hitstun, bs=blockstun, lv=nível (hitstop/efeito)
// g: 'm' meio, 'l' baixo, 'h' alto. box=[x0,y0,x1,y1] relativo aos pés, x para a frente
// v5.1: alcance dos normais aumentado ~25 px para o soco/pontapé valerem a pena contra os especiais
export const NORMALS={
 '5P':{nm:'Soco',s:4,a:3,r:8,dmg:40,hs:15,bs:10,lv:0,g:'m',box:[18,-172,128,-136],push:5,cn:'sp',ch:['5P2','2P','5K','2K','6K'],an:'jab'},
 '5P2':{nm:'Direto',s:5,a:3,r:10,dmg:45,hs:17,bs:11,lv:1,g:'m',box:[18,-176,138,-138],push:6,cn:'sp',ch:['AP3','5K','6K','2K'],an:'cross'},
 'AP3':{nm:'Gancho',s:7,a:4,r:22,dmg:85,hs:24,bs:14,lv:2,g:'m',box:[10,-230,112,-120],push:8,cn:'sp',an:'upcut',launch:-12.5},
 '2P':{nm:'Soco baixo',s:4,a:2,r:8,dmg:32,hs:13,bs:9,lv:0,g:'m',box:[18,-112,118,-80],push:5,cn:'sp',ch:['2P','5P','2K','5K'],an:'cjab',crouch:1},
 '5K':{nm:'Pontapé',s:8,a:3,r:15,dmg:70,hs:19,bs:13,lv:1,g:'m',box:[28,-124,150,-82],push:7,cn:'sp',ch:['5K2','6K'],an:'kick'},
 '5K2':{nm:'Pontapé rodado',s:9,a:4,r:20,dmg:85,hs:22,bs:14,lv:2,g:'m',box:[24,-190,158,-110],push:10,cn:'sp',an:'roundhouse',kd:1},
 '2K':{nm:'Pontapé baixo',s:6,a:3,r:14,dmg:50,hs:16,bs:12,lv:1,g:'l',box:[26,-36,148,0],push:7,cn:'sp',ch:[],an:'low',crouch:1},
 '3K':{nm:'Rasteira',s:10,a:4,r:24,dmg:85,hs:20,bs:14,lv:2,g:'l',box:[24,-34,162,0],push:8,cn:'sp',ch:[],an:'sweep',crouch:1,kd:1},
 '6P':{nm:'Martelada',s:14,a:3,r:16,dmg:80,hs:20,bs:12,lv:1,g:'h',box:[22,-214,124,-120],push:6,cn:null,an:'over',vx:[[1,14,7]]}, // avança ~100 px a correr (antes era lento e quase parado),
 '6K':{nm:'Pontapé forte',s:12,a:4,r:20,dmg:100,hs:24,bs:14,lv:2,g:'m',box:[30,-196,156,-124],push:10,cn:'su',an:'hkick',launch:-13.5},
 'jP':{nm:'Soco aéreo',s:5,a:7,r:4,dmg:56,hs:17,bs:11,lv:1,g:'h',box:[8,-170,108,-100],push:5,air:1,an:'apunch'},
 'jK':{nm:'Pontapé aéreo',s:7,a:8,r:4,dmg:70,hs:18,bs:12,lv:1,g:'h',box:[6,-112,122,-46],push:6,air:1,an:'akick'},
 'TH':{nm:'Arremesso',s:5,a:3,r:24,throw:1,dmg:120,box:[0,-180,96,0],an:'grab'},
};
// Todos têm o mesmo "esqueleto" de golpes (projéctil, anti-aéreo, avanço, super) com o mesmo valor; muda o estilo.
export const SPECIALS={
 tomas:{
  QCF:{s:13,a:1,r:31,an:'drone',cn:'su',proj:{at:13,k:'drone',vx:9,vy:0,y:-180,w:64,h:34,dmg:75,hs:20,bs:15,lv:1,chip:4,g:'m',dur:1,push:6}},
  DP:{s:4,a:10,r:0,dmg:85,hs:30,bs:18,lv:2,g:'m',box:[6,-250,100,-70],inv:7,launch:-12.5,kd:1,jump:[4,-15.5,2.6],lr:18,an:'smash',push:4,cn:'su'},
  QCB:{s:10,a:18,r:16,dmg:31,hs:18,bs:10,lv:1,g:'m',box:[0,-130,110,-20],hits:3,re:6,vx:[[8,27,5.6],[28,40,1]],push:4,an:'hopak',crouch:1,cn:'su',kd:1},
  SU:{s:10,a:1,r:44,an:'serve',inv:18,projs:[
    {at:10,k:'ball',vx:15,vy:0.3,y:-180,w:34,h:34,dmg:28,hs:26,bs:8,lv:1,chip:6,g:'m',dur:9,push:1},
    {at:15,k:'ball',vx:15,vy:0.3,y:-150,w:34,h:34,dmg:28,hs:26,bs:8,lv:1,chip:6,g:'m',dur:9,push:1},
    {at:20,k:'ball',vx:15,vy:0.3,y:-180,w:34,h:34,dmg:28,hs:26,bs:8,lv:1,chip:6,g:'m',dur:9,push:1},
    {at:25,k:'ball',vx:15,vy:0.3,y:-150,w:34,h:34,dmg:28,hs:26,bs:8,lv:1,chip:6,g:'m',dur:9,push:1},
    {at:34,k:'bigball',vx:16,vy:0,y:-170,w:70,h:70,dmg:100,hs:30,bs:12,lv:3,chip:16,g:'m',dur:9,launch:-15,kd:1,push:6}]}
 },
 rui:{
  QCF:{s:13,a:1,r:31,an:'shoot',cn:'su',proj:{at:13,k:'futsal',vx:12,vy:-2.5,ay:0.12,bounce:1,y:-60,w:40,h:40,dmg:75,hs:20,bs:15,lv:1,chip:4,g:'m',dur:1,push:6}},
  DP:{s:6,a:10,r:22,dmg:85,hs:30,bs:18,lv:2,g:'m',box:[16,-270,130,-90],inv:7,launch:-13,kd:1,an:'booze',push:4,cn:'su'},
  QCB:{s:9,a:14,r:12,dmg:85,hs:22,bs:12,lv:1,g:'l',box:[-10,-60,90,0],kd:1,vx:[[6,22,10],[23,32,2]],push:6,an:'dribble',crouch:1,cn:'su',pass:1},
  SU:{s:24,a:1,r:36,an:'toilet',inv:26,projs:[
    {at:24,k:'spit',vx:16,vy:0,y:-176,w:50,h:40,dmg:25,hs:26,bs:8,lv:1,chip:6,g:'m',dur:9,push:1},
    {at:28,k:'spit',vx:16,vy:0,y:-168,w:50,h:40,dmg:25,hs:26,bs:8,lv:1,chip:6,g:'m',dur:9,push:1},
    {at:32,k:'spit',vx:16,vy:0,y:-176,w:50,h:40,dmg:25,hs:26,bs:8,lv:1,chip:6,g:'m',dur:9,push:1},
    {at:36,k:'spit',vx:16,vy:0,y:-168,w:50,h:40,dmg:25,hs:26,bs:8,lv:1,chip:6,g:'m',dur:9,push:1},
    {at:42,k:'flush',vx:14,vy:0,y:-150,w:110,h:120,dmg:100,hs:30,bs:12,lv:3,chip:16,g:'m',dur:9,launch:-14,kd:1,push:6}]}
 },
 ze:{
  QCF:{s:13,a:1,r:31,an:'toss',cn:'su',proj:{at:13,k:'pan',vx:8.5,vy:-7,ay:0.38,fall:1,y:-170,w:48,h:40,dmg:80,hs:20,bs:15,lv:1,chip:4,g:'h',dur:1,push:6}},
  DP:{s:5,a:10,r:22,dmg:85,hs:30,bs:18,lv:2,g:'m',box:[0,-262,112,-70],inv:7,launch:-13,kd:1,an:'keyboard',push:4,cn:'su'},
  QCB:{s:12,a:1,r:30,an:'call',cn:'su',proj:{at:12,k:'sib',vx:11,vy:0,y:-95,back:0,w:60,h:180,dmg:75,hs:22,bs:15,lv:2,chip:10,g:'m',dur:1,kd:1,push:6}},
  SU:{s:20,a:1,r:44,an:'pee',inv:22,projs:[
    {at:20,k:'puddle',vx:9,vy:0,y:-10,w:150,h:28,dmg:50,hs:30,bs:8,lv:2,chip:6,g:'l',dur:9,push:1},
    {at:30,k:'puddle',vx:9,vy:0,y:-10,w:150,h:28,dmg:50,hs:30,bs:8,lv:2,chip:6,g:'l',dur:9,push:1},
    {at:40,k:'bigpuddle',vx:10,vy:0,y:-10,w:190,h:34,dmg:100,hs:30,bs:12,lv:3,chip:16,g:'l',dur:9,launch:-13,kd:1,push:6}]}
 },
 falcao:{
  QCF:{s:12,a:1,r:31,an:'inject',cn:'su',proj:{at:12,k:'syringe',vx:12,vy:0,y:-165,w:56,h:20,dmg:75,hs:20,bs:15,lv:1,chip:4,g:'m',dur:1,push:6}},
  DP:{s:4,a:10,r:0,dmg:85,hs:30,bs:18,lv:2,g:'m',box:[6,-250,100,-70],inv:7,launch:-12.5,kd:1,jump:[4,-15,2.4],lr:18,an:'horn',push:4,cn:'su'},
  QCB:{s:12,a:1,r:30,an:'call',cn:'su',proj:{at:12,k:'cow',vx:11,vy:0,y:-70,back:0,w:96,h:120,dmg:75,hs:22,bs:15,lv:2,chip:10,g:'m',dur:1,kd:1,push:6}},
  SU:{s:12,a:35,r:30,an:'dog',inv:16,dmg:25,hs:22,bs:8,lv:2,chip:6,g:'m',box:[10,-120,124,-10],hits:5,re:7,vx:[[10,46,8.5],[47,66,-5]],push:1,fin:{dmg:100,launch:-14,kd:1,lv:3,push:6,chip:16}}
 },
 rosa:{
  QCF:{s:13,a:1,r:31,an:'slipper',cn:'su',proj:{at:13,k:'slipper',vx:9,vy:-6.5,ay:0.36,fall:1,y:-170,w:48,h:36,dmg:78,hs:20,bs:15,lv:1,chip:4,g:'h',dur:1,push:6}},
  DP:{s:5,a:10,r:22,dmg:85,hs:30,bs:18,lv:2,g:'m',box:[0,-262,112,-70],inv:7,launch:-13,kd:1,an:'rollpin',push:4,cn:'su'},
  QCB:{s:12,a:1,r:34,an:'cart',cn:'su',proj:{at:12,k:'cart',vx:11,vy:0,y:-60,back:0,w:90,h:110,dmg:75,hs:22,bs:15,lv:2,chip:10,g:'m',dur:1,kd:1,push:6}},
  SU:{s:16,a:1,r:42,an:'soup',inv:20,projs:[
    {at:16,k:'soup',vx:15,vy:0,y:-170,w:50,h:40,dmg:25,hs:26,bs:8,lv:1,chip:6,g:'m',dur:9,push:1},
    {at:21,k:'soup',vx:15,vy:0,y:-150,w:50,h:40,dmg:25,hs:26,bs:8,lv:1,chip:6,g:'m',dur:9,push:1},
    {at:26,k:'soup',vx:15,vy:0,y:-170,w:50,h:40,dmg:25,hs:26,bs:8,lv:1,chip:6,g:'m',dur:9,push:1},
    {at:31,k:'soup',vx:15,vy:0,y:-150,w:50,h:40,dmg:25,hs:26,bs:8,lv:1,chip:6,g:'m',dur:9,push:1},
    {at:38,k:'pot',vx:14,vy:0,y:-150,w:100,h:100,dmg:100,hs:30,bs:12,lv:3,chip:16,g:'m',dur:9,launch:-14,kd:1,push:6}]}
 },
 vito:{
  QCF:{s:13,a:1,r:31,an:'rim',cn:'su',proj:{at:13,k:'rim',vx:11.5,vy:0,y:-30,w:52,h:56,dmg:75,hs:20,bs:15,lv:1,chip:4,g:'m',dur:1,push:6}},
  DP:{s:6,a:10,r:22,dmg:85,hs:30,bs:18,lv:2,g:'m',box:[16,-270,130,-90],inv:7,launch:-13,kd:1,an:'exhaust',push:4,cn:'su'},
  QCB:{s:9,a:14,r:12,dmg:85,hs:22,bs:12,lv:1,g:'l',box:[-10,-60,90,0],kd:1,vx:[[6,22,10],[23,32,2]],push:6,an:'drift',crouch:1,cn:'su',pass:1},
  SU:{s:24,a:1,r:36,an:'subw',inv:26,projs:[
    {at:24,k:'bass',vx:16,vy:0,y:-120,w:46,h:110,dmg:25,hs:26,bs:8,lv:1,chip:6,g:'m',dur:9,push:1},
    {at:28,k:'bass',vx:16,vy:0,y:-120,w:46,h:110,dmg:25,hs:26,bs:8,lv:1,chip:6,g:'m',dur:9,push:1},
    {at:32,k:'bass',vx:16,vy:0,y:-120,w:46,h:110,dmg:25,hs:26,bs:8,lv:1,chip:6,g:'m',dur:9,push:1},
    {at:36,k:'bass',vx:16,vy:0,y:-120,w:46,h:110,dmg:25,hs:26,bs:8,lv:1,chip:6,g:'m',dur:9,push:1},
    {at:42,k:'bigbass',vx:15,vy:0,y:-110,w:70,h:190,dmg:100,hs:30,bs:12,lv:3,chip:16,g:'m',dur:9,launch:-14,kd:1,push:6}]}
 },
 pica:{
  QCF:{s:12,a:1,r:31,an:'fine',cn:'su',proj:{at:12,k:'fine',vx:12,vy:0,y:-165,w:54,h:24,dmg:75,hs:20,bs:15,lv:1,chip:4,g:'m',dur:1,push:6}},
  DP:{s:4,a:10,r:0,dmg:85,hs:30,bs:18,lv:2,g:'m',box:[6,-250,100,-70],inv:7,launch:-12.5,kd:1,jump:[4,-15.2,2.5],lr:18,an:'clipper',push:4,cn:'su'},
  QCB:{s:10,a:18,r:16,dmg:31,hs:18,bs:10,lv:1,g:'m',box:[0,-130,110,-20],hits:3,re:6,vx:[[8,27,5.6],[28,40,1]],push:4,an:'inspect',crouch:1,cn:'su',kd:1},
  SU:{s:20,a:1,r:44,an:'whistle',inv:22,projs:[
    {at:20,k:'fine',vx:14,vy:0,y:-150,w:54,h:40,dmg:50,hs:30,bs:8,lv:2,chip:6,g:'m',dur:9,push:1},
    {at:28,k:'fine',vx:14,vy:0,y:-130,w:54,h:40,dmg:50,hs:30,bs:8,lv:2,chip:6,g:'m',dur:9,push:1},
    {at:38,k:'bus',vx:14,vy:0,y:-90,w:190,h:180,dmg:100,hs:30,bs:12,lv:3,chip:16,g:'m',dur:9,launch:-14,kd:1,push:6}]}
 },
 kika:{
  QCF:{s:13,a:1,r:31,an:'like',cn:'su',proj:{at:13,k:'like',vx:9,vy:0,y:-150,w:50,h:46,dmg:75,hs:20,bs:15,lv:1,chip:4,g:'m',dur:1,push:6}},
  DP:{s:5,a:10,r:22,dmg:85,hs:30,bs:18,lv:2,g:'m',box:[4,-266,118,-80],inv:7,launch:-13,kd:1,an:'ringlight',push:4,cn:'su'},
  QCB:{s:11,a:14,r:16,dmg:85,hs:22,bs:12,lv:1,g:'m',box:[-10,-150,86,0],kd:1,vx:[[8,24,9.5],[25,36,2]],push:6,an:'scooter',cn:'su'},
  SU:{s:12,a:1,r:44,an:'cancel',inv:18,projs:[
    {at:12,k:'dislike',vx:15,vy:0,y:-172,w:44,h:44,dmg:25,hs:26,bs:8,lv:1,chip:6,g:'m',dur:9,push:1},
    {at:17,k:'dislike',vx:15,vy:0,y:-140,w:44,h:44,dmg:25,hs:26,bs:8,lv:1,chip:6,g:'m',dur:9,push:1},
    {at:22,k:'dislike',vx:15,vy:0,y:-172,w:44,h:44,dmg:25,hs:26,bs:8,lv:1,chip:6,g:'m',dur:9,push:1},
    {at:27,k:'dislike',vx:15,vy:0,y:-140,w:44,h:44,dmg:25,hs:26,bs:8,lv:1,chip:6,g:'m',dur:9,push:1},
    {at:34,k:'cancel',vx:14,vy:0,y:-150,w:150,h:70,dmg:100,hs:30,bs:12,lv:3,chip:16,g:'m',dur:9,launch:-14,kd:1,push:6}]}
 }
};
for(const c in SPECIALS){ const su=SPECIALS[c].SU; if(su){ su.su=1; if(su.projs) su.projs.forEach(q=>q.su=1); } }
export const SPNAMES={QCF:'Especial',DP:'↓ + Especial',QCB:'→ + Especial',SU:'Super (barra cheia)'};
export function moveOf(c,id){ if(NORMALS[id]) return NORMALS[id]; return SPECIALS[CHARS[c].id][id]; }
export function isSpecial(id){ return id==='QCF'||id==='DP'||id==='QCB'||id==='SU'; }
