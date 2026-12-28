// Ataques a sério entre dois browsers (precisa do servidor PeerJS local, ver CLAUDE.md):
// 1) anfitrião com o jogo alterado manda HTML nas regras, no mapa e nos nomes; quem entra não pode correr nada
// 2) quem entra manda lutadores e mensagens impossíveis; o lobby do anfitrião continua a funcionar e o combate começa
import { chromium } from 'playwright'; import path from 'path'; import { fileURLToPath } from 'url';
import { hostRoom, joinRoom, start, initPage } from './lobby-helpers.js';
const LAUNCH=process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{};
const __dirname=path.dirname(fileURLToPath(import.meta.url));
const url='file://'+path.resolve(__dirname,'..','dist-single','index.html')+'?peerhost=127.0.0.1&peerport=9000';
(async()=>{
 const bs=[await chromium.launch(LAUNCH),await chromium.launch(LAUNCH)], [A,B]=await Promise.all(bs.map(b=>b.newPage())), errs=[];
 await initPage(A,'Ana',errs); await initPage(B,'Bruno',errs); for(const p of [A,B]) await p.goto(url);
 const code=await hostRoom(A); await joinRoom(B,code,false);
 // 1) o anfitrião manda diretamente pela ligação o que quiser
 const mau=await A.evaluate(()=>{ const x='<img src=x onerror="window.__ataque=1">', R=__TEST__.ROOM, c=Object.values(__TEST__.app.peer.connections).flat()[0];
  const base=JSON.parse(JSON.stringify({t:'room',members:R.members,names:R.names,queue:[],fighters:null,playing:false,tour:null,cfg:R.cfg,ready:{},team:{},pick:R.pick}));
  const L=[{cfg:{...base.cfg,max:x}},{cfg:{...base.cfg,map:x}},{members:[...base.members,'"><button data-kick="'+x]},{names:{H:x}},{pick:{H:[x,x],g1:[99]}}];
  for(const m of L) c.send({...base,...m}); c.send({t:'lobby',msg:x}); return L.length; });
 await B.waitForTimeout(1500);
 const r1=await B.evaluate(()=>({correu:!!window.__ataque,imgs:document.querySelectorAll('#lobby img').length,cards:document.querySelectorAll('.lcard:not(.empty)').length}));
 console.log('anfitrião mau:',mau,'mensagens',JSON.stringify(r1));
 // 2) quem entrou manda lixo ao anfitrião
 await B.evaluate(()=>{ const c=__TEST__.app.conn, x='<img src=x onerror="window.__ataque=1">';
  for(const m of [{t:'pick',c:[99,-5]},{t:'pick',c:'abc'},{t:'join',n:x,pick:[99]},{t:'nick',n:x},{t:'pong',ts:x},{t:'in',mid:0,slot:'__proto__'},{t:'match'},[],7,'x']) c.send(m); });
 // e uma segunda ligação entra logo com um lutador que não existe
 await B.evaluate(()=>new Promise(ok=>{ const c=__TEST__.app.peer.connect(__TEST__.app.conn.peer,{serialization:'json',label:'mau'}); c.on('open',()=>{ c.send({t:'join',n:'Mau',pick:[99]}); setTimeout(()=>{ c.close(); ok(); },1000); }); }));
 await A.waitForFunction(()=>__TEST__.ROOM.members.length===2,null,{timeout:10000});
 const r2=await A.evaluate(()=>({correu:!!window.__ataque,imgs:document.querySelectorAll('#lobby img').length,cards:document.querySelectorAll('.lcard:not(.empty)').length,pick:__TEST__.ROOM.pick}));
 console.log('convidado mau:',JSON.stringify(r2));
 // o combate normal continua a arrancar
 await B.click('#lReady'); await start(A);
 const luta=await Promise.all([A,B].map(p=>p.waitForFunction(()=>__TEST__.NET.started&&__TEST__.NET.frame>120&&!__TEST__.NET.desync,null,{timeout:20000}).then(()=>1,()=>0)));
 console.log('combate:',luta,errs);
 const ok=!r1.correu&&!r1.imgs&&r1.cards===2&&!r2.correu&&!r2.imgs&&r2.cards===2&&luta.every(x=>x)&&!errs.length;
 console.log(ok?'ataques travados OK':'FALHOU'); for(const b of bs) await b.close(); process.exit(ok?0:1);
})();
