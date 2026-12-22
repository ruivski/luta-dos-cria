// Partículas, popups e tratamento dos eventos da simulação (sons, efeitos, fim de combate).
import { onMatchEnd } from '../services/history.js';
import { sfx } from '../audio/sfx.js';
import { CHARS } from '../game/characters.js';
import { SW } from '../game/constants.js';
import { moveOf } from '../game/moves.js';
import { cam, ctx, fx } from './core.js';

// ===================== EFEITOS / PARTÍCULAS =====================
export function spawn(o){ if(fx.parts.length>=420) return; fx.parts.push(Object.assign({vx:0,vy:0,g:0,life:20,t:0,size:4,col:'#fff',k:'dot',rot:0,vr:0},o)); }
export function fxHit(e){
 const big=e.lv>=2, n=10+e.lv*6, col=e.ch?'#ff3b30':'#ffd23a';
 spawn({k:'flash',x:e.x,y:e.y,life:7,size:40+e.lv*22,col:'#fff'});
 spawn({k:'ring',x:e.x,y:e.y,life:14,size:20+e.lv*12,col:e.ch?'#ff6a5a':'#ffe9a0'});
 for(let i=0;i<n;i++){ const a=(i/n)*Math.PI*2+Math.random()*0.4; const sp=6+Math.random()*10+e.lv*3; spawn({k:'line',x:e.x,y:e.y,vx:Math.cos(a)*sp+e.dir*4,vy:Math.sin(a)*sp,life:10+Math.random()*8,size:3+e.lv,col}); }
 for(let i=0;i<4+e.lv*3;i++) spawn({k:'dot',x:e.x,y:e.y,vx:e.dir*(2+Math.random()*7),vy:-Math.random()*8,g:0.5,life:24,size:3+Math.random()*3,col:'#fff2c0'});
 if(e.lv>=2||e.ch) cam.shake=Math.max(cam.shake,[0,3,8,13][e.lv]+(e.ch?3:0));
 fx.crowdHype=Math.min(1,fx.crowdHype+0.15+e.lv*0.1);
 if(e.ch) fx.popups.push({s:'CONTRA!',x:e.x,y:e.y-90,t:0,c:'#ff4a3a',sz:30});
}
export function fxBlock(e){
 spawn({k:'shield',x:e.x,y:e.y,life:12,size:40+e.lv*8,col:'#7fd4ff',dir:e.dir});
 for(let i=0;i<8;i++){ const a=Math.random()*Math.PI*2; spawn({k:'line',x:e.x,y:e.y,vx:Math.cos(a)*7,vy:Math.sin(a)*7,life:9,size:2,col:'#bfeaff'}); }
 if(e.lv>=2) cam.shake=Math.max(cam.shake,2);
}
export function dust(x,dir,n){ for(let i=0;i<n;i++) spawn({k:'smoke',x:x+(Math.random()-0.5)*30,y:-4,vx:(dir||0)*-2+(Math.random()-0.5)*3,vy:-Math.random()*2,life:26+Math.random()*12,size:10+Math.random()*10,col:'rgba(220,210,200,'}); }
export function updParts(){
 for(const p of fx.parts){ p.t++; p.x+=p.vx; p.y+=p.vy; p.vy+=p.g; p.vx*=0.94; if(p.k!=='dot') p.vy*=0.94; p.rot+=p.vr; }
 fx.parts=fx.parts.filter(p=>p.t<p.life);
 for(const p of fx.popups) p.t++; fx.popups=fx.popups.filter(p=>p.t<60);
}
export function drawParts(){
 for(const p of fx.parts){ const a=1-p.t/p.life;
  if(p.k==='line'){ ctx.strokeStyle=p.col; ctx.globalAlpha=a; ctx.lineWidth=p.size; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(p.x-p.vx*2.2,p.y-p.vy*2.2); ctx.stroke(); }
  else if(p.k==='dot'){ ctx.fillStyle=p.col; ctx.globalAlpha=a; ctx.beginPath(); ctx.arc(p.x,p.y,p.size,0,7); ctx.fill(); }
  else if(p.k==='flash'){ const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.size); g.addColorStop(0,`rgba(255,255,255,${a})`); g.addColorStop(0.4,`rgba(255,230,150,${a*0.6})`); g.addColorStop(1,'rgba(255,200,100,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(p.x,p.y,p.size,0,7); ctx.fill(); }
  else if(p.k==='ring'){ ctx.strokeStyle=p.col; ctx.globalAlpha=a; ctx.lineWidth=4*a+1; ctx.beginPath(); ctx.arc(p.x,p.y,p.size+p.t*5,0,7); ctx.stroke(); }
  else if(p.k==='shield'){ ctx.strokeStyle=p.col; ctx.globalAlpha=a; ctx.lineWidth=3; const r=p.size+p.t*1.5; ctx.beginPath(); for(let i=0;i<7;i++){ const an=-Math.PI/2+i*Math.PI/3; const x=p.x+Math.cos(an)*r*0.5*p.dir*-1, y=p.y+Math.sin(an)*r; i?ctx.lineTo(x,y):ctx.moveTo(x,y); } ctx.stroke(); ctx.fillStyle=`rgba(127,212,255,${a*0.18})`; ctx.fill(); }
  else if(p.k==='smoke'){ ctx.fillStyle=p.col+(a*0.45)+')'; ctx.beginPath(); ctx.arc(p.x,p.y,p.size*(1+p.t/p.life),0,7); ctx.fill(); }
  else if(p.k==='beer'){ ctx.fillStyle=`rgba(240,170,40,${a})`; ctx.beginPath(); ctx.arc(p.x,p.y,p.size,0,7); ctx.fill(); }
  else if(p.k==='wave'){ ctx.strokeStyle=`rgba(255,255,255,${a*0.8})`; ctx.lineWidth=5; ctx.beginPath(); ctx.arc(p.x,p.y,20+p.t*9,-0.8,0.8); ctx.stroke(); ctx.beginPath(); ctx.arc(p.x,p.y,4+p.t*9,-0.8,0.8); ctx.stroke(); }
  else if(p.k==='beam'){ ctx.globalAlpha=a; const g=ctx.createLinearGradient(p.x,0,p.x+p.dir*760,0); g.addColorStop(0,'rgba(255,255,255,1)'); g.addColorStop(1,'rgba(180,240,255,0)'); ctx.fillStyle=g; ctx.fillRect(p.dir>0?p.x:p.x-760,p.y-110,760,220); }
  else if(p.k==='star'){ ctx.fillStyle=p.col; ctx.globalAlpha=a; ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.rot); starPath(0,0,p.size); ctx.fill(); ctx.restore(); }
  ctx.globalAlpha=1; }
}
export function starPath(x,y,r){ ctx.beginPath(); for(let i=0;i<10;i++){ const a=i*Math.PI/5-Math.PI/2, rr=i%2?r/2.2:r; ctx.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);} ctx.closePath(); }

