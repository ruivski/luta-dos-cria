// Torneio rápido com 4: A cria a sala em modo torneio, B, C e D entram, A carrega em "Começar torneio".
// Cada combate acaba quando um dos lutadores (que não o anfitrião) sai: o outro passa. No fim há campeão.
import { chromium } from 'playwright'; import { hostRoom, joinRoom, start, initPage } from './lobby-helpers.js'; import path from 'path'; import { fileURLToPath } from 'url';
const LAUNCH=process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{};
const __dirname=path.dirname(fileURLToPath(import.meta.url));
(async()=>{
 const nicks=['Ana','Bruno','Carla','Duarte'];
 const bs=await Promise.all(nicks.map(()=>chromium.launch(LAUNCH)));
 const url='file://'+path.resolve(__dirname,'..','dist-single','index.html')+'?peerhost=127.0.0.1&peerport=9000';
 const P=await Promise.all(bs.map(b=>b.newPage())); const [A]=P;
 const errs=[];
 for(const [i,p] of P.entries()) await initPage(p,nicks[i],errs);
 for(const p of P) await p.goto(url);
 for(const p of P) await p.evaluate(()=>__TEST__.setNetIn((G,me)=>__TEST__.cpuInput(G,me,2)));
 const code=await hostRoom(A,{fmt:'torneio'});
 for(const p of P.slice(1)) await joinRoom(p,code);
 await A.waitForFunction(()=>__TEST__.ROOM.members.length===4,null,{timeout:15000});
 await A.waitForTimeout(800);
 const autoStarted=await A.evaluate(()=>__TEST__.ROOM.playing);
 const btn='4 pessoas'; await start(A);
 const ids={H:0}; // id na sala -> índice da página
 for(let i=1;i<4;i++){ await P[i].waitForFunction(()=>__TEST__.ROOM.myId,null,{timeout:10000}); ids[await P[i].evaluate(()=>__TEST__.ROOM.myId)]=i; }
 const log=[]; const alive=new Set([0,1,2,3]);
 for(let m=1;m<=3;m++){
  await A.waitForFunction(mm=>__TEST__.ROOM.mid===mm&&__TEST__.ROOM.playing,m,{timeout:20000});
  await A.waitForTimeout(2500);
  const st=await A.evaluate(()=>({f:__TEST__.ROOM.fighters.slice(),tour:__TEST__.app.roomInfo&&__TEST__.app.roomInfo.tour}));
  const modes={}; for(const i of alive) modes[nicks[i]]=await P[i].evaluate(()=>__TEST__.app.mode);
  log.push({m,lutam:st.f.map(id=>nicks[ids[id]]),fase:st.tour&&st.tour.label,a_seguir:st.tour&&st.tour.next,apurados:st.tour&&st.tour.waiting,modes});
  const out=st.f.find(id=>id!=='H'); const k=ids[out]; alive.delete(k); await bs[k].close();
 }
 await A.waitForFunction(()=>/campeão/i.test(document.getElementById('status').textContent)||(__TEST__.app.roomInfo&&__TEST__.app.roomInfo.tour&&__TEST__.app.roomInfo.tour.champ),null,{timeout:20000});
 await A.waitForTimeout(300); const inLobby=await A.evaluate(()=>!document.getElementById('lobby').classList.contains('hidden'));
 const champ=await A.evaluate(()=>{ const t=__TEST__.app.roomInfo&&__TEST__.app.roomInfo.tour; if(t&&t.champ) return t.champ; const m=document.getElementById('status').textContent.match(/: (\S+) é o campeão|Campeão do torneio: (\S+)!/); return m&&(m[1]||m[2]); });
 console.log(JSON.stringify({autoStarted,log,champ,inLobby},null,1),errs);
 const fases=log.map(l=>l.fase).join(',');
 const ok=!autoStarted&&inLobby&&fases==='MEIAS-FINAIS,MEIAS-FINAIS,FINAL'&&champ==='Ana'&&log.every(l=>Object.values(l.modes).filter(x=>x==='spec').length===Object.keys(l.modes).length-2)&&!errs.length;
 console.log(ok?'torneio OK':'FALHOU'); for(const i of alive) await bs[i].close(); process.exit(ok?0:1);
})();
