// Online: um terceiro que tenta entrar numa sala cheia é recusado e o combate dos outros dois continua.
import { chromium } from 'playwright'; import path from 'path'; import { fileURLToPath } from 'url';
const LAUNCH=process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{};
const __dirname=path.dirname(fileURLToPath(import.meta.url));
(async()=>{
 const bs=[await chromium.launch(LAUNCH),await chromium.launch(LAUNCH),await chromium.launch(LAUNCH)];
 const url='file://'+path.resolve(__dirname,'..','dist-single','index.html')+'?peerhost=127.0.0.1&peerport=9000';
 const [A,B,C]=await Promise.all(bs.map(b=>b.newPage()));
 const errs=[]; for(const p of [A,B,C]){ p.on('pageerror',e=>errs.push(e.message)); await p.addInitScript(()=>localStorage.setItem('ldc.tutorialVisto','1')); }
 for(const p of [A,B,C]) await p.goto(url);
 await A.click('#bHost'); await A.waitForFunction(()=>/Código: (\w{4})/.test(document.getElementById('status').textContent),null,{timeout:15000});
 const code=(await A.textContent('#status')).match(/Código: (\w{4})/)[1];
 for(const p of [A,B]) await p.evaluate(()=>__TEST__.setNetIn((G,me)=>__TEST__.cpuInput(G,me,2)));
 await B.fill('#code',code); await B.click('#bJoin');
 await A.waitForFunction(()=>__TEST__.NET.started,null,{timeout:20000}); await B.waitForFunction(()=>__TEST__.NET.started,null,{timeout:20000});
 await A.waitForTimeout(3000); const f0=await A.evaluate(()=>__TEST__.NET.frame);
 await C.fill('#code',code); await C.click('#bJoin');
 await C.waitForFunction(()=>/cheia/.test(document.getElementById('status').textContent),null,{timeout:15000});
 await A.waitForTimeout(4000);
 const sa=await A.evaluate(()=>({f:__TEST__.NET.frame,ds:__TEST__.NET.desync,st:__TEST__.NET.started})), sb=await B.evaluate(()=>({f:__TEST__.NET.frame,ds:__TEST__.NET.desync,st:__TEST__.NET.started}));
 const sc=await C.evaluate(()=>({st:document.getElementById('status').textContent,net:__TEST__.NET.started}));
 console.log({f0,sa,sb,sc,errs});
 const ok=sa.st&&sb.st&&!sa.ds&&!sb.ds&&sa.f>f0+120&&!sc.net;
 console.log(ok?'sala cheia OK':'FALHOU'); for(const b of bs) await b.close(); process.exit(ok?0:1);
})();
