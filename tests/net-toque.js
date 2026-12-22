// Telemóvel (só com toque) contra PC (teclado), online. Precisa do servidor PeerJS local, como tests/net.js.
// Confirma que os toques chegam aos dois lados, que dá para mexer e bater ao mesmo tempo e que não há dessincronização.
import { chromium } from 'playwright'; import path from 'path'; import { fileURLToPath } from 'url';
const LAUNCH=process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{};
const url='file://'+path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..','dist-single','index.html')+'?peerhost=127.0.0.1&peerport=9000&lag=60';
const errs=[], ok=(c,m)=>{ console.log(c?'ok   ':'FALHA',m); if(!c) errs.push(m); };
const b1=await chromium.launch(LAUNCH), b2=await chromium.launch(LAUNCH);
const pc=await b1.newPage({viewport:{width:1280,height:720}});
const tel=await (await b2.newContext({viewport:{width:750,height:342},hasTouch:true,isMobile:true,deviceScaleFactor:2})).newPage();
for(const [n,p] of [['pc',pc],['tel',tel]]){ p.on('pageerror',e=>errs.push(n+': '+e.message)); await p.addInitScript(n=>{ localStorage.setItem('ldc.tutorialVisto','1'); localStorage.setItem('ldc.alcunha',n); },n==='pc'?'Do PC':'Do telemóvel'); }
await pc.goto(url); await pc.click('#bHost'); const code=(await pc.locator('.lcode b').textContent({timeout:15000})).trim();
await tel.goto(url+'&sala='+code); // link de convite: o código já vem escrito
await tel.tap('#bJoin'); await tel.waitForSelector('#lReady',{timeout:15000}); await tel.screenshot({path:'/tmp/toque_lobby.png'}); await tel.tap('#lReady');
await pc.waitForFunction(()=>{ const b=document.getElementById('lStart'); return b&&!b.classList.contains('off'); },null,{timeout:15000}); await pc.click('#lStart');
await tel.waitForFunction(()=>__TEST__.NET.started,null,{timeout:20000});
// escolha: no telemóvel toca-se duas vezes na Kika (a 8.ª cara)
const kika=async()=>{ const r=await tel.locator('#c').boundingBox(); await tel.touchscreen.tap(r.x+r.width*(640-282+3*144+66)/1280,r.y+r.height*(128+144+66)/720); await tel.waitForTimeout(700); };
if(await tel.evaluate(()=>__TEST__.G.screen)==='select'){ await kika(); await kika(); ok(await pc.evaluate(()=>__TEST__.G.sel[1].t[0])===7,'escolher tocando na cara'); await pc.keyboard.press('j',{delay:60}); await pc.waitForTimeout(900); await pc.keyboard.press('j',{delay:60}); }
await tel.waitForFunction(()=>__TEST__.G.phase==='fight',null,{timeout:30000});
// dois dedos a sério (CDP)
const cdp=await tel.context().newCDPSession(tel), mid=async s=>{ const r=await tel.locator(s).boundingBox(); return {x:r.x+r.width/2,y:r.y+r.height/2}; };
const dedos=(type,...pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map((p,id)=>({...p,id}))});
const st=await mid('.tstick'), soco=await mid('.ta-p'), esq={x:st.x-40,y:st.y};
const x0=await pc.evaluate(()=>__TEST__.G.p[1].x);
await dedos('touchStart',esq); await tel.waitForTimeout(500);
const x1=await pc.evaluate(()=>__TEST__.G.p[1].x); ok(x1<x0-40,'o manípulo anda no PC do outro ('+Math.round(x0)+' -> '+Math.round(x1)+')');
await tel.evaluate(()=>{ window.__k=0; const t=setInterval(()=>{ for(const v of Object.values(__TEST__.NET.inp[1]).slice(-8)) if((v&17)===17) window.__k=1; },10); setTimeout(()=>clearInterval(t),4000); });
for(let i=0;i<8;i++){ await dedos('touchStart',esq,soco); await tel.waitForTimeout(50); if(i===5) await tel.screenshot({path:'/tmp/toque_luta.png'}); await dedos('touchEnd',esq); await tel.waitForTimeout(130); }
ok(await tel.evaluate(()=>window.__k)===1,'andar e bater ao mesmo tempo');
await dedos('touchEnd'); await tel.waitForTimeout(500);
ok(await pc.evaluate(()=>__TEST__.G.p[0].hp)<1000,'os socos do telemóvel tiram vida no PC');
ok(await tel.evaluate(()=>{ const q=__TEST__.NET.inp[1]; return q[Math.max(...Object.keys(q))]; })===0,'largar os dedos larga tudo');
await pc.keyboard.down('k'); await pc.waitForTimeout(80); await pc.keyboard.up('k'); await pc.waitForTimeout(6000);
const [a,b]=await Promise.all([pc,tel].map(p=>p.evaluate(()=>({h:__TEST__.NET.hashes,d:__TEST__.NET.desync}))));
let same=0,diff=0; for(const k in a.h) if(k[0]!=='r'&&b.h[k]!==undefined) a.h[k]===b.h[k]?same++:diff++;
ok(same>3&&!diff&&!a.d&&!b.d,'os dois jogos iguais ('+same+' verificações, '+diff+' diferentes)');
console.log(errs.length?'ERROS: '+errs.join(' | '):'Sem erros.'); await b1.close(); await b2.close(); process.exit(errs.length?1:0);
