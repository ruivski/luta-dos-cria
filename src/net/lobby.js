// Salas online (PeerJS) até 5 pessoas, com lobby: quem cria a sala é o anfitrião e escolhe as regras
// (formato, nº de pessoas, modo, mapa, rondas, tempo); todos marcam "pronto" e o anfitrião começa.
// Formatos: rei da mesa (quem ganha fica), torneio (eliminatórias) e duplas (2 contra 2, troca no K.O.).
// O anfitrião é o centro: todos se ligam a ele e ele passa as mensagens entre os jogadores e para quem está a ver.
import { account } from '../services/history.js';
import { listRooms, publishRoom, unpublishRoom } from '../services/firebase.js';
import { app } from '../app/state.js';
import { touch } from '../input/touch.js';
import { audioInit } from '../audio/sfx.js';
import { CHARS } from '../game/characters.js';
import { charOf, newGame } from '../game/state.js';
import { iceConfig } from './ice.js';
import { passHost, passJoin, passagemOn } from './passagem.js';
import { NET, netRecv, netReset } from './rollback.js';
import { SPEC, specRecv, specStart } from './spectate.js';
import { Peer } from 'peerjs';
import { QS, dropPeer, setStatus, startMode, toMenu } from '../ui/menu.js';
import { askNick, nick } from '../ui/nick.js';
import { renderLobby } from '../ui/lobbyui.js';

export const PREFIX='lutadoscria-v61-';
export const MAXP=5;
const peerOpt=()=>({...(QS.get('peerhost')?{host:QS.get('peerhost'),port:+QS.get('peerport'),path:'/',secure:false}:{}),config:iceConfig(QS.get('relay')==='1')});
export function code4(){ const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s=''; for(let i=0;i<4;i++) s+=A[Math.random()*A.length|0]; return s; }
const MAPS=['rua','escola','parque'];
const clean=s=>String(s||'').replace(/[<>]/g,'').trim().slice(0,20)||'Amigo';
export function myName(){ return clean(nick()||(account.user&&account.user.name&&account.user.name.split(' ')[0])||'Amigo'); }

// ---------- regras da sala (o anfitrião escolhe; guardadas para a próxima) ----------
export const FMTS=['rei','torneio','duplas'];
const DEF_CFG={fmt:'rei',max:5,team:0,map:'rua',ft:2,rt:99*60,pub:1}; // pub: aparece na lista de salas do menu
function loadCfg(){ let c={}; try{ c=JSON.parse(localStorage.getItem('ldc.salaCfg')||'{}')||{}; }catch(e){} return fixCfg(Object.assign({},DEF_CFG,c)); }
export function fixCfg(c){ if(!FMTS.includes(c.fmt)) c.fmt='rei'; const hi=c.fmt==='duplas'?4:MAXP; c.max=Math.max(2,Math.min(hi,c.max|0||hi));
 if(![1,2,3].includes(c.ft)) c.ft=2; if(![0,60*60,99*60].includes(c.rt)) c.rt=99*60; if(!MAPS.includes(c.map)&&c.map!=='sorte') c.map='rua'; c.team=c.team?1:0; c.pub=c.pub===0?0:1; return c; }

// estado da sala (todos) + ligações (só o anfitrião)
export const ROOM={on:false,host:false,code:'',myId:'',members:[],names:{},queue:[],fighters:null,sides:null,mid:0,playing:false,ended:-1,
 tour:null,cfg:loadCfg(),ready:{},team:{},pick:{}};
const CONN={}, RTT={}, SEEN={};
// torneio (só o anfitrião): eliminatórias com quem está na sala; quem fica sem par passa à ronda seguinte
const T={on:false,pending:[],winners:[],champ:null,size:0,n:0,cur:null}; let seq=0, conn=null, watchIv=null, champTo=null, rejoinTo=null;
function resetRoom(){ unpublish(); if(rejoinTo){ clearTimeout(rejoinTo); rejoinTo=null; } Object.assign(T,{on:false,pending:[],winners:[],champ:null,size:0,n:0,cur:null}); if(champTo){ clearTimeout(champTo); champTo=null; }
 app.roomInfo=null; app.names=null;
 Object.assign(ROOM,{on:false,host:false,code:'',myId:'',members:[],names:{},queue:[],fighters:null,sides:null,mid:0,playing:false,ended:-1,tour:null,cfg:loadCfg(),ready:{},team:{},pick:{}});
 for(const k in CONN) delete CONN[k]; conn=null; if(watchIv){ clearInterval(watchIv); watchIv=null; } renderLobby(ROOM,API); }
export const inRoom=()=>ROOM.on;
export function roomNames(){ return ROOM.fighters?ROOM.fighters.map(id=>ROOM.names[id]||'?'):null; }

