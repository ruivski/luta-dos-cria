// Salas online (PeerJS) até 5 pessoas: dois lutam, os outros veem em direto e esperam na fila ("rei da mesa").
// O anfitrião é o centro: todos se ligam a ele e ele passa as mensagens entre os dois lutadores e para quem está a ver.
import { account } from '../services/history.js';
import { app } from '../app/state.js';
import { audioInit } from '../audio/sfx.js';
import { charOf, newGame } from '../game/state.js';
import { NET, netRecv, netReset } from './rollback.js';
import { SPEC, specRecv, specStart } from './spectate.js';
import { Peer } from 'peerjs';
import { QS, setStatus, startMode, toMenu } from '../ui/menu.js';
import { askNick, nick } from '../ui/nick.js';

export const PREFIX='lutadoscria-v52-';
export const MAXP=5;
// formato da sala (decide o anfitrião): 'rei' = rei da mesa, 'torneio' = eliminatórias rápidas
app.roomFmt=localStorage.getItem('ldc.formato')==='torneio'?'torneio':'rei';
export const PEEROPT=QS.get('peerhost')?{host:QS.get('peerhost'),port:+QS.get('peerport'),path:'/',secure:false}:{};
export function code4(){ const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s=''; for(let i=0;i<4;i++) s+=A[Math.random()*A.length|0]; return s; }
const MAPS=['rua','escola','parque'];
const clean=s=>String(s||'').replace(/[<>]/g,'').trim().slice(0,20)||'Amigo';
export function myName(){ return clean(nick()||(account.user&&account.user.name&&account.user.name.split(' ')[0])||'Amigo'); }

// estado da sala (todos) + ligações (só o anfitrião)
export const ROOM={on:false,host:false,code:'',myId:'',members:[],names:{},queue:[],fighters:null,mid:0,playing:false,ended:-1};
const CONN={}, RTT={}, LASTPICK={}, SEEN={};
// torneio (só o anfitrião): eliminatórias com quem está na sala; quem fica sem par passa à ronda seguinte
const T={on:false,pending:[],winners:[],champ:null,size:0,n:0}; let seq=0, conn=null, watchIv=null;
function resetRoom(){ Object.assign(T,{on:false,pending:[],winners:[],champ:null,size:0,n:0}); app.roomInfo=null; app.names=null; Object.assign(ROOM,{on:false,host:false,code:'',myId:'',members:[],names:{},queue:[],fighters:null,mid:0,playing:false,ended:-1}); for(const k in CONN) delete CONN[k]; conn=null; if(watchIv){ clearInterval(watchIv); watchIv=null; } }
export const inRoom=()=>ROOM.on;
export function roomNames(){ return ROOM.fighters?ROOM.fighters.map(id=>ROOM.names[id]||'?'):null; }

function sendTo(id,m){ const c=CONN[id]; if(c&&c.open) try{ c.send(m); }catch(e){} }
function spectators(){ return ROOM.members.filter(id=>!ROOM.fighters||ROOM.fighters.indexOf(id)<0); }
function roomMsg(){ return {t:'room',members:ROOM.members,names:ROOM.names,queue:ROOM.queue,fighters:ROOM.fighters,playing:ROOM.playing,tour:ROOM.tour||null}; }
function broadcast(m){ for(const id in CONN) sendTo(id,m); }
function roomChanged(){ if(ROOM.host) broadcast(roomMsg()); roomStatus(); }
// texto no menu para quem está na sala mas ainda não entrou num combate
function roomStatus(){ app.roomInfo=ROOM.on?{code:ROOM.code,n:ROOM.members.length,queue:ROOM.queue.map(id=>ROOM.names[id]||'?'),me:ROOM.myId,queueIds:ROOM.queue,tour:ROOM.tour||null}:null; if(app.G||!ROOM.on) return;
 const n=ROOM.members.length, f=roomNames(), pos=ROOM.queue.indexOf(ROOM.myId);
 let s='Sala '+ROOM.code+' · '+n+(n===1?' pessoa':' pessoas')+' (máx. '+MAXP+').';
 if(ROOM.playing&&f) s+=' A lutar: '+f[0]+' contra '+f[1]+'.'+(pos>=0?' Estás na fila em '+(pos+1)+'.º; entras quando acabar.':'');
 else if(ROOM.host) s+=n<2?' Manda o código aos amigos.':app.roomFmt==='torneio'?' Quando estiverem todos, carrega em Começar torneio.':'';
 else if(!ROOM.playing) s+=' À espera que o anfitrião comece.';
 if(ROOM.playing&&ROOM.tour&&pos<0) s+=' Torneio a decorrer: entras no próximo.';
 if(ROOM.tour&&ROOM.tour.champ) s+=' Campeão do torneio: '+ROOM.tour.champ+'!';
 setStatus(s); tourBtn(); }
