// Teste online: precisa de um servidor PeerJS local (npx -y -p peer peerjs --host 127.0.0.1 --port 9000) e simula 70 ms de atraso.
import { chromium } from 'playwright'; import path from 'path'; import { fileURLToPath } from 'url';
const LAUNCH=process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{};
const __dirname=path.dirname(fileURLToPath(import.meta.url));
(async()=>{
 const b1=await chromium.launch(LAUNCH); const b2=await chromium.launch(LAUNCH);
 const url=''+'file://'+path.resolve(__dirname,'..','dist-single','index.html')+'?peerhost=127.0.0.1&peerport=9000&lag=70';
 const A=await b1.newPage({viewport:{width:1280,height:720}}), Bp=await b2.newPage({viewport:{width:1280,height:720}});
 const errs=[]; for(const p of [A,Bp]){ p.on('pageerror',e=>errs.push(e.message)); await p.addInitScript(()=>{ localStorage.setItem('ldc.tutorialVisto','1'); localStorage.setItem('ldc.alcunha','Teste'); }); }
 await A.goto(url); await Bp.goto(url);
 await A.click('#bHost'); await A.waitForSelector('.lcode b',{timeout:15000});
 const code=(await A.textContent('.lcode b')).trim();
 for(const p of [A,Bp]) await p.evaluate(()=>__TEST__.setNetIn((G,me)=>__TEST__.cpuInput(G,me,2)));
 await Bp.fill('#code',code); await Bp.click('#bJoin'); await Bp.waitForSelector('#lReady',{timeout:15000}); await Bp.click('#lReady');
 await A.waitForFunction(()=>{ const b=document.getElementById('lStart'); return b&&!b.classList.contains('off'); },null,{timeout:15000}); await A.click('#lStart');
 await A.waitForFunction(()=>__TEST__.NET.started,null,{timeout:20000}); await Bp.waitForFunction(()=>__TEST__.NET.started,null,{timeout:20000});
 for(let i=0;i<6;i++){ await A.waitForTimeout(5000);
   const sa=await A.evaluate(()=>({fr:__TEST__.NET.frame,lr:__TEST__.NET.lastRemote,rb:__TEST__.NET.rollbacks,max:__TEST__.NET.maxRb,ds:__TEST__.NET.desync,st:__TEST__.NET.stalls,scr:__TEST__.G.screen,hp:__TEST__.G.p.map(f=>f.hp),d:__TEST__.NET.delay}));
   const sb=await Bp.evaluate(()=>({fr:__TEST__.NET.frame,rb:__TEST__.NET.rollbacks,ds:__TEST__.NET.desync,hp:__TEST__.G.p.map(f=>f.hp)}));
   console.log(JSON.stringify(sa),JSON.stringify(sb)); }
 await A.screenshot({path:'/tmp/net_a.png'}); await Bp.screenshot({path:'/tmp/net_b.png'});
 // compare confirmed hashes
 const ha=await A.evaluate(()=>__TEST__.NET.hashes), hb=await Bp.evaluate(()=>__TEST__.NET.hashes);
 let same=0,diff=0; for(const k in ha){ if(k[0]!=='r'&&hb[k]!==undefined){ if(ha[k]===hb[k]) same++; else diff++; } }
 console.log('hashes iguais',same,'diferentes',diff,'ERR',errs);
 const ds=(await Promise.all([A,Bp].map(p=>p.evaluate(()=>__TEST__.NET.desync)))).some(x=>x);
 const ok=same>=10&&!diff&&!ds&&!errs.length; console.log(ok?'rollback OK':'FALHOU');
 await b1.close(); await b2.close(); process.exit(ok?0:1);
})();