function sendTo(id,m){ const c=CONN[id]; if(c&&c.open) try{ c.send(m); }catch(e){} }
// quem não está no combate atual (vê em direto)
function spectators(){ return ROOM.members.filter(id=>!ROOM.fighters||ROOM.fighters.indexOf(id)<0); }
function roomMsg(){ return {t:'room',members:ROOM.members,names:ROOM.names,queue:ROOM.queue,fighters:ROOM.fighters,playing:ROOM.playing,tour:ROOM.tour||null,cfg:ROOM.cfg,ready:ROOM.ready,team:ROOM.team,pick:ROOM.pick}; }
function broadcast(m){ for(const id in CONN) sendTo(id,m); }
function roomChanged(){ if(ROOM.host){ broadcast(roomMsg()); publish(); } roomStatus(); }
// ---------- lista de salas públicas (Firestore, só no site) ----------
// Cada conta (da Google ou anónima, criada sozinha) tem um único lugar (salas/{uid}), por isso só pode ter uma sala aberta.
let pubIv=null, pubLast='', pubUid='';
function publish(force){
 if(!ROOM.host||!ROOM.on) return; const c=ROOM.cfg, open=c.pub&&ROOM.members.length<c.max;
 if(!open){ if(pubUid){ unpublishRoom(pubUid).catch(()=>{}); pubUid=''; pubLast=''; } return; }
 const d={code:ROOM.code,n:clean(ROOM.names.H),fmt:c.fmt,c:ROOM.members.length,m:c.max,v:PREFIX,p:!!ROOM.playing}, k=JSON.stringify(d);
 if(!force&&k===pubLast) return; pubLast=k; publishRoom(d).then(uid=>{ if(uid) pubUid=uid; if(!ROOM.on) unpublish(); }).catch(()=>{ pubLast=''; }); // recusado (ex.: depressa demais): tenta na próxima
 if(!pubIv) pubIv=setInterval(()=>publish(true),20000); // de 20 em 20 s diz que ainda está viva
}
function unpublish(){ if(pubIv){ clearInterval(pubIv); pubIv=null; } if(pubUid){ unpublishRoom(pubUid).catch(()=>{}); pubUid=''; } pubLast=''; }
export function openRooms(){ return listRooms(PREFIX); }
window.addEventListener('pagehide',()=>{ if(app.sayBye) app.sayBye(); unpublish(); });
function roomStatus(){
 // no lobby o cenário de fundo já mostra o mapa escolhido pelo anfitrião
 if(ROOM.on&&!app.G&&MAPS.includes(ROOM.cfg.map)) app.stage=ROOM.cfg.map;
 app.roomInfo=ROOM.on?{code:ROOM.code,n:ROOM.members.length,queue:ROOM.queue.map(id=>ROOM.names[id]||'?'),me:ROOM.myId,queueIds:ROOM.queue,tour:ROOM.tour||null,fmt:ROOM.cfg.fmt,host:ROOM.host}:null;
 renderLobby(ROOM,API); }

// ---------- equipas (duplas) ----------
// lado de cada pessoa nas duplas: o anfitrião pode trocar; quem entra vai para o lado com menos gente
function teamOf(id){ return ROOM.team[id]===1?1:0; }
function balanceTeams(){ const M=ROOM.members; for(const id of M) if(ROOM.team[id]===undefined){ const n0=M.filter(x=>ROOM.team[x]===0).length, n1=M.filter(x=>ROOM.team[x]===1).length; ROOM.team[id]=n1<n0?1:0; }
 for(const k in ROOM.team) if(!M.includes(k)) delete ROOM.team[k]; }
export function sidesOf(){ const M=ROOM.members; return [M.filter(id=>teamOf(id)===0),M.filter(id=>teamOf(id)===1)]; }
function defPick(id){ const i=Math.max(0,ROOM.members.indexOf(id)); return [i%CHARS.length,(i+1)%CHARS.length]; }
function pickOf(id){ const p=ROOM.pick[id]; return Array.isArray(p)&&p.length?p:defPick(id); }

// ---------- o que falta para começar ----------
export function startProblem(){
 const M=ROOM.members, c=ROOM.cfg;
 if(M.length<2) return 'Falta pelo menos mais uma pessoa.';
 const nr=M.filter(id=>id!=='H'&&!ROOM.ready[id]).map(id=>ROOM.names[id]||'?');
 if(c.fmt==='duplas'){ const s=sidesOf(); if(!s[0].length||!s[1].length) return 'Cada equipa precisa de pelo menos uma pessoa.'; if(s[0].length>2||s[1].length>2) return 'No máximo 2 por equipa.'; }
 if(nr.length) return 'Falta: '+nr.join(', ')+(nr.length>1?' ficarem prontos':' ficar pronto');
 return '';
}

