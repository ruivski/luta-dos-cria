// Teste no browser: abre o jogo, põe dois CPUs a lutar e guarda capturas em tests/out/
// Precisa de: npm i -D playwright && npx playwright install chromium
import { chromium } from 'playwright'; import path from 'path'; import fs from 'fs'; import { fileURLToPath } from 'url';
const LAUNCH=process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{};
const __dirname=path.dirname(fileURLToPath(import.meta.url));
(async()=>{
 const out=path.join(__dirname,'out'); fs.mkdirSync(out,{recursive:true});
 const b=await chromium.launch(LAUNCH); const p=await b.newPage({viewport:{width:1280,height:720}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 const file=process.argv[2]||path.join(__dirname,'..','dist-single','index.html');
 await p.goto('file://'+path.resolve(file)+'?seed=42'); await p.waitForTimeout(500);
 await p.evaluate(()=>{ __TEST__.start('cpu'); __TEST__.setOverride(G=>[__TEST__.cpuInput(G,0,2),__TEST__.cpuInput(G,1,2)]); });
 for(let i=0;i<5;i++){ await p.waitForTimeout(2500); await p.screenshot({path:path.join(out,`luta${i}.png`)}); }
 console.log(await p.evaluate(()=>JSON.stringify(__TEST__.state())));
 console.log(errs.length?'ERROS: '+errs.join(' | '):'Sem erros.'); await b.close(); process.exit(errs.length?1:0);
})();
