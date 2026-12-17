// Estado da aplicação partilhado entre módulos (fora da simulação determinística).
export const app = {
  G: null,          // estado do jogo (ver game/state.js)
  mode: null,       // 'cpu' | 'local' | 'train' | 'host' | 'guest'
  conn: null,       // ligação PeerJS ao outro jogador
  peer: null,
  paused: false,
  cpuLevel: 1,
  dummyMode: 0,
  team: false,
  stage: (()=>{ try{ return localStorage.getItem('ldc.mapa')||'rua'; }catch(e){ return 'rua'; } })(),
  oppName: '',      // nome do amigo no online (se tiver conta)      // modo dupla escolhido no menu
};