// ---------- começar um combate (todos) ----------
// d: {mid, seed, delay, slots:[ids], ctl:[[lugares lado 0],[lugares lado 1]], team, ft, rt, map, picks?, presel?, queue, names, tour, snap?}
function startMatch(d){
 ROOM.mid=d.mid; ROOM.fighters=d.slots; ROOM.sides=d.ctl.map(L=>L.map(i=>d.slots[i])); ROOM.playing=true; if(d.names) ROOM.names=d.names; if(d.queueList) ROOM.queue=d.queueList; ROOM.tour=d.tour||null;
 if(MAPS.includes(d.map)) app.stage=d.map;
 app.names=ROOM.sides.map(L=>L.map(id=>ROOM.names[id]||'?').join(' + ')); app.sideNames=ROOM.sides.map(L=>L.map(id=>ROOM.names[id]||'?'));
 const slot=d.slots.indexOf(ROOM.myId), n=d.slots.length;
 const opt={team:!!d.team,queue:!!d.queue,presel:d.presel,ft:d.ft,rt:d.rt,ctl:n>2||d.duo?d.ctl:null,picks:d.picks||null};
 app.paused=false; renderLobby(ROOM,API);
 if(slot>=0){
  const side=d.ctl[0].includes(slot)?0:1;
  startMode(ROOM.host?'host':'guest'); app.G=newGame('online',d.seed,opt); netReset(slot,d.delay,n,side);
  app.oppName=app.names[1-side]; app.myTurn=null;
  NET.lostMs=ROOM.host?5000:9000; NET.onLost=ROOM.host?(s=>{ const id=d.slots[s]; try{ CONN[id]&&CONN[id].close(); }catch(e){} hostRemove(id); }):(()=>rejoin(ROOM.code,0,app.peer));
  NET.out=ROOM.host?(m=>{ const x=Object.assign(m,{mid:ROOM.mid,slot,side}); for(const id of ROOM.fighters) if(id!=='H') sendTo(id,x); if(x.t==='in'||x.t==='emo') for(const s of spectators()) sendTo(s,x); })
                   :(m=>{ if(conn&&conn.open) try{ conn.send(Object.assign(m,{mid:ROOM.mid,slot,side})); }catch(e){} });
 } else {
  startMode('spec'); app.G=newGame('online',d.seed,opt); NET.started=false; NET.out=null; specStart(d.mid,d.delay,n);
  if(d.snap){ app.G=d.snap.G; SPEC.frame=d.snap.f; for(let s=0;s<n;s++){ const q=d.snap.inp[s]; for(let j=0;j<q.k.length;j++) SPEC.inp[s][q.s+j]=q.k[j]; SPEC.last[s]=q.s+q.k.length-1; } }
 }
 roomStatus();
}

// ---------- anfitrião ----------
function tourLabel(){ const left=T.pending.length*2+T.winners.length+(T.cur?2:0); return left<=2?'FINAL':left<=4?'MEIAS-FINAIS':'1.ª RONDA'; }
// escolhe o próximo par do torneio; devolve [a,b] ou null (e marca o campeão quando acaba)
function tourNext(winnerId){
 const M=ROOM.members;
 if(T.cur){ const w=M.includes(winnerId)?winnerId:T.cur.find(id=>M.includes(id)); if(w) T.winners.push(w); T.cur=null; }
 T.pending=T.pending.filter(p=>{ const ok=p.filter(id=>M.includes(id)); if(ok.length===1){ T.winners.push(ok[0]); return false; } return ok.length===2; });
 if(!T.pending.length){
  T.winners=T.winners.filter(id=>M.includes(id));
  if(T.winners.length===1&&T.size>1){ T.champ=T.winners[0]; return null; }
  const L=T.winners; T.winners=[]; for(let i=0;i+1<L.length;i+=2) T.pending.push([L[i],L[i+1]]); if(L.length%2) T.winners.push(L[L.length-1]); }
 const p=T.pending.shift(); if(!p) return null; T.cur=p; return p;
}
function tourStart(){ const L=ROOM.members.slice().sort(()=>Math.random()-0.5); Object.assign(T,{on:true,pending:[],winners:L,champ:null,size:L.length,cur:null}); T.n++; }
function tourInfo(){ return T.on?{label:T.champ?'CAMPEÃO':tourLabel(),champ:T.champ?ROOM.names[T.champ]:null,n:T.n,
 next:T.pending.map(p=>p.map(id=>ROOM.names[id]).join(' x ')),waiting:T.winners.map(id=>ROOM.names[id])}:null; }

