// Sair de propósito não pode voltar sozinho à sala (antes, o "voltar à sala" disparava ao carregar em Sair).
// 1) quem entrou sai pelo lobby; 2) volta a entrar e sai a meio de um combate (Esc > Sair);
// 3) o anfitrião sai: quem ficou vê logo "fechou" e não tenta voltar.
import { chromium } from 'playwright'; import { hostRoom, joinRoom, start, initPage } from './lobby-helpers.js'; import path from 'path'; import { fileURLToPath } from 'url';
const LAUNCH=process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{};
const __dirname=path.dirname(fileURLToPath(import.meta.url));
(async()=>{
 const bs=[await chromium.launch(LAUNCH),await chromium.launch(LAUNCH)];
 const url='file://'+path.resolve(__dirname,'..','dist-single','index.html')+'?peerhost=127.0.0.1&peerport=9000';
 const [A,B]=await Promise.all(bs.map(b=>b.newPage())); const errs=[];
 await initPage(A,'Ana',errs); await initPage(B,'Bruno',errs);
 for(const p of [A,B]) await p.goto(url);
 for(const p of [A,B]) await p.evaluate(()=>__TEST__.setNetIn((G,me)=>G.screen==='fight'?__TEST__.cpuInput(G,me,2):0));
 const code=await hostRoom(A); await joinRoom(B,code);
 const st=p=>p.evaluate(()=>document.getElementById('status').textContent);
 // 1) sai pelo lobby
 await B.evaluate(()=>__TEST__.app.roomApi.leave());
 await A.waitForFunction(()=>__TEST__.ROOM.members.length===1,null,{timeout:10000});
 await B.waitForTimeout(6000);
 const r1={bOn:await B.evaluate(()=>__TEST__.ROOM.on),bPeer:await B.evaluate(()=>!!__TEST__.app.peer),aN:await A.evaluate(()=>__TEST__.ROOM.members.length),st:await st(B)};
 console.log('1',JSON.stringify(r1));
 // 2) volta a entrar, combate, sai a meio
 await joinRoom(B,code); await start(A);
 await B.waitForFunction(()=>__TEST__.NET.started&&__TEST__.G&&__TEST__.G.screen==='fight',null,{timeout:20000});
 await B.waitForTimeout(1000); await B.evaluate(()=>{ document.getElementById('pYes').click(); });
 await A.waitForFunction(()=>__TEST__.ROOM.members.length===1,null,{timeout:15000});
 await B.waitForTimeout(6000);
 const r2={bOn:await B.evaluate(()=>__TEST__.ROOM.on),bG:await B.evaluate(()=>!!__TEST__.G),aN:await A.evaluate(()=>__TEST__.ROOM.members.length),st:await st(B)};
 console.log('2',JSON.stringify(r2));
 // 3) o anfitrião sai de propósito
 await joinRoom(B,code); await A.waitForFunction(()=>__TEST__.ROOM.members.length===2,null,{timeout:10000});
 await A.evaluate(()=>__TEST__.app.roomApi.leave());
 await B.waitForTimeout(3000);
 const r3={bOn:await B.evaluate(()=>__TEST__.ROOM.on),st:await st(B)};
 console.log('3',JSON.stringify(r3),JSON.stringify(errs));
 const ok=!r1.bOn&&!r1.bPeer&&r1.aN===1&&!/voltar/.test(r1.st)&&!r2.bOn&&!r2.bG&&r2.aN===1&&!/voltar/.test(r2.st)&&!r3.bOn&&/fechou/.test(r3.st)&&!errs.length;
 console.log(ok?'sair da sala OK':'FALHOU'); for(const b of bs) await b.close(); process.exit(ok?0:1);
})();
