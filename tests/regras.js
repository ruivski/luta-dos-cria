// Regras do Firestore, nos emuladores (não toca no projeto verdadeiro). Precisa de Java.
//   npm run test:regras
// O que o jogo grava usa o código verdadeiro (history.js e firebase.js); os abusos escrevem diretamente na base de dados.
import { register } from 'node:module';
if (!process.env.FIRESTORE_EMULATOR_HOST) { console.error('Corre com: npm run test:regras'); process.exit(1); }
// history.js só precisa de saber em que lado estamos: não vale a pena carregar o rollback e o desenho
register('data:text/javascript,' + encodeURIComponent(`export const resolve = (s, c, n) => s.endsWith('/net/rollback.js')
  ? { url: 'data:text/javascript,export const NET={me:0}', shortCircuit: true } : n(s, c);`));
globalThis.location = { protocol: 'http:', hostname: 'localhost', search: '?emu=1' };
const FB = await import('../src/services/firebase.js'), { buildRecord, onMatchEnd, account } = await import('../src/services/history.js');
const { app } = await import('../src/app/state.js'), { newGame } = await import('../src/game/state.js'), { CHARS } = await import('../src/game/characters.js');
const { getApps, initializeApp } = await import('firebase/app'), A = await import('firebase/auth'), F = await import('firebase/firestore/lite');

F.setLogLevel('silent'); // as recusas são de propósito
let falhas = 0;
const ve = (nome, ok, x = '') => { if (!ok) falhas++; console.log(ok ? 'OK' : 'FALHOU', nome, x); };
const aceita = (nome, p) => p.then(() => ve('aceita: ' + nome, true), e => ve('aceita: ' + nome, false, e.code || e));
const recusa = (nome, p) => p.then(() => ve('recusa: ' + nome, false), e => ve('recusa: ' + nome, e.code === 'permission-denied', e.code === 'permission-denied' ? '' : e.code || e));
const entra = async (auth, sub) => (await A.signInWithCredential(auth, A.GoogleAuthProvider.credential(JSON.stringify({ sub, email: sub + '@example.com', email_verified: true })))).user.uid;

// duas contas: a do jogo (Ana) e um estranho
await FB.loadRanking().catch(() => {}); // liga a app do jogo aos emuladores
const eu = getApps()[0], db = F.getFirestore(eu), ana = await entra(A.getAuth(eu), 'ana');
const e2 = initializeApp({ apiKey: 'x', projectId: eu.options.projectId }, 'estranho'), au2 = A.getAuth(e2), db2 = F.getFirestore(e2);
A.connectAuthEmulator(au2, 'http://127.0.0.1:9099', { disableWarnings: true }); F.connectFirestoreEmulator(db2, '127.0.0.1', 8080);
await entra(au2, 'estranho');
account.user = { uid: ana, name: 'Ana', photo: '' };

// ---------- o que o jogo grava ----------
const G = newGame(); G.champ = 0;
const casos = [['cpu', false], ['local', false], ['host', false], ['guest', true]];
for (const [mode, team] of casos) {
  app.mode = mode; app.oppName = 'X'.repeat(60); G.team = team;
  G.sel = [0, 1].map(i => ({ i, t: team ? [CHARS.length - 1 - i, i] : [] }));
  await aceita(`combate ${mode}${team ? ' em duplas' : ''}`, FB.saveMatch(ana, buildRecord(G)));
}
app.mode = 'cpu'; G.team = false; onMatchEnd(G); await account.lastSave;
const rk = () => F.getDoc(F.doc(db, 'ranking', ana)).then(d => d.data());
ve('o combate acabado conta no ranking', (await rk())?.wins === 1);
ve('o histórico lê-se todo', (await FB.loadMatches(ana)).length === casos.length + 1);

// ---------- abusos no histórico ----------
const bom = () => ({ ...buildRecord(G), at: F.serverTimestamp() }), col = F.collection(db, 'users', ana, 'matches');
const mete = x => F.addDoc(col, { ...bom(), ...x });
const sem = k => { const d = bom(); delete d[k]; return F.addDoc(col, d); };
await aceita('combate normal', mete({}));
await recusa('texto de 900 KB num campo', mete({ modeName: 'x'.repeat(900000) }));
await recusa('campo desconhecido', mete({ extra: 1 }));
await recusa('lutador com nome enorme', mete({ my: ['x'.repeat(500)] }));
await recusa('segundo lutador que não é texto', mete({ opp: ['rui', { a: 1 }] }));
await recusa('três lutadores', mete({ my: ['rui', 'ze', 'vito'] }));
await recusa('vida impossível', mete({ hpLeft: 5000 }));
await recusa('modo inventado', mete({ mode: 'x' }));
await recusa('nível que não é número', mete({ cpuLevel: 'x'.repeat(100) }));
await recusa('data inventada', mete({ at: new Date(0) }));
await recusa('combate sem data', sem('at'));
await recusa('combate sem adversário', sem('opp'));
await recusa('mudar um combate', F.updateDoc((await F.getDocs(col)).docs[0].ref, { won: true }));
await recusa('perfil com campo a mais', F.setDoc(F.doc(db, 'users', ana), { name: 'Ana', updatedAt: F.serverTimestamp(), extra: 1 }));
await recusa('perfil com data que não é data', F.setDoc(F.doc(db, 'users', ana), { name: 'Ana', updatedAt: 'x'.repeat(1000) }));

// ---------- contas dos outros ----------
await recusa('estranho a ler o histórico', F.getDocs(F.collection(db2, 'users', ana, 'matches')));
await recusa('estranho a escrever no histórico', F.addDoc(F.collection(db2, 'users', ana, 'matches'), bom()));
await recusa('estranho a mudar o ranking', F.updateDoc(F.doc(db2, 'ranking', ana), { wins: 0, updatedAt: F.serverTimestamp() }));

// ---------- ranking ----------
const rank = F.doc(db, 'ranking', ana), soma = n => F.updateDoc(rank, { wins: 1 + n, streak: 1 + n, best: 1 + n, updatedAt: F.serverTimestamp() });
await recusa('mais 1000 vitórias de uma vez', soma(1000));
await recusa('duas vitórias em menos de 10 s', soma(1));
await new Promise(r => setTimeout(r, 10500));
await aceita('outra vitória passados 10 s', FB.bumpRanking(ana, account.user, true, false));

// ---------- contas anónimas (só servem para publicar salas) ----------
const anon = (await A.signInAnonymously(au2)).user.uid;
await recusa('anónimo a gravar histórico', F.addDoc(F.collection(db2, 'users', anon, 'matches'), bom()));
const sala = { code: 'AB2C', n: 'Sala', fmt: 'rei', c: 1, m: 5, v: 'v', p: false, t: F.serverTimestamp() };
await aceita('anónimo a publicar a sua sala', F.setDoc(F.doc(db2, 'salas', anon), sala));
await recusa('anónimo a publicar na sala de outro', F.setDoc(F.doc(db2, 'salas', ana), sala));

console.log(falhas ? falhas + ' falharam' : 'regras OK'); process.exit(falhas ? 1 : 0);