// eventos da simulação -> efeitos visuais/sons (só frames novos)
export function handleEvents(G,late){
 for(const e of G.ev){
  switch(e.k){
   case 'hit': fxHit(e); sfx(e.lv>=2?'big':'hit',e.lv); break;
   case 'burst': fx.popups.push({s:'FUGA!',x:e.x,y:e.y-80,t:0,c:'#7cf6ff',sz:36}); fx.flashW=0.3; cam.shake=8; sfx('parry'); sfx('big'); spawn({k:'ring',x:e.x,y:e.y,vx:0,vy:0,life:22,size:30,col:'#7cf6ff'}); spawn({k:'ring',x:e.x,y:e.y,vx:0,vy:0,life:30,size:10,col:'#ffffff'}); break;
   case 'wall': fx.popups.push({s:'PAREDE!',x:e.x,y:e.y-40,t:0,c:'#ffcf3a',sz:26}); cam.shake=9; sfx('thud'); for(let i=0;i<10;i++) spawn({k:'dot',x:e.x,y:e.y+Math.random()*80,vx:(e.x<SW/2?1:-1)*(2+Math.random()*5),vy:-Math.random()*4,life:24,size:3+Math.random()*3,col:'#d8c3a0'}); break;
   case 'parry': fx.popups.push({s:'PARRY!',x:e.x,y:e.y-60,t:0,c:'#ffffff',sz:34}); fx.flashW=0.25; sfx('parry'); for(let i=0;i<16;i++){ const a=i/16*Math.PI*2; spawn({k:'line',x:e.x,y:e.y,vx:Math.cos(a)*11,vy:Math.sin(a)*11,life:12,size:3,col:'#ffffff'}); } spawn({k:'ring',x:e.x,y:e.y,life:16,size:30,col:'#fff'}); break;
   case 'gbreak': fx.popups.push({s:'GUARDA PARTIDA!',x:e.x,y:e.y,t:0,c:'#ff7a3a',sz:30}); cam.shake=10; sfx('big'); break;
   case 'tick': sfx('ui'); break;
   case 'vs': sfx('super'); break;
   case 'block': fxBlock(e); sfx('block'); break;
   case 'whoosh': sfx('whoosh',e.lv); break;
   case 'spw': sfx('whoosh',2); break;
   case 'grabw': sfx('whoosh',0); break;
   case 'grab': sfx('grab'); break;
   case 'tech': fx.popups.push({s:'TÉCNICA!',x:e.x,y:e.y,t:0,c:'#7fd4ff',sz:30}); sfx('block'); for(let i=0;i<12;i++){ const a=Math.random()*7; spawn({k:'line',x:e.x,y:e.y,vx:Math.cos(a)*8,vy:Math.sin(a)*8,life:10,size:3,col:'#bfeaff'}); } break;
   case 'jump': dust(e.x,0,3); break;
   case 'land': dust(e.x,0,4); sfx('land'); break;
   case 'thud': dust(e.x,0,10); cam.shake=Math.max(cam.shake,6); sfx('thud'); break;
   case 'dash': dust(e.x,e.dir,6); sfx('dash'); break;
   case 'spname': { const f=G.p[e.i]; fx.popups.push({s:e.s.toUpperCase(),x:f.x,y:-280,t:0,c:'#3ad0ff',sz:19}); sfx('sp'); break; }
   case 'proj': sfx(e.pk==='sib'||e.pk==='cow'||e.pk==='cart'?'run':e.pk==='bus'?'honk':e.pk==='bass'||e.pk==='bigbass'?'thud':e.pk==='soup'?'land':e.pk==='puddle'||e.pk==='bigpuddle'?'land':e.pk==='futsal'?'kickball':'throw'); break;
   case 'splash': for(let i=0;i<16;i++){ const a=Math.random()*7; spawn({k:'beer',x:e.x,y:e.y,vx:Math.cos(a)*6,vy:Math.sin(a)*6-3,g:0.4,life:28,size:3+Math.random()*4}); } sfx('glass'); break;
   case 'clash': fxHit({x:e.x,y:e.y,lv:1,dir:1}); sfx('big'); break;
   case 'txt': fx.popups.push({s:e.s,x:e.x,y:e.y,t:0,c:e.c||'#ffcf3a',sz:28}); break;
   case 'tag': if(e.s==='PUNISH') fx.popups.push({s:'CASTIGO!',x:G.p[1-e.i].x,y:-240,t:0,c:'#ffb13a',sz:28}); break;
   case 'super': fx.superFx={i:e.i,c:e.c,t:Math.min(30,late|0)}; sfx('super'); fx.crowdHype=1; break;
   case 'ko': fx.koFlash=1; sfx('ko'); fx.crowdHype=1; fx.koTags={list:e.tags||[],t0:performance.now()}; break;
   case 'announce': break;
   case 'go': sfx('go'); break;
   case 'ui': sfx('ui'); break;
   case 'pick': sfx('go'); break;
   case 'champ': sfx('go'); onMatchEnd(G); break;
  }
  if(e.k==='hit'&&e.proj===0&&e.mv==='QCB'&&CHARS[e.c].id==='tomas') fx.popups.push({s:'HOPAK!',x:e.x,y:e.y-70,t:0,c:'#ffd23a',sz:22});
  if(e.k==='hit'&&e.mv==='DP'&&e.c!==undefined){ const q={ze:'CTRL+ALT+DEL!',rui:'BAGAÇO!',falcao:'MUUU!',tomas:'SMASH!',rosa:'TOMA LÁ!',vito:'VRUUUM!',pica:'PICADO!',kika:'QUE BRILHO!'}[CHARS[e.c].id]; if(q) fx.popups.push({s:q,x:e.x,y:e.y-80,t:0,c:'#fff',sz:24}); }
  if(e.k==='hit'&&e.mv==='SU'&&e.c!==undefined&&e.lv>=3){ const q={ze:'ESCORREGOU NO XIXI!',rui:'BLEEEARGH!',falcao:'BOM MENINO!',tomas:'MATCH POINT!',rosa:'E REPETES!',vito:'TUM TUM TUM!',pica:'FIM DA LINHA!',kika:'UNFOLLOW!'}[CHARS[e.c].id]; if(q) fx.popups.push({s:q,x:e.x,y:e.y-110,t:0,c:'#ffd23a',sz:30}); }
 }
 // efeitos contínuos por estado
 if(G.p&&late===undefined) for(const f of G.p){ if(f.st==='atk'&&!f.stop){ const m=moveOf(f.c,f.mv);
   if(m.an==='build'&&f.t===m.s-2){ sfx('build'); for(let i=0;i<10;i++) spawn({k:'dot',x:f.x+f.f*(40+Math.random()*110),y:-Math.random()*200,vx:0,vy:-2,life:20,size:3,col:'#9ad8ff'}); }
   if(m.an==='smash'&&f.t===m.s) sfx('racket');
   if(m.an==='toilet'&&f.t<m.s-4&&f.t%8===1){ fx.popups.push({s:'GLUG!',x:f.x+f.f*60,y:-200,t:0,c:'#7dd3fc',sz:22}); sfx('land'); }
   if(m.an==='exhaust'&&f.t===m.s) sfx('car');
   if(m.an==='drift'&&f.t===m.s) sfx('car');
   if(m.an==='whistle'&&f.t===6) sfx('parry');
   if((m.an==='ringlight'||m.an==='cancel')&&f.t===m.s) sfx('flash');
   if(m.an==='soup'&&f.t===2) fx.popups.push({s:'Abre a boca!',x:f.x,y:-260,t:0,c:'#bdf08a',sz:26});
   if(m.an==='whistle'&&f.t===2) fx.popups.push({s:'Bilhete?',x:f.x,y:-265,t:0,c:'#ffe08a',sz:26});
   if(m.an==='booze'&&f.t===m.s) sfx('super');
   if(m.an==='pee'&&f.t===2){ fx.popups.push({s:'Ups...',x:f.x,y:-260,t:0,c:'#fde047',sz:26}); }
   if(m.an==='dog'&&f.t===8){ fx.popups.push({s:'AU AU!',x:f.x,y:-220,t:0,c:'#fff',sz:28}); sfx('run'); }
   if(m.an==='keyboard'&&f.t===m.s){ for(let i=0;i<8;i++) spawn({k:'dot',x:f.x+f.f*60,y:-200,vx:(Math.random()-0.5)*10,vy:-Math.random()*8,g:0.5,life:26,size:4,col:'#cfd6e0'}); }
   if(m.an==='serve'&&f.t===m.s) sfx('racket');
   if((m.an==='hopak'||m.an==='dribble'||m.an==='swim')&&f.t%4===0&&f.t>=m.s&&f.t<m.s+m.a) dust(f.x,f.f,1);
   if(m.an==='swim'&&f.t%3===0&&f.t>=m.s&&f.t<m.s+m.a) for(let i=0;i<3;i++) spawn({k:'dot',x:f.x+(Math.random()-0.5)*60,y:f.y-150-Math.random()*80,vx:(Math.random()-0.5)*4,vy:-Math.random()*4,g:0.4,life:22,size:3+Math.random()*3,col:'#7cc8ff'});
 } }
}
