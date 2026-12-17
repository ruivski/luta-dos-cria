// Torneio rápido com 4: A cria a sala em modo torneio, B, C e D entram, A carrega em "Começar torneio".
// Cada combate acaba quando um dos lutadores (que não o anfitrião) sai: o outro passa. No fim há campeão.
import { chromium } from 'playwright'; import path from 'path'; import { fileURLToPath } from 'url';
const LAUNCH=process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{};
const __dirname=path.dirname(fileURLToPath(import.meta.url));
(async()=>{
 const nicks=['Ana','Bruno','Carla','Duarte'];
 const bs=await Promise.all(nicks.map(()=>chromium.launch(LAUNCH)));
 const url='file://'+path.resolve(__dirname,'..','dist-single','index.html')+'?peerhost=127.0.0.1&peerport=9000';
 const P=await Promise.all(bs.map(b=>b.newPage())); const [A]=P;
 const errs=[];
 for(const [i,p] of P.entries()){ p.on('pageerror',e=>errs.push(nicks[i]+': '+e.message)); await p.addInitScript(([n,f])=>{ localStorage.setItem('ldc.tutorialVisto','1'); localStorage.setItem('ldc.alcunha',n); localStorage.setItem('ldc.formato',f); },[nicks[i],i?'rei':'torneio']); }
 for(const p of P) await p.goto(url);
 for(const p of P) await p.evaluate(()=>__TEST__.setNetIn((G,me)=>__TEST__.cpuInput(G,me,2)));
 await A.click('#bHost'); await A.waitForFunction(()=>/Código: (\w{4})/.test(document.getElementById('status').textContent),null,{timeout:15000});
 const code=(await A.textContent('#status')).match(/Código: (\w{4})/)[1];
 for(const p of P.slice(1)){ await p.fill('#code',code); await p.click('#bJoin'); await p.waitForFunction(()=>/Ligado|Sala/.test(document.getElementById('status').textContent),null,{timeout:15000}); }
 await A.waitForFunction(()=>__TEST__.ROOM.members.length===4,null,{timeout:15000});
 await A.waitForTimeout(800);
 const autoStarted=await A.evaluate(()=>__TEST__.ROOM.playing);
 const btn=await A.textContent('#bTour'); await A.click('#bTour');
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
 await A.waitForFunction(()=>__TEST__.app.roomInfo&&__TEST__.app.roomInfo.tour&&__TEST__.app.roomInfo.tour.champ,null,{timeout:20000}).catch(async e=>{ console.log(JSON.stringify(log), await A.evaluate(()=>JSON.stringify({R:__TEST__.ROOM,ri:__TEST__.app.roomInfo,mode:__TEST__.app.mode,scr:__TEST__.G&&__TEST__.G.screen}))); throw e; });
 const champ=await A.evaluate(()=>__TEST__.app.roomInfo.tour.champ);
 console.log(JSON.stringify({autoStarted,btn,log,champ},null,1),errs);
 const fases=log.map(l=>l.fase).join(',');
 const ok=!autoStarted&&/4 pessoas/.test(btn)&&fases==='MEIAS-FINAIS,MEIAS-FINAIS,FINAL'&&champ==='Ana'&&log.every(l=>Object.values(l.modes).filter(x=>x==='spec').length===Object.keys(l.modes).length-2)&&!errs.length;
 console.log(ok?'torneio OK':'FALHOU'); for(const i of alive) await bs[i].close(); process.exit(ok?0:1);
})();
