/* Conexión con Firebase: inicio de sesión de la tienda + datos compartidos en tiempo real.
   La app (index.html) habla con esto a través de window.Cloud. */
import { initializeApp } from './lib/firebase/firebase-app.js';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut, connectAuthEmulator }
  from './lib/firebase/firebase-auth.js';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, memoryLocalCache,
         collection, doc, onSnapshot, writeBatch, setDoc, deleteDoc, query, where, connectFirestoreEmulator }
  from './lib/firebase/firebase-firestore.js';

const STORE_EMAIL = 'refugio@giandora.app';   // usuario de la tienda (la contraseña la saben los compañeros)
const ADMIN_EMAIL = 'admin@giandora.app';     // cuenta ADMIN del supervisor (con su propia contraseña)
const BASE = ['tiendas', 'refugio'];          // todo vive en tiendas/refugio/{lots|hist|custom}
const NAMES = ['lots', 'hist', 'custom'];

// ?emu=1 → usa el Firebase de práctica en esta PC (para pruebas, nunca toca los datos reales)
const emu = new URLSearchParams(location.search).has('emu');
const config = emu ? { apiKey: 'demo', projectId: 'demo-giandora', authDomain: 'localhost', appId: 'demo' }
                   : window.FIREBASE_CONFIG;

const app = initializeApp(config);
const auth = getAuth(app);
let db;
try {
  db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });
} catch (e) {   // navegador sin almacenamiento persistente: funciona igual, solo sin modo sin conexión
  db = initializeFirestore(app, { localCache: memoryLocalCache() });
}
if (emu) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  connectFirestoreEmulator(db, '127.0.0.1', 8080);
}

const col = name => collection(db, ...BASE, name);
let unsubs = [];

const Cloud = {
  emu,
  user: null,
  get isAdmin() { return !!this.user && this.user.email === ADMIN_EMAIL; },
  /* el nombre ADMIN (en mayúsculas) entra con la cuenta del supervisor */
  login: (name, pw) => signInWithEmailAndPassword(auth, name === 'ADMIN' ? ADMIN_EMAIL : STORE_EMAIL, pw),
  logout: () => signOut(auth),

  /* Escucha una colección. cb(docs, {fromCache, pending}) */
  listen(name, cb, onErr) {
    const un = onSnapshot(col(name), { includeMetadataChanges: true }, snap => {
      cb(snap.docs.map(d => d.data()), { fromCache: snap.metadata.fromCache, pending: snap.metadata.hasPendingWrites });
    }, onErr);
    unsubs.push(un);
  },
  /* Escucha solo los documentos con campo >= desde (p. ej. bitácora de los últimos días) */
  listenSince(name, field, since, cb, onErr) {
    const un = onSnapshot(query(col(name), where(field, '>=', since)), snap => cb(snap.docs.map(d => d.data())), onErr);
    unsubs.push(un); return un;
  },
  set: (name, id, data) => setDoc(doc(db, ...BASE, name, id), data),
  del: (name, id) => deleteDoc(doc(db, ...BASE, name, id)),
  stopAll() { unsubs.forEach(u => u()); unsubs = []; },

  /* ops: [['set', id, data] | ['del', id]] — en lotes de 400 */
  async write(name, ops) {
    for (let i = 0; i < ops.length; i += 400) {
      const b = writeBatch(db);
      for (const [op, id, data] of ops.slice(i, i + 400)) {
        const ref = doc(db, ...BASE, name, id);
        if (op === 'set') b.set(ref, data); else b.delete(ref);
      }
      await b.commit();
    }
  },
};

onAuthStateChanged(auth, u => {
  Cloud.user = u;
  if (!u) Cloud.stopAll();
  window.dispatchEvent(new CustomEvent('cloud-auth', { detail: u }));
});

window.Cloud = Cloud;
window.dispatchEvent(new Event('cloud-loaded'));
