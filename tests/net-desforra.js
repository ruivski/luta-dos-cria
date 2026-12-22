// 2 pessoas na sala: os lutadores escolhidos no lobby entram direto (sem 2.ª escolha), o mapa do lobby aparece
// logo no fundo, a desforra mantém as regras da sala e pergunta outra vez em cada fim de partida (antes só perguntava a 1.ª vez).
import { chromium } from 'playwright'; import { hostRoom, joinRoom, start, initPage } from './lobby-helpers.js'; import path from 'path'; import { fileURLToPath } from 'url';
const LAUNCH=process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{};
const __dirname=path.dirname(fileURLToPath(import.meta.url));
(async()=>{
 const bs=[await chromium.launch(LAUNCH),await chromium.launch(LAUNCH)];
 const url='file://'+path.resolve(__dirname,'..','dist-single','index.html')+'?peerhost=127.0.0.1&peerport=9000';
 const [A,B]=await Promise.all(bs.map(b=>b.newPage())); const errs=[];
 await initPage(A,'Ana',errs,{'ldc.lobbyPick':'[3]'}); await initPage(B,'Bruno',errs,{'ldc.lobbyPick':'[2]'});
 for(const p of [A,B]) await p.goto(url);
 // CPU luta; no fim só vota quando o teste deixa (window.vote)
 for(const p of [A,B]) await p.evaluate(()=>{ window.vote=0; window.screens=[]; __TEST__.setNetIn((G,me)=>{ const l=window.screens; if(l[l.length-1]!==G.screen) l.push(G.screen);
  if(G.screen==='over') return window.vote&&G.fr%2?__TEST__.B.P:0; return __TEST__.cpuInput(G,me,2); }); });
 const code=await hostRoom(A,{ft:1,map:'escola'}); await A.evaluate(()=>{ __TEST__.ROOM.cfg.rt=600; }); // rondas de 10 s só no teste
 const stage=await A.evaluate(()=>__TEST__.app.stage);
 await joinRoom(B,code); await start(A);
 await A.waitForFunction(()=>__TEST__.NET.started,null,{timeout:20000});
 const sel=await A.evaluate(()=>__TEST__.G.sel.map(s=>s.i));
 const overs=[];
 for(let k=0;k<3;k++){
  await A.waitForFunction(()=>__TEST__.G&&__TEST__.G.screen==='over',null,{timeout:90000});
  await A.waitForTimeout(3500); // sem votos tem de ficar à espera
  overs.push(await A.evaluate(()=>({scr:__TEST__.G.screen,ft:__TEST__.G.ft,rt:__TEST__.G.rt,rm:__TEST__.G.rm})));
  for(const p of [A,B]) await p.evaluate(()=>{ window.vote=1; });
  await A.waitForFunction(()=>__TEST__.G.screen!=='over',null,{timeout:15000});
  for(const p of [A,B]) await p.evaluate(()=>{ window.vote=0; });
 }
 const screens=await A.evaluate(()=>window.screens), ds=await A.evaluate(()=>__TEST__.NET.desync);
 console.log(JSON.stringify({stage,sel,overs,screens,ds,errs}));
 const ok=stage==='escola'&&sel[0]===3&&sel[1]===2&&screens[0]==='vs'&&!screens.includes('select')&&overs.every(o=>o.scr==='over'&&o.ft===1&&o.rt===600)&&!ds&&!errs.length;
 console.log(ok?'desforra OK':'FALHOU'); for(const b of bs) await b.close(); process.exit(ok?0:1);
})();
