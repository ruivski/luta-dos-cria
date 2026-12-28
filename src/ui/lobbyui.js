// Lobby da sala online (opção C): cartões dos jogadores em linha, barra com as regras e botões em baixo.
// Só desenha; as ações vêm de lobby.js (api) para não haver imports circulares.
import { app } from '../app/state.js';
import { touch } from '../input/touch.js';
import { CHARS } from '../game/characters.js';

const el=document.getElementById('lobby'), menuEl=document.getElementById('menu');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const FMT_TXT={rei:'Rei da mesa',torneio:'Torneio',duplas:'Duplas'};
const FMT_SUB={rei:'quem ganha fica',torneio:'eliminatórias',duplas:'2 contra 2, troca no K.O.'};
const MAP_TXT={rua:'Rua à noite',escola:'Sala de aula',parque:'Parque de dia',sorte:'À sorte'};
const FT_TXT={1:'Uma ronda',2:'Melhor de 3',3:'Melhor de 5'};
const RT_TXT={0:'Sem tempo',3600:'60 s',5940:'99 s'};
const ORD={pub:[1,0],fmt:['rei','torneio','duplas'],team:[0,1],map:['rua','escola','parque','sorte'],ft:[1,2,3],rt:[3600,5940,0]};
let api=null, R=null, copied=-1e9;

