// Redes que não deixam ligar diretamente: quem entra tem de saber o que falhou, e com um TURN a funcionar tem de entrar.
// TURN=ip:porta usa um coturn local com a senha do Open Relay (sem isso, essa parte é saltada):
//   turnserver -n --no-cli --use-auth-secret --static-auth-secret=openrelayprojectsecret --realm=t -L IP -E IP -p 3479 --allow-loopback-peers
import { chromium } from 'playwright'; import { hostRoom, initPage } from './lobby-helpers.js'; import path from 'path'; import { fileURLToPath } from 'url';
const LAUNCH=process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{};
const url='file://'+path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..','dist-single','index.html')+'?peerhost=127.0.0.1&peerport=9000&relay=1';
async function caso(nome,turn,espera,mudo){
 const b=await chromium.launch(LAUNCH), errs=[], A=await b.newPage(), B=await (await b.newContext()).newPage();
 await initPage(A,'Ana',errs); await initPage(B,'Bruno',errs);
 // troca o endereço do TURN verdadeiro pelo do teste (mantém o utilizador e a senha que o jogo calculou)
 for(const p of [A,B]){ await p.addInitScript(t=>{ const R=window.RTCPeerConnection; window.RTCPeerConnection=function(c){ c={...c,iceServers:c.iceServers.filter(s=>s.credential).map(s=>({...s,urls:'turn:'+t+'?transport=udp'}))}; return new R(c); }; window.RTCPeerConnection.prototype=R.prototype; },turn); await p.goto(url); }
 const code=await hostRoom(A); if(mudo) await A.evaluate(()=>__TEST__.app.peer.socket.removeAllListeners('message')); // telemóvel bloqueado: ligado ao servidor mas não responde
 const t0=Date.now(); await B.fill('#code',code); await B.click('#bJoin');
 let r=''; while(Date.now()-t0<40000){ r=await B.evaluate(()=>__TEST__.ROOM.myId?'entrou':document.getElementById('status').textContent); if(r==='entrou'||!/^A ligar/.test(r)&&r) break; await B.waitForTimeout(250); }
 const ok=espera.test(r)&&!errs.length; console.log(ok?'OK':'FALHOU',nome,'|',((Date.now()-t0)/1000).toFixed(1)+' s |',r,errs.join()); await b.close(); return ok; }
let ok=await caso('redes que não deixam','127.0.0.1:9',/redes não deixaram/);
ok=await caso('anfitrião não responde','127.0.0.1:9',/não responde/,true)&&ok;
if(process.env.TURN) ok=await caso('pelo TURN',process.env.TURN,/^entrou$/)&&ok;
process.exit(ok?0:1);
