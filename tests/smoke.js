// Teste no browser: abre o jogo, põe dois CPUs a lutar até haver dano dos dois lados e guarda capturas em tests/out/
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
 await p.evaluate(()=>{ __TEST__.start('cpu'); __TEST__.setOverride(G=>{
  // os dois escolhidos: alguém tem de carregar em COMEÇAR
  const go=G.screen==='select'&&G.sel[0].ok&&G.sel[1].ok&&G.fr%2;
  return [go?__TEST__.B.P:__TEST__.cpuInput(G,0,2),__TEST__.cpuInput(G,1,2)]; }); });
 const luta=await p.waitForFunction(()=>__TEST__.G.screen==='fight'&&__TEST__.G.phase==='fight',null,{timeout:30000}).then(()=>1,()=>0);
 const dano=luta&&await p.waitForFunction(()=>__TEST__.G.p.every(f=>f.hp<1000),null,{timeout:40000}).then(()=>1,()=>0);
 if(!luta) errs.push('a luta não começou'); else if(!dano) errs.push('ninguém levou dano');
 for(let i=0;i<5;i++){ await p.waitForTimeout(1000); await p.screenshot({path:path.join(out,`luta${i}.png`)}); }
 console.log(await p.evaluate(()=>JSON.stringify(__TEST__.state())));
 // histórico: dois nomes de 20 letras (duplas) têm de caber nos 40 caracteres que as regras do Firestore aceitam
 const nome=await p.evaluate(()=>{ const {app}=__TEST__, m=app.mode; app.mode='guest'; app.oppName='A'.repeat(20)+' + '+'B'.repeat(20); const r=__TEST__.buildRecord(app.G); app.mode=m; return r.oppName; });
 if(nome!=='A'.repeat(20)+' + '+'B'.repeat(17)) errs.push('nome do adversário no histórico: '+nome);
 console.log(errs.length?'ERROS: '+errs.join(' | '):'Sem erros.'); await b.close(); process.exit(errs.length?1:0);
})();
