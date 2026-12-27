// Prova real num site publicado (pré-visualização ou produção), com o Firebase e o servidor das salas verdadeiros.
//   SITE=https://... node tests/net-site.js     (precisa de internet aberta: na cloud do Claude não dá)
import { chromium } from 'playwright'; import { hostRoom, start, initPage } from './lobby-helpers.js';
const SITE=process.env.SITE, DB='https://ojogodoscria-default-rtdb.europe-west1.firebasedatabase.app'; let mau=0; const ve=(n,ok,x='')=>{ if(!ok) mau++; console.log(ok?'OK':'FALHOU',n,x); };
for(const p of ['/','/passagem']){ const r=await fetch(DB+p+'.json?shallow=true'); ve('sem sessão não lê '+p,r.status===401,r.status+' '+(await r.text()).slice(0,120).replace(/\s+/g,' ')); }
{ const r=await fetch(SITE); ve('página sem cache',/no-cache/.test(r.headers.get('cache-control')),r.headers.get('cache-control')); }
const dentro=()=>__TEST__.ROOM.on&&!!__TEST__.ROOM.myId, st=p=>p.evaluate(()=>document.getElementById('status').textContent);
async function caso(nome,relay){ const bs=[await chromium.launch(),await chromium.launch()], errs=[], P=[];
 try{ for(const [i,b] of bs.entries()){ const p=await b.newPage(); p.on('console',m=>/passagem|database|auth/i.test(m.text())&&console.log('  c',m.text().slice(0,250))); await initPage(p,['Teste A','Teste B'][i],errs,{'ldc.salaCfg':JSON.stringify({pub:false})}); await p.goto(SITE+(relay?'?relay=1':'')); P.push(p); } const [H,G]=P;
  const code=await hostRoom(H); await H.waitForTimeout(3000); let t0=Date.now(); await G.fill('#code',code); await G.click('#bJoin'); await G.waitForFunction(dentro,null,{timeout:25000}).catch(()=>{}); await G.waitForTimeout(1000);
  const ok=await G.evaluate(dentro); ve(nome+': entra',ok,((Date.now()-t0)/1000-1).toFixed(1)+' s '+await st(G)); if(!ok) return; ve(nome+': caminho certo',await G.evaluate(()=>!__TEST__.app.conn.peerConnection)===relay);
  for(const p of P) await p.evaluate(()=>__TEST__.setNetIn((G,me)=>G.screen==='fight'?__TEST__.cpuInput(G,me,2):0)); await G.click('#lReady'); await start(H);
  for(const p of P) await p.waitForFunction(()=>__TEST__.NET.started&&__TEST__.G&&__TEST__.G.screen==='fight',null,{timeout:30000});
  const f0=await H.evaluate(()=>__TEST__.NET.frame); t0=Date.now(); await H.waitForTimeout(20000); const seg=(Date.now()-t0)/1000;
  const N=await Promise.all(P.map(p=>p.evaluate(()=>{ const N=__TEST__.NET; return {f:N.frame,ds:N.desync,st:N.stalls,d:N.delay,ping:Math.round(N.ping),h:N.hashes}; }))); let ig=0,df=0; for(const k in N[0].h) if(k[0]!=='r'&&N[1].h[k]!==undefined) N[0].h[k]===N[1].h[k]?ig++:df++;
  ve(nome+': combate igual',ig>3&&!df&&!N[0].ds&&!N[1].ds,`${ig} iguais, ${df} diferentes, ${((N[0].f-f0)/seg).toFixed(0)} frames/s, ${N[0].st} paragens, ping ${N[0].ping} ms, atraso ${N[0].d}`);
  await H.evaluate(()=>__TEST__.app.roomApi.leave()); await G.waitForTimeout(1500); ve(nome+': fecha',/fechou/.test(await st(G)),await st(G)); ve(nome+': sem erros',!errs.length,errs.join()); }
 catch(e){ ve(nome,false,e.message.split('\n')[0]); } finally{ for(const b of bs) await b.close(); } }
await caso('passagem',true); await caso('direta',false); process.exit(mau?1:0);