// botão "Começar torneio" (só o anfitrião, no menu, com o formato torneio)
function tourBtn(){ const b=document.getElementById('bTour'); if(!b) return; const n=ROOM.members.length;
 const show=ROOM.on&&ROOM.host&&app.roomFmt==='torneio'&&!ROOM.playing&&!app.G&&n>=2;
 b.classList.toggle('hidden',!show); b.textContent=n>=3?'Começar torneio ('+n+' pessoas)':'Começar (só 2: combate normal)'; }
function setFmt(f){ app.roomFmt=f; try{ localStorage.setItem('ldc.formato',f); }catch(e){}
 document.querySelectorAll('.fmt').forEach(x=>{ const on=x.dataset.fmt===f; x.classList.toggle('on',on); x.setAttribute('aria-pressed',String(on)); });
 if(ROOM.on&&ROOM.host&&!ROOM.playing&&!app.G&&f==='rei'&&ROOM.members.length>=2) hostStartNext(); else if(ROOM.on) roomStatus(); }
document.querySelectorAll('.fmt').forEach(x=>x.onclick=()=>setFmt(x.dataset.fmt)); setFmt(app.roomFmt);
{ const b=document.getElementById('bTour'); if(b) b.onclick=()=>{ if(ROOM.on&&ROOM.host&&!ROOM.playing&&ROOM.members.length>=2) hostStartNext(); }; }

// ---------- começar um combate (todos) ----------
function startMatch(d){
 ROOM.mid=d.mid; ROOM.fighters=[d.a,d.b]; ROOM.playing=true; if(d.names) ROOM.names=d.names; if(d.queueList) ROOM.queue=d.queueList; ROOM.tour=d.tour||null; roomStatus();
 if(MAPS.includes(d.map)) app.stage=d.map;
 app.names=[ROOM.names[d.a]||'?',ROOM.names[d.b]||'?'];
 const side=ROOM.fighters.indexOf(ROOM.myId), opt={team:!!d.team,queue:!!d.queue,presel:d.presel};
 app.paused=false;
 if(side>=0){
  startMode(ROOM.host?'host':'guest'); app.G=newGame('online',d.seed,opt); netReset(side,d.delay);
  const opp=ROOM.fighters[1-side]; app.oppName=ROOM.names[opp]||'Amigo';
  NET.lostMs=ROOM.host?5000:9000; NET.onLost=ROOM.host?(()=>{ try{ CONN[opp]&&CONN[opp].close(); }catch(e){} hostRemove(opp); }):null;
  NET.out=ROOM.host?(m=>{ const x=Object.assign(m,{mid:ROOM.mid,side}); sendTo(opp,x); if(x.t==='in') for(const s of spectators()) sendTo(s,x); })
                   :(m=>{ if(conn&&conn.open) try{ conn.send(Object.assign(m,{mid:ROOM.mid,side})); }catch(e){} });
 } else {
  startMode('spec'); app.G=newGame('online',d.seed,opt); NET.started=false; NET.out=null; specStart(d.mid,d.delay);
  if(d.snap){ app.G=d.snap.G; SPEC.frame=d.snap.f; for(let s=0;s<2;s++){ const q=d.snap.inp[s]; for(let j=0;j<q.k.length;j++) SPEC.inp[s][q.s+j]=q.k[j]; SPEC.last[s]=q.s+q.k.length-1; } }
 }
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
  const L=T.winners.length?T.winners:[]; T.winners=[]; for(let i=0;i+1<L.length;i+=2) T.pending.push([L[i],L[i+1]]); if(L.length%2) T.winners.push(L[L.length-1]); }
 const p=T.pending.shift(); if(!p) return null; T.cur=p; return p;
}
function tourStart(){ const L=ROOM.members.slice().sort(()=>Math.random()-0.5); Object.assign(T,{on:true,pending:[],winners:L,champ:null,size:L.length,cur:null}); T.n++; }
function tourInfo(){ return T.on?{label:T.champ?'CAMPEÃO':tourLabel(),champ:T.champ?ROOM.names[T.champ]:null,n:T.n,
 next:T.pending.map(p=>p.map(id=>ROOM.names[id]).join(' x ')),waiting:T.winners.map(id=>ROOM.names[id])}:null; }
