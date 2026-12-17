// Duplas online com 4: A (anfitrião) e C na equipa vermelha, B e D na azul. Cada um controla o seu lutador;
// quando um cai entra o colega. Rondas curtas (5 s) para acabar depressa. Todos têm de ver o mesmo jogo
// e no fim voltam todos ao lobby. Depois testa 3 pessoas (quem está sozinho joga com os dois).
import { chromium } from 'playwright'; import path from 'path'; import { fileURLToPath } from 'url';
import { hostRoom, joinRoom, start, initPage } from './lobby-helpers.js';
const LAUNCH=process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{};
const __dirname=path.dirname(fileURLToPath(import.meta.url));
const url='file://'+path.resolve(__dirname,'..','dist-single','index.html')+'?peerhost=127.0.0.1&peerport=9000';
async function run(nicks){
 const bs=await Promise.all(nicks.map(()=>chromium.launch(LAUNCH)));
 const P=await Promise.all(bs.map(b=>b.newPage())); const [A]=P; const errs=[];
 for(const [i,p] of P.entries()){ await initPage(p,nicks[i],errs,{'ldc.lobbyPick':JSON.stringify([i%4,(i+1)%4])}); await p.goto(url); await p.evaluate(()=>__TEST__.setNetIn((G,me)=>__TEST__.cpuInput(G,me,2))); }
 const code=await hostRoom(A,{fmt:'duplas'});
 for(const p of P.slice(1)) await joinRoom(p,code);
 await A.evaluate(()=>{ __TEST__.ROOM.cfg.rt=300; }); // rondas de 5 s só no teste
 await start(A);
 for(const p of P) await p.waitForFunction(()=>__TEST__.NET.started||__TEST__.app.mode==='spec',null,{timeout:20000});
 const info=await Promise.all(P.map(p=>p.evaluate(()=>({mode:__TEST__.app.mode,slot:__TEST__.NET.slot,me:__TEST__.NET.me,n:__TEST__.NET.n,ctl:__TEST__.G.ctl,team:__TEST__.G.team,sel:__TEST__.G.sel.map(s=>s.t)}))));
 // espera pelo fim (ecrã 'over') e guarda os lados em campo durante o combate
 const seenDi=new Set(); let over=false;
 for(let i=0;i<120&&!over;i++){ await A.waitForTimeout(500); const s=await A.evaluate(()=>({scr:__TEST__.G&&__TEST__.G.screen,di:__TEST__.G&&__TEST__.G.di.join(',')})); if(s.di) seenDi.add(s.di); over=s.scr==='over'||!s.scr; }
 const H=await Promise.all(P.map(p=>p.evaluate(()=>({h:__TEST__.NET.hashes,ds:__TEST__.NET.desync}))));
 let same=0,diff=0; for(let i=1;i<P.length;i++) for(const k in H[0].h){ if(k[0]==='r') continue; if(H[i].h[k]!==undefined){ if(H[i].h[k]===H[0].h[k]) same++; else diff++; } }
 // volta ao lobby
 await A.waitForFunction(()=>!__TEST__.app.G&&!document.getElementById('lobby').classList.contains('hidden'),null,{timeout:15000}).catch(()=>{});
 const lobby=await Promise.all(P.map(p=>p.evaluate(()=>!__TEST__.app.G&&!document.getElementById('lobby').classList.contains('hidden'))));
 const r={nicks,info,seenDi:[...seenDi],over,same,diff,desync:H.map(x=>x.ds),lobby,errs};
 for(const b of bs) await b.close(); return r;
}
(async()=>{
 const r4=await run(['Ana','Bruno','Carla','Duarte']); console.log(JSON.stringify(r4));
 const r3=await run(['Ana','Bruno','Carla']); console.log(JSON.stringify(r3));
 const good=r=>r.over&&r.same>=3&&r.diff===0&&!r.desync.some(x=>x)&&r.lobby.every(x=>x)&&!r.errs.length&&r.info.every(x=>x.n===r.nicks.length)&&r.seenDi.length>=2;
 const ok=good(r4)&&good(r3);
 console.log(ok?'duplas OK':'FALHOU'); process.exit(ok?0:1);
})();