// o anfitrião carrega em COMEÇAR no lobby
function hostStart(){
 if(!ROOM.host||ROOM.playing||startProblem()) return;
 const c=ROOM.cfg; ROOM.queue=[]; ROOM.fighters=null;
 if(c.fmt==='duplas') return launchDuplas();
 if(c.fmt==='torneio'&&ROOM.members.length>=3){ tourStart(); const p=tourNext(); if(p) launch([p[0],p[1]],1); return; }
 T.on=false; ROOM.tour=null; hostStartNext();
}
// rei da mesa / torneio: escolhe o próximo par
function hostStartNext(winnerId){
 const M=ROOM.members;
 if(T.on&&!T.champ){
  const pr=tourNext(winnerId);
  if(!pr){ ROOM.tour=tourInfo(); ROOM.playing=true;
   if(app.G&&app.G.screen!=='over'){ backToLobby('Torneio acabou: '+ROOM.tour.champ+' é o campeão!'); return; } // a final acabou porque alguém saiu
   roomChanged(); champTo=setTimeout(()=>{ champTo=null; if(ROOM.on&&ROOM.host) backToLobby('Campeão do torneio: '+(ROOM.tour&&ROOM.tour.champ||'?')+'!'); },8000); return; }
  launch([pr[0],pr[1]],1); return; }
 if(M.length<2){ backToLobby('Ficaste sozinho na sala. Espera que alguém entre.'); return; }
 let a,b;
 if(!ROOM.fighters||winnerId===undefined){ ROOM.queue=M.filter(id=>id!=='H'); a='H'; b=ROOM.queue.shift(); }
 else { const f=ROOM.fighters.filter(id=>M.includes(id)); a=M.includes(winnerId)?winnerId:f[0]||ROOM.queue.shift(); const loser=f.find(id=>id!==a);
  if(loser) ROOM.queue.push(loser); ROOM.queue=ROOM.queue.filter(id=>M.includes(id)&&id!==a); b=ROOM.queue.shift(); }
 if(!a||!b){ backToLobby(''); return; }
 launch([a,b],M.length>2?1:0);
}
function delayFor(ids){ let r=0; for(const id of ids) if(id!=='H') r=Math.max(r,RTT[id]||80); if(!ids.includes('H')) r*=2; return r<45?1:r<100?2:r<160?3:4; }
function mapNow(){ const m=ROOM.cfg.map; return m==='sorte'?MAPS[Math.random()*MAPS.length|0]:m; }
// 1 contra 1 (rei da mesa e torneio)
function launch(ids,queue){
 const c=ROOM.cfg; for(const id of ids) SEEN[id]=performance.now(); // quem estava a ver não mandava nada: conta a partir de agora
 if(T.on){ ROOM.tour=tourInfo(); ROOM.queue=[]; }
 // usa logo os lutadores escolhidos no lobby (já não se escolhe outra vez): vai direto ao VS
 const two=p=>{ const a=p[0]|0; let b=p[1]===undefined?(a+1)%CHARS.length:p[1]|0; if(b===a) b=(a+1)%CHARS.length; return [a,b]; };
 const picks=ids.map(id=>c.team?two(pickOf(id)):[pickOf(id)[0]|0]);
 const d={t:'match',mid:ROOM.mid+1,seed:Math.floor(Math.random()*1e9),delay:delayFor(ids),team:c.team,ft:c.ft,rt:c.rt,map:mapNow(),slots:ids,ctl:[[0],[1]],
  presel:picks.map(p=>p[0]),picks,queue,names:ROOM.names,queueList:ROOM.queue,tour:ROOM.tour||null};
 broadcast(d); startMatch(d); roomChanged();
}
// duplas: cada equipa com 1 ou 2 pessoas; quem está sozinho controla os dois lutadores do seu lado
function launchDuplas(){
 const S=sidesOf(), ids=[...S[0],...S[1]], c=ROOM.cfg; for(const id of ids) SEEN[id]=performance.now(); T.on=false; ROOM.tour=null;
 const ctl=[S[0].map((_,i)=>i),S[1].map((_,i)=>S[0].length+i)];
 const picks=S.map(L=>L.length>1?[pickOf(L[0])[0],pickOf(L[1])[0]]:pickOf(L[0]).slice(0,2));
 const d={t:'match',mid:ROOM.mid+1,seed:Math.floor(Math.random()*1e9),delay:delayFor(ids),team:1,duo:1,ft:c.ft,rt:c.rt,map:mapNow(),slots:ids,ctl,picks,queue:1,names:ROOM.names,queueList:[],tour:null};
 ROOM.queue=[]; broadcast(d); startMatch(d); roomChanged();
}
// volta toda a gente ao lobby (fim do torneio, das duplas, ou o anfitrião pediu)
export function backToLobby(msg){
 if(!ROOM.host) return; if(champTo){ clearTimeout(champTo); champTo=null; }
 ROOM.playing=false; ROOM.fighters=null; ROOM.sides=null; ROOM.queue=[]; ROOM.ended=ROOM.mid; ROOM.ready={}; T.on=false; ROOM.tour=null;
 broadcast({t:'lobby',msg:msg||''}); if(app.G) toMenu(true); app.names=null; roomChanged(); if(msg) setStatus(msg);
}
// fim de combate visto pelo anfitrião (a lutar ou a ver)
function hostWatch(){
 if(!ROOM.host||!ROOM.playing) return;
 // lutador (que não o anfitrião) calado há mais de 5 s: sai da sala
 if(ROOM.fighters) for(const id of ROOM.fighters) if(id!=='H'&&SEEN[id]&&performance.now()-SEEN[id]>5000){ try{ CONN[id]&&CONN[id].close(); }catch(e){} hostRemove(id); return; }
 const G=app.G; if(!G||G.screen!=='over'||ROOM.ended===ROOM.mid) return;
 if(ROOM.cfg.fmt==='duplas'||(G.ctl&&ROOM.fighters.length>2)){ if(G.pt>300){ ROOM.ended=ROOM.mid; backToLobby(''); } return; }
 const waiting=ROOM.queue.length>0;
 if((G.queue&&G.pt>300)||(!G.queue&&waiting&&G.pt>40)){
  ROOM.ended=ROOM.mid; for(let i=0;i<2;i++){ const id=ROOM.fighters[i], p=pickOf(id).slice(); p[0]=charOf(G,i); ROOM.pick[id]=p; }
  hostStartNext(ROOM.fighters[G.champ<0?0:G.champ]); }
}
function hostRemove(id){
 if(!ROOM.members.includes(id)) return; delete CONN[id]; const nm=ROOM.names[id]||'Alguém';
 ROOM.members=ROOM.members.filter(x=>x!==id); ROOM.queue=ROOM.queue.filter(x=>x!==id); delete ROOM.ready[id]; delete ROOM.team[id];
 if(ROOM.playing&&ROOM.fighters&&ROOM.fighters.includes(id)){ ROOM.ended=ROOM.mid;
  if(ROOM.fighters.length>2||ROOM.cfg.fmt==='duplas'){ backToLobby(nm+' saiu da sala.'); return; }
  const other=ROOM.fighters.find(x=>x!==id); hostStartNext(other); }
 else roomChanged();
}
// foto do combate em curso para quem entra a meio (estado confirmado + inputs a partir daí)
function snapshot(){
 const G=app.G; if(!G||!ROOM.playing||!ROOM.fighters) return null; const n=ROOM.fighters.length;
 if(app.mode==='spec'){ const inp=[]; for(let s=0;s<n;s++){ const k=[]; for(let f=SPEC.frame;f<=SPEC.last[s];f++) k.push(SPEC.inp[s][f]|0); inp.push({s:SPEC.frame,k}); } return {G:JSON.parse(JSON.stringify(G)),f:SPEC.frame,inp}; }
 if(!NET.started) return null;
 const c=Math.min(NET.lastRemote+1,NET.frame), st=NET.states[c]||(c===NET.frame?G:null); if(!st) return null;
 const inp=[]; for(let s=0;s<n;s++){ const Q=NET.inp[s], k=[]; if(s===NET.slot){ for(let f=c;Q[f]!==undefined;f++) k.push(Q[f]|0); } else for(let f=c;f<=NET.last[s];f++) k.push(Q[f]|0); inp.push({s:c,k}); }
 return {G:JSON.parse(JSON.stringify(st)),f:c,inp};
}
function hostData(id,d){
 if(!d) return; SEEN[id]=performance.now();
 if(d.mid!==undefined&&d.slot!==undefined){ // tráfego do combate: passa aos outros jogadores (e as teclas a quem está a ver)
  if(d.mid!==ROOM.mid||!ROOM.fighters||ROOM.fighters[d.slot]!==id) return;
  for(const o of ROOM.fighters){ if(o===id) continue; if(o==='H'){ if(NET.started) netRecv(d); } else sendTo(o,d); }
  if(d.t==='in'||d.t==='emo') for(const s of spectators()){ if(s==='H'){ if(app.mode==='spec'&&d.t==='in') specRecv(d); } else sendTo(s,d); }
  return; }
 if(d.t==='pong'){ (RTT['_'+id]=RTT['_'+id]||[]).push(performance.now()-d.ts); return; }
 if(d.t==='ping'){ sendTo(id,{t:'pong',ts:d.ts}); return; }
 if(d.t==='ready'){ ROOM.ready[id]=!!d.v; roomChanged(); return; }
 if(d.t==='pick'){ if(Array.isArray(d.c)) ROOM.pick[id]=d.c.slice(0,2).map(x=>((x|0)%CHARS.length+CHARS.length)%CHARS.length); roomChanged(); return; }
 if(d.t==='team'){ if(!ROOM.playing){ ROOM.team[id]=d.v?1:0; roomChanged(); } return; }
 if(d.t==='join'||d.t==='nick'){ ROOM.names[id]=clean(d.n);
  if(d.t==='join'&&!ROOM.members.includes(id)){ ROOM.members.push(id); ROOM.pick[id]=Array.isArray(d.pick)?d.pick.slice(0,2):defPick(id); balanceTeams();
   if(ROOM.playing&&!T.on&&ROOM.cfg.fmt==='rei') ROOM.queue.push(id);
   if(ROOM.playing){ const snap=snapshot(); if(snap){ const G=app.G; sendTo(id,{t:'match',mid:ROOM.mid,seed:0,delay:2,team:G.team,duo:G.ctl?1:0,ft:G.ft,rt:G.rt,map:app.stage,slots:ROOM.fighters,
    ctl:ROOM.sides.map(L=>L.map(x=>ROOM.fighters.indexOf(x))),queue:G.queue,names:ROOM.names,queueList:ROOM.queue,tour:ROOM.tour,snap}); } } }
  roomChanged(); return; }
}
function hostRoom(){
 if(typeof Peer==='undefined'){ setStatus('Sem ligação à internet para o modo online.'); return; }
 audioInit(); dropPeer(); resetRoom(); const code=code4(); setStatus('A criar sala...');
 app.peer=new Peer(PREFIX+code,peerOpt());
 app.peer.on('open',()=>{ if(ROOM.on) return; /* voltou a ligar ao servidor: a sala já existe */ Object.assign(ROOM,{on:true,host:true,code,myId:'H',members:['H'],names:{H:myName()},pick:{H:myPick()},team:{H:0}}); watchIv=setInterval(hostWatch,100);
  setStatus(''); roomChanged(); });
 app.peer.on('error',e=>setStatus('Erro: '+e.type+'. Tenta outra vez.'));
 { const hp=app.peer; hp.on('disconnected',()=>{ if(app.peer===hp&&!hp.destroyed) try{ hp.reconnect(); }catch(e){} }); }
 // quem não consegue ligar diretamente entra pela passagem do Firebase; fecha quando a sala fecha
 const fechaPass=passHost(PREFIX+code,onGuest); app.peer.on('close',fechaPass);
 app.peer.on('connection',onGuest);
}
function onGuest(c){
  if(ROOM.members.length>=ROOM.cfg.max){ c.on('open',()=>{ try{ c.send({t:'full',max:ROOM.cfg.max}); }catch(e){} setTimeout(()=>{ try{ c.close(); }catch(e){} },300); }); return; }
  const id='g'+(++seq);
  c.on('open',()=>{ CONN[id]=c; try{ c.send({t:'welcome',id,code}); }catch(e){} let n=0; const iv=setInterval(()=>{ if(!c.open||++n>6){ clearInterval(iv); const p=RTT['_'+id]||[]; RTT[id]=p.length?p.sort((x,y)=>x-y)[p.length>>1]:80; return; } try{ c.send({t:'ping',ts:performance.now()}); }catch(e){} },110); });
  c.on('data',d=>hostData(id,d));
  c.on('close',()=>hostRemove(id));
}