function hostStartNext(winnerId){
 const M=ROOM.members;
 // torneio (precisa de 3 ou mais)
 if(app.roomFmt==='torneio'&&(T.on&&!T.champ?M.length>=1:M.length>=3)){
  if(!T.on||T.champ||winnerId===undefined){ tourStart(); winnerId=undefined; }
  let pr=tourNext(winnerId);
  if(!pr){ ROOM.tour=tourInfo(); ROOM.playing=true;
   if(app.G&&app.G.screen!=='over'){ ROOM.playing=false; toMenu(true); setStatus('Torneio acabou: '+ROOM.tour.champ+' é o campeão!'); } // a final acabou porque alguém saiu
   roomChanged(); setTimeout(()=>{ if(!ROOM.on||!T.champ) return; if(ROOM.members.length<3){ T.on=false; ROOM.tour=null; } hostStartNext(); },8000); return; }
  launch(pr[0],pr[1],1); return; }
 T.on=false; ROOM.tour=null;
 if(M.length<2){ ROOM.playing=false; ROOM.fighters=null; if(app.G){ toMenu(true); setStatus('Ficaste sozinho na sala '+ROOM.code+'. Espera que alguém entre.'); } roomChanged(); return; }
 let a,b;
 if(!ROOM.fighters||winnerId===undefined){ ROOM.queue=M.filter(id=>id!=='H'); a='H'; b=ROOM.queue.shift(); }
 else { const f=ROOM.fighters.filter(id=>M.includes(id)); a=M.includes(winnerId)?winnerId:f[0]||ROOM.queue.shift(); const loser=f.find(id=>id!==a);
  if(loser) ROOM.queue.push(loser); ROOM.queue=ROOM.queue.filter(id=>M.includes(id)&&id!==a); b=ROOM.queue.shift(); }
 if(!a||!b){ ROOM.playing=false; roomChanged(); return; }
 launch(a,b,M.length>2?1:0);
}
function launch(a,b,queue){
 const M=ROOM.members; SEEN[a]=SEEN[b]=performance.now(); // quem estava a ver não mandava nada: conta a partir de agora
 if(T.on){ ROOM.tour=tourInfo(); ROOM.queue=[]; }
 const rtt=a==='H'?RTT[b]||80:b==='H'?RTT[a]||80:(RTT[a]||80)+(RTT[b]||80);
 const delay=rtt<45?1:rtt<100?2:rtt<160?3:4;
 const d={t:'match',mid:ROOM.mid+1,seed:Math.floor(Math.random()*1e9),delay,team:app.team?1:0,map:app.stage,a,b,
  presel:[LASTPICK[a]??0,LASTPICK[b]??1],queue,names:ROOM.names,queueList:ROOM.queue,tour:ROOM.tour||null};
 if(d.presel[0]===d.presel[1]) d.presel[1]=(d.presel[1]+1)%4;
 broadcast(d); startMatch(d); roomChanged();
}
// fim de combate visto pelo anfitrião (a lutar ou a ver)
function hostWatch(){
 // lutador (que não o anfitrião) calado há mais de 5 s: sai da sala
 if(ROOM.host&&ROOM.playing&&ROOM.fighters) for(const id of ROOM.fighters) if(id!=='H'&&SEEN[id]&&performance.now()-SEEN[id]>5000){ try{ CONN[id]&&CONN[id].close(); }catch(e){} hostRemove(id); return; }
 const G=app.G; if(!ROOM.host||!ROOM.playing||!G||G.screen!=='over'||ROOM.ended===ROOM.mid) return;
 const waiting=ROOM.queue.length>0;
 if((G.queue&&G.pt>300)||(!G.queue&&waiting&&G.pt>40)){
  ROOM.ended=ROOM.mid; for(let i=0;i<2;i++) LASTPICK[ROOM.fighters[i]]=charOf(G,i);
  hostStartNext(ROOM.fighters[G.champ<0?0:G.champ]); }
}
function hostRemove(id){
 if(!ROOM.members.includes(id)) return; delete CONN[id];
 ROOM.members=ROOM.members.filter(x=>x!==id); ROOM.queue=ROOM.queue.filter(x=>x!==id);
 if(ROOM.playing&&ROOM.fighters&&ROOM.fighters.includes(id)){ ROOM.ended=ROOM.mid; const other=ROOM.fighters.find(x=>x!==id); hostStartNext(other); }
 else roomChanged();
}
// foto do combate em curso para quem entra a meio (estado confirmado + inputs a partir daí)
function snapshot(){
 const G=app.G; if(!G||!ROOM.playing) return null;
 if(app.mode==='spec'){ const inp=[0,1].map(s=>{ const k=[]; for(let f=SPEC.frame;f<=SPEC.last[s];f++) k.push(SPEC.inp[s][f]|0); return {s:SPEC.frame,k}; }); return {G:JSON.parse(JSON.stringify(G)),f:SPEC.frame,inp}; }
 if(!NET.started) return null;
 const c=Math.min(NET.lastRemote+1,NET.frame), st=NET.states[c]||(c===NET.frame?G:null); if(!st) return null;
 const loc={s:c,k:[]}, rem={s:c,k:[]}; for(let f=c;NET.local[f]!==undefined;f++) loc.k.push(NET.local[f]|0); for(let f=c;f<=NET.lastRemote;f++) rem.k.push(NET.remote[f]|0);
 return {G:JSON.parse(JSON.stringify(st)),f:c,inp:NET.me===0?[loc,rem]:[rem,loc]};
}
function hostData(id,d){
 if(!d) return; SEEN[id]=performance.now();
 if(d.mid!==undefined&&d.side!==undefined){ // tráfego do combate
  if(d.mid!==ROOM.mid||!ROOM.fighters||ROOM.fighters[d.side]!==id) return;
  const opp=ROOM.fighters[1-d.side];
  if(d.t==='in'){ for(const s of spectators()) if(s!=='H') sendTo(s,d); if(app.mode==='spec') specRecv(d); }
  if(opp==='H') netRecv(d); else sendTo(opp,d);
  return; }
 if(d.t==='pong'){ (RTT['_'+id]=RTT['_'+id]||[]).push(performance.now()-d.ts); return; }
 if(d.t==='ping'){ sendTo(id,{t:'pong',ts:d.ts}); return; }
 if(d.t==='join'||d.t==='nick'){ ROOM.names[id]=clean(d.n);
  if(d.t==='join'&&!ROOM.members.includes(id)){ ROOM.members.push(id); if(ROOM.playing&&!T.on) ROOM.queue.push(id);
   if(ROOM.playing){ const snap=snapshot(); if(snap){ sendTo(id,{t:'match',mid:ROOM.mid,seed:0,delay:2,team:app.G.team,map:app.stage,a:ROOM.fighters[0],b:ROOM.fighters[1],queue:app.G.queue,names:ROOM.names,queueList:ROOM.queue,snap}); } }
   else if(app.roomFmt!=='torneio') setTimeout(()=>{ if(!ROOM.playing&&ROOM.members.length>=2) hostStartNext(); },900); }
  roomChanged(); return; }
}
function hostRoom(){
 if(typeof Peer==='undefined'){ setStatus('Sem ligação à internet para o modo online.'); return; }
 audioInit(); if(app.peer) app.peer.destroy(); resetRoom(); const code=code4(); setStatus('A criar sala...');
 app.peer=new Peer(PREFIX+code,PEEROPT);
 app.peer.on('open',()=>{ Object.assign(ROOM,{on:true,host:true,code,myId:'H',members:['H'],names:{H:myName()}}); watchIv=setInterval(hostWatch,100);
  setStatus('Sala criada! Código: '+code+'. Podem entrar até '+MAXP+' pessoas: dois lutam e os outros veem e esperam a vez.');
  const b=document.getElementById('bCopy'); b.classList.remove('hidden'); b.onclick=()=>{ const t='Bora à Luta dos Cria! Abre o jogo, escreve o código '+code+' e carrega em Entrar na sala.'; (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>setStatus('Convite copiado! Código: '+code),()=>setStatus('Código: '+code)); }; });
 app.peer.on('error',e=>setStatus('Erro: '+e.type+'. Tenta outra vez.'));
 app.peer.on('connection',c=>{
  if(ROOM.members.length>=MAXP){ c.on('open',()=>{ try{ c.send({t:'full'}); }catch(e){} setTimeout(()=>{ try{ c.close(); }catch(e){} },300); }); return; }
  const id='g'+(++seq);
  c.on('open',()=>{ CONN[id]=c; try{ c.send({t:'welcome',id,code}); }catch(e){} let n=0; const iv=setInterval(()=>{ if(!c.open||++n>6){ clearInterval(iv); const p=RTT['_'+id]||[]; RTT[id]=p.length?p.sort((x,y)=>x-y)[p.length>>1]:80; return; } try{ c.send({t:'ping',ts:performance.now()}); }catch(e){} },110); });
  c.on('data',d=>hostData(id,d));
  c.on('close',()=>hostRemove(id));
 });
}

