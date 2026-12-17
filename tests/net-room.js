// Sala com 3: A cria, B entra (lutam), C entra a meio e vê em direto (mesmo jogo que A).
// Depois B sai: C entra na luta contra A (fila "rei da mesa") e os dois ficam sincronizados.
import { chromium } from 'playwright'; import path from 'path'; import { fileURLToPath } from 'url';
const LAUNCH=process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{};
const __dirname=path.dirname(fileURLToPath(import.meta.url));
(async()=>{
 const bs=[await chromium.launch(LAUNCH),await chromium.launch(LAUNCH),await chromium.launch(LAUNCH)];
 const url='file://'+path.resolve(__dirname,'..','dist-single','index.html')+'?peerhost=127.0.0.1&peerport=9000';
 const [A,B,C]=await Promise.all(bs.map(b=>b.newPage()));
 const errs=[]; const nicks=['Ana','Bruno','Carla'];
 for(const [i,p] of [A,B,C].entries()){ p.on('pageerror',e=>errs.push(nicks[i]+': '+e.message)); await p.addInitScript(n=>{ localStorage.setItem('ldc.tutorialVisto','1'); localStorage.setItem('ldc.alcunha',n); },nicks[i]); }
 for(const p of [A,B,C]) await p.goto(url);
 for(const p of [A,B,C]) await p.evaluate(()=>__TEST__.setNetIn((G,me)=>__TEST__.cpuInput(G,me,2)));
 await A.click('#bHost'); await A.waitForFunction(()=>/Código: (\w{4})/.test(document.getElementById('status').textContent),null,{timeout:15000});
 const code=(await A.textContent('#status')).match(/Código: (\w{4})/)[1];
 await B.fill('#code',code); await B.click('#bJoin');
 await A.waitForFunction(()=>__TEST__.NET.started,null,{timeout:20000}); await B.waitForFunction(()=>__TEST__.NET.started,null,{timeout:20000});
 await A.waitForTimeout(4000);
 await C.fill('#code',code); await C.click('#bJoin');
 await C.waitForFunction(()=>__TEST__.app.mode==='spec',null,{timeout:15000});
 await A.waitForTimeout(6000);
 const hA=await A.evaluate(()=>__TEST__.NET.hashes), hC=await C.evaluate(()=>__TEST__.SPEC.hashes);
 let same=0,diff=0; for(const k in hC){ if(hA[k]!==undefined){ if(hA[k]===hC[k]) same++; else diff++; } }
 const names=await C.evaluate(()=>__TEST__.app.names);
 const qA=await A.evaluate(()=>__TEST__.ROOM.queue.slice());
 console.log('espectador:',{same,diff,names,qA});
 // B sai: entra a C
 await bs[1].close();
 await C.waitForFunction(()=>__TEST__.NET.started&&__TEST__.app.mode==='guest',null,{timeout:15000});
 await A.waitForFunction(()=>__TEST__.ROOM.mid===2&&__TEST__.NET.started,null,{timeout:15000});
 await A.waitForTimeout(6000);
 const a2=await A.evaluate(()=>({h:__TEST__.NET.hashes,ds:__TEST__.NET.desync,f:__TEST__.NET.frame,names:__TEST__.app.names})), c2=await C.evaluate(()=>({h:__TEST__.NET.hashes,ds:__TEST__.NET.desync,f:__TEST__.NET.frame,me:__TEST__.NET.me}));
 let s2=0,d2=0; for(const k in a2.h){ if(c2.h[k]!==undefined){ if(a2.h[k]===c2.h[k]) s2++; else d2++; } }
 console.log('fila:',{s2,d2,fa:a2.f,fc:c2.f,dsA:a2.ds,dsC:c2.ds,names:a2.names,meC:c2.me},errs);
 const ok=same>=3&&diff===0&&s2>=3&&d2===0&&!a2.ds&&!c2.ds&&names&&names[0]==='Ana'&&names[1]==='Bruno'&&a2.names[1]==='Carla'&&!errs.length;
 console.log(ok?'sala com fila OK':'FALHOU'); for(const b of [bs[0],bs[2]]) await b.close(); process.exit(ok?0:1);
})();