// ---------- quem entra ----------
// se a ligação cair, tenta voltar à mesma sala sozinho (até 5 vezes, de 2 em 2 s)
const RETRIES=5, JOIN_MS=20000, DIRETA_MS=6000; // ao fim de 6 s sem ligação direta tenta pela passagem
const SEM_SALA='Sala não encontrada. Confirma o código e que todos têm a versão mais recente.';
let passCode=''; // sala em que a ligação direta não deu: ao voltar vai logo pela passagem
function rejoin(code,tries,from){
 if(!code||(from&&app.peer!==from)) return; // já está a tratar disto (ou saíste)
 dropPeer(); toMenu(); // larga a ligação antiga sem contar como "sair"
 if(tries>=RETRIES){ setStatus('Não deu para voltar à sala '+code+'.'); return; }
 setStatus('A ligação caiu. A voltar à sala '+code+'... ('+(tries+1)+'/'+RETRIES+')');
 // se entretanto saíres (Sair, Esc, criar/entrar noutra sala), o resetRoom cancela isto
 rejoinTo=setTimeout(()=>{ rejoinTo=null; if(!app.G&&!ROOM.on&&!app.peer) joinRoom(code,tries+1); },2000);
}
function joinRoom(codeArg,tries){
 if(typeof Peer==='undefined'){ setStatus('Sem ligação à internet para o modo online.'); return; }
 tries=tries|0;
 const code=(typeof codeArg==='string'?codeArg:document.getElementById('code').value).trim().toUpperCase(); if(code.length!==4){ setStatus('Escreve o código de 4 letras.'); return; }
 audioInit(); dropPeer(); resetRoom(); setStatus(tries?'A voltar à sala '+code+'... ('+tries+'/'+RETRIES+')':'A ligar à sala '+code+'...');
 const me=app.peer=new Peer(peerOpt());
 me.on('disconnected',()=>{ if(app.peer===me&&!me.destroyed) try{ me.reconnect(); }catch(e){} }); // perdeu só o servidor de sinal: volta a ligar
 // o PeerJS não avisa quando a ligação nunca chega a abrir: sem isto ficava em "A ligar à sala..." para sempre
 let joinTo=null;
 const joinFailed=()=>{ clearTimeout(joinTo); if(app.peer!==me||ROOM.on) return; if(tries){ rejoin(code,tries,me); return; }
  respondeu(); const noServer=!conn&&!passing;
  dropPeer(); resetRoom();
  setStatus(naoHa?SEM_SALA:noServer?'Sem resposta do servidor das salas. Vê a tua internet e tenta outra vez.'
   :answer?'A sala '+code+' respondeu, mas as vossas redes não deixaram ligar. Tenta outra vez ou troca de rede (Wi-Fi/dados).'
   :'A sala '+code+' não responde. Quem a criou tem de ter o jogo aberto no ecrã.'); };
 let answer=false, passing=false, naoHa=false; conn=null;
 const respondeu=()=>{ const pc=conn&&conn.peerConnection; if(pc&&pc.remoteDescription) answer=true; };
 if(!tries) joinTo=setTimeout(joinFailed,JOIN_MS);
 me.on('error',e=>{ if(app.peer!==me) return; if(passing){ if(e.type==='peer-unavailable'&&!answer) naoHa=true; return; } // já vai pela passagem: ela é que decide
  if(e.type!=='peer-unavailable'&&passa()) return; // o servidor das salas falhou: a passagem não precisa dele
  clearTimeout(joinTo); naoHa=true;
  if(e.type==='peer-unavailable') setStatus(tries?'A sala '+code+' já fechou.':SEM_SALA);
  else if(tries&&tries<RETRIES&&(e.type==='network'||e.type==='server-error'||e.type==='socket-error'||e.type==='socket-closed')) rejoin(code,tries);
  else setStatus('Erro: '+e.type); });
 let full=false, kicked=false, bye=false, lastHost=0;
 // a tentar voltar e a sala não responde em 12 s: tenta outra vez (ou desiste)
 if(tries) setTimeout(()=>{ if(app.peer===me&&!ROOM.myId) rejoin(code,tries,me); },12000);
 // plano B: a ligação direta não abriu, vai pela passagem do Firebase
 const passa=()=>{ if(!passagemOn||passing||naoHa||ROOM.on||app.peer!==me) return false;
  respondeu(); passing=true; const velha=conn; conn=null; if(velha) try{ velha.close(); }catch(e){}
  if(!tries) setStatus('A ligar à sala '+code+' por outro caminho...');
  passJoin(PREFIX+code).then(c=>{ if(app.peer!==me||ROOM.on){ c.close(); return; } c.on('open',()=>{ passCode=code; }); me.on('close',()=>c.close()); liga(c); }).catch(()=>joinFailed()); return true; };
 if(passCode===code) passa(); else setTimeout(passa,DIRETA_MS);
 app.peer.on('open',()=>{ if(passing||(conn&&conn.open)) return; liga(me.connect(PREFIX+code,{serialization:'json'})); });
 function liga(c){ conn=app.conn=c;
  conn.on('iceStateChanged',s=>{ if(s==='checking') answer=true; }); // só começa a procurar caminho depois de a sala responder
  conn.on('error',e=>{ if(e.type==='negotiation-failed'&&conn===c&&!passa()) joinFailed(); });
  conn.on('open',()=>{ clearTimeout(joinTo); setStatus(''); Object.assign(ROOM,{on:true,host:false,code}); try{ conn.send({t:'join',n:myName(),pick:myPick()}); }catch(e){}
   // batimento: se o anfitrião ficar calado 8 s (ligação morta sem aviso), tenta voltar
   lastHost=performance.now(); const hb=setInterval(()=>{ if(app.peer!==me){ clearInterval(hb); return; } try{ conn.send({t:'ping',ts:performance.now()}); }catch(e){}
    if(performance.now()-lastHost>8000){ clearInterval(hb); rejoin(code,0,me); } },2000); });
  conn.on('data',d=>{ if(!d) return; lastHost=performance.now();
   if(d.mid!==undefined&&d.slot!==undefined){ if(d.mid!==ROOM.mid) return; if(NET.started) netRecv(d); else if(app.mode==='spec') specRecv(d); return; }
   if(d.t==='full'){ full=true; setStatus('Essa sala está cheia (máximo '+(d.max||MAXP)+' pessoas).'); dropPeer(); resetRoom(); return; }
   if(d.t==='bye'){ bye=true; resetRoom(); toMenu(); setStatus('O anfitrião fechou a sala.'); return; }
   if(d.t==='kicked'){ kicked=true; resetRoom(); toMenu(); setStatus('O anfitrião tirou-te da sala.'); return; }
   if(d.t==='welcome'){ ROOM.myId=d.id; roomStatus(); return; }
   if(d.t==='ping'){ try{ conn.send({t:'pong',ts:d.ts}); }catch(e){} return; }
   if(d.t==='room'){ Object.assign(ROOM,{members:d.members,names:d.names,queue:d.queue,fighters:d.fighters,playing:d.playing,tour:d.tour,cfg:d.cfg||ROOM.cfg,ready:d.ready||{},team:d.team||{},pick:d.pick||{}}); roomStatus(); return; }
   if(d.t==='lobby'){ ROOM.playing=false; ROOM.fighters=null; ROOM.sides=null; ROOM.ready={}; app.names=null; if(app.G) toMenu(true); roomStatus(); setStatus(d.msg||''); return; }
   if(d.t==='match'){ startMatch(d); return; } });
  conn.on('close',()=>{ if(full||kicked||bye||app.peer!==me||conn!==c) return; // saíste tu (Sair/Esc): não volta
   if(ROOM.myId) rejoin(code,0,me); else { resetRoom(); toMenu(); setStatus('A sala fechou (o anfitrião saiu).'); } }); }
}

