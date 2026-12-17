// Contas (login com Google) e base de dados (Firestore). Carregado só quando há configuração.
import { firebaseConfig } from '../config/firebase.js';

// No ficheiro único aberto com duplo clique (file://) o login da Google não funciona, por isso fica sem contas.
export const accountsEnabled = !!firebaseConfig && location.protocol.startsWith('http');
let fb = null; // { auth, db, mods }

async function init() {
  if (fb || !accountsEnabled) return fb;
  const [{ initializeApp }, authMod, fsMod] = await Promise.all([
    import('firebase/app'), import('firebase/auth'), import('firebase/firestore/lite'),
  ]);
  const app = initializeApp(firebaseConfig);
  fb = { auth: authMod.getAuth(app), db: fsMod.getFirestore(app), A: authMod, F: fsMod };
  return fb;
}

export async function onUser(cb) {
  if (!accountsEnabled) { cb(null); return; }
  const { auth, A } = await init();
  A.onAuthStateChanged(auth, u => cb(u ? { uid: u.uid, name: u.displayName || 'Cria', photo: u.photoURL } : null));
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
  await F.setDoc(F.doc(db, 'users', uid), { name: rec.myName, updatedAt: F.serverTimestamp() }, { merge: true });
  await F.addDoc(F.collection(db, 'users', uid, 'matches'), { ...rec, at: F.serverTimestamp() });
}
export async function loadMatches(uid, max = 200) {
  const { db, F } = await init();
  const q = F.query(F.collection(db, 'users', uid, 'matches'), F.orderBy('at', 'desc'), F.limit(max));
  const snap = await F.getDocs(q);
  return snap.docs.map(d => { const v = d.data(); return { ...v, at: v.at ? v.at.toDate() : new Date() }; });
}

// Ranking entre amigos: cada um publica o seu resumo em ranking/{uid} (todos com sessão podem ler, só o próprio escreve).
export async function saveRanking(uid, r) {
  const { db, F } = await init();
  await F.setDoc(F.doc(db, 'ranking', uid), { ...r, updatedAt: F.serverTimestamp() });
}
export async function loadRanking() {
  const { db, F } = await init();
  const snap = await F.getDocs(F.query(F.collection(db, 'ranking'), F.limit(200)));
  return snap.docs.map(d => ({ uid: d.id, ...d.data() }));
}

// ---------- salas públicas (lista no menu) ----------
// salas/{código}: o anfitrião publica e atualiza a cada 20 s; quem procura só vê as da mesma versão e com < 60 s.
export async function publishRoom(code, d) {
  if (!accountsEnabled) return;
  const { db, F } = await init();
  await F.setDoc(F.doc(db, 'salas', code), { ...d, t: F.serverTimestamp() });
}
export async function unpublishRoom(code) {
  if (!accountsEnabled) return;
  const { db, F } = await init();
  await F.deleteDoc(F.doc(db, 'salas', code));
}
export async function listRooms(v) {
  if (!accountsEnabled) return [];
  const { db, F } = await init();
  const snap = await F.getDocs(F.query(F.collection(db, 'salas'), F.where('v', '==', v), F.limit(30)));
  const now = Date.now();
  return snap.docs.map(d => ({ code: d.id, ...d.data() }))
    .filter(r => r.t && now - r.t.toMillis() < 60000)
    .sort((a, b) => b.t.toMillis() - a.t.toMillis());
}