// ---------- quem entra ----------
function joinRoom(){
 if(typeof Peer==='undefined'){ setStatus('Sem ligação à internet para o modo online.'); return; }
 const code=document.getElementById('code').value.trim().toUpperCase(); if(code.length!==4){ setStatus('Escreve o código de 4 letras.'); return; }
 audioInit(); if(app.peer) app.peer.destroy(); resetRoom(); setStatus('A ligar à sala '+code+'...');
 app.peer=new Peer(PEEROPT);
 app.peer.on('error',e=>setStatus(e.type==='peer-unavailable'?'Sala não encontrada. Confirma o código e que todos têm a versão mais recente.':'Erro: '+e.type));
 let full=false;
 app.peer.on('open',()=>{ conn=app.conn=app.peer.connect(PREFIX+code,{serialization:'json'});
  conn.on('open',()=>{ setStatus('Ligado à sala '+code+'!'); Object.assign(ROOM,{on:true,host:false,code}); try{ conn.send({t:'join',n:myName()}); }catch(e){} });
  conn.on('data',d=>{ if(!d) return;
   if(d.mid!==undefined&&d.side!==undefined){ if(d.mid!==ROOM.mid) return; if(NET.started) netRecv(d); else if(app.mode==='spec') specRecv(d); return; }
   if(d.t==='full'){ full=true; setStatus('Essa sala está cheia (máximo '+MAXP+' pessoas).'); try{ app.peer.destroy(); }catch(e){} app.peer=null; app.conn=null; resetRoom(); return; }
   if(d.t==='welcome'){ ROOM.myId=d.id; return; }
   if(d.t==='ping'){ try{ conn.send({t:'pong',ts:d.ts}); }catch(e){} return; }
   if(d.t==='room'){ Object.assign(ROOM,{members:d.members,names:d.names,queue:d.queue,fighters:d.fighters,playing:d.playing,tour:d.tour}); roomStatus(); return; }
   if(d.t==='match'){ startMatch(d); return; } });
  conn.on('close',()=>{ if(full) return; resetRoom(); toMenu(); setStatus('A sala fechou (o anfitrião saiu).'); }); });
}

document.getElementById('bHost').onclick=()=>askNick(hostRoom);
document.getElementById('bJoin').onclick=()=>askNick(joinRoom);
app.leaveRoom=resetRoom;
