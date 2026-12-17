// Ajudas para os testes online com lobby: criar sala, entrar, marcar pronto e começar.
export async function hostRoom(A,cfg){ await A.click('#bHost'); await A.waitForSelector('.lcode b',{timeout:15000});
 if(cfg) await A.evaluate(c=>{ for(const k in c) __TEST__.app.roomApi.setCfg(k,c[k]); },cfg);
 return (await A.textContent('.lcode b')).trim(); }
export async function joinRoom(p,code,ready=true){ await p.fill('#code',code); await p.click('#bJoin'); await p.waitForSelector('#lReady',{timeout:15000}); if(ready) await p.click('#lReady'); }
export async function start(A){ await A.waitForFunction(()=>{ const b=document.getElementById('lStart'); return b&&!b.classList.contains('off'); },null,{timeout:15000}); await A.click('#lStart'); }
export function initPage(p,nick,errs,extra){ p.on('pageerror',e=>errs.push(nick+': '+e.message));
 return p.addInitScript(([n,x])=>{ localStorage.setItem('ldc.tutorialVisto','1'); localStorage.setItem('ldc.alcunha',n); localStorage.removeItem('ldc.salaCfg'); for(const k in (x||{})) localStorage.setItem(k,x[k]); },[nick,extra||null]); }
