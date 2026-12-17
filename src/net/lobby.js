// Salas online (PeerJS): criar, entrar, medir ping e arrancar o combate.
import { account } from '../services/history.js';
import { app } from '../app/state.js';
import { audioInit } from '../audio/sfx.js';
import { newGame } from '../game/state.js';
import { NET, netRecv, netReset } from './rollback.js';
import { Peer } from 'peerjs';
import { QS, setStatus, startMode, toMenu } from '../ui/menu.js';

export const PREFIX='lutadoscria-v52-';
export const PEEROPT=QS.get('peerhost')?{host:QS.get('peerhost'),port:+QS.get('peerport'),path:'/',secure:false}:{};
export function code4(){ const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s=''; for(let i=0;i<4;i++) s+=A[Math.random()*A.length|0]; return s; }
export function beginOnline(m,seed,delay,team){ startMode(m); app.G=newGame('online',seed,{team}); netReset(m==='host'?0:1,delay); app.oppName=''; try{ app.conn.send({t:'nm',n:account.user?account.user.name:'Amigo'}); }catch(e){} }
document.getElementById('bHost').onclick=()=>{
 if(typeof Peer==='undefined'){ setStatus('Sem ligação à internet para o modo online.'); return; }
 audioInit(); if(app.peer) app.peer.destroy(); const code=code4(); setStatus('A criar sala...');
 app.peer=new Peer(PREFIX+code,PEEROPT);
 app.peer.on('open',()=>{ setStatus('Sala criada! Código: '+code+'. Manda ao teu amigo e espera que ele entre.'); const b=document.getElementById('bCopy'); b.classList.remove('hidden'); b.onclick=()=>{ const t='Bora à Luta dos Cria! Abre o jogo (versão 5), escreve o código '+code+' e carrega em Entrar na sala.'; (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>setStatus('Convite copiado! Código: '+code),()=>setStatus('Código: '+code)); }; });
 app.peer.on('error',e=>setStatus('Erro: '+e.type+'. Tenta outra vez.'));
 app.peer.on('connection',c=>{
  // sala fechada: se já há um amigo ligado (ou a ligar), recusa os outros sem mexer no combate
  if(app.conn&&app.conn!==c&&(app.conn.open||NET.started)){ c.on('open',()=>{ try{ c.send({t:'full'}); }catch(e){} setTimeout(()=>{ try{ c.close(); }catch(e){} },300); }); return; }
  app.conn=c;
  const pings=[]; let started=false;
  c.on('open',()=>{ setStatus('Amigo ligado! A medir a ligação...'); let n=0; const iv=setInterval(()=>{ if(!c.open||started){ clearInterval(iv); return; } c.send({t:'ping',ts:performance.now()}); if(++n>=6){ clearInterval(iv); go(); } },120); });
  function go(){ if(started) return; started=true; const rtt=pings.length?pings.sort((a,b)=>a-b)[pings.length>>1]:80; const delay=rtt<45?1:rtt<100?2:rtt<160?3:4; const seed=Math.floor(Math.random()*1e9);
   const hello=()=>{ try{ c.send({t:'hello',seed,delay,team:app.team?1:0,map:app.stage}); }catch(e){} };
   hello(); let tries=0; const iv=setInterval(()=>{ if(NET.started||tries++>40){ clearInterval(iv); return; } hello(); },150);
   c._go=()=>{ clearInterval(iv); if(!NET.started){ beginOnline('host',seed,delay,app.team); NET.ping=rtt; } }; }
  c.on('data',d=>{ if(!d) return; if(d.t==='pong'&&!started){ pings.push(performance.now()-d.ts); return; } if(d.t==='ok'){ c._go&&c._go(); return; } if(NET.started) netRecv(d); else if(d.t==='ping'){ c.send({t:'pong',ts:d.ts}); } });
  c.on('close',()=>{ toMenu(); setStatus('O outro jogador saiu.'); });
 });
};
document.getElementById('bJoin').onclick=()=>{
 if(typeof Peer==='undefined'){ setStatus('Sem ligação à internet para o modo online.'); return; }
 const code=document.getElementById('code').value.trim().toUpperCase(); if(code.length!==4){ setStatus('Escreve o código de 4 letras.'); return; }
 audioInit(); if(app.peer) app.peer.destroy(); setStatus('A ligar à sala '+code+'...');
 app.peer=new Peer(PEEROPT);
 app.peer.on('error',e=>setStatus(e.type==='peer-unavailable'?'Sala não encontrada. Confirma o código e que os dois têm a versão 5.':'Erro: '+e.type));
 let full=false;
 app.peer.on('open',()=>{ app.conn=app.peer.connect(PREFIX+code,{serialization:'json'});
  app.conn.on('open',()=>setStatus('Ligado! A começar...'));
  app.conn.on('data',d=>{ if(!d) return;
   if(d.t==='full'){ full=true; setStatus('Essa sala já está cheia: já estão lá dois a jogar.'); try{ app.peer.destroy(); }catch(e){} app.peer=null; app.conn=null; return; }
   if(d.t==='hello'){ try{ app.conn.send({t:'ok'}); }catch(e){} if(!NET.started){ if(['rua','escola','parque'].includes(d.map)) app.stage=d.map; beginOnline('guest',d.seed,d.delay,!!d.team); } return; }
   if(NET.started) netRecv(d); else if(d.t==='ping'){ app.conn.send({t:'pong',ts:d.ts}); } });
  app.conn.on('close',()=>{ if(full) return; toMenu(); setStatus('Ligação perdida.'); }); });
};