export function renderLobby(room,a){
 R=room; api=a||api;
 const show=!!(R.on&&!app.G&&R.myId);
 el.classList.toggle('hidden',!show); menuEl.classList.toggle('lobby-on',show);
 if(!show) return;
 const c=R.cfg, me=R.myId, host=R.host, duo=c.fmt==='duplas', M=R.members;
 const S=duo?api.sides():null;
 // cartões
 let cards='';
 const order=duo?[...S[0],...S[1]]:M;
 for(const id of order){
  const t=duo?(R.team[id]===1?1:0):-1, mine=id===me, pk=(R.pick[id]&&R.pick[id].length?R.pick[id]:[0,1]);
  const lone=duo&&S[t].length===1, two=lone||(!duo&&c.team);
  let lab=duo?(t?'AZUL':'VERMELHA')+' · '+(lone?'1.º e 2.º':(S[t].indexOf(id)+1)+'.º'):(id==='H'?'ANFITRIÃO':'JOGADOR');
  // lutador de corpo inteiro (desenhado e animado pelo render, ver drawLobbyFigs)
  const face=(k,j)=>'<canvas class="lfig" width="220" height="330" data-c="'+(k|0)+'" data-f="'+(t===1?-1:1)+'" data-j="'+(j|0)+'" aria-label="'+esc(CHARS[k].name)+'"></canvas>';
  const picker=(k,i)=>mine?'<div class="lpick"><button class="larr" data-pick="'+i+'" data-d="-1" aria-label="Lutador anterior">‹</button><span>'+esc(CHARS[k].name)+'</span><button class="larr" data-pick="'+i+'" data-d="1" aria-label="Lutador seguinte">›</button></div>':'<div class="lpick"><span>'+esc(CHARS[k].name)+'</span></div>';
  const faces=two?'<div class="lfaces two">'+face(pk[0],0)+face(pk[1]===undefined?(pk[0]+1)%CHARS.length:pk[1],1)+'</div>':'<div class="lfaces">'+face(pk[0])+'</div>';
  const picks=two?picker(pk[0],0)+picker(pk[1]===undefined?(pk[0]+1)%CHARS.length:pk[1],1):picker(pk[0],0);
  const st=id==='H'?'<span class="ltag host">ANFITRIÃO</span>':R.ready[id]?'<span class="ltag ok">PRONTO</span>':'<span class="ltag wait">AINDA NÃO</span>';
  let tools='';
  if(host&&id!=='H') tools+='<button class="link" data-kick="'+esc(id)+'">expulsar</button>';
  if(duo&&(host||mine)) tools+='<button class="link" data-swap="'+esc(id)+'">trocar de equipa</button>';
  cards+='<div class="lcard'+(duo?(t?' blue':' red'):'')+(mine?' me':'')+'"><span class="lteam">'+lab+'</span>'+faces+'<b>'+esc(R.names[id]||'?')+(id==='H'?' <span class="crown">♛</span>':'')+(mine?' <small>(tu)</small>':'')+'</b>'+picks+st+(tools?'<div class="ltools">'+tools+'</div>':'')+'</div>';
 }
 const free=Math.max(0,c.max-M.length);
 const cnt=duo?[S[0].length,S[1].length]:null;
 for(let i=0;i<free;i++){ let lab='LIVRE'; if(duo){ const t=cnt[0]<=cnt[1]?0:1; cnt[t]++; lab=(t?'AZUL':'VERMELHA')+' · LIVRE'; }
  cards+='<div class="lcard empty"><span class="lteam">'+lab+'</span><div class="lfaces"><div class="lface"></div></div><b>à espera...</b><div class="lpick"><span>manda o código</span></div></div>'; }
 // regras
 const opt=(k,label,val,txt,sub)=>'<div class="lset"><span>'+label+'</span>'+(host?'<button class="larr" data-cfg="'+k+'" data-d="-1" aria-label="Anterior">‹</button>':'')+'<b>'+esc(txt)+'</b>'+(host?'<button class="larr" data-cfg="'+k+'" data-d="1" aria-label="Seguinte">›</button>':'')+(sub?'<small>'+sub+'</small>':'')+'</div>';
 let sets=opt('fmt','FORMATO',c.fmt,FMT_TXT[c.fmt],FMT_SUB[c.fmt]);
 sets+=opt('max','PESSOAS',c.max,String(c.max),duo?'máx. 4':'');
 sets+=duo?'<div class="lset"><span>MODO</span><b>1 lutador cada</b><small>sozinho joga os 2</small></div>':opt('team','MODO',c.team,c.team?'Dupla':'Normal',c.team?'2 lutadores cada':'1 lutador cada');
 sets+=opt('map','MAPA',c.map,MAP_TXT[c.map],'');
 sets+=(duo||c.team)?'<div class="lset"><span>RONDAS</span><b>Até cair a equipa</b></div>':opt('ft','RONDAS',c.ft,FT_TXT[c.ft],'');
 sets+=opt('rt','TEMPO',c.rt,RT_TXT[c.rt]||'99 s','por ronda');
 sets+=opt('pub','SALA',c.pub,c.pub?'Pública':'Privada',c.pub?'aparece na lista':'só com o código');
 // botões
 const prob=api.problem();
 let right='';
 if(host) right='<span class="lnote">'+esc(prob||'Tudo pronto!')+'</span><button class="btn lbig'+(prob?' off':'')+'" id="lStart"'+(prob?' aria-disabled="true"':'')+'>COMEÇAR</button>';
 else right='<span class="lnote">'+(R.ready[me]?'À espera que o anfitrião comece.':'Marca quando estiveres pronto.')+'</span><button class="btn lbig'+(R.ready[me]?' alt':'')+'" id="lReady">'+(R.ready[me]?'AFINAL NÃO':'ESTOU PRONTO')+'</button>';
 el.innerHTML='<div class="lhead"><div class="ltitle">SALA<span>LOBBY</span></div><div class="lcode"><small>CÓDIGO</small><b>'+esc(R.code)+'</b></div></div>'
  +'<div class="lcards">'+cards+'</div>'
  +'<div class="lsets'+(host?'':' ro')+'">'+sets+'</div>'
  +(host?'':'<div class="lro">Só o anfitrião muda as regras.</div>')
  +'<div class="lbottom"><button class="btn alt" id="lCopy">'+(performance.now()-copied<2500?'Convite copiado!':(touch.on&&navigator.share?'Convidar':'Copiar convite'))+'</button><button class="btn alt" id="lLeave">Sair da sala</button><span class="lsp"></span>'+right+'</div>';
}
function cycle(k,d){ const c=R.cfg; if(k==='max'){ const hi=c.fmt==='duplas'?4:5; let v=c.max+d; if(v>hi) v=2; if(v<2) v=hi; api.setCfg('max',v); return; }
 const L=ORD[k]; const i=L.indexOf(c[k]); api.setCfg(k,L[(i+d+L.length)%L.length]); }
el.addEventListener('click',e=>{
 const b=e.target.closest('button'); if(!b||!api||!R) return;
 if(b.dataset.cfg){ cycle(b.dataset.cfg,+b.dataset.d); return; }
 if(b.dataset.pick!==undefined){ const i=+b.dataset.pick, p=(R.pick[R.myId]||[0,1]).slice(); if(p.length<2) p.push((p[0]+1)%CHARS.length); p[i]=(p[i]+(+b.dataset.d)+CHARS.length)%CHARS.length; api.pick(p); return; }
 if(b.dataset.kick){ api.kick(b.dataset.kick); return; }
 if(b.dataset.swap){ const id=b.dataset.swap; api.team(id,R.team[id]===1?0:1); return; }
 if(b.id==='lStart'){ api.start(); return; }
 if(b.id==='lReady'){ api.ready(!R.ready[R.myId]); return; }
 if(b.id==='lLeave'){ api.leave(); return; }
 if(b.id==='lCopy'){ api.copy().then(ok=>{ if(!ok) return; copied=performance.now(); renderLobby(R); setTimeout(()=>renderLobby(R),2600); },()=>{}); return; }
});
