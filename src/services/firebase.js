// Contas (login com Google) e base de dados (Firestore). Carregado só quando há configuração.
import { appCheckSiteKey, firebaseConfig } from '../config/firebase.js';

// No ficheiro único aberto com duplo clique (file://) o login da Google não funciona, por isso fica sem contas.
export const accountsEnabled = !!firebaseConfig && location.protocol.startsWith('http');
let fb = null; // promessa de { app, auth, db, mods }
// testes: ?emu=PORTA em localhost usa os emuladores do Firebase (auth 9099, firestore 8080, database na PORTA)
const EMU = location.hostname === 'localhost' && +new URLSearchParams(location.search).get('emu');

function init() {
  if (!accountsEnabled) return Promise.resolve(null);
  if (!fb) { fb = arranca(); fb.catch(() => { fb = null; }); }
  return fb;
}
async function arranca() {
  const [{ initializeApp }, authMod, fsMod] = await Promise.all([
    import('firebase/app'), import('firebase/auth'), import('firebase/firestore/lite'),
  ]);
  const app = initializeApp(firebaseConfig);
  // App Check: prova ao Firebase que os pedidos vêm do nosso site (reCAPTCHA v3, invisível). Só liga se houver chave.
  if (appCheckSiteKey) {
    try {
      const { initializeAppCheck, ReCaptchaV3Provider } = await import('firebase/app-check');
      initializeAppCheck(app, { provider: new ReCaptchaV3Provider(appCheckSiteKey), isTokenAutoRefreshEnabled: true });
    } catch (e) { console.warn('App Check não arrancou', e); }
  }
  const auth = authMod.getAuth(app), db = fsMod.getFirestore(app);
  if (EMU) { authMod.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); fsMod.connectFirestoreEmulator(db, '127.0.0.1', 8080); }
  return { app, auth, db, A: authMod, F: fsMod };
}

export async function onUser(cb) {
  if (!accountsEnabled) { cb(null); return; }
  const { auth, A } = await init();
  A.onAuthStateChanged(auth, u => cb(u && !u.isAnonymous ? { uid: u.uid, name: u.displayName || 'Cria', photo: u.photoURL } : null));
}
export async function signIn() {
  const { auth, A } = await init();
  await A.signInWithPopup(auth, new A.GoogleAuthProvider());
}
export async function signOut() {
  const { auth, A } = await init();
  await A.signOut(auth);
}
// Guarda um combate em users/{uid}/matches (cada um só escreve no seu histórico)
export async function saveMatch(uid, rec) {
  const { db, F } = await init();
  await F.setDoc(F.doc(db, 'users', uid), { name: String(rec.myName || '').slice(0, 40), updatedAt: F.serverTimestamp() }, { merge: true });
  await F.addDoc(F.collection(db, 'users', uid, 'matches'), { ...rec, at: F.serverTimestamp() });
}
export async function loadMatches(uid, max = 200) {
  const { db, F } = await init();
  const q = F.query(F.collection(db, 'users', uid, 'matches'), F.orderBy('at', 'desc'), F.limit(max));
  const snap = await F.getDocs(q);
  return snap.docs.map(d => { const v = d.data(); return { ...v, at: v.at ? v.at.toDate() : new Date() }; });
}

// Ranking entre amigos: ranking/{uid}, todos com sessão leem, só o próprio escreve.
// As regras só deixam somar 1 combate de cada vez (e no máximo um a cada 10 s), por isso aqui soma-se ao que lá está.
export async function bumpRanking(uid, u, won, online) {
  const { db, F } = await init();
  const ref = F.doc(db, 'ranking', uid);
  const snap = await F.getDoc(ref);
  const o = snap.exists() ? snap.data() : {};
  const n = k => (Number.isInteger(o[k]) && o[k] >= 0 ? o[k] : 0);
  const streak = won ? n('streak') + 1 : 0;
  await F.setDoc(ref, {
    name: String(u.name || 'Cria').slice(0, 40), photo: String(u.photo || '').slice(0, 500),
    wins: n('wins') + (won ? 1 : 0), losses: n('losses') + (won ? 0 : 1),
    onlineWins: n('onlineWins') + (won && online ? 1 : 0), onlineLosses: n('onlineLosses') + (!won && online ? 1 : 0),
    streak, best: Math.max(n('best'), streak), updatedAt: F.serverTimestamp(),
  });
}
// Aparece no ranking (a zeros) mesmo antes do primeiro combate.
export async function joinRanking(uid, u) {
  const { db, F } = await init();
  const ref = F.doc(db, 'ranking', uid);
  if ((await F.getDoc(ref)).exists()) return;
  await F.setDoc(ref, { name: String(u.name || 'Cria').slice(0, 40), photo: String(u.photo || '').slice(0, 500),
    wins: 0, losses: 0, onlineWins: 0, onlineLosses: 0, streak: 0, best: 0, updatedAt: F.serverTimestamp() });
}
export async function loadRanking() {
  const { db, F } = await init();
  const snap = await F.getDocs(F.query(F.collection(db, 'ranking'), F.limit(200)));
  return snap.docs.map(d => ({ uid: d.id, ...d.data() }));
}

// Sem sessão da Google, entra com uma conta anónima invisível. Espera primeiro pela sessão guardada, para não a trocar.
// Uma de cada vez: a lista de salas e a passagem pedem isto ao mesmo tempo e criavam duas contas diferentes.
let entrar = null;
function conta(auth, A) {
  if (!entrar) entrar = (async () => {
    await auth.authStateReady();
    if (!auth.currentUser) await A.signInAnonymously(auth);
  })().finally(() => { entrar = null; });
  return entrar;
}

// ---------- passagem do online (Realtime Database) ----------
export const passagemOn = accountsEnabled && !!firebaseConfig.databaseURL;
let rt = null;
export async function realtime() {
  const { app, auth, A } = await init();
  await conta(auth, A);
  if (!rt) rt = import('firebase/database').then(D => {
    const db = D.getDatabase(app);
    if (EMU) D.connectDatabaseEmulator(db, '127.0.0.1', EMU);
    return { D, db };
  });
  try { return { ...await rt, uid: () => auth.currentUser && auth.currentUser.uid }; } catch (e) { rt = null; throw e; }
}

// ---------- salas públicas (lista no menu) ----------
// salas/{uid}: cada conta tem uma só (as regras não deixam mais). O anfitrião atualiza a cada 20 s;
// quem procura só vê as da mesma versão e com < 60 s. As velhas o Firestore apaga sozinho (TTL no campo t).
// Sem sessão da Google, entra com uma conta anónima invisível (só serve para a sala ter dono). Devolve o uid usado.
export async function publishRoom(d) {
  if (!accountsEnabled) return '';
  const { db, F, auth, A } = await init();
  await conta(auth, A);
  const uid = auth.currentUser.uid;
  await F.setDoc(F.doc(db, 'salas', uid), { ...d, t: F.serverTimestamp() });
  return uid;
}
export async function unpublishRoom(uid) {
  if (!accountsEnabled) return;
  const { db, F } = await init();
  await F.deleteDoc(F.doc(db, 'salas', uid));
}
export async function listRooms(v) {
  if (!accountsEnabled) return [];
  const { db, F } = await init();
  const snap = await F.getDocs(F.query(F.collection(db, 'salas'), F.where('v', '==', v), F.limit(30)));
  const now = Date.now();
  return snap.docs.map(d => d.data())
    .filter(r => typeof r.code === 'string' && r.t && now - r.t.toMillis() < 60000)
    .sort((a, b) => b.t.toMillis() - a.t.toMillis());
}
