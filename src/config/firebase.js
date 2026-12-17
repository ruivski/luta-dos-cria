// Configuração da app web do Firebase (projeto "ojogodoscria").
// Estes valores não são secretos: identificam o projeto. Quem pode ler/escrever é decidido pelas regras em firestore.rules.
// Se puseres isto a null, o jogo funciona na mesma, só sem contas nem histórico.
export const firebaseConfig = {
  apiKey: 'AIzaSyBYCAjgvS7xsp2hgU_enU--QFshresT6hc',
  authDomain: 'ojogodoscria.firebaseapp.com',
  projectId: 'ojogodoscria',
  storageBucket: 'ojogodoscria.firebasestorage.app',
  messagingSenderId: '1034181155803',
  appId: '1:1034181155803:web:689c5d96f1ace7a68625fe',
};

// App Check (grátis): chave do site do reCAPTCHA v3 (é pública). Vazia = desligado.
// Como a criar: ver README (secção App Check).
export const appCheckSiteKey = '';
