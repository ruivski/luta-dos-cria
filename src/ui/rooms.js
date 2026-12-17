// Lista de salas públicas no menu ("Salas abertas"): só no site (precisa do Firestore).
// Atualiza de 6 em 6 s enquanto o menu está à vista; clicar numa sala entra com o código dela.
import { app } from '../app/state.js';
import { ROOM, openRooms } from '../net/lobby.js';
import { accountsEnabled } from '../services/firebase.js';

const el=document.getElementById('rooms'), menu=document.getElementById('menu');
const FMT={rei:'Rei da mesa',torneio:'Torneio',duplas:'Duplas'};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let busy=false;
async function refresh(){
 if(!el||busy) return;
 const visible=!menu.classList.contains('hidden')&&!ROOM.on&&!app.G;
 if(!visible) return;
 busy=true;
 try{
  const L=(await openRooms()).slice(0,4);
  el.hidden=!L.length;
  el.innerHTML=L.length?'<span class="rlbl">SALAS ABERTAS</span>'+L.map(r=>'<button class="room" data-code="'+esc(r.code)+'" title="Entrar na sala '+esc(r.code)+'"><b>'+esc(r.n)+'</b><small>'+(FMT[r.fmt]||'')+' · '+(r.c|0)+'/'+(r.m|0)+(r.p?' · a jogar':'')+'</small></button>').join(''):'';
 }catch(e){ el.hidden=true; }
 busy=false;
}
el&&el.addEventListener('click',e=>{ const b=e.target.closest('button.room'); if(!b) return;
 document.getElementById('code').value=b.dataset.code; document.getElementById('bJoin').click(); });
export function initRooms(){ if(!accountsEnabled||!el) return; refresh(); setInterval(refresh,6000); }
