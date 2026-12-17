// A ligação de quem entrou cai (no lobby e a meio de um combate): volta sozinho à mesma sala, com o mesmo nome.
// Se o anfitrião fechar a sala, desiste e avisa.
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
 const n0=await A.evaluate(()=>__TEST__.ROOM.members.length);
 // 1) cai no lobby
 await B.evaluate(()=>__TEST__.app.conn.close());
 await B.waitForFunction(()=>!__TEST__.ROOM.on,null,{timeout:5000}); console.log('1 caiu');
 await B.waitForFunction(()=>__TEST__.ROOM.on&&!!__TEST__.ROOM.myId,null,{timeout:20000});
 await A.waitForFunction(()=>__TEST__.ROOM.members.length===2,null,{timeout:20000}); console.log('1 voltou'); const lobbyOk=await A.evaluate(()=>__TEST__.ROOM.members.map(id=>__TEST__.ROOM.names[id]));
 // 2) cai a meio do combate
 await B.click('#lReady').catch(()=>{}); await start(A);
 await B.waitForFunction(()=>__TEST__.NET.started&&__TEST__.G&&__TEST__.G.screen==='fight',null,{timeout:20000});
 console.log('2 a lutar'); await B.waitForTimeout(1500); await B.evaluate(()=>__TEST__.app.conn.close());
 await B.waitForFunction(()=>__TEST__.ROOM.on&&!!__TEST__.ROOM.myId&&!__TEST__.G,null,{timeout:30000});
 await A.waitForFunction(()=>__TEST__.ROOM.members.length===2&&!__TEST__.ROOM.playing,null,{timeout:30000});
 console.log('2 voltou');
 // 3) o anfitrião sai: B desiste e diz que a sala fechou
 await bs[0].close();
 for(let i=0;i<70&&!/fechou|Não deu/.test(await B.evaluate(()=>document.getElementById('status').textContent));i++){ await B.waitForTimeout(1000); if(i%5===0) console.log('3',i,await B.evaluate(()=>document.getElementById('status').textContent)); }
 const st=await B.evaluate(()=>document.getElementById('status').textContent);
 console.log(JSON.stringify({n0,lobbyOk,st,errs}));
 const ok=/fechou|Não deu/.test(st)&&n0===2&&lobbyOk.length===2&&lobbyOk.includes('Bruno')&&!errs.length;
 console.log(ok?'voltar à sala OK':'FALHOU'); await bs[1].close(); process.exit(ok?0:1);
})();
