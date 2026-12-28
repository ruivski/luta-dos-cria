// Passo principal da simulação: seleção, VS, rondas, combate e projécteis. Determinístico (online).
import { CHARS } from './characters.js';
import { applyHit } from './combat.js';
import { ACTIONABLE, B, HITSTOP, MAXD, PUSHW, SEL_COLS, SW, WALL } from './constants.js';
import { resolveThrows, toIdle, updFighter } from './fighter.js';
import { hitBox, hurts, ov } from './hitboxes.js';
import { dirOf, startMove, wantMove } from './input.js';
import { NORMALS, SPECIALS, isSpecial, moveOf } from './moves.js';
import { ev, newGame, rnd, startRound } from './state.js';

// ---------- passo principal ----------
export function recordInput(f,k,G){
 const pr=k&~f.pk; f.pk=k; f.k=k;
 if(pr&B.G){ f.gprev=f.gpt; f.gpt=0; } else f.gpt=Math.min(99,f.gpt+1);
 // guarda: desce devagar enquanto estás a defender (sem nunca partir só por isso: pára nos 25)
 // e só recupera quando largas a defesa ~1 s. Assim ficar sempre a defender deixa de ser seguro.
 if(f.st==='shield'||f.st==='guard'){ if(f.gm>25) f.gm=Math.max(25,f.gm-0.12); }
 else if(G.fr-f.blkT>60&&f.gm<100) f.gm=Math.min(100,f.gm+0.75);
 const d=dirOf(k,f.f);
 if(f.stop>0||G.freeze>0){ // durante o hitstop o buffer não envelhece (dá para cancelar com calma)
  if(f.h[f.h.length-1]!==d){ f.h.push(d); f.h.shift(); }
  f.pb[f.pb.length-1]|=pr; return; }
 f.h.push(d); f.h.shift();
 f.pb.push(pr); f.pb.shift();
}
export function step(G,inp){
 G.ev=[]; G.fr++;
 const pressed=[inp[0]&~G.pi[0], inp[1]&~G.pi[1]];
 G.pi=[inp[0],inp[1]];
 if(G.screen==='select'){
  // Escolha estilo "cada um no seu lado": mexe o cursor, soco escolhe (2x no modo dupla), pontapé desfaz.
  // Quando os dois estão prontos, o jogador 1 (ou quem criou a sala online) carrega no soco para COMEÇAR.
  const auto=G.mode==='cpu'||G.mode==='train', need=G.team?2:1;
  for(let i=0;i<2;i++){
   const s=G.sel[i]; if(auto&&i===1) continue;
   if(pressed[i]&B.K){ if(s.t.length){ s.t.pop(); s.ok=0; ev(G,{k:'ui'}); } continue; }
   if(s.ok) continue;
   if(pressed[i]&B.L){ s.i=(s.i+CHARS.length-1)%CHARS.length; ev(G,{k:'ui'}); }
   if(pressed[i]&B.R){ s.i=(s.i+1)%CHARS.length; ev(G,{k:'ui'}); }
   if(pressed[i]&(B.U|B.D)){ s.i=(s.i+SEL_COLS)%CHARS.length; ev(G,{k:'ui'}); } // grelha 4x2
   if(pressed[i]&(B.P|B.ENT)&&!s.t.includes(s.i)){ s.t.push(s.i); ev(G,{k:'pick',c:s.i,i});
    if(s.t.length>=need){ s.ok=1; G.pt=0; } else s.i=(s.i+1)%CHARS.length; }
  }
  // contra o computador: depois de escolheres, sorteio do adversário
  if(auto){ const s=G.sel[1];
   if(G.sel[0].ok&&!s.ok){ G.roll=(G.roll||0)+1; const iv=2+Math.floor(G.roll/14);
    if(G.roll%iv===0){ s.i=(s.i+1)%CHARS.length; ev(G,{k:'tick'}); }
    if(G.roll>=90){ s.i=Math.floor(rnd(G)*CHARS.length); s.t=[s.i]; if(G.team) s.t.push((s.i+1+Math.floor(rnd(G)*(CHARS.length-1)))%CHARS.length);
     s.ok=1; G.pt=0; ev(G,{k:'pick',c:s.i,i:1}); } }
   if(!G.sel[0].ok){ G.roll=0; s.ok=0; s.t=[]; } }
  if(G.sel[0].ok&&G.sel[1].ok){ G.pt++;
   if(G.pt>20&&(pressed[0]&(B.P|B.ENT))){ G.screen='vs'; G.pt=0; ev(G,{k:'vs'}); } }
  else G.pt=0;
  return;
 }
 if(G.screen==='vs'){ G.pt++; if(G.pt>170||(G.pt>45&&((pressed[0]|pressed[1])&(B.P|B.K|B.ENT)))){ G.screen='fight'; G.round=1; G.p=[]; startRound(G); } return; }
 if(G.screen==='over'){ G.pt++;
  if(G.pt>100&&!G.queue){
   // online os dois votam (soco = desforra, pontapé = escolher outros); nos outros modos basta um
   G.rm=G.rm||[0,0]; // (newGame volta a pôr [0,0]: antes ficava o voto antigo e a 2.ª desforra começava sozinha)
   for(let i=0;i<2;i++){ if(pressed[i]&(B.P|B.ENT)) G.rm[i]=1; else if(pressed[i]&B.K) G.rm[i]=2; }
   const online=G.mode==='online', go=online?(G.rm[0]&&G.rm[1]):(G.rm[0]||G.rm[1]);
   if(go){ const same=online?(G.rm[0]===1&&G.rm[1]===1):(G.rm[0]||G.rm[1])===1;
    const m=G.mode, s=G.rng, sel=G.sel, sc=G.score, tm=G.team; Object.assign(G,newGame(m,s,{team:tm,ft:G.ft,rt:G.rt,ctl:G.ctl})); G.score=sc;
    G.sel=[0,1].map(k=>({i:sel[k].i,ok:same?1:0,t:same?sel[k].t:[]})); if(same){ G.screen='vs'; G.pt=0; ev(G,{k:'vs'}); } }
  }
  return; }
 // ---- combate ----
 G.pt++;
 const [a,b]=G.p;
 for(let i=0;i<2;i++) recordInput(G.p[i], G.phase==='fight'?inp[i]:0, G);
 if(G.phase==='intro'){
  if(G.pt===1){ G.msg=G.train?'TREINO':G.team?'COMBATE '+G.round:'RONDA '+G.round; G.msgT=G.fr; ev(G,{k:'announce',s:G.train?'Treino':'Ronda '+G.round}); }
  if(G.pt===70){ G.msg='LUTEM!'; G.msgT=G.fr; ev(G,{k:'announce',s:'Lutem!'}); ev(G,{k:'go'}); }
  if(G.pt>=100){ G.phase='fight'; G.msg=''; toIdle(a); toIdle(b); }
 } else if(G.phase==='fight'){
  if(G.freeze===0&&!G.train&&G.timer>0&&G.rt!==0) G.timer--;
  if((a.hp<=0||b.hp<=0||(G.timer<=0&&G.rt!==0))&&!G.train){
   G.phase='ko'; G.pt=0;
   const w=a.hp===b.hp?-1:(a.hp>b.hp?0:1); G.rw=w;
   if(w>=0) G.p[w].wins++;
   G.msg=G.timer<=0&&a.hp>0&&b.hp>0?'TEMPO!':'K.O.'; G.msgT=G.fr; G.msg2='';
   if(w>=0&&G.p[1-w].hp<=0) G.slow=70;
   // mensagens de vitória (só texto, sem voz)
   const tags=[]; if(w>=0){ const wf=G.p[w], ko=G.p[1-w].hp<=0;
    if(wf.hp>=1000) tags.push('PERFEITO!'); else if(wf.hp>=850) tags.push('ESMAGADOR!');
    if(wf.hp<=100) tags.push('À JUSTA!'); else if((wf.lo===undefined?wf.hp:wf.lo)<=250) tags.push('REVIRAVOLTA!');
    if(ko&&G.kosu) tags.push('K.O. COM SUPER!');
    if(ko&&G.timer<=180) tags.push('NO ÚLTIMO SEGUNDO!'); }
   ev(G,{k:'ko',s:G.msg==='K.O.'?'K.O.':'Tempo!',perfect:w>=0&&G.p[w].hp>=1000,tags:tags.slice(0,2)});
  }
 } else if(G.phase==='ko'){
  if(G.pt===110&&G.rw>=0){ const wf=G.p[G.rw]; if(wf.st!=='ko'){ wf.st='win'; wf.t=0; wf.vx=0; } G.msg=CHARS[wf.c].name+' GANHA'; G.msgT=G.fr; G.msg2='"'+CHARS[wf.c].win+'"'; ev(G,{k:'announce',s:CHARS[wf.c].name.charAt(0)+CHARS[wf.c].name.slice(1).toLowerCase()+' ganha'}); }
  if(G.pt===110&&G.rw<0){ G.msg='EMPATE'; G.msgT=G.fr; }
  if(G.pt>=250){
   if(G.team){
    // modo dupla: quem perdeu a ronda passa ao lutador seguinte; quem ganhou fica com a vida que tinha (+10%)
    // empate com os dois já no último lutador: ninguém ganha, repete-se o combate (como as rondas empatadas no 1 contra 1)
    const again=G.rw<0&&G.di[0]>=1&&G.di[1]>=1; if(again) G.carry=[null,null];
    else for(let i=0;i<2;i++){ const lost=G.rw<0||G.rw===1-i; G.carry[i]=lost?null:{hp:Math.min(1000,G.p[i].hp+100),meter:G.p[i].meter}; if(lost) G.di[i]++; }
    if(G.di[0]>=2||G.di[1]>=2){ G.screen='over'; G.pt=0; G.champ=G.di[0]>=2?1:0; G.score[G.champ]++; ev(G,{k:'champ'}); }
    else { G.round++; startRound(G); if(!again) ev(G,{k:'tagin'}); }
   }
   else if(a.wins>=(G.ft||2)||b.wins>=(G.ft||2)){ G.screen='over'; G.pt=0; G.champ=a.wins>=(G.ft||2)?0:1; G.score[G.champ]++; ev(G,{k:'champ'}); }
   else { G.round++; startRound(G); }
  }
 }
 if(G.freeze>0){ G.freeze--; return; }
 if(G.slow>0){ G.slow--; if(G.slow%3!==0) return; }
 for(let i=0;i<2;i++) updFighter(G,G.p[i],G.p[1-i],i);
 resolveThrows(G);
 // empurrão entre corpos
 const dx=b.x-a.x, ay=-a.y, by=-b.y;
 const passing=f=>(f.st==='roll'&&f.t<=16)||f.st==='atk'&&moveOf(f.c,f.mv).pass&&f.t>=moveOf(f.c,f.mv).s-3&&f.t<moveOf(f.c,f.mv).s+moveOf(f.c,f.mv).a;
 const bodyOK=!passing(a)&&!passing(b)&&a.st!=='ko'&&b.st!=='ko'&&a.st!=='kd'&&b.st!=='kd'&&a.st!=='thrown'&&b.st!=='thrown';
 if(bodyOK&&Math.abs(dx)<PUSHW*2&&Math.abs(ay-by)<150){
  const ov2=PUSHW*2-Math.abs(dx); const s=dx>0?1:dx<0?-1:(a.f>0?1:-1);
  let ma=ov2/2, mb=ov2/2;
  if(a.x-s*ma<WALL||a.x-s*ma>SW-WALL){ mb=ov2; ma=0; }
  if(b.x+s*mb<WALL||b.x+s*mb>SW-WALL){ ma=ov2; mb=0; }
  a.x-=s*ma; b.x+=s*mb;
 }
 // distância máxima (ecrã)
 if(b.x-a.x>MAXD||a.x-b.x>MAXD){
  const s=b.x>a.x?1:-1; const mid=(a.x+b.x)/2;
  const am=Math.abs(a.vx+a.pv)>Math.abs(b.vx+b.pv);
  if(am) a.x=b.x-s*MAXD; else b.x=a.x+s*MAXD;
  void mid;
 }
 for(const f of G.p){ if(f.x<WALL) f.x=WALL; if(f.x>SW-WALL) f.x=SW-WALL; }
 // golpes corpo-a-corpo (simultâneos -> trocas)
 const hits=[];
 for(let i=0;i<2;i++){
  const at=G.p[i], df=G.p[1-i]; const hb=hitBox(at); if(!hb) continue;
  if(df.st==='jug'&&df.jug>=4) continue;
  if(df.st==='ko') continue;
  const hu=hurts(df); if(hu.some(h=>ov(hb,h))) hits.push([at,df,moveOf(at.c,at.mv)]);
 }
 for(const [at,df,m] of hits){
  const r=applyHit(G,at,df,m,at.f,false);
  at.hitN++; at.lastHitT=at.t; at.contact=1; at.cw=r==='hit'?16:12;
  G.fa={a:G.p.indexOf(at),af:-1,df:-1,f0:G.fr};
 }
 // cancelamentos (depois de contacto)
 for(let i=0;i<2;i++){
  const f=G.p[i], o=G.p[1-i];
  if(f.st!=='atk'||f.stop>0) continue;
  const cur=moveOf(f.c,f.mv);
  if(!f.contact&&!(cur.cn==='su'&&f.mv!=='SU'&&isSpecial(f.mv))) continue;
  if(f.contact&&f.cw<=0) continue;
  const allow=id=>{
   if(id==='TH') return false;
   if(cur.ch&&cur.ch.indexOf(id)>=0&&f.contact) return true;
   if(cur.cn==='sp'&&isSpecial(id)&&f.contact) return true;
   if(cur.cn==='su'&&id==='SU'&&(f.contact||isSpecial(f.mv))) return true;
   return false;
  };
  const w=wantMove(G,f,o,allow);
  if(w){ startMove(G,f,o,w); }
 }
 // projécteis
 for(const p of G.pr){
  if(p.stop>0){ p.stop--; continue; }
  p.t++; p.vy+=p.ay; p.x+=p.vx; p.y+=p.vy;
  if(p.y>-p.h/2){ p.y=-p.h/2; if(p.bounce&&p.vy>1.5){ p.vy=-p.vy*0.62; } else if(p.fall){ p.dead=1; ev(G,{k:'land',x:p.x}); } else p.vy=0; }
 }
 for(let i=0;i<G.pr.length;i++) for(let j=i+1;j<G.pr.length;j++){
  const p=G.pr[i], q=G.pr[j]; if(p.o===q.o||p.dead||q.dead) continue;
  if(ov(pbox(p),pbox(q))){ const m=Math.min(p.dur,q.dur); p.dur-=m; q.dur-=m; if(p.dur<=0) p.dead=1; if(q.dur<=0) q.dead=1; ev(G,{k:'clash',x:(p.x+q.x)/2,y:(p.y+q.y)/2}); }
 }
 for(const p of G.pr){
  if(p.dead||p.stop>0) continue;
  const d=G.p[1-p.o]; if(d.st==='ko'||(d.st==='jug'&&d.jug>=4)) continue;
  if(hurts(d).some(h=>ov(pbox(p),h))){
   const at=G.p[p.o]; const savedSc=at.sc; at.sc=p.sc;
   const r=applyHit(G,at,d,p.m,p.vx>0?1:-1,true); at.sc=savedSc;
   p.stop=r==='hit'?HITSTOP[p.m.lv||0]:4; p.hits--; if(p.hits<=0) p.dead=1; // cada projéctil só acerta uma vez
   if(p.k==='cup') ev(G,{k:'splash',x:p.x,y:p.y});
   G.fa={a:p.o,af:-1,df:-1,f0:G.fr};
  }
 }
 G.pr=G.pr.filter(p=>!p.dead&&p.x>-400&&p.x<SW+400&&p.t<240);
 // vantagem de frames (treino)
 if(G.fa){
  const fa=G.fa, at=G.p[fa.a], df=G.p[1-fa.a];
  if(fa.af<0&&ACTIONABLE[at.st]) fa.af=G.fr; if(fa.df<0&&ACTIONABLE[df.st]) fa.df=G.fr;
  if(fa.af>=0&&fa.df>=0){ G.adv={v:fa.df-fa.af,a:fa.a,fr:G.fr}; G.fa=null; }
  else if(G.fr-fa.f0>180) G.fa=null;
 }
 // treino: repor vida
 if(G.train){
  for(const f of G.p){ if(ACTIONABLE[f.st]&&f.t>50&&f.hp<1000){ f.hp=1000; } if(f.meter<200&&ACTIONABLE[f.st]&&f.t>50) f.meter=200; }
 }
 for(const f of G.p){ if(f.combo===0&&f.rhp>f.hp){ f.rhp=Math.max(f.hp,f.rhp-6); } if(f.rhp<f.hp) f.rhp=f.hp; }
}
export function pbox(p){ return [p.x-p.w/2,p.y-p.h/2,p.x+p.w/2,p.y+p.h/2]; }

