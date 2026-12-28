// Segurança do online: mensagens de um PC com o jogo alterado não podem passar pela validação (src/net/validate.js),
// e as mensagens a sério (incluindo a foto de um combate a meio) têm de passar sem mudar nada.
import assert from 'assert';
import { fixCfg, fromGuest, fromHost } from '../src/net/validate.js';
import { CHARS } from '../src/game/characters.js';
import { newGame, sideInputs } from '../src/game/state.js';
import { step } from '../src/game/step.js';

const XSS='"><img src=x onerror=alert(1)>', wire=o=>JSON.parse(JSON.stringify(o));
const semHtml=(o,onde)=>assert(!/[<>]/.test(JSON.stringify(o)),'passou HTML em '+onde+': '+JSON.stringify(o));
const room={t:'room',members:['H','g1'],names:{H:'Ana',g1:'Bruno'},queue:[],fighters:null,playing:false,tour:null,cfg:{fmt:'rei',max:5,team:0,map:'rua',ft:2,rt:5940,pub:1},ready:{g1:true},team:{H:0,g1:1},pick:{H:[0,1],g1:[2,3]}};
const match={t:'match',mid:3,seed:77,delay:2,team:0,ft:2,rt:5940,map:'rua',slots:['H','g1'],ctl:[[0],[1]],presel:[0,2],picks:[[0],[2]],queue:0,names:room.names,queueList:[],tour:null};

// 1) o que é a sério passa igual
assert.deepStrictEqual(fromHost(wire(room)),room);
assert.deepStrictEqual(fromHost(wire(match)),{...match,duo:0});
const inp={t:'in',mid:3,slot:1,side:1,s:40,k:[0,17,512],ack:[39,41],adv:1,ts:12.5};
assert.deepStrictEqual(fromGuest(wire(inp)),inp); assert.deepStrictEqual(fromHost(wire(inp)),inp);
assert(fromHost(wire({...match,slots:['H','g1','g2','g3'],ctl:[[0,1],[2,3]],duo:1,team:1,picks:[[0,1],[2,3]],presel:undefined})));
const tour={label:'FINAL',champ:null,n:1,next:['Ana x Bruno'],waiting:['Carla']};
assert.deepStrictEqual(fromHost(wire({...room,tour})).tour,tour);

// 2) HTML em qualquer campo de texto, número ou id não chega ao lobby
for(const k of Object.keys(room)) if(k!=='t'){ const r=fromHost(wire({...room,[k]:XSS})); if(r) semHtml(r,'room.'+k); }
for(const k of Object.keys(room.cfg)) semHtml(fromHost(wire({...room,cfg:{...room.cfg,[k]:XSS}})),'cfg.'+k);
for(const k of ['members','queue','fighters']) assert.deepStrictEqual(fromHost(wire({...room,[k]:[XSS,'H']}))[k],['H']);
for(const k of ['names','ready','team','pick']) semHtml(fromHost(wire({...room,[k]:{[XSS]:XSS,g1:XSS}})),k);
for(const k of Object.keys(tour)) semHtml(fromHost(wire({...room,tour:{...tour,[k]:[XSS]}})),'tour.'+k);
for(const k of Object.keys(match)) if(k!=='t'){ const r=fromHost(wire({...match,[k]:XSS})); if(r) semHtml(r,'match.'+k); }
assert.strictEqual(fromHost({t:'welcome',id:XSS}),null); assert.strictEqual(fromHost({t:'welcome',id:'H'}),null);
semHtml(fromHost({t:'lobby',msg:XSS}),'lobby'); semHtml(fromHost({t:'full',max:XSS}),'full'); semHtml(fromGuest({t:'join',n:XSS,pick:[XSS]}),'join');

