// Passagem pelo Firebase quando as redes não deixam ligar diretamente, com os emuladores (não toca no projeto verdadeiro).
//   npm run build && npx firebase emulators:exec --project ojogodoscria --only auth,firestore,database "node tests/net-passagem.js"
// Precisa também do servidor PeerJS local (ver CLAUDE.md). ATRASO=ms simula a distância ao Firebase (só ida).
import { chromium } from 'playwright'; import net from 'net'; import { preview } from 'vite'; import { hostRoom, start, initPage } from './lobby-helpers.js';
import { initializeApp } from 'firebase/app'; import * as A from 'firebase/auth'; import * as D from 'firebase/database';
const LAUNCH=process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{}, ATRASO=+(process.env.ATRASO||40);
let desce=0; // bytes que o Firebase manda (é o que conta para os 10 GB)
const prox=net.createServer(c=>{ const s=net.connect(9100,'127.0.0.1'); const liga=(a,b,f)=>{ a.on('data',d=>{ f(d.length); setTimeout(()=>b.writable&&b.write(d),ATRASO); }); a.on('close',()=>setTimeout(()=>b.destroy(),ATRASO)); a.on('error',()=>{}); }; liga(c,s,()=>{}); liga(s,c,n=>{ desce+=n; }); }); await new Promise(r=>prox.listen(9101,'127.0.0.1',r));
const site=await preview({preview:{port:4199,host:'localhost'},logLevel:'silent'});
const url='http://localhost:4199/?peerhost=127.0.0.1&peerport=9000&emu=9101&relay=1';
let mau=0; const ve=(n,ok,x='')=>{ if(!ok) mau++; console.log(ok?'OK':'FALHOU',n,x); };
const bs=[await chromium.launch(LAUNCH),await chromium.launch(LAUNCH)], errs=[], P=[]; for(const [i,b] of bs.entries()){ const p=await b.newPage(); await initPage(p,['Ana','Bruno'][i],errs); await p.goto(url); P.push(p); } const [H,G]=P;
if(process.env.VER) for(const p of P) p.on('console',m=>console.log('  c',m.text().slice(0,300)));
const st=p=>p.evaluate(()=>document.getElementById('status').textContent), dentro=()=>__TEST__.ROOM.on&&!!__TEST__.ROOM.myId, n=()=>H.evaluate(()=>__TEST__.ROOM.members.length);
const code=await hostRoom(H); let t0=Date.now(); await G.fill('#code',code); await G.click('#bJoin');
await G.waitForFunction(dentro,null,{timeout:25000}).catch(()=>{}); await G.waitForTimeout(600); ve('entra pela passagem',await G.evaluate(dentro)&&await n()===2,(Date.now()-t0)/1000+' s '+await st(G));
if(mau) process.exit(1);
// combate
for(const p of P) await p.evaluate(()=>__TEST__.setNetIn((G,me)=>G.screen==='fight'?__TEST__.cpuInput(G,me,2):0)); await G.click('#lReady'); await start(H);
for(const p of P) await p.waitForFunction(()=>__TEST__.NET.started&&__TEST__.G&&__TEST__.G.screen==='fight',null,{timeout:30000});
const d0=desce, f0=await H.evaluate(()=>__TEST__.NET.frame), s0=await H.evaluate(()=>__TEST__.NET.stalls); t0=Date.now(); await H.waitForTimeout(20000); const seg=(Date.now()-t0)/1000, kb=(desce-d0)/1024/seg;
const N=await Promise.all(P.map(p=>p.evaluate(()=>{ const N=__TEST__.NET; return {f:N.frame,ds:N.desync,st:N.stalls,d:N.delay,rb:N.maxRb,h:N.hashes}; }))); let ig=0,df=0; for(const k in N[0].h) if(k[0]!=='r'&&N[1].h[k]!==undefined) N[0].h[k]===N[1].h[k]?ig++:df++;
ve('combate igual nos dois',ig>3&&!df&&!N[0].ds&&!N[1].ds,`${ig} hashes iguais, ${df} diferentes`);
ve('combate fluido',(N[0].f-f0)/seg>45, /* a 40 ms por troço o jogo já espera de vez em quando: 48 a 51; a 20 ms, 56 */`${((N[0].f-f0)/seg).toFixed(0)} frames/s, ${N[0].st-s0} paragens, atraso ${N[0].d}, rollback máx. ${N[0].rb}`);
console.log(`   gasto: ${kb.toFixed(1)} KB/s = ${(kb*3600/1024).toFixed(0)} MB por hora, 10 GB dão ${(10*1024*1024/kb/3600).toFixed(0)} h`);
// quem entrou perde a rede e volta à mesma sala
await G.context().setOffline(true); await G.waitForTimeout(500); await G.evaluate(()=>__TEST__.app.conn&&__TEST__.app.conn.acabou()); await G.context().setOffline(false);
await G.waitForFunction(()=>!__TEST__.ROOM.on,null,{timeout:5000}).catch(()=>{}); t0=Date.now(); await G.waitForFunction(dentro,null,{timeout:40000}).catch(()=>{}); await G.waitForTimeout(1000); ve('cai e volta',await G.evaluate(dentro)&&await n()===2,(Date.now()-t0)/1000+' s '+await st(G)+' '+await n());
// regras: um estranho não lê, não escreve nas filas dos outros e não rouba a sala
const outro=async i=>{ const a=initializeApp({apiKey:'x',projectId:'ojogodoscria',databaseURL:'http://127.0.0.1:9100?ns=ojogodoscria-default-rtdb'},'t'+i), au=A.getAuth(a); A.connectAuthEmulator(au,'http://127.0.0.1:9099',{disableWarnings:true}); await A.signInAnonymously(au); const db=D.getDatabase(a); D.connectDatabaseEmulator(db,'127.0.0.1',9100); return {db,uid:au.currentUser.uid}; };
const E=await outro(1), sala='passagem/'+(await G.evaluate(()=>__TEST__.app.conn.ref.toString())).split('/passagem/')[1].split('/')[0], lugar=sala+'/g/'+await G.evaluate(()=>__TEST__.app.conn.ref.key);
const nega=async(nome,f)=>ve('regras: '+nome,await f().then(()=>false,e=>/permission/i.test(e.code+e.message)));
const r=p=>D.ref(E.db,p);
await nega('não lê a sala',()=>D.get(r(sala))); await nega('não lê o lugar de outro',()=>D.get(r(lugar))); await nega('não lista salas',()=>D.get(r('passagem')));
await nega('não escreve na fila de outro',()=>D.set(r(lugar+'/a/1'),'[1]')); await nega('não apaga o lugar de outro',()=>D.remove(r(lugar))); await nega('não rouba a sala',()=>D.set(r(sala),{h:E.uid}));
await nega('não troca o dono',()=>D.set(r(sala+'/h'),E.uid)); await nega('não entra com o nome de outro',()=>D.set(r(sala+'/g/x'),{u:'outro'})); await nega('não entra em sala que não existe',()=>D.set(r('passagem/lutadoscria-v61-ZZZZ/g/x'),{u:E.uid})); await nega('não escreve noutro sítio',()=>D.set(r('lixo'),1)); await nega('não guarda lixo na sala',()=>D.set(r('passagem/lutadoscria-v61-ZZZY'),{h:E.uid,lixo:1}));
// sai quem entrou; entra outra vez; o anfitrião fecha
await G.evaluate(()=>__TEST__.app.roomApi.leave()); await H.waitForFunction(()=>__TEST__.ROOM.members.length===1,null,{timeout:5000}).catch(()=>{}); ve('sair avisa o anfitrião',await n()===1);
t0=Date.now(); await G.fill('#code',code); await G.click('#bJoin'); await G.waitForFunction(dentro,null,{timeout:20000}).catch(()=>{}); ve('volta a entrar logo pela passagem',await G.evaluate(dentro)&&Date.now()-t0<5000,(Date.now()-t0)/1000+' s');
await H.evaluate(()=>__TEST__.app.roomApi.leave()); await G.waitForTimeout(1500); ve('anfitrião fecha',/fechou/.test(await st(G)),await st(G));
// ligação direta continua a ser a primeira escolha
for(const p of P) await p.goto(url.replace('&relay=1','')); const c2=await hostRoom(H); t0=Date.now(); await G.fill('#code',c2); await G.click('#bJoin'); await G.waitForFunction(dentro,null,{timeout:15000}).catch(()=>{}); await G.waitForTimeout(7000);
ve('direta quando dá',await G.evaluate(()=>!!__TEST__.app.conn&&!!__TEST__.app.conn.peerConnection)&&await n()===2);
// sala que não existe
await G.evaluate(()=>__TEST__.app.roomApi.leave()); await G.fill('#code','ZZZZ'); await G.click('#bJoin'); await G.waitForTimeout(12000); ve('sala que não existe',/não encontrada/.test(await st(G)),await st(G));
ve('sem erros na página',!errs.length,errs.join()); for(const b of bs) await b.close(); process.exit(mau?1:0);