// ---------- ações do lobby ----------
function myPick(){ try{ const p=JSON.parse(localStorage.getItem('ldc.lobbyPick')||'null'); if(Array.isArray(p)&&p.length) return p.slice(0,2).map(x=>x|0); }catch(e){} return [0,1]; }
function toHost(m){ if(conn&&conn.open) try{ conn.send(m); }catch(e){} }
export const API={
 setCfg(k,v){ if(!ROOM.host||ROOM.playing) return; ROOM.cfg[k]=v; fixCfg(ROOM.cfg); if(ROOM.cfg.max<ROOM.members.length) ROOM.cfg.max=Math.min(ROOM.members.length,ROOM.cfg.fmt==='duplas'?4:MAXP);
  try{ localStorage.setItem('ldc.salaCfg',JSON.stringify(ROOM.cfg)); }catch(e){} roomChanged(); },
 ready(v){ if(ROOM.host) return; ROOM.ready[ROOM.myId]=v; toHost({t:'ready',v}); roomStatus(); },
 pick(c){ c=c.map(x=>((x|0)%CHARS.length+CHARS.length)%CHARS.length); try{ localStorage.setItem('ldc.lobbyPick',JSON.stringify(c)); }catch(e){}
  ROOM.pick[ROOM.myId]=c; if(ROOM.host) roomChanged(); else { toHost({t:'pick',c}); roomStatus(); } },
 team(id,v){ if(ROOM.playing) return; if(ROOM.host){ ROOM.team[id]=v?1:0; roomChanged(); } else if(id===ROOM.myId){ ROOM.team[id]=v?1:0; toHost({t:'team',v}); roomStatus(); } },
 kick(id){ if(!ROOM.host||id==='H') return; sendTo(id,{t:'kicked'}); setTimeout(()=>{ try{ CONN[id]&&CONN[id].close(); }catch(e){} hostRemove(id); },200); },
 start(){ hostStart(); },
 leave(){ toMenu(); setStatus(''); },
 // convite com link (no site); no telemóvel abre o menu de partilha (WhatsApp, etc.). Devolve true se copiou.
 copy(){ const url=location.protocol.startsWith('http')?location.origin+location.pathname+'?sala='+ROOM.code:'';
  const t=url?'Bora à Luta dos Cria! Entra na minha sala ('+ROOM.code+'), no PC ou no telemóvel:':'Bora à Luta dos Cria! Abre o jogo, escreve o código '+ROOM.code+' e carrega em Entrar na sala.';
  const clip=()=>navigator.clipboard?navigator.clipboard.writeText(url?t+' '+url:t).then(()=>true):Promise.reject();
  if(touch.on&&url&&navigator.share) return navigator.share({text:t,url}).then(()=>false,e=>e&&e.name==='AbortError'?false:clip());
  return clip(); },
 lobby(){ if(ROOM.host&&ROOM.playing) backToLobby(''); },
 problem:startProblem, sides:sidesOf,
};

document.getElementById('bHost').onclick=()=>askNick(hostRoom);
document.getElementById('bJoin').onclick=()=>askNick(joinRoom);
// o anfitrião vai sair de propósito: avisa logo os outros (senão ficavam a tentar voltar a uma sala que já não existe)
app.sayBye=()=>{ if(ROOM.on&&ROOM.host) broadcast({t:'bye'}); };
app.leaveRoom=resetRoom; app.roomApi=API;
