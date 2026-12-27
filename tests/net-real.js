// Online com os servidores verdadeiros (salas do PeerJS + TURN Open Relay), sem nada local. Precisa de internet aberta com UDP: na cloud do Claude não dá.
// Entra numa sala obrigado a passar pelo TURN, por cada um dos caminhos, e joga um combate por lá.
// ANTIGO=pasta/index.html compara com outra versão do jogo; MOTORES=chromium,webkit escolhe os browsers (quem cria > quem entra).
import * as pw from 'playwright'; import dns from 'dns/promises'; import fs from 'fs'; import http from 'http'; import path from 'path'; import { fileURLToPath } from 'url';
import { hostRoom, joinRoom, start, initPage } from './lobby-helpers.js';
const novo=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..','dist-single','index.html'), velho=process.env.ANTIGO, M=(process.env.MOTORES||'chromium').split(',');
const srv=http.createServer((q,r)=>{ r.setHeader('content-type','text/html'); r.end(fs.readFileSync(q.url.startsWith('/velho')?velho:novo)); }); await new Promise(r=>srv.listen(0,'127.0.0.1',r));
const base='http://localhost:'+srv.address().port;
for(const h of ['eu-0.turn.peerjs.com','us-0.turn.peerjs.com','staticauth.openrelay.metered.ca']) console.log('DNS',h,await dns.resolve4(h).then(a=>a.join(' '),e=>e.code));
const B={}; for(const m of new Set(M)) B[m]=await pw[m].launch(m==='chromium'&&process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{});
const st=p=>p.evaluate(()=>document.getElementById('status').textContent);
async function caso(nome,{relay=true,so=null,old=false,luta=false,cai=false,espera=true,ma=M[0],mb=M[M.length-1]}){
 const ctx=[await B[ma].newContext(),await B[mb].newContext()], P=await Promise.all(ctx.map(c=>c.newPage())), [A,C]=P, errs=[]; let r='';
 try{
  await initPage(A,'Ana',errs); await initPage(C,'Bruno',errs);
  for(const p of P){ await p.addInitScript(([relay,so])=>{ if(!window.RTCPeerConnection) return; const R=window.RTCPeerConnection; window.PCS=[];
    window.RTCPeerConnection=function(c){ c={...c,...(relay?{iceTransportPolicy:'relay'}:{}),iceServers:c.iceServers.map(s=>s.credential&&so!==null?{...s,urls:[].concat(s.urls)[so]}:s)}; const x=new R(c); window.PCS.push(x); return x; }; window.RTCPeerConnection.prototype=R.prototype; },[relay,so]);
   await p.goto(base+(old?'/velho':'/novo')); }
  if(!await C.evaluate(()=>!!window.RTCPeerConnection)) throw new Error('este browser não tem WebRTC');
  const code=await hostRoom(A);
  if(cai){ await ctx[0].setOffline(true); await A.evaluate(()=>__TEST__.app.peer.socket._socket.close()); await A.waitForTimeout(12000); await ctx[0].setOffline(false); await A.waitForTimeout(6000); }
  const t0=Date.now(); await C.fill('#code',code); await C.click('#bJoin');
  while(Date.now()-t0<30000&&!await C.evaluate(()=>!!__TEST__.ROOM.myId)&&(!await st(C)||/^A ligar/.test(await st(C)))) await C.waitForTimeout(100);
  const on=await C.evaluate(()=>!!__TEST__.ROOM.myId); r=(on?'entrou em ':'não entrou, ')+((Date.now()-t0)/1000).toFixed(1)+' s "'+await st(C)+'"';
  if(on){ await C.waitForTimeout(1500); r+=' '+await C.evaluate(async()=>{ const s=await PCS[PCS.length-1].getStats(); let o=''; s.forEach(x=>{ if(x.type==='candidate-pair'&&x.state==='succeeded'&&(x.nominated||x.selected)){ const l=s.get(x.localCandidateId)||{}; o=[l.candidateType,l.relayProtocol,Math.round((x.currentRoundTripTime||0)*1000)+' ms'].join('/'); } }); return o; }); }
  if(on&&luta){ for(const p of P) await p.evaluate(()=>__TEST__.setNetIn((G,me)=>G.screen==='fight'?__TEST__.cpuInput(G,me,2):0)); await C.click('#lReady'); await start(A);
   for(const p of P) await p.waitForFunction(()=>__TEST__.NET.started,null,{timeout:20000}); await A.waitForTimeout(25000);
   const N=await Promise.all(P.map(p=>p.evaluate(()=>({f:__TEST__.NET.frame,ds:__TEST__.NET.desync,st:__TEST__.NET.stalls,d:__TEST__.NET.delay,h:__TEST__.NET.hashes})))); let same=0,diff=0; for(const k in N[0].h) if(k[0]!=='r'&&N[1].h[k]!==undefined) N[0].h[k]===N[1].h[k]?same++:diff++;
   r+=` | combate: ${N[0].f} frames, paragens ${N[0].st}, atraso ${N[0].d}, hashes ${same} iguais ${diff} diferentes`; if(diff||!same||N[0].ds||N[1].ds) errs.push('combate mau'); }
  if(on!==espera) errs.push('não era o esperado');
 }catch(e){ errs.push(e.message.split('\n')[0]); }
 for(const c of ctx) await c.close(); console.log(errs.length?'FALHOU':'OK',ma+'>'+mb,nome,'|',r,errs.join()); return !errs.length; }
const L=[['qualquer caminho',{relay:false}],['TURN por UDP 80',{so:0}],['TURN por TCP 443',{so:1}],['TURN por TLS 443',{so:2}],['combate pelo TURN',{luta:true}],['anfitrião sem rede 12 s e volta',{cai:true}]];
if(velho) L.push(['versão antiga, precisa de TURN',{old:true,espera:false}],['versão antiga, ligação direta',{old:true,relay:false}]);
const R=[]; for(let i=0;i<L.length;i+=3) R.push(...await Promise.all(L.slice(i,i+3).map(x=>caso(...x))));
for(const b of Object.values(B)) await b.close(); srv.close(); console.log(R.filter(x=>x).length+'/'+R.length); process.exit(R.every(x=>x)?0:1);
