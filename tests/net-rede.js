// Quem entra tem de saber o que falhou: redes que não deixam ligar diretamente (?relay=1) ou anfitrião que não responde.
// E se o anfitrião perder a rede uns segundos (foi ao WhatsApp mandar o código), a sala tem de continuar a aceitar gente.
import { chromium } from 'playwright'; import { hostRoom, initPage } from './lobby-helpers.js'; import path from 'path'; import { fileURLToPath } from 'url';
const LAUNCH=process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{};
const url='file://'+path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..','dist-single','index.html')+'?peerhost=127.0.0.1&peerport=9000';
async function caso(nome,espera,{relay,mudo,cai}={}){
 const b=await chromium.launch(LAUNCH), errs=[], A=await b.newPage(), B=await (await b.newContext()).newPage();
 await initPage(A,'Ana',errs); await initPage(B,'Bruno',errs);
 for(const p of [A,B]) await p.goto(url+(relay?'&relay=1':''));
 const code=await hostRoom(A); if(mudo) await A.evaluate(()=>__TEST__.app.peer.socket.removeAllListeners('message')); // telemóvel bloqueado: ligado ao servidor mas não responde
 if(cai){ await A.context().setOffline(true); await A.evaluate(()=>__TEST__.app.peer.socket._socket.close()); await A.waitForTimeout(8000); await A.context().setOffline(false); await A.waitForTimeout(3000); }
 const t0=Date.now(); await B.fill('#code',code); await B.click('#bJoin');
 let r=''; while(Date.now()-t0<40000){ r=await B.evaluate(()=>__TEST__.ROOM.myId?'entrou':document.getElementById('status').textContent); if(r==='entrou'||!/^A ligar/.test(r)&&r) break; await B.waitForTimeout(250); }
 const ok=espera.test(r)&&!errs.length; console.log(ok?'OK':'FALHOU',nome,'|',((Date.now()-t0)/1000).toFixed(1)+' s |',r,errs.join()); await b.close(); return ok; }
const R=await Promise.all([caso('redes que não deixam',/redes não deixaram/,{relay:true}),caso('anfitrião não responde',/não responde/,{mudo:true}),caso('anfitrião perde a rede e volta',/^entrou$/,{cai:true}),caso('normal',/^entrou$/)]);
process.exit(R.every(x=>x)?0:1);