// 3) lutadores, lugares e comandos impossíveis
assert.deepStrictEqual(fromGuest({t:'join',n:'x',pick:[99,-1]}).pick,[99%CHARS.length,CHARS.length-1]);
for(const c of ['abc',[],{},null,7]) assert.strictEqual(fromGuest({t:'pick',c}),null);
assert.strictEqual(fromGuest({t:'join',n:{},pick:{length:2}}).pick,undefined);
for(const m of [{slots:['H','H']},{slots:['H']},{slots:null},{ctl:[[0],[7]]},{ctl:[[0],[0]]},{ctl:null},{picks:[[0]]},{presel:[0,99]},{seed:'x'},{delay:1e9},{mid:-1},{rt:-5},{snap:{}}]) assert.strictEqual(fromHost(wire({...match,...m})),null,JSON.stringify(m));
for(const m of [{k:'abc'},{k:new Array(65).fill(0)},{s:-1},{s:1e300},{slot:4},{slot:'__proto__'},{mid:'x'},{t:'xx'}]) assert.strictEqual(fromGuest(wire({...inp,...m})),null,JSON.stringify(m));
assert.deepStrictEqual(fromGuest({...inp,k:[XSS,1e9,null]}).k.every(x=>x>=0&&x<=1023),true);
assert.strictEqual(fromGuest({t:'emo',mid:3,slot:1,n:99}),null);
for(const d of [null,undefined,0,'x',[],[1],{},{t:'nada'},{t:'__proto__'},{t:'constructor'},()=>1]){ assert.strictEqual(fromGuest(d),null); assert.strictEqual(fromHost(d),null); }
for(const d of ['room','match','bye']) assert.strictEqual(fromGuest(wire({...room,...match,t:d})),null,'quem entra não pode mandar '+d);
for(const c of [null,'x',[],{max:1e9,ft:{},rt:'1',fmt:'__proto__'}]) assert(fixCfg(c).max<=5);
fromHost(JSON.parse('{"t":"room","names":{"__proto__":{"sujo":1}},"cfg":{"__proto__":{"sujo":1}}}')); assert.strictEqual({}.sujo,undefined);

// 4) foto do combate: qualquer momento de um combate a sério passa igual; estragada não passa
let r=12345; const rand=()=>(r=Math.imul(r,1103515245)+12345|0)>>>16&1023; let fotos=0, ultima=null; const ecras=new Set();
for(let c=0;c<CHARS.length;c++) for(const team of [0,1]){
 const o=(c+3)%CHARS.length, ctl=team?[[0,1],[2,3]]:null, slots=team?['H','g1','g2','g3']:['H','g1'], n=slots.length;
 const G=newGame('online',c+1,{team,ft:1,rt:900,ctl,picks:team?[[c,o],[o,c]]:[[c],[o]]}); let k=[0,0,0,0];
 for(let f=0;f<5000;f++){ if(f%7===0) k=k.map(()=>rand()&rand()); step(G,sideInputs(G,k)); ecras.add(G.screen); if(G.p[0]&&f%50===0) G.p[0].meter=G.p[1].meter=200;
  if(f%11) continue; const g=wire(G), q={t:'match',mid:1,seed:0,delay:2,team,duo:team,ft:1,rt:900,map:'rua',slots,ctl:ctl||[[0],[1]],queue:0,names:{},queueList:[],tour:null,snap:{G:g,f,inp:slots.map(()=>({s:f,k:[1,2]}))}};
  const v=fromHost(wire(q)); assert(v,`foto recusada: lutador ${c}, frame ${f}`); assert.deepStrictEqual(v.snap.G,{...g,ev:[]}); assert.strictEqual(v.snap.inp.length,n); fotos++; if(!team&&G.screen==='fight'&&G.p.length) ultima=q; } }
assert(ecras.has('vs')&&ecras.has('fight')&&ecras.has('over')&&ultima);
const estraga=f=>{ const q=wire(ultima); f(q.snap.G,q.snap); return fromHost(q); };
assert(estraga(()=>{}));
for(const f of [G=>{ G.sel[0].t={length:XSS}; },G=>{ G.p[0].c=99; },G=>{ G.p[0].mv='xx'; },G=>{ G.p[0].mv='constructor'; },G=>{ G.p=[]; },G=>{ G.p[0].x='1'; },G=>{ delete G.p[1].h; },G=>{ G.screen=XSS; },G=>{ G.pr=[{}]; },G=>{ G.mode='cpu'; },G=>{ G.fa={a:9}; },
 (G,s)=>{ s.f=-1; },(G,s)=>{ s.inp=[]; },(G,s)=>{ s.inp[0].k=new Array(1e4).fill(0); }]) assert.strictEqual(estraga(f),null,String(f));
semHtml(estraga(G=>{ G.msg=XSS; }),'msg');

console.log('segurança OK ('+fotos+' fotos de combates conferidas)');
