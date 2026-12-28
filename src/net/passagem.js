// Passagem pelo Firebase (Realtime Database): plano B quando as redes não deixam ligar os dois diretamente.
// O anfitrião abre passagem/{sala}; quem não consegue ligar cria lá um lugar g/{id} e as mensagens vão por duas
// filas circulares: `a` (para o anfitrião) e `b` (para quem entrou). Cada lado só escreve na sua e ninguém tem de apagar.
// Por fora comporta-se como uma ligação do PeerJS (open, send, close, on), por isso o lobby e o rollback não notam a diferença.
import { passagemOn, realtime } from '../services/firebase.js';

const FILA=256, JUNTA_MS=25; // mensagens juntas de 25 em 25 ms: metade das escritas, pouco atraso a mais
export { passagemOn };
// logo a seguir a ligar, o Firebase pode ainda não ter recebido a sessão e recusa a primeira escrita: tenta outra vez
async function teima(f,sai=()=>false){ for(let i=0;;i++) try{ return await f(); }catch(e){ if(i>=5||sai()) throw e; await new Promise(r=>setTimeout(r,200+i*200)); } }

class PassConn{
 constructor(D,ref,sai,entra){ Object.assign(this,{D,ref,sai,open:false,morta:false,n:0,espera:[],to:null,prox:0,fora:{},L:{},offs:[]});
  const le=s=>this.le(s.val()), fim=()=>this.acabou();
  this.offs=[D.onChildAdded(D.child(ref,entra),le,fim),D.onChildChanged(D.child(ref,entra),le,fim)]; }
 on(k,f){ (this.L[k]=this.L[k]||[]).push(f); }
 emit(k,v){ for(const f of this.L[k]||[]) f(v); }
 abre(){ if(this.open||this.morta) return; this.open=true; this.emit('open'); }
 send(m){ if(this.morta) return; this.espera.push(m); if(!this.to) this.to=setTimeout(()=>this.manda(),JUNTA_MS); }
 manda(){ clearTimeout(this.to); this.to=null; if(!this.espera.length||this.morta) return; const n=this.n++, v=JSON.stringify([n,...this.espera]); this.espera=[];
  this.D.set(this.D.child(this.ref,this.sai+'/'+n%FILA),v).catch(()=>this.acabou()); }
 le(v){ if(this.morta) return; let m; try{ m=JSON.parse(v); }catch(e){ return; } if(!(m[0]>=this.prox)) return; this.fora[m[0]]=m;
  while((m=this.fora[this.prox])){ delete this.fora[this.prox++]; this.abre(); for(const x of m.slice(1)) if(!this.morta) this.emit('data',x); } }
 // o outro lado saiu (ou caiu)
 acabou(){ if(this.morta) return; const era=this.open; this.morta=true; this.open=false; clearTimeout(this.to); for(const f of this.offs) f(); if(era) this.emit('close'); }
 // saio eu: manda o que falta e apaga o lugar
 close(){ if(this.morta) return; this.manda(); this.D.remove(this.ref).catch(()=>{}); this.acabou(); }
}

// Anfitrião: fica à espera de quem não consegue ligar diretamente. Devolve a função que fecha tudo.
export function passHost(sala,cb){
 let fechado=false, limpa=()=>{}, fecha=()=>{};
 if(passagemOn) (async()=>{ const {D,db,uid}=await realtime(); if(fechado) return;
  const ref=D.ref(db,'passagem/'+sala), C={}; let offs=[];
  limpa=()=>{ for(const f of offs) f(); offs=[]; for(const k in C){ const c=C[k]; delete C[k]; c.acabou(); } };
  // sempre que a ligação ao Firebase (re)começa, a sala é aberta de novo: ao cair, o servidor apagou-a
  let vez=0; const off=D.onValue(D.ref(db,'.info/connected'),async s=>{ const eu=++vez; limpa(); if(!s.val()) return;
   try{ await teima(()=>D.set(ref,{h:uid()}),()=>fechado||eu!==vez); await D.onDisconnect(ref).remove(); }catch(e){ console.warn('passagem',e.code||e); return; }
   if(fechado||eu!==vez) return; const g=D.child(ref,'g');
   offs=[D.onChildAdded(g,s=>{ const c=C[s.key]=new PassConn(D,D.child(g,s.key),'b','a'); cb(c); c.abre(); },()=>{}),
    D.onChildRemoved(g,s=>{ const c=C[s.key]; delete C[s.key]; if(c) c.acabou(); })]; });
  fecha=()=>{ off(); for(const k in C) C[k].manda(); D.onDisconnect(ref).cancel().catch(()=>{}); D.remove(ref).catch(()=>{}); limpa(); };
  if(fechado) fecha();
 })().catch(e=>console.warn('passagem',e.code||e));
 return ()=>{ if(!fechado){ fechado=true; fecha(); } };
}

// Quem entra: a ligação abre quando o anfitrião responder. Falha se a sala não estiver lá.
export async function passJoin(sala){
 const {D,db,uid}=await realtime(), g=D.push(D.ref(db,'passagem/'+sala+'/g'));
 await teima(()=>D.set(g,{u:uid()})); await D.onDisconnect(g).remove();
 const c=new PassConn(D,g,'a','b');
 c.offs.push(D.onValue(D.child(g,'u'),s=>{ if(!s.exists()) c.acabou(); },()=>c.acabou()));
 return c;
}
